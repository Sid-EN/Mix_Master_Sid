# 部署

本專案有兩種部署形態，共用同一份程式碼，以建置期的環境變數區分。

| 形態 | 平台 | 網址 | 功能 | 現況 |
|---|---|---|---|---|
| **公開展示版** | GitHub Pages | <https://sid-en.github.io/Mix_Master_Sid/> | 靜態內容 | ✅ 已上線 |
| **完整版** | Vercel + Render + Neon | <https://mix-master-sid.vercel.app> | 全部 | ✅ 已上線（後端 `https://mixmaster-api.onrender.com`） |

---

## 一、公開展示版（GitHub Pages）

### 涵蓋範圍

GitHub Pages 只提供靜態檔案，無法執行 Python、資料庫與伺服器端渲染。
但經典配方、材料與知識庫本就是 repo 內的 JSON，建置時直接讀取即可，
因此展示版仍相當完整：

**可用**：112 道經典配方與 18 種備料的完整詳情、調酒學院 16 個單元、
各項計算器、風味輪、世界地圖、名人堂、測驗、我的酒櫃與收藏
（僅存於該瀏覽器，不跨裝置）。

**停用**（改顯示說明並可導向完整版）：帳號登入、跨裝置同步、
使用者配方、配方分享、社群評分留言、版本歷史、個人化推薦、
資料備份、推播通知、智慧配方引擎。

### 啟用步驟

1. GitHub → Settings → Pages → Source 選擇 **GitHub Actions**
2. 推送至 `main` 即自動部署（`.github/workflows/pages.yml`）
3. 網址為 `https://<帳號>.github.io/<repo>/`

完整版部署後，於 Settings → Secrets and variables → Actions → Variables
新增 `FULL_APP_URL`，展示版即會顯示前往完整版的連結。

### 本機預覽

```bash
cd frontend
NEXT_PUBLIC_BASE_PATH=/Mix_Master_Sid npm run build:static

# 以子路徑模擬 Pages 的目錄結構
mkdir -p /tmp/pages && cp -r out /tmp/pages/Mix_Master_Sid
cd /tmp/pages && python3 -m http.server 6899
# 開啟 http://localhost:6899/Mix_Master_Sid/
```

### 運作方式

- `NEXT_PUBLIC_STATIC_MODE=1` 觸發 `output: 'export'`
- `scripts/prepare-static-data.mjs` 將 `backend/data/*.json` 複製至前端供建置期讀取
- `scripts/toggle-dynamic-routes.mjs` 於匯出時暫時移出 `/shared/[token]`、
  `/recipes/mine/[slug]`（依賴使用者資料，建置期無從得知有哪些頁面）
  與 `proxy.ts`（需要伺服器）
- 需要伺服器的頁面以包裝元件改顯示 `StaticModeNotice`
  （判斷置於包裝元件而非原元件內，否則在 hooks 之前提前 return 會違反
  React 的 hooks 規則）

---

## 二、完整版

### 架構

```
使用者 → Vercel（Next.js 前端，新加坡）
              ↓ /api/v1 由 next.config.js 轉送
         Render（FastAPI 後端，新加坡）
              ↓ DATABASE_URL
         Neon（PostgreSQL，新加坡）
```

瀏覽器只會連到 Vercel 的網域，不需要處理跨來源（CORS）。
三者都從 `main` 部署，不另設部署分支。平台取捨見
[README 的部署章節](../README.md#-部署)。

經典配方、備料、材料、學院與搜尋在兩種形態都使用建置期產生的檔案，
後端休眠時仍可正常瀏覽；只有帳號、同步、分享、社群與配方引擎需要後端。

### 步驟

**1. 資料庫（Neon）**

建立專案，Region 選 **AWS Asia Pacific (Singapore)**，複製連線字串
（Connection pooling 關閉）。平台給的 `postgresql://…` 可直接使用，不必改寫。

**2. 後端（Render）**

New → Blueprint → 選擇本 repo。設定全部寫在 [render.yaml](../render.yaml)，
只需填入 `DATABASE_URL`；`SECRET_KEY` 與 `PROXY_SECRET` 由 Render 產生。

資料表在每次啟動時由 `alembic upgrade head` 建立或更新。
`main` 有新的提交且 CI 全數通過後會自動重新部署。

> 不要綁定付款方式：免費額度用完時，未綁定的帳號只會暫停服務，不會產生費用。

**3. 前端（Vercel）**

Add New → Project → 匯入本 repo，**Root Directory 設為 `frontend`**
（保留「Include files outside the root directory」，建置時需讀取 `backend/data`），
並加入環境變數：

| 變數 | 值 |
|---|---|
| `API_BASE_URL` | Render 的網址，例如 `https://mixmaster-api.onrender.com` |
| `PROXY_SECRET` | 與 Render 後台的同名變數相同 |
| `NEXT_PUBLIC_SITE_URL` | 前端網址，用於 sitemap 與分享預覽。未設定時改用 Vercel 提供的正式網域 `VERCEL_PROJECT_PRODUCTION_URL`（專案須允許存取系統環境變數；有自訂網域時取最短的一個） |

`NEXT_PUBLIC_STATIC_MODE` **不要設定**，否則會建置成展示版。
`API_BASE_URL` 於建置時寫入，變更後需重新部署才會生效。

**4. 連結展示版與完整版**

於 GitHub 的 Actions Variables 新增 `FULL_APP_URL`，並重新執行 Pages 部署。

### 部署後確認

```bash
curl https://<後端網域>/health
curl "https://<前端網域>/api/v1/recipes?limit=1"
```

接著於瀏覽器完成一次註冊 → 加入酒櫃 → 另一裝置登入，確認同步正常。

**速率限制認得使用者**：直接對後端連續送出 101 次請求並每次更換
`X-Forwarded-For`，最後一次應回傳 429。若一直是 200，
代表 `CLIENT_IP_HEADER` 與平台實際寫入的標頭不符。

### 注意事項

- **休眠**：Render 免費方案閒置 15 分鐘後停機，下次請求約需一分鐘喚醒。
  前端進站時會先送出喚醒請求；分享連結在等待期間顯示「伺服器正在啟動」，
  完成後自動載入。
- **密碼重設**：尚未接上寄信服務，重設連結只會寫進 Render 的日誌。
  對外開放註冊前必須補上，見 [KNOWN_LIMITATIONS](KNOWN_LIMITATIONS.md)。
- **推播通知**：未設定 VAPID 金鑰時自動停用。啟用方式見 `backend/.env.example`，
  並可一併補驗[實際送達](KNOWN_LIMITATIONS.md#1-推播通知的實際送達)。
- **自訂後端位置**：改用其他平台時，啟動指令與環境變數參照 `render.yaml`，
  `CLIENT_IP_HEADER` 換成該平台寫入使用者 IP 的標頭；沒有就留空。
