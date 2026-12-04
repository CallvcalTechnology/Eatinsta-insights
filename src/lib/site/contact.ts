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

/** A wa.me link from the number's digits; none for a placeholder or a number with no digits. */
export function whatsappHrefFor(number: string, text: string): string | null {
  if (isPlaceholder(number)) return null;
  const digits = number.replace(/\D/g, '');
  return digits ? `https://wa.me/${digits}?text=${encodeURIComponent(text)}` : null;
}

export function emailHrefFor(email: string): string | null {
  return isPlaceholder(email) || !email.includes('@') ? null : `mailto:${email}`;
}

/** What still keeps the site from a public launch, by the name `check:launch` prints. */
export function launchBlockers(contact: Contact, policyPublished: boolean): string[] {
  const missing = [contact.whatsapp, contact.email, contact.company].filter(isPlaceholder);
  return policyPublished ? missing : [...missing, 'PRIVACY_POLICY_PUBLISHED'];
}

export const whatsappHref = (): string | null => whatsappHrefFor(CONTACT.whatsapp, WHATSAPP_GREETING);
export const emailHref = (): string | null => emailHrefFor(CONTACT.email);
/** The company's name for the footer, once the owner has given it. */
export const companyName = (): string | null => (isPlaceholder(CONTACT.company) ? null : CONTACT.company);
