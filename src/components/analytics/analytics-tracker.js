
'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

const EXCLUDED_PREFIXES = [
  '/dashboard',
  '/api',
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
];

export default function AnalyticsTracker() {
  const pathname = usePathname();
  const lastTrackedPath = useRef(null);

  useEffect(() => {
    if (!pathname) return;

    const isExcluded = EXCLUDED_PREFIXES.some(
      (prefix) =>
        pathname === prefix ||
        pathname.startsWith(`${prefix}/`)
    );

    if (isExcluded) return;

    // Hindari pencatatan berulang untuk path yang sama
    // selama komponen masih terpasang.
    if (lastTrackedPath.current === pathname) return;

    lastTrackedPath.current = pathname;

    fetch('/api/analytics', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'same-origin',
      keepalive: true,
      body: JSON.stringify({
        pagePath: pathname,
      }),
    }).catch((error) => {
      console.error('Gagal mengirim analytics:', error);
    });
  }, [pathname]);

  return null;
}
