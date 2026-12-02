// From eatinsta-pos-admin 631c5cb (src/components/shell/sidebar.tsx), changed for Insights: the
// entries are Insights' seven sections, which need no role and no capability, so there is no
// `@/lib/nav` and no collapsible group — every entry is a top-level row; and the foot of the rail
// is the store switcher (M2a-R32), not the signed-in admin. Keep the rest in step.
'use client';

/**
 * Sidebar: the admin's rail (Callvcal super admin's `PlatformSidebar.jsx`) — 272px wide, 72px
 * collapsed, a logo row exactly as tall as the top bar so their bottom borders make one line, and
 * the admin's row anatomy: a 10px radius, a soft brand fill and a 3px bar on the row you are on.
 *
 * The admin's rail hides the sections a role does not open. Insights has no roles: every account
 * that gets in sees the same seven sections of its own store, so every entry is always shown.
 *
 * Colours are ours, not theirs — every value below is a token.
 */

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BadgePercent,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  LayoutDashboard,
  Receipt,
  Users,
  UtensilsCrossed,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import { RestaurantSwitcher } from '@/components/shell/restaurant-switcher';
import { Tooltip } from '@/components/ui/tooltip';
import { browserStore } from '@/lib/browser-store';
import { cn } from '@/lib/utils';

export const SIDEBAR_WIDTH = 272;
export const SIDEBAR_WIDTH_COLLAPSED = 72;
/** The logo row and the top bar share this, so their borders make one line. */
export const SHELL_HEADER_HEIGHT = 64;

const collapsedStore = browserStore('ein.sidebarCollapsed', '0');

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

/**
 * Insights' seven pages, one per section of a store's sales
 * (EATINSTA_M2A_INSIGHTS_PLAN, I1), in this order.
 */
export const NAV: NavItem[] = [
  { href: '/overview', label: 'Overview', icon: LayoutDashboard },
  { href: '/items', label: 'Items', icon: UtensilsCrossed },
  { href: '/payments', label: 'Payments', icon: Wallet },
  { href: '/orders', label: 'Orders', icon: ClipboardList },
  { href: '/staff', label: 'Staff', icon: Users },
  { href: '/adjustments', label: 'Discounts & voids', icon: BadgePercent },
  { href: '/tax', label: 'Tax', icon: Receipt },
];

/**
 * The entry a path belongs to: the LONGEST matching href wins, so a page added
 * under one of these takes its parent's row with it. The admin's `activeNavItem`,
 * over Insights' own list.
 */
export function activeNavHref(pathname: string | null): string | null {
  let best: string | null = null;
  for (const { href } of NAV) {
    const matches = pathname === href || pathname?.startsWith(`${href}/`);
    if (matches && (best === null || href.length > best.length)) best = href;
  }
  return best;
}

export function Sidebar() {
  const collapsed = collapsedStore.use() === '1';
  const toggle = () => collapsedStore.set(collapsed ? '0' : '1');
  const active = activeNavHref(usePathname());

  return (
    <aside
      className="relative z-10 flex h-screen shrink-0 flex-col overflow-hidden border-r border-border bg-surface transition-[width] duration-200"
      style={{ width: collapsed ? SIDEBAR_WIDTH_COLLAPSED : SIDEBAR_WIDTH }}
    >
      <div
        className={cn('flex shrink-0 items-center border-b border-border', collapsed ? 'justify-center' : 'justify-between px-[18px]')}
        style={{ height: SHELL_HEADER_HEIGHT }}
      >
        <Link href="/overview" className="flex items-center gap-2.5" aria-label="Eatinsta Insights">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-primary text-primary-fg">
            <UtensilsCrossed className="size-[17px]" />
          </span>
          {!collapsed ? (
            <span className="flex items-center gap-1.5">
              <span className="text-[15px] font-extrabold tracking-tight text-fg">Eatinsta</span>
              <span className="rounded-[6px] bg-primary-soft px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary-soft-fg">
                Insights
              </span>
            </span>
          ) : null}
        </Link>
        {!collapsed ? (
          <button
            type="button"
            onClick={toggle}
            aria-label="Collapse sidebar"
            className="flex items-center justify-center rounded-[10px] bg-surface-sunken p-1.5 text-fg-muted hover:bg-border"
          >
            <ChevronLeft size={15} />
          </button>
        ) : null}
      </div>

      <nav aria-label="Main" className="scroll-thin flex flex-1 flex-col gap-0.5 overflow-y-auto p-2">
        {NAV.map((item) => (
          <Leaf key={item.href} item={item} active={item.href === active} collapsed={collapsed} />
        ))}
      </nav>

      {/* The store switcher: the footer card IS the control (M2a-R32). */}
      <div className="shrink-0 border-t border-border p-2.5">
        <RestaurantSwitcher collapsed={collapsed} />
        {collapsed ? (
          <button
            type="button"
            onClick={toggle}
            aria-label="Expand sidebar"
            className="mt-1 flex w-full items-center justify-center rounded-[10px] p-1.5 text-fg-subtle hover:bg-surface-muted"
          >
            <ChevronRight size={15} />
          </button>
        ) : null}
      </div>
    </aside>
  );
}

function Leaf({ item, active, collapsed }: { item: NavItem; active: boolean; collapsed: boolean }) {
  const Icon = item.icon;
  const link = (
    <Link
      href={item.href}
      aria-current={active ? 'page' : undefined}
      // Collapsed there is no visible label, and a tooltip is not an accessible name.
      aria-label={collapsed ? item.label : undefined}
      className={cn(
        'relative flex w-full items-center gap-3 whitespace-nowrap rounded-[10px] text-[14px] transition-all duration-150',
        collapsed ? 'justify-center py-2.5' : 'px-3 py-2.5',
        active ? 'bg-primary-soft font-bold text-primary' : 'font-semibold text-fg hover:bg-surface-muted',
      )}
    >
      {active && !collapsed ? (
        <span aria-hidden className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-primary" />
      ) : null}
      <Icon size={18} strokeWidth={active ? 2.2 : 1.9} className={cn('shrink-0', active ? 'text-primary' : 'text-fg-muted')} />
      {!collapsed ? <span className="min-w-0 flex-1 truncate text-left">{item.label}</span> : null}
    </Link>
  );
  return collapsed ? (
    <Tooltip label={item.label} side="right">
      {link}
    </Tooltip>
  ) : (
    link
  );
}
