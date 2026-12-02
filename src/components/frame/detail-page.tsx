// From eatinsta-pos-admin 631c5cb (src/components/frame/detail-page.tsx), changed for Insights: its
// `DetailPage` is the admin's record-page frame — it resolves "back to its list" through
// `@/lib/nav`, the admin's own sections and the platform capability each one needs, and it carries
// a record's tabs. Insights has no record pages and no such nav, so that component is left out.
// `SectionCard` and `Facts`, the two pieces Insights uses, are the admin's unchanged; keep them in
// step.
'use client';

/**
 * The two pieces of the admin's record frame that Insights uses: the titled card every section is
 * drawn in, and the label/value rows inside one. No page builds its own card or heading.
 */

import * as React from 'react';
import { Card, CardBody, CardToolbar } from '@/components/ui/card';
import { cn } from '@/lib/utils';

/**
 * A titled card. `flush` hands the body to an edge-to-edge table or a state.
 * `tabs` (a store's Sales) sit in a strip under the toolbar, as section tabs
 * sit under pos-business's top bar (PageShell's `tabs`).
 */
export function SectionCard({
  title,
  actions,
  tabs,
  flush = false,
  className,
  children,
}: {
  title: string;
  actions?: React.ReactNode;
  tabs?: React.ReactNode;
  flush?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Card data-section={title} className={cn('overflow-hidden', className)}>
      <CardToolbar>
        <h2 className="text-[14px] font-extrabold tracking-tight text-fg">{title}</h2>
        {actions ? <div className="ml-auto flex flex-wrap items-center gap-2">{actions}</div> : null}
      </CardToolbar>
      {tabs ? <div className="border-b border-border px-5">{tabs}</div> : null}
      {flush ? children : <CardBody>{children}</CardBody>}
    </Card>
  );
}

/** Label and value rows, the same on every record page. */
export function Facts({ rows }: { rows: ReadonlyArray<{ label: string; value: React.ReactNode; hint?: string }> }) {
  return (
    <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-[13rem_1fr]">
      {rows.map((r) => (
        <React.Fragment key={r.label}>
          <dt className="text-fg-muted">{r.label}</dt>
          <dd className="min-w-0 text-fg [overflow-wrap:anywhere]">
            {r.value}
            {r.hint ? <span className="ml-1.5 text-xs text-fg-subtle">{r.hint}</span> : null}
          </dd>
        </React.Fragment>
      ))}
    </dl>
  );
}
