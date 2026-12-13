import type { Metadata, Viewport } from 'next';
import { cookies } from 'next/headers';
import { Inter, JetBrains_Mono, Space_Grotesk } from 'next/font/google';
import { env } from '@/lib/env';
import { getProfile, getSettings } from '@/modules/content/content.service';
import '@/styles/globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk', display: 'swap' });
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains', display: 'swap' });

export async function generateMetadata(): Promise<Metadata> {
  const [settings, profile] = await Promise.all([getSettings(), getProfile()]);
  const title = settings.siteTitle || profile.name;
  const description = settings.seoDescription || profile.intro || profile.headline;
  const ogImage = settings.ogImage?.url || profile.avatar?.url;
  return {
    metadataBase: new URL(env().SITE_URL),
    title: { default: title, template: `%s · ${profile.name}` },
    description,
    keywords: settings.keywords,
    authors: [{ name: profile.name }],
    creator: profile.name,
    applicationName: title,
    alternates: { canonical: '/' },
    openGraph: {
      type: 'profile',
      siteName: title,
      title,
      description,
      url: '/',
      ...(ogImage ? { images: [{ url: ogImage, alt: profile.name }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
    icons: settings.favicon?.url ? { icon: settings.favicon.url } : undefined,
    robots: { index: true, follow: true },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#03050c' },
    { media: '(prefers-color-scheme: light)', color: '#f5f7fc' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [settings, jar] = await Promise.all([getSettings(), cookies()]);
  const cookieTheme = jar.get('theme')?.value;
  const theme = cookieTheme === 'light' || cookieTheme === 'dark' ? cookieTheme : settings.defaultTheme;

  // Colours are validated as #RRGGBB by the settings schema before they reach this style attribute.
  const style = { '--accent': settings.accentColor, '--accent-2': settings.secondaryColor } as React.CSSProperties;

  return (
    <html
      lang="en"
      className={`${theme} ${inter.variable} ${spaceGrotesk.variable} ${jetbrains.variable}`}
      style={style}
      suppressHydrationWarning
    >
      <body className="min-h-dvh bg-bg text-fg antialiased">{children}</body>
    </html>
  );
}
