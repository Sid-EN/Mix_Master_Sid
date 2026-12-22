/// MixMaster Service Worker
const VERSION = 'v5';
const STATIC_CACHE = `mixmaster-static-${VERSION}`;
const RUNTIME_CACHE = `mixmaster-runtime-${VERSION}`;

/**
 * 站台根路徑。
 *
 * GitHub Pages 的專案站台位於 /<repo>/ 之下，寫死斜線開頭的路徑會全部 404，
 * 離線快取與推播圖示都會失效。registration.scope 即為 Service Worker 的
 * 註冊範圍，兩種部署都能由此得出正確的根路徑。
 */
const BASE = new URL(self.registration.scope).pathname.replace(/\/$/, '');
const path = (p) => `${BASE}${p}`;

const OFFLINE_URL = path('/offline.html');

// 執行期快取上限，避免長期瀏覽後無限成長
const RUNTIME_MAX_ENTRIES = 120;

/**
 * 網路等待時間。
 *
 * 訊號微弱時（地下室酒吧、捷運）fetch 不會失敗，只會一直等，
 * 因此超過時間且手上有快取就先用快取。剛出過狀況就別再每次都等滿：
 * 站內換頁失敗後會改為整頁載入，兩段各等一次會讓人以為沒點到。
 */
const SLOW_NETWORK_MS = 3000;
const TROUBLED_NETWORK_MS = 300;
const TROUBLE_WINDOW_MS = 15000;
let troubleAt = 0;

function patience() {
  if (!navigator.onLine) return 0;
  return Date.now() - troubleAt < TROUBLE_WINDOW_MS ? TROUBLED_NETWORK_MS : SLOW_NETWORK_MS;
}

/**
 * 完整離線的內容存在獨立的快取。
 *
 * 與執行期快取分開，才不會被 RUNTIME_MAX_ENTRIES 的淘汰機制清掉——
 * 使用者特意下載的東西，不該因為多逛了幾頁就消失。
 * 名稱不帶 VERSION：否則每次改版 Service Worker 都會把它整個刪掉。
 */
const OFFLINE_CACHE = 'mixmaster-offline';
const OFFLINE_META = path('/__offline-meta__');
const OFFLINE_MANIFEST = path('/precache-manifest.json');
const DOWNLOAD_CONCURRENCY = 4;

const PRECACHE_PAGES = [path('/'), path('/recipes'), OFFLINE_URL];
const PRECACHE_FILES = [
  path('/manifest.json'),
  path('/icons/icon.svg'),
  // 靜態版的資料檔：有了這幾份，搜尋與配方清單離線時仍可運作
  path('/search-index.json'),
  path('/recipes-summary.json'),
  path('/recipe-data.json'),
  path('/ingredients.json'),
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    // 個別加入：任一資源失敗不應導致整個安裝失敗
    Promise.all([
      ...PRECACHE_PAGES.map((url) => cachePage(url, STATIC_CACHE).catch(() => undefined)),
      ...PRECACHE_FILES.map((url) =>
        fetch(url)
          .then((response) => (response.ok ? remember(STATIC_CACHE, url, response) : undefined))
          .catch(() => undefined)
      ),
    ])
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set([STATIC_CACHE, RUNTIME_CACHE, OFFLINE_CACHE]);
      // 同一網域下可能還有其他專案站台（<user>.github.io/<別的 repo>），
      // 快取是整個網域共用的，只能清理自己的
      const old = (await caches.keys()).filter((k) => k.startsWith('mixmaster-') && !keep.has(k));

      // 舊版下載的離線內容缺少 JS 與 CSS，無法沿用；記下使用者要過，之後自動補齊
      const hadDownload = old.some((k) => k.startsWith('mixmaster-offline-'));
      if (hadDownload && !(await readMeta())) await writeMeta({ wanted: true });

      await Promise.all(old.map((k) => caches.delete(k)));
      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;
  // 只快取 GET；POST/PUT/DELETE 必須直接送達伺服器
  if (request.method !== 'GET') return;

  if (url.searchParams.has('_rsc') || request.headers.has('RSC')) {
    event.respondWith(routeDataHandler(event));
    return;
  }

  if (url.pathname.startsWith(path('/_next/static/'))) {
    event.respondWith(cacheFirst(request, STATIC_CACHE));
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(navigationHandler(event));
    return;
  }

  // API 是使用者資料，慢也要等到新的；其餘是建置期就固定的檔案
  const isApi = url.pathname.startsWith(path('/api/v1/'));
  event.respondWith(networkFirst(event, isApi ? Infinity : patience()));
});

