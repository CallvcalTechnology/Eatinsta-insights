// From pos-business a0c0b8c (src/components/shell/brand-switcher.tsx), changed for Insights; keep the rest in step.
'use client';

/**
 * The STORE switcher (EATINSTA_M2A_INSIGHTS_PLAN, I1, M2a-R32): pos-business's
 * business switcher with its anatomy unchanged. What changes is what it lists:
 * `useInsights().restaurants`, the stores the API says this account may see,
 * across its workspaces, and nothing else. The second line is the store's
 * workspace, or "<n> stores" when there are several. Picking one calls
 * `pickRestaurant`, which moves the session into that store's workspace first
 * when it is another. Every store name a phone sent is shown through
 * `displayText`. The label block shows the store, its workspace and its ID
 * where pos-business shows the business, its slug and its ID.
 *
 * pos-business's notes follow.
 *
 * The business switcher — the sidebar's footer card.
 *
 * Anatomy from Callvcal_partner_web's `Sidebar.jsx` footer: a 32px gradient
 * avatar carrying the initials, the business name in `12px/700` with a muted
 * second line under it, a sign-out icon button at the end of the row, and a
 * popover that opens **above** the row behind a 3px gradient strip.
 *
 * Theirs opens on hover and offers a single "Switch business" link out to a
 * chooser page; ours opens on click and *is* the chooser, because every
 * business the user owns is already in `useSession().brands`. That is the one
 * place the two differ, and it is the thing the owner asked for.
 *
 * Colours are ours, not theirs — every value below is a token.
 */

import * as React from 'react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Check, ChevronDown, LogOut, Repeat } from 'lucide-react';
import { SIDEBAR_WIDTH } from '@/components/shell/sidebar';
import { displayText } from '@/lib/analytics/display';
import { useInsights } from '@/lib/session';
import { cn } from '@/lib/utils';
import {
  OPTION_HIGHLIGHT_RADIX,
  OPTION_HIGHLIGHT_RADIX_DANGER,
  OPTION_ROW,
} from '@/components/ui/option-highlight';

/** Up to two initials — the rule partner-web's avatar uses. */
function initialsOf(name: string) {
  return (
    name
      .split(/\s+/)
      .map((w) => w[0])
      .filter(Boolean)
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'ES'
  );
}

/** The gradient initials disc. One component, so the row and the list agree. */
function Avatar({ name, className, loading }: { name: string; className?: string; loading?: boolean }) {
  // While the brands are in flight there is no name, and the fallback's
  // initials ("YB") would read as a real business beside the shimmer bars.
  if (loading) return <span aria-hidden className={cn('skeleton size-8 shrink-0 rounded-full', className)} />;
  return (
    <span
      aria-hidden
      className={cn(
        'flex size-8 shrink-0 select-none items-center justify-center rounded-full',
        'bg-[linear-gradient(135deg,var(--brand-400),var(--brand-700))] text-[11px] font-[800] text-primary-fg',
        className,
      )}
    >
      {initialsOf(name)}
    </span>
  );
}

/**
 * The footer card itself — the frame both the live control and the inert card
 * wear.
 *
 * Radii are explicit pixels on purpose. This project remaps Tailwind's scale
 * (`--radius-lg: 14px`, `--radius-xl: 18px`), so copying partner-web's
 * `rounded-lg`/`rounded-xl` class NAMES renders a different shape — on a 28px
 * sign-out button 14px is a circle. 8px and 12px are what their classes draw.
 */
const ROW_FRAME = 'relative flex items-center rounded-[12px] transition-colors hover:bg-surface-muted';
const SIGN_OUT =
  'flex items-center justify-center rounded-[8px] text-fg-subtle transition-colors hover:bg-danger-soft hover:text-danger';

/**
 * The row frame plus the sign-out button, which sits inside the row when the
 * rail is open and under it when the rail is 72px — partner-web's arrangement.
 * `children` is the face: the trigger, or a plain card when there is nothing
 * to switch to.
 */
