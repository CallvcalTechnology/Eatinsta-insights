// Insights' own pins, as the admin pins its own (its test/restaurants.test.tsx,
// "the admin itself").
//
// Raw HTML is forbidden by the eslint config (m4), and the config is the ONLY
// thing that forbids it: `expect(document.querySelector('[dangerouslySetInnerHTML]'))`
// was standing in for it and could never fail, because React does not emit that
// attribute (the websites' security review, finding 8). So the rule itself is
// what is asserted here: that it is an error, and that it really fires.

import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = (file: string) => path.resolve(__dirname, '..', file);

describe('Eatinsta Insights itself', () => {
  it('raw HTML is a lint error (react/no-danger)', async () => {
    const { ESLint } = await import('eslint');
    const eslint = new ESLint({ cwd: root('') });
    const config = (await eslint.calculateConfigForFile(root('src/components/analytics/sections/overview.tsx'))) as {
      rules: Record<string, unknown[]>;
    };
    expect(config.rules['react/no-danger']![0]).toBe(2);
    const [result] = await eslint.lintText('export const X = () => <div dangerouslySetInnerHTML={{ __html: "x" }} />;\n', {
      filePath: root('src/components/probe.tsx'),
    });
    expect(result!.messages.map((m) => [m.ruleId, m.severity])).toContainEqual(['react/no-danger', 2]);
  }, 30_000);
});
