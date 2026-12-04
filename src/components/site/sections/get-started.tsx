import { GET_STARTED_TITLE, STEPS } from '@/lib/site/content';
import { Section } from '../section';
import { WhatsAppButton } from '../whatsapp-button';

/** The only numbered list on the page, because it is the only real sequence. */
export function GetStarted() {
  return (
    <Section id="get-started" title={GET_STARTED_TITLE}>
      <ol className="site-steps space-y-6 pt-2">
        {STEPS.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <div className="pt-6 empty:hidden">
        <WhatsAppButton whenUnset="hide" />
      </div>
    </Section>
  );
}
