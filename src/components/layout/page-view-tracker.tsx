'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/** Sends one cookie-less page-view beacon per route change. Honours Do Not Track / Global Privacy Control. */
export function PageViewTracker() {
  const pathname = usePathname();
  useEffect(() => {
    const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
    if (nav.doNotTrack === '1' || nav.globalPrivacyControl) return;
    const body = JSON.stringify({ path: pathname });
    try {
      if (!navigator.sendBeacon?.('/api/analytics', new Blob([body], { type: 'application/json' }))) {
        void fetch('/api/analytics', { method: 'POST', body, keepalive: true, headers: { 'content-type': 'application/json' } });
      }
    } catch {
      /* ignore */
    }
  }, [pathname]);
  return null;
}
