import Image from 'next/image';
import Link from 'next/link';
import { PRODUCT } from '@/lib/site/content';

/**
 * The app's own icon and name, as owners see them on their phone. The icon is the app's
 * launcher art (eatinsta-pos-ecosystem assets/icons/logo.png, 128 px); its loud violet and orange
 * stay inside this tile and nowhere else on the page.
 */
export function Brand() {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5 rounded-[10px] text-fg">
      <Image
        src="/brand/eatinsta-pos-iq.png"
        alt=""
        width={32}
        height={32}
        unoptimized
        priority
        className="size-8 rounded-[8px]"
      />
      <span className="font-display whitespace-nowrap text-[17px] leading-none sm:text-[19px]">{PRODUCT}</span>
    </Link>
  );
}
