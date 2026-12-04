// The bill drawn on the landing page is priced by code, so its figures always add up.
import { describe, expect, it } from 'vitest';
import { SAMPLE_BILL, amount, priceSampleBill } from '@/lib/site/sample-bill';

describe('the sample bill on the landing page', () => {
  it('adds up the way a 5% GST restaurant bill does', () => {
    expect(priceSampleBill(SAMPLE_BILL.lines, 5)).toEqual({
      subtotalMinor: 66800,
      cgstMinor: 1670,
      sgstMinor: 1670,
      roundOffMinor: -40,
      totalMinor: 70100,
    });
  });

  it('draws the figures it was priced with', () => {
    expect(SAMPLE_BILL).toMatchObject(priceSampleBill(SAMPLE_BILL.lines, 5));
  });

  it('rounds each half of the GST to the paisa, half up', () => {
    // 2.5% of 110 paise is 2.75 paise.
    expect(priceSampleBill([{ name: 'Tea', qty: 1, unitMinor: 110 }], 5)).toMatchObject({ cgstMinor: 3, sgstMinor: 3 });
  });

  it('prints amounts the Indian way, without the rupee sign', () => {
    expect(amount(123456789)).toBe('12,34,567.89');
    expect(amount(9000)).toBe('90.00');
    expect(amount(-40)).toBe('-0.40');
  });
});