/* ── 快取存取 ───────────────────────────────────────────── */

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  // 依插入順序淘汰最舊的項目
  await Promise.all(
    keys.slice(0, keys.length - maxEntries).map((k) => cache.delete(k))
  );
}

/** 寫入快取。空間不足等失敗不影響已取得的回應，因此不往外拋。 */
async function remember(cacheName, key, response) {
  try {
    const cache = await caches.open(cacheName);
    await cache.put(key, await plain(response));
    if (cacheName === RUNTIME_CACHE) await trimCache(cacheName, RUNTIME_MAX_ENTRIES);
  } catch {
    /* 忽略 */
  }
}

/**
 * 去除重新導向標記的副本。
 *
 * GitHub Pages 會把 /recipes 轉到 /recipes/，直接存下的回應帶有 redirected 標記，
 * 瀏覽器拒絕以它回應導覽請求，離線時便是一片空白。
 */
async function plain(response, extraHeaders = {}) {
  const headers = new Headers(response.headers);
  headers.delete('content-encoding');
  headers.delete('content-length');
  Object.entries(extraHeaders).forEach(([k, v]) => headers.set(k, v));
  return new Response(await response.arrayBuffer(), { status: response.status, headers });
}

const dateOf = (response) => Date.parse(response.headers.get('date') || '') || 0;

/** 各快取都可能有同一頁；取最新的一份。 */
async function findCached(request, options = {}) {
  let best;
  for (const cacheName of [OFFLINE_CACHE, RUNTIME_CACHE, STATIC_CACHE]) {
    const hit = await caches.match(request, { ...options, cacheName });
    if (hit && (!best || dateOf(hit) > dateOf(best))) best = hit;
  }
  return best;
}

/** 頁面另外容許查詢字串與結尾斜線的差異：/recipes?q=gin 與 /recipes/ 是同一頁。 */
async function findPage(request) {
  const { href, pathname } = new URL(request.url);
  const variant = pathname.endsWith('/') ? pathname.slice(0, -1) : `${pathname}/`;
  return (
    (await findCached(href)) ||
    (await findCached(pathname, { ignoreSearch: true })) ||
    (variant ? findCached(variant, { ignoreSearch: true }) : undefined)
  );
}

/** 頁面 HTML 引用的 JS、CSS 與字型。只存 HTML 的話，離線打開是沒有樣式也不能操作的殼。 */
function assetsIn(html) {
  const found = html.match(/[\w./-]*\/_next\/static\/[\w./~%-]+\.(?:js|css|woff2)/g) || [];
  return [...new Set(found)].filter((url) => url.startsWith(path('/_next/static/')));
}

async function cacheAssets(urls, cacheName) {
  await Promise.all(
    urls.map(async (url) => {
      if (await caches.match(url)) return;
      const response = await fetch(url).catch(() => null);
      if (response && response.ok) await remember(cacheName, url, response);
    })
  );
}

/** 連同所需資源一起存下某一頁。 */
async function cachePage(url, cacheName, extraAssets = []) {
  const response = await fetch(url);
  const type = response.headers.get('content-type') || '';
  if (!response.ok || !type.includes('text/html')) return;
  const html = await response.clone().text();
  await remember(cacheName, url, response);
  await cacheAssets(
    [...new Set([...assetsIn(html), ...extraAssets])],
    STATIC_CACHE
  );
}

