import {
  BarChart3,
  Briefcase,
  Code2,
  Compass,
  Cpu,
  Database,
  GitBranch,
  Globe,
  Layers,
  LayoutTemplate,
  MessageSquare,
  Rocket,
  Server,
  Shield,
  Sparkles,
  Users,
  type LucideProps,
} from 'lucide-react';
import type { IconKey } from '@/constants/icons';

const ICONS: Record<IconKey, React.ComponentType<LucideProps>> = {
  code: Code2,
  layers: Layers,
  server: Server,
  database: Database,
  layout: LayoutTemplate,
  'git-branch': GitBranch,
  users: Users,
  briefcase: Briefcase,
  compass: Compass,
  shield: Shield,
  rocket: Rocket,
  cpu: Cpu,
  message: MessageSquare,
  chart: BarChart3,
  sparkles: Sparkles,
  globe: Globe,
};

/** Renders an allow-listed icon key. Unknown keys fall back to a neutral icon. */
export function DynamicIcon({ name, ...props }: LucideProps & { name: string }) {
  const Icon = ICONS[name as IconKey] ?? Sparkles;
  return <Icon aria-hidden {...props} />;
}
