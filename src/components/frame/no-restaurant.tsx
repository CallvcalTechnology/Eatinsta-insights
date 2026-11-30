'use client';

/**
 * What a signed-in account with no store sees, on every page: the page's own
 * frame (PageShell, then the same SectionCard the analytics states use) with
 * pos-business's EmptyState saying how a store gets linked.
 */

import * as React from 'react';
import { SectionCard } from '@/components/frame/detail-page';
import { PageShell } from '@/components/shell/page-shell';
import { EmptyState } from '@/components/ui/states';

export const NO_STORE_TITLE = 'No store is linked to this account yet';
export const NO_STORE_DESCRIPTION =
  "In the Eatinsta app, verify your number with this account (Account › Eatinsta activation). Your store's sales appear here after the phone is online.";

export function NoRestaurant({ title }: { title: string }) {
  return (
    <PageShell title={title}>
      <SectionCard title={title} flush>
        <EmptyState title={NO_STORE_TITLE} description={NO_STORE_DESCRIPTION} />
      </SectionCard>
    </PageShell>
  );
}
