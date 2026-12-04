'use client';

// A client component only because `buttonVariants` lives in the console's client Button module.
import { buttonVariants } from '@/components/ui/button';
import { whatsappHref } from '@/lib/site/contact';
import { HERO } from '@/lib/site/content';
import { cn } from '@/lib/utils';

/**
 * The page's one call to action, in one place. It wears the console's primary button style
 * (`buttonVariants`) at a size made for the main control of a phone page; the console's own sizes
 * are for dense tables. While the number is still a placeholder it scrolls to Getting started
 * instead of opening a broken wa.me link, or is not shown at all where that would go nowhere.
 */
export function WhatsAppButton({ whenUnset = 'scroll' }: { whenUnset?: 'scroll' | 'hide' }) {
  const href = whatsappHref();
  // Inside Getting started, scrolling to Getting started would be a link to itself.
  if (!href && whenUnset === 'hide') return null;
  const className = cn(buttonVariants({ variant: 'primary' }), 'h-12 rounded-[12px] px-6 text-[15px]');
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {HERO.primary}
    </a>
  ) : (
    <a href="#get-started" className={className}>
      {HERO.primary}
    </a>
  );
}
