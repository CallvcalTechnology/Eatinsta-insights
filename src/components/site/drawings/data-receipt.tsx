import { Paper, PrintRule } from './paper';

/**
 * "Your data, itemised": the privacy promise printed the way the product prints everything, as a
 * receipt with two columns. The lists come from content.ts (design §4), so the drawing cannot say
 * more than the app does.
 */
function Column({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="min-w-0">
      <p className="paper-strong">{title}</p>
      <PrintRule />
      <ul aria-label={title} className="space-y-2">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export function DataReceipt({ sent, stays }: { sent: string[]; stays: string[] }) {
  return (
    <figure aria-labelledby="data-caption" className="mx-auto w-full max-w-[34rem]">
      <figcaption id="data-caption" className="sr-only">
        What is sent to Eatinsta, and what stays on your phone.
      </figcaption>
      <Paper className="data-receipt">
        <div className="grid gap-6 sm:grid-cols-2 sm:gap-8">
          <Column title="Sent to Eatinsta" items={sent} />
          <Column title="Stays on your phone" items={stays} />
        </div>
      </Paper>
    </figure>
  );
}
