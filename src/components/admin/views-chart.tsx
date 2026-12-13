'use client';

import { useState } from 'react';

type Point = { day: string; views: number };

const fmtDay = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

/**
 * Single-series daily bar chart (no legend needed): one hue, bars anchored to the baseline
 * with 4px rounded tops and 2px gaps, recessive axis, per-bar hover/focus tooltip and a table view.
 */
export function ViewsChart({ series }: { series: Point[] }) {
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(1, ...series.map((p) => p.views));
  const H = 140;
  const total = series.reduce((s, p) => s + p.views, 0);

  return (
    <figure>
      <div className="relative">
        <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-between font-mono text-[10px] text-subtle" aria-hidden>
          <span>{max}</span>
        </div>
        <div
          className="relative flex h-[160px] items-end gap-[2px] border-b border-line pt-5"
          role="img"
          aria-label={`Page views over the last ${series.length} days: ${total} in total, peak ${max} per day.`}
          onMouseLeave={() => setActive(null)}
        >
          {series.map((p, i) => {
            const h = p.views ? Math.max(3, (p.views / max) * H) : 0;
            return (
              <button
                key={p.day}
                type="button"
                className="group relative flex h-full flex-1 items-end focus:outline-none"
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                aria-label={`${fmtDay(p.day)}: ${p.views} views`}
              >
                <span
                  className={`block w-full rounded-t-[4px] transition-colors ${active === i ? 'bg-cyan' : 'bg-accent'}`}
                  style={{ height: h }}
                />
              </button>
            );
          })}
          {active !== null && series[active] && (
            <div
              className="glass-strong pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-lg px-2.5 py-1.5 text-xs shadow-card"
              style={{ left: `${((active + 0.5) / series.length) * 100}%` }}
            >
              <span className="text-muted">{fmtDay(series[active].day)}</span>{' '}
              <span className="font-semibold text-fg tabular-nums">{series[active].views}</span>
            </div>
          )}
        </div>
        <div className="mt-1.5 flex justify-between font-mono text-[10px] text-subtle" aria-hidden>
          <span>{series[0] && fmtDay(series[0].day)}</span>
          <span>{series.at(-1) && fmtDay(series.at(-1)!.day)}</span>
        </div>
      </div>
      <details className="mt-3 text-xs text-muted">
        <summary className="cursor-pointer">Show data table</summary>
        <table className="mt-2 w-full text-left">
          <thead>
            <tr className="text-subtle">
              <th className="py-1 font-medium">Day</th>
              <th className="py-1 text-right font-medium">Views</th>
            </tr>
          </thead>
          <tbody>
            {series.map((p) => (
              <tr key={p.day} className="border-t border-line">
                <td className="py-1">{fmtDay(p.day)}</td>
                <td className="py-1 text-right tabular-nums">{p.views}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
