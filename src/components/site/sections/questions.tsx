import { FAQ, QUESTIONS_TITLE } from '@/lib/site/content';
import { Section } from '../section';

/** Native disclosures: they open with a tap, need no script, and are read out properly. */
export function Questions() {
  return (
    <Section id="questions" title={QUESTIONS_TITLE}>
      <div className="site-faq divide-y divide-border border-y border-border">
        {FAQ.map((item) => (
          <details key={item.q} className="group py-1">
            <summary className="flex items-start justify-between gap-6 rounded-[6px] py-3 font-semibold text-fg">
              {item.q}
            </summary>
            <p className="pb-4 pr-8 text-fg-muted">{item.a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}
