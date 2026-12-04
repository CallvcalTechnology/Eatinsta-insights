import Link from 'next/link';
import { companyName, emailHref, whatsappHref } from '@/lib/site/contact';
import { INSIGHTS } from '@/lib/site/content';
import { Brand } from './brand';
import { SessionLink } from './session-link';

/** The end of every public page. Contacts and the company's name appear once the owner gives them. */
export function SiteFooter() {
  const whatsapp = whatsappHref();
  const email = emailHref();
  const company = companyName();
  return (
    <footer className="mt-8 border-t border-border">
      <div className="site-wrap flex flex-col gap-8 py-12 sm:flex-row sm:items-start sm:justify-between">
        <Brand />
        <ul className="flex flex-col gap-3 text-[15px] sm:items-end">
          <li>
            <SessionLink look="link" signedOut={`Sign in to ${INSIGHTS}`} signedIn={`Open ${INSIGHTS}`} />
          </li>
          <li>
            <Link href="/privacy" className="site-link">
              Privacy
            </Link>
          </li>
          {whatsapp ? (
            <li>
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="site-link">
                WhatsApp
              </a>
            </li>
          ) : null}
          {email ? (
            <li>
              <a href={email} className="site-link">
                Email
              </a>
            </li>
          ) : null}
          {company ? <li className="text-fg-muted">© 2026 {company}</li> : null}
        </ul>
      </div>
    </footer>
  );
}
