import { ArrowRight, Download, MapPin, MessageSquare } from 'lucide-react';
import { HeroVisual } from './hero-visual';
import { LinkButton } from '@/components/ui/button';
import { Badge, Container, StatusDot } from '@/components/ui/primitives';
import { PLATFORM_LABEL, SocialIcon } from '@/components/ui/brand-icons';
import type { Profile } from '@/modules/profile/profile.schema';
import type { Settings } from '@/modules/settings/settings.schema';
import type { SocialLinkItem } from '@/modules/social/social.schema';

const AVAILABILITY_LABEL = {
  available: 'Available for new opportunities',
  open: 'Open to conversations',
  busy: 'Currently fully booked',
  unavailable: 'Not available',
} as const;

export function HeroSection({
  profile,
  settings,
  socials,
  hasResume,
}: {
  profile: Profile;
  settings: Settings;
  socials: SocialLinkItem[];
  hasResume: boolean;
}) {
  const [first, ...rest] = profile.name.split(' ');
  const avatar = profile.avatar?.url ? profile.avatar : { url: '/images/profile.jpg', width: 480, height: 600 };

  return (
    <section aria-labelledby="hero-title" className="relative flex min-h-[100svh] items-center pt-28 pb-16 lg:pt-24">
      <Container className="grid items-center gap-14 lg:grid-cols-[1.1fr_1fr] lg:gap-10">
        <div className="order-2 lg:order-1">
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <Badge className="gap-2 py-1 pr-3 pl-2.5">
              <StatusDot status={profile.availability.status} />
              {profile.availability.label || AVAILABILITY_LABEL[profile.availability.status]}
            </Badge>
            {profile.location && (
              <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                <MapPin size={13} /> {profile.location}
              </span>
            )}
          </div>

          <p className="mb-3 font-mono text-xs tracking-[0.3em] text-cyan uppercase">Hello, I&apos;m</p>
          <h1 id="hero-title" className="text-4xl leading-[1.05] font-bold text-balance sm:text-6xl xl:text-7xl">
            {first} <span className="text-gradient animate-gradient-pan">{rest.join(' ')}</span>
          </h1>
          <p className="mt-5 font-display text-xl font-medium text-fg/90 sm:text-2xl">{profile.headline}</p>
          {profile.currentStatus && (
            <p className="mt-3 flex items-center gap-2 text-sm text-muted">
              <span className="h-px w-6 bg-[linear-gradient(90deg,var(--cyan),transparent)]" />
              {profile.currentStatus}
            </p>
          )}
          {profile.intro && <p className="mt-6 max-w-xl text-base leading-relaxed text-pretty text-muted sm:text-lg">{profile.intro}</p>}

          {profile.keySkills.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Key skills">
              {profile.keySkills.map((s) => (
                <li key={s}>
                  <Badge tone="muted" className="font-mono text-[11px]">
                    {s}
                  </Badge>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-9 flex flex-wrap gap-3">
            <LinkButton href="/projects" size="lg">
              Explore my work <ArrowRight size={18} />
            </LinkButton>
            <LinkButton href="/contact" variant="secondary" size="lg">
              <MessageSquare size={18} /> Contact me
            </LinkButton>
            {hasResume && (
              <LinkButton href="/api/resume?download=1" variant="outline" size="lg" download>
                <Download size={18} /> Resume
              </LinkButton>
            )}
          </div>

          {socials.length > 0 && (
            <ul className="mt-8 flex items-center gap-2" aria-label="Social profiles">
              {socials.map((s) => (
                <li key={s._id}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer me"
                    aria-label={s.label || PLATFORM_LABEL[s.platform]}
                    className="grid h-10 w-10 place-items-center rounded-xl text-muted transition hover:-translate-y-0.5 hover:bg-surface hover:text-fg"
                  >
                    <SocialIcon platform={s.platform} />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="order-1 lg:order-2">
          <HeroVisual
            src={avatar.url}
            width={avatar.width || 480}
            height={avatar.height || 600}
            alt={`Portrait of ${profile.name}`}
            effects={settings.heroEffects}
            accent={settings.accentColor}
            accent2={settings.secondaryColor}
          />
        </div>
      </Container>
    </section>
  );
}
