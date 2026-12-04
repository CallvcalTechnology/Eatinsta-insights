/**
 * How owners reach Eatinsta from the public pages (EATINSTA_BUSINESS_SITE_DESIGN §7, §11).
 *
 * The number, the address and the company's legal name are the owner's to give. Until then each
 * is a placeholder in the privacy draft's style; the page then links nowhere that could break, and
 * the production launch check (`npm run check:launch`) refuses to pass.
 */

export interface Contact {
  whatsapp: string;
  email: string;
  company: string;
}

export const CONTACT: Contact = {
  whatsapp: '[WHATSAPP NUMBER]',
  email: '[CONTACT EMAIL]',
  company: '[LEGAL ENTITY NAME]',
};

/** True once the final privacy policy is published at /privacy (the owner's and the lawyer's). */
export const PRIVACY_POLICY_PUBLISHED = false;

/** The message a new owner's WhatsApp opens with. */
export const WHATSAPP_GREETING = 'Hi, I would like to try EatInsta POS IQ at my restaurant.';

export function isPlaceholder(value: string): boolean {
  return /^\[.*\]$/.test(value.trim());
}

/**
 * The number as wa.me wants it: + and the country code, then the number (E.164), spaces, dashes
 * and brackets ignored. A number without its country code opens a WhatsApp error page, so it
 * counts as no number.
 */
function waDigits(number: string): string | null {
  const compact = number.replace(/[\s().-]/g, '');
  return /^\+[1-9]\d{9,14}$/.test(compact) ? compact.slice(1) : null;
}

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** A wa.me link; none for a placeholder or a number wa.me could not open. */
export function whatsappHrefFor(number: string, text: string): string | null {
  if (isPlaceholder(number)) return null;
  const digits = waDigits(number);
  return digits ? `https://wa.me/${digits}?text=${encodeURIComponent(text)}` : null;
}

export function emailHrefFor(email: string): string | null {
  return isPlaceholder(email) || !EMAIL.test(email.trim()) ? null : `mailto:${email.trim()}`;
}

/**
 * What still keeps the site from a public launch, by the name `check:launch` prints: each
 * placeholder, and any contact detail that is filled in but would not work.
 */
export function launchBlockers(contact: Contact, policyPublished: boolean): string[] {
  const blockers: string[] = [];
  if (isPlaceholder(contact.whatsapp)) blockers.push(contact.whatsapp);
  else if (!waDigits(contact.whatsapp)) blockers.push('WHATSAPP NUMBER with + and the country code');
  if (isPlaceholder(contact.email)) blockers.push(contact.email);
  else if (!emailHrefFor(contact.email)) blockers.push('CONTACT EMAIL that is a real address');
  if (isPlaceholder(contact.company) || !contact.company.trim()) blockers.push('[LEGAL ENTITY NAME]');
  if (!policyPublished) blockers.push('PRIVACY_POLICY_PUBLISHED');
  return blockers;
}

export const whatsappHref = (): string | null => whatsappHrefFor(CONTACT.whatsapp, WHATSAPP_GREETING);
export const emailHref = (): string | null => emailHrefFor(CONTACT.email);
/** The company's name for the footer, once the owner has given it. */
export const companyName = (): string | null => (isPlaceholder(CONTACT.company) ? null : CONTACT.company);
