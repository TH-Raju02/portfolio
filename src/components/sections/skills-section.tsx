import {
  Boxes,
  Brain,
  Briefcase,
  Code2,
  Database,
  Layers,
  MessageSquare,
  Server,
  Sparkles,
  Users,
  Workflow,
  type LucideIcon,
} from 'lucide-react';
import { GlassCard } from '@/components/ui/primitives';
import { Reveal } from '@/components/animations/reveal';
import { SKILL_CATEGORIES, type SkillItem } from '@/modules/skills/skill.schema';

const CATEGORY_ICON: Record<(typeof SKILL_CATEGORIES)[number], LucideIcon> = {
  'Frontend Development': Code2,
  'Backend Development': Server,
  'Full-Stack Development': Layers,
  'Database Management': Database,
  'Software Architecture': Boxes,
  'Project Management': Workflow,
  'Team Leadership': Users,
  'Business Operations': Briefcase,
  Communication: MessageSquare,
  'Problem Solving': Brain,
  Other: Sparkles,
};

const PROFICIENCY_WIDTH = { '': 0, Familiar: 35, Intermediate: 60, Advanced: 82, Expert: 100 } as const;

export function SkillsGrid({ items }: { items: SkillItem[] }) {
  const groups = SKILL_CATEGORIES.map((cat) => ({ cat, skills: items.filter((s) => s.category === cat) })).filter(
    (g) => g.skills.length,
  );

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {groups.map(({ cat, skills }, i) => {
        const Icon = CATEGORY_ICON[cat];
        return (
          <Reveal key={cat} delay={(i % 3) * 0.06}>
            <GlassCard className="group h-full p-6">
              <h3 className="mb-5 flex items-center gap-3 font-display text-base font-semibold">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-[linear-gradient(135deg,color-mix(in_oklab,var(--accent)_25%,transparent),color-mix(in_oklab,var(--accent-2)_25%,transparent))] text-fg transition-transform group-hover:scale-110">
                  <Icon size={18} aria-hidden />
                </span>
                {cat}
              </h3>
              <ul className="space-y-3">
                {skills.map((s) => (
                  <li key={s._id}>
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="font-medium text-fg/90">{s.name}</span>
                      {s.proficiency && <span className="font-mono text-[11px] text-subtle">{s.proficiency}</span>}
                    </div>
                    {s.proficiency && (
                      <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-line" aria-hidden>
                        <div
                          className="h-full rounded-full bg-[linear-gradient(90deg,var(--cyan),var(--accent),var(--accent-2))]"
                          style={{ width: `${PROFICIENCY_WIDTH[s.proficiency]}%` }}
                        />
                      </div>
                    )}
                    {s.note && <p className="mt-1 text-xs text-subtle">{s.note}</p>}
                  </li>
                ))}
              </ul>
            </GlassCard>
          </Reveal>
        );
      })}
    </div>
  );
}
