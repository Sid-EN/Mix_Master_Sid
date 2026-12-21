'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { ensureOffline, rememberPage } from '../lib/offline';

/**
 * GitHub Pages 的專案站台位於 /<repo>/ 之下。
 * 註冊 '/sw.js' 在該環境會 404，整個離線與推播功能都不會啟動。
 */
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

function isEnabled(): boolean {
  return (
    'serviceWorker' in navigator &&
    (process.env.NODE_ENV === 'production' ||
      process.env.NEXT_PUBLIC_ENABLE_SW === 'true')
  );
}

export default function ServiceWorkerRegistration() {
  const pathname = usePathname();
  const firstPage = useRef(true);

  useEffect(() => {
    if (!isEnabled()) return;
    if (firstPage.current) {
      firstPage.current = false;
      // Service Worker 已接管時，開啟此頁的導覽請求就已存進快取
      if (navigator.serviceWorker.controller) return;
    }
    rememberPage().catch(() => undefined);
  }, [pathname]);

  useEffect(() => {
    if (!isEnabled()) return;

    const sync = () => { ensureOffline().catch(() => undefined); };
    const onInstalled = () => { ensureOffline(true).catch(() => undefined); };
    sync();
    // 新版 Service Worker 接管後再確認一次；第一次詢問的對象可能還是舊版
    navigator.serviceWorker.addEventListener('controllerchange', sync);
    window.addEventListener('online', sync);
    window.addEventListener('appinstalled', onInstalled);

    navigator.serviceWorker
      .register(`${BASE_PATH}/sw.js`, { scope: `${BASE_PATH}/` })
      .then((registration) => {
        console.log('[SW] Registered, scope:', registration.scope);

        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (!newWorker) return;

          newWorker.addEventListener('statechange', () => {
            if (
              newWorker.state === 'activated' &&
              navigator.serviceWorker.controller
            ) {
              console.log('[SW] New version available — refresh to update.');
            }
          });
        });
      })
      .catch((error) => {
        console.error('[SW] Registration failed:', error);
      });

    return () => {
      navigator.serviceWorker.removeEventListener('controllerchange', sync);
      window.removeEventListener('online', sync);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  return null;
}
