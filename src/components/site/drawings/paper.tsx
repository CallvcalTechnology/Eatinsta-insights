import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Thermal paper: the one surface every printed drawing on the landing page uses (the bill, the
 * KOTs, the data receipt). Monospace, tabular figures and a torn top edge, the way a counter
 * printer leaves a bill when the one before it is torn off.
 */

const TEETH = 22;

/** A clip-path with a saw-tooth top edge, in percentages, so it fits any paper width. */
const TORN_TOP = (() => {
  const points = ['0 7px'];
  for (let i = 0; i < TEETH; i += 1) {
    points.push(`${(((i + 0.5) / TEETH) * 100).toFixed(3)}% 0`, `${(((i + 1) / TEETH) * 100).toFixed(3)}% 7px`);
  }
  points.push('100% 100%', '0 100%');
  return `polygon(${points.join(', ')})`;
})();

/**
 * The sheet (white, torn, with its shadow) is a layer behind the words rather than their box, so
 * a note can sit outside the paper without being clipped by the torn edge. The shadow sits on a
 * wrapper because a clip-path would cut away a shadow drawn on the sheet itself.
 */
export function Paper({
  children,
  className,
  ...rest
}: { children: ReactNode; className?: string } & HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...rest} className={cn('paper', className)}>
      <div className="paper-shadow" aria-hidden="true">
        <div className="paper-sheet" style={{ clipPath: TORN_TOP }} />
      </div>
      {children}
    </div>
  );
}

/** The dashed line a receipt prints between its parts. */
export function PrintRule() {
  return <hr className="paper-rule" />;
}

/** One printed line: words on the left, a figure on the right. */
export function PrintRow({ label, value, strong }: { label: ReactNode; value?: ReactNode; strong?: boolean }) {
  return (
    <div data-line="" className={cn('flex items-baseline justify-between gap-3', strong && 'paper-strong')}>
      <span className="min-w-0">{label}</span>
      {value === undefined ? null : <span className="shrink-0 text-right">{value}</span>}
    </div>
  );
}

/** A centred printed line: the restaurant's name, its numbers, the closing line. */
export function PrintCentre({ children, strong }: { children: ReactNode; strong?: boolean }) {
  return <p className={cn('text-center', strong && 'paper-strong')}>{children}</p>;
}

/** The top of a thermal printer, with the slot the paper comes out of. Drawn, so hidden from readers. */
export function PrinterSlot({ small }: { small?: boolean }) {
  return <div aria-hidden="true" className={cn('printer', small && 'printer--small')} />;
}
