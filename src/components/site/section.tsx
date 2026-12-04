import type { ReactNode } from 'react';

/**
 * The one frame every landing section uses (EATINSTA_BUSINESS_SITE_DESIGN §6.3): the words in a
 * left column that keeps the same edge down the whole page, and the section's drawing to their
 * right on wide screens. Sections are separated by space alone, never by rules or cards.
 */
export function Section({
  id,
  title,
  children,
  figure,
}: {
  id: string;
  title: string;
  children: ReactNode;
  figure?: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="site-wrap grid scroll-mt-6 gap-10 py-16 sm:py-24 lg:grid-cols-[minmax(0,34rem)_minmax(0,1fr)] lg:gap-16"
    >
      <div>
        <h2
          id={`${id}-title`}
          className="font-display text-balance text-[30px] leading-[33px] text-fg sm:text-[40px] sm:leading-[44px]"
        >
          {title}
        </h2>
        <div className="mt-5 space-y-4 text-[17px] leading-[27px] text-fg">{children}</div>
      </div>
      {figure ? <div className="min-w-0 lg:pt-2">{figure}</div> : null}
    </section>
  );
}
