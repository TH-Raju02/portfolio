import { Mail, MapPin, Phone } from 'lucide-react';
import { ContactForm } from '@/components/forms/contact-form';
import { LinkButton } from '@/components/ui/button';
import { Container, GlassCard, SectionHeading, StatusDot } from '@/components/ui/primitives';
import { PLATFORM_LABEL, SocialIcon, WhatsappIcon } from '@/components/ui/brand-icons';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import type { Profile } from '@/modules/profile/profile.schema';
import type { SocialLinkItem } from '@/modules/social/social.schema';

const AVAILABILITY_TEXT = {
  available: 'Available for new opportunities',
  open: 'Open to conversations and collaborations',
  busy: 'Currently busy — replies may take a little longer',
  unavailable: 'Not taking new work at the moment',
} as const;

export function ContactSection({
  profile,
  socials,
  title,
  index,
  asPage,
}: {
  profile: Profile;
  socials: SocialLinkItem[];
  title: string;
  index?: number;
  asPage?: boolean;
}) {
  const wa = buildWhatsAppUrl(profile.whatsapp.number, profile.whatsapp.message);
  return (
    <section id="contact" aria-labelledby="contact-title" className="py-24">
      <Container>
        <SectionHeading
          as={asPage ? 'h1' : 'h2'}
          index={index}
          eyebrow={title}
          title={
            <span id="contact-title">
              Let&apos;s build something <span className="text-gradient">remarkable</span>
            </span>
          }
          description="Have a project, a role or an idea in mind? Send a message — or reach me instantly on WhatsApp."
        />
        <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
          <div className="grid content-start gap-5">
            <GlassCard className="p-6">
              <p className="flex items-center gap-2.5 text-sm">
                <StatusDot status={profile.availability.status} />
                <span className="font-medium">{profile.availability.label || AVAILABILITY_TEXT[profile.availability.status]}</span>
              </p>
              <ul className="mt-6 space-y-4 text-sm">
                {profile.email && (
                  <li>
                    <a href={`mailto:${profile.email}`} className="flex items-center gap-3 text-muted hover:text-fg">
                      <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent/10 text-accent">
                        <Mail size={18} aria-hidden />
                      </span>
                      <span className="break-all">{profile.email}</span>
                    </a>
                  </li>
                )}
                {profile.phone && (
                  <li>
                    <a href={`tel:${profile.phone.replace(/[^\d+]/g, '')}`} className="flex items-center gap-3 text-muted hover:text-fg">
                      <span className="grid h-10 w-10 place-items-center rounded-xl bg-cyan/10 text-cyan">
                        <Phone size={18} aria-hidden />
                      </span>
                      {profile.phone}
                    </a>
                  </li>
                )}
                {profile.location && (
                  <li className="flex items-center gap-3 text-muted">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent-2/10 text-accent-2">
                      <MapPin size={18} aria-hidden />
                    </span>
                    {profile.location}
                  </li>
                )}
              </ul>
              {wa && (
                <LinkButton href={wa} variant="whatsapp" size="lg" className="mt-6 w-full">
                  <WhatsappIcon size={20} /> Chat on WhatsApp
                </LinkButton>
              )}
            </GlassCard>
            {socials.length > 0 && (
              <GlassCard className="p-6">
                <p className="mb-4 font-mono text-xs tracking-widest text-subtle uppercase">Elsewhere</p>
                <ul className="grid grid-cols-2 gap-2">
                  {socials.map((s) => (
                    <li key={s._id}>
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer me"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-muted transition hover:bg-surface-strong hover:text-fg"
                      >
                        <SocialIcon platform={s.platform} />
                        {s.label || PLATFORM_LABEL[s.platform]}
                      </a>
                    </li>
                  ))}
                </ul>
              </GlassCard>
            )}
          </div>
          <GlassCard className="relative p-6 sm:p-8">
            <ContactForm />
          </GlassCard>
        </div>
      </Container>
    </section>
  );
}
