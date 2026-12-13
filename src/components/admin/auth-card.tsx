import { ShieldCheck } from 'lucide-react';
import { AmbientBackground } from '@/components/animations/ambient-background';

export function AuthCard({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-12">
      <AmbientBackground />
      <div className="glass-strong gradient-border w-full max-w-md rounded-3xl p-7 shadow-card sm:p-9">
        <div className="mb-7 text-center">
          <span className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-[linear-gradient(135deg,var(--cyan),var(--accent),var(--accent-2))] text-white">
            <ShieldCheck size={22} />
          </span>
          <h1 className="font-display text-2xl font-semibold">{title}</h1>
          <p className="mt-1 text-sm text-muted">{description}</p>
        </div>
        {children}
      </div>
    </main>
  );
}
