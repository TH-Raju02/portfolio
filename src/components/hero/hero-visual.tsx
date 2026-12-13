'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { Component, useCallback, useState, useSyncExternalStore, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

const HeroScene = dynamic(() => import('@/components/three/hero-scene'), { ssr: false });

/** True when WebGL is available, motion is allowed and the device is not very low-powered. */
function canRender3D(): boolean {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return false;
  if ((nav.hardwareConcurrency ?? 8) <= 2 || (nav.deviceMemory ?? 8) <= 2) return false;
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') ?? c.getContext('webgl'));
  } catch {
    return false;
  }
}

let capability: boolean | null = null;
const subscribe = () => () => {};
const getSnapshot = () => (capability ??= canRender3D());
const getServerSnapshot = () => false;

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * The static portrait renders on the server (fast LCP, no-WebGL fallback).
 * On capable devices the 3D scene loads lazily and cross-fades in once its texture is ready.
 */
export function HeroVisual({
  src,
  width,
  height,
  alt,
  effects,
  accent,
  accent2,
}: {
  src: string;
  width: number;
  height: number;
  alt: string;
  effects: boolean;
  accent: string;
  accent2: string;
}) {
  const supported = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const use3D = effects && supported;
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const aspect = width && height ? width / height : 0.8;
  const textureSrc = src.startsWith('/_next') ? src : `/_next/image?url=${encodeURIComponent(src)}&w=1080&q=90`;

  return (
    <div className="relative mx-auto aspect-[4/5] w-full max-w-[460px] lg:max-w-[520px]">
      {/* Static portrait: always rendered first; hidden once the 3D scene has drawn. */}
      <div
        className={cn(
          'absolute inset-[11%] transition-opacity duration-700',
          use3D && ready ? 'opacity-0' : 'opacity-100',
        )}
      >
        <div className="gradient-border relative h-full w-full rounded-[1.6rem] p-[3px] shadow-[0_0_80px_-20px_var(--accent)]">
          <div className="relative h-full w-full overflow-hidden rounded-[1.45rem] bg-elevated">
            <Image
              src={src}
              alt={alt}
              fill
              priority
              fetchPriority="high"
              sizes="(max-width: 1024px) 80vw, 420px"
              className="object-cover"
            />
            <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-1/3 animate-scan bg-[linear-gradient(180deg,transparent,color-mix(in_oklab,var(--cyan)_10%,transparent),transparent)]" />
          </div>
        </div>
        <div aria-hidden className="absolute -inset-[14%] -z-10 animate-spin-slow rounded-full border border-dashed border-line-strong" />
      </div>

      {use3D && (
        <div className={cn('absolute inset-0 transition-opacity duration-1000', ready ? 'opacity-100' : 'opacity-0')}>
          <SceneBoundary>
            <HeroScene src={textureSrc} aspect={aspect} onReady={onReady} accent={accent} accent2={accent2} />
          </SceneBoundary>
        </div>
      )}

      {/* HUD chrome (DOM, decorative) */}
      <div aria-hidden className="pointer-events-none absolute inset-0 font-mono text-[10px] tracking-[0.2em] text-cyan/80 uppercase">
        <span className="absolute top-[4%] left-[2%] rounded-md border border-cyan/25 bg-bg/40 px-2 py-1 backdrop-blur">ID · verified</span>
        <span className="absolute right-[2%] bottom-[5%] rounded-md border border-accent-2/30 bg-bg/40 px-2 py-1 text-accent-2 backdrop-blur">
          sys · online
        </span>
        <svg className="absolute inset-[6%] h-[88%] w-[88%] text-cyan/50" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="0.4">
          <path d="M0 10V0h10M90 0h10v10M100 90v10H90M10 100H0V90" />
        </svg>
      </div>
    </div>
  );
}
