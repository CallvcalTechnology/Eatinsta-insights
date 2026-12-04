import type { ReactNode } from 'react';
import { STORIES, type StoryId } from '@/lib/site/content';
import { Section } from './section';

/** A section told by its words in content.ts and shown by one drawing. */
export function StorySection({ id, figure }: { id: StoryId; figure?: ReactNode }) {
  const story = STORIES[id];
  return (
    <Section id={id} title={story.title} figure={figure}>
      {story.body.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      {story.points ? (
        <ul className="site-points space-y-2 pt-1 text-[16px] leading-[25px]">
          {story.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      ) : null}
    </Section>
  );
}