/* ── 回應策略 ───────────────────────────────────────────── */

async function cacheFirst(request, cacheName) {
  const cached = await caches.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(cacheName);
      cache.put(request, response.clone()).catch(() => undefined);
    }
    return response;
  } catch {
    return new Response('', { status: 408, statusText: 'Offline' });
  }
}

/**
 * 網路優先；失敗或等超過 slowMs 時改用 lookup 的結果。
 * lookup 找不到東西（undefined）時只能繼續等網路。
 */
async function networkWithFallback(event, lookup, slowMs, cacheName) {
  const { request } = event;
  let pending = true;
  const network = fetch(request);
  event.waitUntil(
    network.then(
      (response) => {
        pending = false;
        troubleAt = 0;
        return cacheName && response.ok
          ? remember(cacheName, request, response.clone())
          : undefined;
      },
      () => {
        pending = false;
        troubleAt = Date.now();
      }
    )
  );

  const slow =
    slowMs === Infinity
      ? new Promise(() => undefined)
      : new Promise((resolve) => setTimeout(resolve, slowMs)).then(() => {
          if (!pending) return undefined;
          troubleAt = Date.now();
          return lookup();
        });

  try {
    return (await Promise.race([network, slow])) || (await network);
  } catch {
    return lookup();
  }
}

/**
 * Next 站內換頁用的資料。
 *
 * 不寫入快取：每個畫面會預先抓取數十份，會把真正的頁面擠掉。
 * 取不到時回報失敗，Next 便改為整頁載入，由 navigationHandler 以快取回應；
 * 但只在確實有那一頁時才提早放棄，否則仍等網路。
 */
async function routeDataHandler(event) {
  const url = new URL(event.request.url);
  // 靜態版的資料檔放在頁面目錄下（/random/index.txt），完整版則與頁面同網址
  const page = url.pathname.endsWith('.txt')
    ? url.pathname.replace(/[^/]*$/, '')
    : url.pathname;
  const giveUp = async () =>
    (await findPage({ url: new URL(page, url).href })) ? Response.error() : undefined;
  return (await networkWithFallback(event, giveUp, patience())) || Response.error();
}

/**
 * 沒有網路也沒有快取時代為回應。
 *
 * 頁面看到的是一般的 503，分不出是沒網路還是伺服器出錯，只能顯示籠統的「載入失敗」。
 * 以標頭標明是離線（lib/errorMessage.ts 的 isOfflineResponse），
 * detail 則讓直接顯示伺服器訊息的地方也能說清楚。
 */
const OFFLINE_DETAIL = '目前沒有網路連線，這項功能需要連線到伺服器';

async function networkFirst(event, slowMs) {
  return (
    (await networkWithFallback(event, () => findCached(event.request), slowMs, RUNTIME_CACHE)) ||
    new Response(JSON.stringify({ error: 'offline', detail: OFFLINE_DETAIL }), {
      status: 503,
      headers: { 'Content-Type': 'application/json', 'X-MixMaster-Offline': '1' },
    })
  );
}

/**
 * 導覽請求：網路優先，成功時寫入快取。
 *
 * 先前不會快取導覽回應，因此離線時已造訪過的配方頁仍只能顯示離線頁；
 * 看似可用是瀏覽器自身的 HTTP 快取所致，並不可靠。
 */
async function navigationHandler(event) {
  return (
    (await networkWithFallback(event, () => findPage(event.request), patience(), RUNTIME_CACHE)) ||
    (await caches.match(OFFLINE_URL)) ||
    new Response('Offline', {
      status: 503,
      headers: { 'Content-Type': 'text/html' },
    })
  );
}

