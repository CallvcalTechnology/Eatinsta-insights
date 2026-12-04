import { Paper, PrintRule } from './paper';

/**
 * "Your data, itemised": the privacy promise printed the way the product prints everything, as a
 * receipt. What is sent is split by when it is sent, so nothing reads as leaving the phone before
 * the owner verifies. The lists come from content.ts (design §4), so the drawing cannot say more
 * than the app does.
 */
function Items({ label, items }: { label: string; items: string[] }) {
  return (
    <>
      <p className="mt-3 text-fg-muted first:mt-0">{label}</p>
      <ul aria-label={label} className="mt-1.5 space-y-1.5">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </>
  );
}

export function DataReceipt({
  checkIn,
  afterVerify,
  neverSent,
}: {
  checkIn: string[];
  afterVerify: string[];
  neverSent: string[];
}) {
  return (
    <figure aria-labelledby="data-caption" className="mx-auto w-full max-w-[34rem]">
      <figcaption id="data-caption" className="sr-only">
        What is sent to Eatinsta, and when, and what is never sent.
      </figcaption>
      <Paper className="data-receipt">
        <div className="grid gap-6 sm:grid-cols-2 sm:gap-8">
          <div className="min-w-0">
            <p className="paper-strong">Sent to Eatinsta</p>
            <PrintRule />
            <Items label="A check-in, which you can switch off" items={checkIn} />
            <Items label="After you verify, while sending is on" items={afterVerify} />
          </div>
          <div className="min-w-0">
            <p className="paper-strong">Never sent to Eatinsta</p>
            <PrintRule />
            <ul aria-label="Never sent to Eatinsta" className="space-y-1.5">
              {neverSent.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </Paper>
    </figure>
  );
}
