/**
 * The bill drawn on the landing page. It is priced here, in whole paise, so every figure on it
 * adds up: CGST and SGST are each half the GST, rounded to the paisa half up, and the total is
 * rounded to the whole rupee with the difference shown as round-off, the way a counter prints it.
 */
import { groupIndian } from '@/lib/analytics/format';

export interface BillLine {
  name: string;
  qty: number;
  unitMinor: number;
}

export interface BillTotals {
  subtotalMinor: number;
  cgstMinor: number;
  sgstMinor: number;
  roundOffMinor: number;
  totalMinor: number;
}

export interface SampleBill extends BillTotals {
  restaurant: string;
  gstin: string;
  fssai: string;
  billNo: string;
  table: string;
  time: string;
  paidBy: string;
  gstPercent: number;
  lines: BillLine[];
}

/** Half of `gstPercent` % of `subtotalMinor`, in paise, half up (integer maths: no float drift). */
function halfOfGst(subtotalMinor: number, gstPercent: number): number {
  return Math.floor((subtotalMinor * gstPercent + 100) / 200);
}

export function priceSampleBill(lines: BillLine[], gstPercent: number): BillTotals {
  const subtotalMinor = lines.reduce((sum, line) => sum + line.qty * line.unitMinor, 0);
  const cgstMinor = halfOfGst(subtotalMinor, gstPercent);
  const sgstMinor = cgstMinor;
  const exactMinor = subtotalMinor + cgstMinor + sgstMinor;
  const totalMinor = Math.floor((exactMinor + 50) / 100) * 100;
  return { subtotalMinor, cgstMinor, sgstMinor, roundOffMinor: totalMinor - exactMinor, totalMinor };
}

/** "12,34,567.89": Indian grouping and paise, no rupee sign, as a receipt prints a column. */
export function amount(minor: number): string {
  const sign = minor < 0 ? '-' : '';
  const abs = Math.abs(minor);
  return `${sign}${groupIndian(String(Math.floor(abs / 100)))}.${String(abs % 100).padStart(2, '0')}`;
}

const LINES: BillLine[] = [
  { name: 'Masala dosa', qty: 1, unitMinor: 9000 },
  { name: 'Paneer tikka', qty: 1, unitMinor: 24000 },
  { name: 'Chicken 65', qty: 1, unitMinor: 26000 },
  { name: 'Filter coffee', qty: 2, unitMinor: 3900 },
];

const GST_PERCENT = 5;

/**
 * "Your restaurant" rather than an invented name, so the drawing reads as the owner's own bill and
 * never as a customer we do not have. The GSTIN is the GST portal's documented example format.
 */
export const SAMPLE_BILL: SampleBill = {
  restaurant: 'Your restaurant',
  gstin: '21ABCDE1234F1Z5',
  fssai: '12345678901234',
  billNo: 'A-42',
  table: 'Table 4',
  time: '13:42',
  paidBy: 'UPI',
  gstPercent: GST_PERCENT,
  lines: LINES,
  ...priceSampleBill(LINES, GST_PERCENT),
};
