import type { ReactNode } from 'react';
import Link from 'next/link';
import { HERO } from '@/lib/site/content';
import { WhatsAppButton } from '../whatsapp-button';

/** The first screen: the promise, one action, the way back in for pilot owners, and the bill. */
export function Hero({ figure }: { figure?: ReactNode }) {
  return (
    <section
      aria-labelledby="hero-title"
      className="site-wrap grid gap-12 pb-16 pt-6 sm:pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:gap-16 lg:pb-12"
    >
      <div className="max-w-[36rem] lg:pt-12">
        <h1
          id="hero-title"
          className="font-display text-balance text-[42px] leading-[44px] text-fg sm:text-[56px] sm:leading-[58px] lg:text-[64px] lg:leading-[66px]"
        >
          {HERO.title}
        </h1>
        <p className="mt-6 max-w-[33rem] text-[19px] leading-[30px] text-fg-muted">{HERO.lead}</p>
        <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-5">
          <WhatsAppButton />
          <Link href="/login" className="site-link text-[15px]">
            {HERO.secondary}
          </Link>
        </div>
      </div>
      {figure ? <div className="min-w-0">{figure}</div> : null}
    </section>
  );
}
