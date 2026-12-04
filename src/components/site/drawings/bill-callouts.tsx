import type { ReactNode } from 'react';
import { SAMPLE_BILL, amount } from '@/lib/site/sample-bill';
import { Paper, PrintCentre, PrintRow, PrintRule } from './paper';

/**
 * The bill again, closer, with what an owner gets on every one of them pointed out. On a phone
 * each note sits under its line; from `sm` it moves out to the right on a short hairline.
 */
function Callout({ note, children }: { note: string; children: ReactNode }) {
  return (
    <div className="callout">
      {children}
      <span className="callout-note">{note}</span>
    </div>
  );
}

/** Three finder squares and a sparse pattern: clearly a drawing of a UPI QR, never a scannable one. */
function QrDrawing() {
  const dots = [
    [9, 2], [11, 3], [13, 2], [10, 5], [12, 6], [9, 8], [13, 9], [11, 10], [2, 10], [4, 12], [6, 11], [10, 12],
    [12, 13], [9, 14], [14, 11], [3, 9], [6, 13], [8, 10],
  ];
  const finder = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width="5" height="5" fill="none" stroke="currentColor" strokeWidth="1" />
      <rect x={x + 1.75} y={y + 1.75} width="1.5" height="1.5" fill="currentColor" />
    </g>
  );
  return (
    <svg viewBox="0 0 17 17" className="mx-auto size-[72px]" aria-hidden="true" shapeRendering="crispEdges">
      {finder(0.5, 0.5)}
      {finder(11.5, 0.5)}
      {finder(0.5, 11.5)}
      {dots.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="currentColor" />
      ))}
    </svg>
  );
}

export function BillCallouts() {
  const b = SAMPLE_BILL;
  const half = b.gstPercent / 2;
  return (
    <figure aria-labelledby="callouts-caption" className="callouts">
      <figcaption id="callouts-caption" className="sr-only">
        The top and bottom of a bill, with your GSTIN, your FSSAI number, CGST and SGST, and a UPI QR pointed out.
      </figcaption>
      <Paper>
        <PrintCentre strong>{b.restaurant}</PrintCentre>
        <Callout note="Your GSTIN">
          <PrintCentre>GSTIN {b.gstin}</PrintCentre>
        </Callout>
        <Callout note="Your FSSAI number">
          <PrintCentre>FSSAI {b.fssai}</PrintCentre>
        </Callout>
        <PrintRule />
        <PrintRow label="Subtotal" value={amount(b.subtotalMinor)} />
        <Callout note="CGST and SGST, worked out">
          <PrintRow label={`CGST ${half}%`} value={amount(b.cgstMinor)} />
          <PrintRow label={`SGST ${half}%`} value={amount(b.sgstMinor)} />
        </Callout>
        <PrintRow label="Round off" value={amount(b.roundOffMinor)} />
        <PrintRule />
        <PrintRow strong label="Total" value={`₹${amount(b.totalMinor)}`} />
        <PrintRule />
        <Callout note="A UPI QR, so guests pay you directly">
          <div className="py-1">
            <QrDrawing />
            <PrintCentre>Scan to pay with UPI</PrintCentre>
          </div>
        </Callout>
      </Paper>
    </figure>
  );
}
