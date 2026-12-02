// Insights' own pins, as the admin pins its own (its test/restaurants.test.tsx,
// "the admin itself").
//
// Raw HTML is forbidden by the eslint config (m4), and the config is the ONLY
// thing that forbids it: `expect(document.querySelector('[dangerouslySetInnerHTML]'))`
// was standing in for it and could never fail, because React does not emit that
// attribute (the websites' security review, finding 8). So the rule itself is
// what is asserted here: that it is an error, and that it really fires.

import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = (file: string) => path.resolve(__dirname, '..', file);

/** Every source file under `src`, so a pin cannot be dodged by moving code. */
function sources(dir = root('src')): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) return sources(full);
    return /\.(ts|tsx|css)$/.test(e.name) ? [full] : [];
  });
}

/** The only `/v1/auth` routes this site may name (O2-R1). */
const AUTH_ROUTES = ['/v1/auth/google', '/v1/auth/logout', '/v1/auth/refresh'];

describe('Eatinsta Insights itself', () => {
  it('names no sign-in route but Google, logout and refresh (O2-R1)', () => {
    const found = sources().flatMap((file) =>
      (readFileSync(file, 'utf8').match(/\/v1\/auth[a-z/-]*/g) ?? [])
        .filter((route) => !AUTH_ROUTES.includes(route))
        .map((route) => `${path.relative(root(''), file)}: ${route}`),
    );
    expect(found).toEqual([]);
  });

  it('no code of the one-time-code path is left, named or imported (G3)', () => {
    // Comment lines are skipped: a comment that says there is no one-time code
    // any more is the point, not a leftover.
    const code = (file: string) =>
      readFileSync(file, 'utf8')
        .split('\n')
        .filter((l) => !/^\s*(\/\/|\/?\*)/.test(l))
        .join('\n');
    const found = sources()
      .filter((file) => /\botp\b|one-time code|\bSMS\b|live-challenge|hooks\/countdown/i.test(code(file)))
      .map((file) => path.relative(root(''), file));
    expect(found).toEqual([]);
  });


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