function FooterRow({
  collapsed,
  onSignOut,
  children,
}: {
  collapsed: boolean;
  onSignOut: () => void;
  children: React.ReactNode;
}) {
  const signOutButton = (
    <button
      type="button"
      onClick={onSignOut}
      aria-label="Sign out"
      title="Sign out"
      className={cn(SIGN_OUT, collapsed ? 'mt-1.5 w-full rounded-[12px] py-2' : 'size-7')}
    >
      <LogOut size={collapsed ? 15 : 14} />
    </button>
  );

  if (collapsed) {
    return (
      <>
        <div className={cn(ROW_FRAME, 'justify-center')}>{children}</div>
        {signOutButton}
      </>
    );
  }
  return (
    <div className={cn(ROW_FRAME, 'gap-2.5 pr-2.5')}>
      {children}
      {signOutButton}
    </div>
  );
}

export function RestaurantSwitcher({ collapsed = false }: { collapsed?: boolean }) {
  const { restaurants: brands, restaurant: brand, pickRestaurant, loading: sessionLoading, signOut } = useInsights();
  // The card shows a skeleton only while the list itself loads: a store whose
  // workspace is being opened is already known.
  const loading = sessionLoading && brands.length === 0;

  const name = displayText(brand?.name, 'Your store');
  // Two stores or more and the count is the useful line; otherwise the
  // workspace identifies which one this is.
  const second = brands.length > 1 ? `${brands.length} stores` : displayText(brand?.tenantName);

  // The face slot carries the row's own padding so the trigger's hit area is
  // the whole card, not just the text.
  // `outline-none` with a ring of its own, so the rounded corners are followed
  // instead of a square outline being drawn around the card. This trigger was
  // the one control in the app relying on the global focus outline, so its ring
  // has to exist before that rule can stop overriding `outline-none`.
  const focus = 'outline-none focus-visible:ring-2 focus-visible:ring-brand-200';
  const slot = collapsed
    ? `flex w-full items-center justify-center rounded-[12px] px-2.5 py-2 ${focus}`
    : `group flex min-w-0 flex-1 items-center gap-2.5 rounded-[12px] py-2 pl-2.5 text-left ${focus}`;

  const face = (
    <>
      <Avatar name={name} loading={loading} />
      {!collapsed ? (
        <>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[12px] font-[700] text-fg">
              {loading ? <span className="skeleton block h-[11px] w-24 rounded-sm" /> : name}
            </span>
            <span className="block truncate text-[10px] text-fg-subtle">
              {loading ? <span className="skeleton block h-[9px] w-14 rounded-sm" /> : second}
            </span>
          </span>
          {!loading && brands.length > 0 ? (
            <ChevronDown
              size={13}
              className="shrink-0 text-fg-subtle transition-transform duration-200 group-data-[state=open]:rotate-180"
            />
          ) : null}
        </>
      ) : null}
    </>
  );

  // Nothing to choose from yet: the same card, inert, so the rail does not
  // change shape when the brands arrive.
  if (loading || brands.length === 0) {
    return (
      <FooterRow collapsed={collapsed} onSignOut={() => void signOut()}>
        <span className={slot}>{face}</span>
      </FooterRow>
    );
  }

  return (
    <DropdownMenu.Root>
      <FooterRow collapsed={collapsed} onSignOut={() => void signOut()}>
        <DropdownMenu.Trigger aria-label="Switch store" title={collapsed ? name : undefined} className={slot}>
          {face}
        </DropdownMenu.Trigger>
      </FooterRow>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          // Open: above the card, as partner-web's does. Collapsed: beside the
          // rail, bottom-aligned with the card — above a 52px trigger it would
          // hang most of its width over the page content it is anchored to.
          side={collapsed ? 'right' : 'top'}
          align={collapsed ? 'end' : 'start'}
          sideOffset={8}
          collisionPadding={10}
          // The rail less the footer's 10px padding either side, so the popover
          // sits exactly over the card rather than on a magic number.
          style={{ width: SIDEBAR_WIDTH - 20 }}
          // 8px, and it stays 8px while open. The app-wide `:focus-visible`
          // rule used to force every focused control to 6px; that declaration
          // is gone, so this no longer needs defending against it.
          className="animate-pop z-50 overflow-hidden rounded-[8px] border border-border bg-surface shadow-elev-3"
        >
          {/* The gradient strip across the top of a popover is the partner-web
              signature; here it is drawn from our brand ramp. */}
          <div className="h-[3px] w-full bg-[linear-gradient(90deg,var(--brand-400),var(--brand-700))]" />

          {/* Which store you are looking at right now — name, workspace, id. A
              Label, not a bare div: inside role="menu" a div is skipped entirely. */}
          <DropdownMenu.Label className="flex flex-col gap-1.5 px-3.5 py-3">
            <span className="truncate text-[13px] font-[700] leading-snug text-fg">{name}</span>
            <span className="truncate text-[12px] font-[500] leading-snug text-fg-muted">{displayText(brand?.tenantName)}</span>
            <span className="mt-1 w-fit max-w-full select-all truncate rounded-md bg-surface-sunken px-2 py-0.5 font-mono text-[11px] font-[600] text-fg-subtle">
              {brand?.id ?? '—'}
            </span>
          </DropdownMenu.Label>

          {/* Partner-web's "Switch business" row, turned into the heading of the
              list it used to link to. */}
          <DropdownMenu.Label className="flex items-center gap-2 border-t border-border px-3.5 py-2.5 text-[12.5px] font-[600] text-primary-soft-fg">
            <Repeat size={14} strokeWidth={2.2} />
            Switch store
          </DropdownMenu.Label>

          {/* A radio group, so which store is current is in the a11y tree
              (`aria-checked`) and not only in the tick mark. */}
          <DropdownMenu.RadioGroup
            value={brand?.id ?? ''}
            onValueChange={(id) => void pickRestaurant(id)}
            className="scroll-thin max-h-[220px] overflow-y-auto pb-1"
          >
            {brands.map((b) => {
              const active = b.id === brand?.id;
              return (
                <DropdownMenu.RadioItem
                  key={b.id}
                  value={b.id}
                  className={cn(
                    'flex cursor-pointer items-center gap-2.5 px-3.5 py-2 text-[12.5px] outline-none transition-colors',
                    OPTION_ROW,
                    OPTION_HIGHLIGHT_RADIX,
                    // The current business is already filled, so the fill alone
                    // cannot say "and this is the row you are on" — the bar does.
                    active && 'bg-primary-soft',
                  )}
                >
                  <Avatar name={displayText(b.name, 'Your store')} className="size-6 text-[9px]" />
                  <span className="min-w-0 flex-1 truncate font-[600] text-fg">{displayText(b.name, 'Your store')}</span>
                  <DropdownMenu.ItemIndicator>
                    <Check size={14} className="shrink-0 text-primary" />
                  </DropdownMenu.ItemIndicator>
                </DropdownMenu.RadioItem>
              );
            })}
          </DropdownMenu.RadioGroup>

          <DropdownMenu.Item
            onSelect={() => void signOut()}
            className={cn(
              'flex cursor-pointer items-center gap-2 border-t border-border px-3.5 py-2.5',
              'text-[12.5px] font-[600] text-danger outline-none transition-colors',
              // `bg-danger-soft` alone is 1.13:1 on white — it reads as a hue
              // shift, which is the cue that disappears for a red-green
              // deficiency. The bar is the part that always shows.
              OPTION_ROW,
              OPTION_HIGHLIGHT_RADIX_DANGER,
            )}
          >
            <LogOut size={14} strokeWidth={2.2} />
            Sign out
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
