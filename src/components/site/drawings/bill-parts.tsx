import type { ReactNode } from 'react';
import { SAMPLE_BILL, amount } from '@/lib/site/sample-bill';
import { PrintCentre, PrintRow, PrintRule } from './paper';

/**
 * The parts of the sample bill that both bill drawings print (the hero's and the explained one),
 * so the two can never show different figures. `notes` adds the explained bill's call-outs.
 */

/** A line with its note: under the line on a phone, out to the right where there is room. */
export function Callout({ note, children }: { note: string; children: ReactNode }) {
  return (
    <div className="callout">
      {children}
      <span className="callout-note">{note}</span>
    </div>
  );
}

const noted = (note: string | undefined, line: ReactNode) => (note ? <Callout note={note}>{line}</Callout> : line);

export function BillHead({ notes = false }: { notes?: boolean }) {
  const b = SAMPLE_BILL;
  return (
    <>
      <PrintCentre strong>{b.restaurant}</PrintCentre>
      {noted(notes ? 'Your GSTIN' : undefined, <PrintCentre>GSTIN {b.gstin}</PrintCentre>)}
      {noted(notes ? 'Your FSSAI number' : undefined, <PrintCentre>FSSAI {b.fssai}</PrintCentre>)}
    </>
  );
}

export function BillTotals({ notes = false }: { notes?: boolean }) {
  const b = SAMPLE_BILL;
  const half = b.gstPercent / 2;
  return (
    <>
      <PrintRow label="Subtotal" value={amount(b.subtotalMinor)} />
      {noted(
        notes ? 'CGST and SGST, worked out' : undefined,
        <>
          <PrintRow label={`CGST ${half}%`} value={amount(b.cgstMinor)} />
          <PrintRow label={`SGST ${half}%`} value={amount(b.sgstMinor)} />
        </>,
      )}
      <PrintRow label="Round off" value={amount(b.roundOffMinor)} />
      <PrintRule />
      <PrintRow strong label="Total" value={`₹${amount(b.totalMinor)}`} />
    </>
  );
}
