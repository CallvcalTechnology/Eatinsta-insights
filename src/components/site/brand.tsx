import Link from 'next/link';
import { AppIcon } from '@/components/brand/app-icon';
import { PRODUCT } from '@/lib/site/content';

/**
 * The app's own icon and name, as owners see them on their phone. The icon's loud violet and
 * orange stay inside its tile and nowhere else on the page.
 */
export function Brand() {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5 rounded-[10px] text-fg">
      <AppIcon size={32} priority className="size-8 rounded-[8px]" />
      <span className="font-display whitespace-nowrap text-[17px] leading-none sm:text-[19px]">{PRODUCT}</span>
    </Link>
  );
}
