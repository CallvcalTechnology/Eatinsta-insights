import Image from 'next/image';
import { cn } from '@/lib/utils';

/**
 * The app's own icon (eatinsta-pos-ecosystem assets/icons/logo.png, 128 px): the one mark of this
 * site, on the public pages, the sign-in card and the console's rail (owner, 2026-12-04). Always
 * beside the name, so it is decoration to a screen reader.
 */
export function AppIcon({ size, className, priority }: { size: number; className?: string; priority?: boolean }) {
  return (
    <Image
      src="/brand/eatinsta-pos-iq.png"
      alt=""
      width={size}
      height={size}
      unoptimized
      priority={priority}
      className={cn('shrink-0', className)}
    />
  );
}
