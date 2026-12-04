import { NEEDS } from '@/lib/site/content';
import { Section } from '../section';

/** Plain rows, no icons: what an owner has to have, and what they don't. */
export function Needs() {
  return (
    <Section id="needs" title={NEEDS.title}>
      <dl className="divide-y divide-border border-y border-border">
        {NEEDS.rows.map((row) => (
          <div key={row.what} className="grid gap-1 py-4 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] sm:gap-6">
            <dt className="font-semibold text-fg">{row.what}</dt>
            <dd className="text-fg-muted">{row.detail}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
