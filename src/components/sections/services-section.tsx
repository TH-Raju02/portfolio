import { Check } from 'lucide-react';
import { GlassCard } from '@/components/ui/primitives';
import { DynamicIcon } from '@/components/ui/icon';
import { Reveal } from '@/components/animations/reveal';
import type { ServiceItem } from '@/modules/services/service.schema';

export function ServicesGrid({ items }: { items: ServiceItem[] }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((s, i) => (
        <Reveal key={s._id} as="li" delay={(i % 3) * 0.06}>
          <GlassCard className="group h-full p-7 transition-transform duration-500 hover:-translate-y-1">
            <span className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-[linear-gradient(135deg,var(--cyan),var(--accent),var(--accent-2))] text-white shadow-[0_10px_30px_-10px_var(--accent)] transition-transform duration-500 group-hover:rotate-6">
              <DynamicIcon name={s.icon} size={22} />
            </span>
            <h3 className="font-display text-lg font-semibold">{s.title}</h3>
            {s.description && <p className="mt-2 text-sm leading-relaxed text-muted">{s.description}</p>}
            {s.features.length > 0 && (
              <ul className="mt-4 space-y-1.5 text-sm">
                {s.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-fg/85">
                    <Check size={15} className="mt-0.5 shrink-0 text-success" aria-hidden /> {f}
                  </li>
                ))}
              </ul>
            )}
          </GlassCard>
        </Reveal>
      ))}
    </ul>
  );
}
