'use client';

// A section's answer as text, inside the same card, until its components
// exist (I1 only; I2 and I3 replace every use). Shown through displayText, so
// a name a phone sent cannot reorder itself even here.

import * as React from 'react';
import { SectionCard } from '@/components/frame/detail-page';
import { displayText } from '@/lib/analytics/display';

export function RawAnswer({ title, answer }: { title: string; answer: unknown }) {
  return (
    <SectionCard title={title}>
      <pre className="scroll-thin overflow-x-auto whitespace-pre text-xs text-fg-muted">
        {displayText(JSON.stringify(answer, null, 2))}
      </pre>
    </SectionCard>
  );
}
