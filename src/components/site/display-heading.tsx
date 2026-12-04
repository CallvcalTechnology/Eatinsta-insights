import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * The public pages' headings, one style per level, so the hero, the sections and /privacy cannot
 * drift apart. Anek Latin, semi-condensed (`.font-display`); balanced lines. The sizes were set by
 * rendering at 360 and 1440 px (a little larger than design §6.2's first figures).
 */
const SIZE = {
  1: 'text-[42px] leading-[44px] sm:text-[56px] sm:leading-[58px] lg:text-[64px] lg:leading-[66px]',
  2: 'text-[30px] leading-[33px] sm:text-[40px] sm:leading-[44px]',
} as const;

export function DisplayHeading({ level, id, children }: { level: 1 | 2; id: string; children: ReactNode }) {
  const Tag = level === 1 ? 'h1' : 'h2';
  return (
    <Tag id={id} className={cn('font-display text-balance text-fg', SIZE[level])}>
      {children}
    </Tag>
  );
}
