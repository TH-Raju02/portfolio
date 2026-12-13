import Link from 'next/link';
import { Mail, MapPin } from 'lucide-react';
import { Container } from '@/components/ui/primitives';
import { SocialIcon, PLATFORM_LABEL } from '@/components/ui/brand-icons';
import type { NavItem } from '@/components/navigation/navbar';
import type { SocialLinkItem } from '@/modules/social/social.schema';

export function Footer({
  name,
  headline,
  email,
  location,
  footerText,
  links,
  socials,
}: {
  name: string;
  headline: string;
  email: string;
  location: string;
  footerText: string;
  links: NavItem[];
  socials: SocialLinkItem[];
}) {
  const year = new Date().getFullYear();
  return (
    <footer className="relative mt-24 border-t border-line">
      <div className="pointer-events-none absolute inset-x-0 -top-px h-px bg-[linear-gradient(90deg,transparent,var(--accent),var(--accent-2),transparent)] opacity-60" />
      <Container className="grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-display text-lg font-semibold">{name}</p>
          <p className="mt-1 text-sm text-muted">{headline}</p>
          <div className="mt-5 space-y-2 text-sm text-muted">
            {email && (
              <a href={`mailto:${email}`} className="flex items-center gap-2 hover:text-fg">
                <Mail size={15} /> {email}
              </a>
            )}
            {location && (
              <p className="flex items-center gap-2">
                <MapPin size={15} /> {location}
              </p>
            )}
          </div>
        </div>
        <nav aria-label="Footer">
          <p className="mb-3 font-mono text-xs tracking-widest text-subtle uppercase">Navigate</p>
          <ul className="grid grid-cols-2 gap-2 text-sm">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-muted hover:text-fg">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {socials.length > 0 && (
          <div>
            <p className="mb-3 font-mono text-xs tracking-widest text-subtle uppercase">Connect</p>
            <ul className="flex flex-wrap gap-2">
              {socials.map((s) => (
                <li key={s._id}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer me"
                    aria-label={s.label || PLATFORM_LABEL[s.platform]}
                    className="glass grid h-10 w-10 place-items-center rounded-xl text-muted transition hover:-translate-y-0.5 hover:text-fg"
                  >
                    <SocialIcon platform={s.platform} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Container>
      <div className="border-t border-line">
        <Container className="flex flex-col items-center justify-between gap-2 py-5 text-xs text-subtle sm:flex-row">
          <p>
            © {year} {name}. {footerText}
          </p>
          <p className="font-mono">FUTURE OS · v2040</p>
        </Container>
      </div>
    </footer>
  );
}
