import { BillHead, BillTotals, Callout } from './bill-parts';
import { Paper, PrintCentre, PrintRule } from './paper';

/**
 * The bill again, closer, with what an owner gets on every one of them pointed out (the notes come
 * from bill-parts). On a phone each note sits under its line; where the drawing's own column has
 * room, it moves out to the right on a short hairline (a container query, so a narrow column on a
 * wide screen does not push it off the page).
 */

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
  return (
    <div className="callouts-frame">
      <figure aria-labelledby="callouts-caption" className="callouts">
        <figcaption id="callouts-caption" className="sr-only">
          The top and bottom of a bill, with your GSTIN, your FSSAI number, CGST and SGST, and a UPI QR pointed out.
        </figcaption>
        <Paper>
          <BillHead notes />
          <PrintRule />
          <BillTotals notes />
          <PrintRule />
          <Callout note="A UPI QR, so guests pay you directly">
            <div className="py-1">
              <QrDrawing />
              <PrintCentre>Scan to pay with UPI</PrintCentre>
            </div>
          </Callout>
        </Paper>
      </figure>
    </div>
  );
}
