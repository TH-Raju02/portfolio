'use client';

import { useEffect, useRef } from 'react';

/**
 * Fixed ambient layer: gradient light fields, a perspective grid, drifting particles (2D canvas,
 * capped count, paused when the tab is hidden) and a soft glow that follows the pointer.
 */
export function AmbientBackground() {
  const glowRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const glow = glowRef.current;
    let raf = 0;
    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 3;
    let x = tx;
    let y = ty;

    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
    };

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    type Particle = { x: number; y: number; vx: number; vy: number; r: number; a: number };
    let particles: Particle[] = [];

    const resize = () => {
      if (!canvas || !ctx) return;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(70, Math.floor((window.innerWidth * window.innerHeight) / 26000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.15,
        vy: (Math.random() - 0.5) * 0.15 - 0.05,
        r: Math.random() * 1.4 + 0.3,
        a: Math.random() * 0.5 + 0.15,
      }));
    };

    const draw = () => {
      if (ctx && canvas) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        const color = getComputedStyle(document.documentElement).getPropertyValue('--cyan').trim() || '#22d3ee';
        ctx.fillStyle = color;
        for (const p of particles) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -5) p.y = window.innerHeight + 5;
          if (p.x < -5) p.x = window.innerWidth + 5;
          if (p.x > window.innerWidth + 5) p.x = -5;
          ctx.globalAlpha = p.a;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      if (glow) glow.style.transform = `translate3d(${x - 300}px, ${y - 300}px, 0)`;
      raf = requestAnimationFrame(draw);
    };

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(draw);
    };

    resize();
    if (reduced) {
      draw();
      cancelAnimationFrame(raf);
      return;
    }
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -top-1/3 -left-1/4 h-[70vh] w-[70vw] rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--accent)_22%,transparent),transparent_65%)] blur-3xl" />
      <div className="absolute -right-1/4 top-1/4 h-[60vh] w-[60vw] rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--accent-2)_18%,transparent),transparent_65%)] blur-3xl" />
      <div className="absolute bottom-0 left-1/4 h-[40vh] w-[50vw] rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--cyan)_10%,transparent),transparent_70%)] blur-3xl" />
      <div className="grid-bg absolute inset-0 opacity-60" />
      <canvas ref={canvasRef} className="absolute inset-0 opacity-70" />
      <div
        ref={glowRef}
        className="absolute top-0 left-0 hidden h-[600px] w-[600px] rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--accent)_14%,transparent),transparent_60%)] will-change-transform md:block"
      />
      <div className="noise absolute inset-0 opacity-40" />
    </div>
  );
}
