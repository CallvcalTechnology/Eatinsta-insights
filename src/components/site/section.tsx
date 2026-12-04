import type { ReactNode } from 'react';
import { DisplayHeading } from './display-heading';

/**
 * The one frame every public section uses (EATINSTA_BUSINESS_SITE_DESIGN §6.3): the words in a
 * left column that keeps the same edge down the whole page, and the section's drawing to their
 * right on wide screens. Sections are separated by space alone, never by rules or cards. A page
 * whose only section is the page itself (/privacy) uses it with `level={1}`.
 */
export function Section({
  id,
  title,
  children,
  figure,
  level = 2,
}: {
  id: string;
  title: string;
  children: ReactNode;
  figure?: ReactNode;
  level?: 1 | 2;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="site-wrap grid scroll-mt-6 gap-10 py-16 sm:py-24 lg:grid-cols-[minmax(0,34rem)_minmax(0,1fr)] lg:gap-16"
    >
      <div>
        <DisplayHeading level={level} id={`${id}-title`}>
          {title}
        </DisplayHeading>
        <div className="mt-5 space-y-4 text-[17px] leading-[27px] text-fg">{children}</div>
      </div>
      {figure ? <div className="min-w-0 lg:pt-2">{figure}</div> : null}
    </section>
  );
}