/* ── 推播 ─────────────────────────────────────────────────
   推播內容由伺服器以 JSON 傳入；若解析失敗仍顯示通用訊息，
   否則使用者只會看到瀏覽器預設的「本網站於背景更新」。 */
self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { body: event.data ? event.data.text() : '' };
  }

  const title = payload.title || 'MixMaster';
  const options = {
    body: payload.body || '',
    icon: path('/icons/icon-192.png'),
    badge: path('/icons/icon-192.png'),
    data: { url: payload.url || path('/') },
    tag: payload.tag || 'mixmaster-notification',
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || path('/');

  // 已開啟的分頁優先聚焦，避免每次通知都開一個新視窗
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if (client.url.includes(target) && 'focus' in client) return client.focus();
      }
      return self.clients.openWindow ? self.clients.openWindow(target) : undefined;
    })
  );
});

/* ── 完整離線 ─────────────────────────────────────────────
   下載整個站台，之後即使沒有網路也讀得到未曾造訪的頁面。
   安裝為應用程式時自動進行，也可由使用者在儀表板主動下載。

   兩種版本都依建置期產生的清單（precache-manifest.json）下載：
   - 靜態版的每個檔案附上內容雜湊：已有且相同的略過，因此中斷後能接續、改版後只補差異。
   - 完整版的頁面在建置期還沒產生、算不出雜湊，改以整份清單的 build 判斷：
     與上次下載完成時相同就整份略過，不同就重新下載頁面；
     檔名帶雜湊的 JS 與 CSS 內容不會變，已有的仍略過。 */

async function readMeta() {
  const saved = await caches.match(OFFLINE_META, { cacheName: OFFLINE_CACHE });
  return saved ? saved.json() : null;
}

async function writeMeta(meta) {
  const cache = await caches.open(OFFLINE_CACHE);
  await cache.put(OFFLINE_META, new Response(JSON.stringify(meta)));
}

async function hashOf(buffer) {
  const digest = await crypto.subtle.digest('SHA-256', buffer);
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, 16);
}

/**
 * 取得一個檔案並存入離線快取；回傳它還需要的資源（僅完整版的 HTML 會有）。
 *
 * 完整版的清單已列出全部 JS 與 CSS，從 HTML 找資源只是保險：
 * 清單漏列時，至少頁面本身引用到的不會缺。
 */
async function downloadOne(cache, { url, rev }) {
  // 檔名帶雜湊的資源內容不會變；其餘必須跳過 HTTP 快取，確保存進去的是最新內容
  const immutable = url.startsWith(path('/_next/static/'));

  if (rev || immutable) {
    const existing = await cache.match(url);
    if (existing && (!rev || existing.headers.get('x-offline-rev') === rev)) return [];
  }

  const response = await fetch(url, { cache: immutable ? 'default' : 'reload' });
  if (!response.ok) throw new Error(`${response.status} ${url}`);

  // 剛部署完時 CDN 可能還在回傳舊檔。舊 HTML 引用的是舊的 JS，
  // 當成新版存下會變成離線打不開的頁面，因此以雜湊確認。
  if (rev && (await hashOf(await response.clone().arrayBuffer())) !== rev) {
    throw new Error(`內容與清單不符 ${url}`);
  }

  const isPage = !rev && (response.headers.get('content-type') || '').includes('text/html');
  const assets = isPage ? assetsIn(await response.clone().text()) : [];
  await cache.put(url, await plain(response, rev ? { 'x-offline-rev': rev } : {}));
  return assets;
}

let activeDownload = null;
let cancelDownload = false;
const watchers = new Set();

/** 同時只跑一份；安裝後的自動下載與手動按下的下載會共用同一份進度。 */
function downloadForOffline(reply) {
  watchers.add(reply);
  if (!activeDownload) {
    cancelDownload = false;
    activeDownload = runDownload((message) => watchers.forEach((w) => w(message)))
      .finally(() => {
        activeDownload = null;
        watchers.clear();
      });
  }
  return activeDownload;
}

