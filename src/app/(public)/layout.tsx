import { cookies } from 'next/headers';
import Link from 'next/link';
import { SECTION_DEFAULTS } from '@/config/sections';
import { Navbar, type NavItem } from '@/components/navigation/navbar';
import { Footer } from '@/components/layout/footer';
import { FloatingWhatsApp } from '@/components/layout/floating-whatsapp';
import { PageViewTracker } from '@/components/layout/page-view-tracker';
import { AmbientBackground } from '@/components/animations/ambient-background';
import { CustomCursor } from '@/components/animations/custom-cursor';
import { LoadingScreen } from '@/components/animations/loading-screen';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import { getProfile, getSettings, getSocialLinks, isPreview } from '@/modules/content/content.service';

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [profile, settings, socials, jar, draft] = await Promise.all([
    getProfile(),
    getSettings(),
    getSocialLinks(),
    cookies(),
    isPreview(),
  ]);

  const enabled = settings.sections.filter((s) => s.enabled);
  const navItems: NavItem[] = enabled
    .filter((s) => SECTION_DEFAULTS[s.key].nav)
    .map((s) => ({ href: SECTION_DEFAULTS[s.key].path, label: s.title }));
  const footerLinks: NavItem[] = enabled
    .filter((s) => s.key !== 'hero' && s.key !== 'achievements')
    .map((s) => ({ href: SECTION_DEFAULTS[s.key].path, label: s.title }));

  const cookieTheme = jar.get('theme')?.value;
  const theme = cookieTheme === 'light' || cookieTheme === 'dark' ? cookieTheme : settings.defaultTheme;
  const showBoot = settings.loadingScreen && !jar.get('fos_booted');
  const waUrl = profile.whatsapp.floatingButton ? buildWhatsAppUrl(profile.whatsapp.number, profile.whatsapp.message) : null;

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[100] rounded-lg bg-accent px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      {showBoot && <LoadingScreen name={profile.name} />}
      <AmbientBackground />
      {settings.customCursor && <CustomCursor />}
      {draft && (
        <div className="fixed inset-x-0 bottom-0 z-[60] flex items-center justify-center gap-3 bg-warning px-4 py-2 text-sm font-medium text-black">
          Preview mode — drafts are visible.
          <Link href="/admin/dashboard" className="underline">
            Back to dashboard
          </Link>
        </div>
      )}
      <Navbar items={navItems} brand={profile.name} initials={initialsOf(profile.name) || 'OS'} theme={theme} />
      <main id="main" className="relative">
        {children}
      </main>
      <Footer
        name={profile.name}
        headline={profile.headline}
        email={profile.email}
        location={profile.location}
        footerText={settings.footerText}
        links={footerLinks}
        socials={socials}
      />
      {waUrl && <FloatingWhatsApp href={waUrl} />}
      <PageViewTracker />
    </>
  );
}
