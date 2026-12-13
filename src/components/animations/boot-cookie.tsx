'use client';

import { useEffect } from 'react';

/** Marks the boot animation as seen for this browser session (session cookie, no personal data). */
export function BootCookie() {
  useEffect(() => {
    document.cookie = 'fos_booted=1; Path=/; SameSite=Lax';
  }, []);
  return null;
}
