import { BootCookie } from './boot-cookie';

const BOOT_LINES = ['initialising identity core', 'loading experience matrix', 'calibrating holographic display', 'ready'];

/**
 * First-visit "boot" overlay. Rendered by the server only when the session cookie is absent,
 * dismissed purely with CSS (works before/without hydration), never intercepts input,
 * and hidden entirely for reduced-motion users.
 */
export function LoadingScreen({ name }: { name: string }) {
  return (
    <div role="presentation" aria-hidden className="boot-overlay fixed inset-0 z-[90] grid place-items-center bg-bg">
      <BootCookie />
      <div className="w-72">
        <p className="font-display text-2xl font-semibold">
          <span className="text-gradient">{name}</span>
        </p>
        <p className="mt-1 font-mono text-[11px] tracking-[0.3em] text-subtle uppercase">Future OS · 2040</p>
        <div className="mt-6 h-px w-full overflow-hidden bg-line">
          <div className="boot-bar h-full bg-[linear-gradient(90deg,var(--cyan),var(--accent),var(--accent-2))]" />
        </div>
        <div className="relative mt-3 h-4 font-mono text-xs text-muted">
          {BOOT_LINES.map((l, i) => (
            <p key={l} className="boot-line absolute inset-0" style={{ animationDelay: `${i * 0.26}s` }}>
              <span className="text-cyan">›</span> {l}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
