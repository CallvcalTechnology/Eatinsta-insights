import type { CSSProperties } from 'react';
import { hourLabel } from '@/lib/analytics/format';
import { SITE_HOST } from '@/lib/site/site-url';
import { PlayWhenVisible } from '../play-when-visible';

/**
 * Eatinsta Insights, drawn (EATINSTA_BUSINESS_SITE_DESIGN §8.3): one sample day's sales by hour,
 * the bars Insights itself draws, in its violet (var(--primary), as bar-chart.tsx). Marks follow
 * the dataviz specs: columns no wider than 24 units, 4-unit rounded tops square at the baseline, a
 * hairline baseline, text in text inks. It is a picture of the product, not a chart to explore, so
 * it has no hover layer; the caption carries the figures. The bars grow once, left to right.
 */
const HOURS = [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23];
const SALES = [400, 1400, 2900, 2500, 900, 500, 600, 900, 1900, 3100, 2600, 1000, 260];
const TICKS = [12, 18, 23];

const W = 320;
const PLOT_H = 96;
const SLOT = W / HOURS.length;
const BAR = 14;
const MAX = Math.max(...SALES);

/** A column with a 4-unit rounded top, square at the baseline. */
function column(x: number, height: number): string {
  const r = Math.min(4, height / 2, BAR / 2);
  const top = PLOT_H - height;
  return `M${x} ${PLOT_H} V${top + r} Q${x} ${top} ${x + r} ${top} H${x + BAR - r} Q${x + BAR} ${top} ${x + BAR} ${top + r} V${PLOT_H} Z`;
}

const TILES = [
  { label: 'Net sales', value: '₹18,960' },
  { label: 'Bills', value: '52' },
  { label: 'Average bill', value: '₹365' },
];

export function SalesPreview() {
  return (
    <figure aria-labelledby="sales-caption" className="mx-auto w-full max-w-[30rem]">
      <figcaption id="sales-caption" className="sr-only">
        Eatinsta Insights showing sales by hour for a sample day, with a lunch peak at 1 PM and a dinner peak at 8 PM: net
        sales ₹18,960 over 52 bills, data up to 23:40.
      </figcaption>
      <div className="window" aria-hidden="true">
        <div className="window-bar">
          <span className="window-address">{SITE_HOST}</span>
        </div>
        <div className="p-5">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-[14px] font-semibold text-fg">Your restaurant</p>
            <p className="text-[12px] text-fg-muted">Data up to 23:40</p>
          </div>
          <dl className="mt-4 grid grid-cols-3 gap-3">
            {TILES.map((tile) => (
              <div key={tile.label} className="window-tile">
                <dt className="text-[11px] text-fg-muted">{tile.label}</dt>
                <dd className="mt-1 text-[18px] font-semibold tabular-nums text-fg">{tile.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 text-[12px] font-semibold text-fg">Sales by hour</p>
          <PlayWhenVisible className="mt-2">
            <svg viewBox={`0 0 ${W} ${PLOT_H + 1}`} className="block w-full">
              {SALES.map((value, i) => (
                <path
                  key={HOURS[i]}
                  className="sales-bar"
                  style={{ '--i': i } as CSSProperties}
                  d={column(i * SLOT + (SLOT - BAR) / 2, (value / MAX) * (PLOT_H - 6))}
                />
              ))}
              <line x1="0" y1={PLOT_H + 0.5} x2={W} y2={PLOT_H + 0.5} className="sales-baseline" />
            </svg>
            <div className="relative mt-1.5 h-4">
              {TICKS.map((hour) => (
                <span
                  key={hour}
                  className="absolute top-0 -translate-x-1/2 whitespace-nowrap text-[11px] text-fg-muted"
                  style={{ left: `${((HOURS.indexOf(hour) * SLOT + SLOT / 2) / W) * 100}%` }}
                >
                  {hourLabel(hour)}
                </span>
              ))}
            </div>
          </PlayWhenVisible>
        </div>
      </div>
    </figure>
  );
}
