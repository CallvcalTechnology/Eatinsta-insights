// The landing page's drawings (EATINSTA_BUSINESS_SITE_DESIGN §7–§8): real text, not pictures of
// text, so they read out, scale, and stay true to the figures in src/lib/site.
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BillCallouts } from '@/components/site/drawings/bill-callouts';
import { DataReceipt } from '@/components/site/drawings/data-receipt';
import { KotSplit } from '@/components/site/drawings/kot-split';
import { PrintedBill } from '@/components/site/drawings/printed-bill';
import { StaffPin } from '@/components/site/drawings/staff-pin';
import { DATA_SENT, DATA_STAYS } from '@/lib/site/content';
import { SAMPLE_BILL } from '@/lib/site/sample-bill';

describe('the printed bill', () => {
  it('prints every line of the sample bill as real text', () => {
    render(<PrintedBill />);
    for (const line of SAMPLE_BILL.lines) expect(screen.getByText(line.name, { exact: false })).toBeInTheDocument();
  });

  it('totals ₹701 and ends with no internet', () => {
    render(<PrintedBill />);
    expect(screen.getByText('Total').closest('[data-line]')!.textContent).toContain('701.00');
    expect(screen.getByText('No internet. Saved on this phone.')).toBeInTheDocument();
  });

  it('is described for screen readers in one sentence', () => {
    render(<PrintedBill />);
    expect(screen.getByRole('figure', { name: /bill.*₹701.*no internet/i })).toBeInTheDocument();
  });

  it('prints, rather than just sits there, only when asked', () => {
    const { container, rerender } = render(<PrintedBill />);
    expect(container.querySelector('[data-print]')).toBeNull();
    rerender(<PrintedBill animate />);
    expect(container.querySelector('[data-print]')).not.toBeNull();
  });
});

describe('the kitchen tickets', () => {
  it('splits one order between two kitchens', () => {
    render(<KotSplit />);
    expect(screen.getByText('Tandoor')).toBeInTheDocument();
    expect(screen.getByText('Main kitchen')).toBeInTheDocument();
    expect(screen.getAllByText('KOT 18')).toHaveLength(2);
  });
});

describe('the bill, explained', () => {
  it('points out what an owner gets on every bill', () => {
    render(<BillCallouts />);
    for (const note of ['Your GSTIN', 'Your FSSAI number', 'CGST and SGST, worked out', 'A UPI QR, so guests pay you directly'])
      expect(screen.getByText(note)).toBeInTheDocument();
  });
});

describe('signing in', () => {
  it('asks who is signing in, as the app does', () => {
    render(<StaffPin />);
    expect(screen.getByText('Who is signing in?')).toBeInTheDocument();
  });
});

describe('the data receipt', () => {
  it('itemises what is sent and what stays', () => {
    render(<DataReceipt sent={DATA_SENT} stays={DATA_STAYS} />);
    expect(within(screen.getByRole('list', { name: 'Sent to Eatinsta' })).getAllByRole('listitem')).toHaveLength(
      DATA_SENT.length,
    );
    expect(within(screen.getByRole('list', { name: 'Stays on your phone' })).getAllByRole('listitem')).toHaveLength(
      DATA_STAYS.length,
    );
  });
});
