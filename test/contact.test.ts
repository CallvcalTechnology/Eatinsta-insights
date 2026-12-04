// How owners reach us. The real number, address and company name come from the owner; until
// then the page must never link to a broken wa.me or mailto address.
import { describe, expect, it } from 'vitest';
import { emailHrefFor, isPlaceholder, launchBlockers, whatsappHrefFor } from '@/lib/site/contact';

describe('how owners reach us', () => {
  it('knows a placeholder when it sees one', () => {
    expect(isPlaceholder('[WHATSAPP NUMBER]')).toBe(true);
    expect(isPlaceholder('+91 98765 43210')).toBe(false);
  });

  it('builds a wa.me link from the digits only', () => {
    expect(whatsappHrefFor('+91 98765-43210', 'Hi there')).toBe('https://wa.me/919876543210?text=Hi%20there');
  });

  it('gives no WhatsApp link for a placeholder or a number with no digits', () => {
    expect(whatsappHrefFor('[WHATSAPP NUMBER]', 'Hi')).toBeNull();
    expect(whatsappHrefFor('call us', 'Hi')).toBeNull();
  });

  it('gives no email link for a placeholder', () => {
    expect(emailHrefFor('[CONTACT EMAIL]')).toBeNull();
    expect(emailHrefFor('hello@example.com')).toBe('mailto:hello@example.com');
  });

  it('names everything that still blocks a public launch', () => {
    expect(
      launchBlockers({ whatsapp: '[WHATSAPP NUMBER]', email: 'a@b.in', company: '[LEGAL ENTITY NAME]' }, false),
    ).toEqual(['[WHATSAPP NUMBER]', '[LEGAL ENTITY NAME]', 'PRIVACY_POLICY_PUBLISHED']);
    expect(launchBlockers({ whatsapp: '+91 98765 43210', email: 'a@b.in', company: 'Acme Pvt Ltd' }, true)).toEqual([]);
  });
});
