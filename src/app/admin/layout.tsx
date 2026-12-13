import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { default: 'Admin', template: '%s · Admin' },
  robots: { index: false, follow: false, nocache: true },
  referrer: 'no-referrer',
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="relative min-h-dvh">{children}</div>;
}
