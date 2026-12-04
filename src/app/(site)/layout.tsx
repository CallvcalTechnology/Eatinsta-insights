import type { ReactNode } from 'react';
import { Anek_Latin } from 'next/font/google';
import { SiteFooter } from '@/components/site/site-footer';
import { SiteHeader } from '@/components/site/site-header';
import './site.css';

/**
 * The public pages: the EatInsta POS IQ page at `/` and `/privacy` (EATINSTA_BUSINESS_SITE_DESIGN).
 * They have their own header, footer and stylesheet, and none of the console's shell.
 *
 * Anek Latin (Ek Type, Mumbai) sets the headlines only. It is variable in width and weight, and
 * its Odia and Devanagari siblings keep the same voice if these pages are ever translated.
 */
const display = Anek_Latin({ subsets: ['latin'], axes: ['wdth'], variable: '--font-display', display: 'swap' });

/** Nothing here depends on the request: the whole route is built ahead of time, and stays so. */
export const ensureStatic = 'navigation';

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`${display.variable} site-root min-h-full bg-bg text-fg`}>
      <a
        href="#main"
        className="sr-only rounded-[8px] bg-surface px-4 py-2 font-semibold text-fg focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10"
      >
        Skip to the page
      </a>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
    </div>
  );
}