async function runDownload(report) {
  let done = 0;
  let failed = 0;
  let total = 0;
  try {
    const meta = await readMeta();
    // 保留上次下載完成的 build：這次若中途失敗，下次仍知道哪一版是完整的
    await writeMeta({ ...meta, wanted: true });

    const response = await fetch(OFFLINE_MANIFEST, { cache: 'no-cache' });
    if (!response.ok) throw new Error('找不到離線清單');
    const { files, build } = await response.json();
    const queue = files.map(([url, rev]) => ({ url: path(`/${url}`), rev }));
    total = queue.length;

    // 完整版：這一版已完整下載過。每次開啟都會呼叫，不能每次都重抓上百頁
    if (build && meta && meta.build === build) {
      report({ type: 'OFFLINE_DONE', done: total, total, failed: 0 });
      return;
    }

    const cache = await caches.open(OFFLINE_CACHE);
    const wanted = new Set([OFFLINE_META, ...queue.map((item) => item.url)]);

    const worker = async () => {
      while (queue.length > 0 && !cancelDownload) {
        const item = queue.shift();
        try {
          for (const url of await downloadOne(cache, item)) {
            if (wanted.has(url)) continue;
            wanted.add(url);
            queue.push({ url });
            total++;
          }
        } catch {
          failed++;
        }
        done++;
        if (done % 5 === 0) report({ type: 'OFFLINE_PROGRESS', done, total, failed });
      }
    };
    await Promise.all(Array.from({ length: DOWNLOAD_CONCURRENCY }, worker));

    // 全部到齊才清掉上一版；缺一不可時舊版仍是完整可用的
    if (failed === 0 && !cancelDownload) {
      const stale = (await cache.keys()).filter((k) => !wanted.has(new URL(k.url).pathname));
      await Promise.all(stale.map((k) => cache.delete(k)));
      if (build) await writeMeta({ wanted: true, build });
    }
  } catch {
    failed++;
  }
  report({ type: 'OFFLINE_DONE', done, total, failed });
}

async function offlineStatus(reply) {
  const meta = await readMeta();
  const cache = await caches.open(OFFLINE_CACHE);
  const keys = await cache.keys();
  const count = keys.filter((k) => new URL(k.url).pathname !== OFFLINE_META).length;
  reply({ type: 'OFFLINE_STATUS', count, wanted: meta ? meta.wanted : null });
}

async function clearOffline(reply) {
  cancelDownload = true;
  await activeDownload;
  await caches.delete(OFFLINE_CACHE);
  // 記下使用者不要，否則已安裝的應用程式下次開啟又會自動下載
  await writeMeta({ wanted: false });
  await offlineStatus(reply);
}

self.addEventListener('message', (event) => {
  const data = event.data || {};
  // 回覆給發訊的分頁；沒有 port 時廣播給所有分頁
  const reply = (message) => {
    if (event.ports && event.ports[0]) event.ports[0].postMessage(message);
    else self.clients.matchAll().then((cs) => cs.forEach((c) => c.postMessage(message)));
  };

  if (data.type === 'DOWNLOAD_OFFLINE') {
    event.waitUntil(downloadForOffline(reply));
  } else if (data.type === 'OFFLINE_STATUS') {
    event.waitUntil(offlineStatus(reply));
  } else if (data.type === 'CLEAR_OFFLINE') {
    event.waitUntil(clearOffline(reply));
  } else if (data.type === 'CACHE_PAGE' && typeof data.url === 'string') {
    // 站內換頁不會產生導覽請求，由頁面告知走到了哪裡
    event.waitUntil(
      (async () => {
        if (await caches.match(data.url, { cacheName: OFFLINE_CACHE })) return;
        await cachePage(data.url, RUNTIME_CACHE, data.assets || []);
      })().catch(() => undefined)
    );
  }
});
