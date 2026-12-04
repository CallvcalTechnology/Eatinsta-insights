import { SAMPLE_BILL, amount } from '@/lib/site/sample-bill';
import { Paper, PrintCentre, PrintRow, PrintRule, PrinterSlot } from './paper';

/**
 * The hero's bill (EATINSTA_BUSINESS_SITE_DESIGN §6.3, §8.1): it rises out of the printer's slot
 * line by line, header first, the way a counter printer pushes a bill up, and its last printed
 * line is the promise. With `animate` it prints once on load (CSS only, so there is no flash and
 * no script); without it, or with reduced motion, it is simply there.
 */
export function PrintedBill({ animate = false }: { animate?: boolean }) {
  const b = SAMPLE_BILL;
  const half = b.gstPercent / 2;
  return (
    <figure aria-labelledby="bill-caption" className="bill">
      <figcaption id="bill-caption" className="sr-only">
        A bill printing at the counter: four dishes, CGST and SGST at {half}% each, total ₹{amount(b.totalMinor)} paid by{' '}
        {b.paidBy}, saved on the phone with no internet.
      </figcaption>
      <div className="bill-window">
        <Paper className="bill-paper" {...(animate ? { 'data-print': '' } : {})}>
          <PrintCentre strong>{b.restaurant}</PrintCentre>
          <PrintCentre>GSTIN {b.gstin}</PrintCentre>
          <PrintCentre>FSSAI {b.fssai}</PrintCentre>
          <PrintRule />
          <PrintRow label={`Bill ${b.billNo}`} value={b.time} />
          <PrintRow label={b.table} value="Dine-in" />
          <PrintRule />
          {b.lines.map((line) => (
            <PrintRow
              key={line.name}
              label={line.qty > 1 ? `${line.name} ×${line.qty}` : line.name}
              value={amount(line.qty * line.unitMinor)}
            />
          ))}
          <PrintRule />
          <PrintRow label="Subtotal" value={amount(b.subtotalMinor)} />
          <PrintRow label={`CGST ${half}%`} value={amount(b.cgstMinor)} />
          <PrintRow label={`SGST ${half}%`} value={amount(b.sgstMinor)} />
          <PrintRow label="Round off" value={amount(b.roundOffMinor)} />
          <PrintRule />
          <PrintRow strong label="Total" value={`₹${amount(b.totalMinor)}`} />
          <PrintRow label="Paid by" value={b.paidBy} />
          <PrintRule />
          <PrintCentre>No internet. Saved on this phone.</PrintCentre>
        </Paper>
      </div>
      <PrinterSlot />
    </figure>
  );
}
