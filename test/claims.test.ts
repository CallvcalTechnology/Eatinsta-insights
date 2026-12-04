// The landing page may only say what the app does today (EATINSTA_BUSINESS_SITE_DESIGN §3–§4).
// This reads every public-page source, skipping comment lines, so a banned claim cannot hide in
// a component, the copy table or a route.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = path.resolve(__dirname, '..');
const PUBLIC_SOURCES = ['src/lib/site', 'src/components/site', 'src/app/(site)'];

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return files(full);
    return /\.(ts|tsx)$/.test(name) ? [full] : [];
  });
}

const BANNED: RegExp[] = [
  /seamless/i,
  /all-in-one/i,
  /ai-powered/i,
  /next-gen/i,
  /empower/i,
  /compliant/i, // the accountant's answers are pending: never "GST-compliant"
  /loyalty/i,
  /\breports?\b/i,
  /split (the )?bills?/i,
  /merge tables?/i,
  /play store/i,
  /app store/i,
  /only you can see/i, // Eatinsta's admins can see every store's sales
  /\bios\b/i,
  /never leave/i, // customers sync to staff phones and sit in backups: only "never sent to Eatinsta" is true
  /\byet\b/i, // no roadmap promises
];

function offending(): string[] {
  return PUBLIC_SOURCES.flatMap((dir) => files(path.join(root, dir))).flatMap((file) =>
    readFileSync(file, 'utf8')
      .split('\n')
      .filter((line) => !/^\s*(\/\/|\/?\*)/.test(line))
      .flatMap((line) =>
        BANNED.filter((re) => re.test(line)).map((re) => `${path.relative(root, file)}: ${re} in "${line.trim()}"`),
      ),
  );
}

describe('the landing page makes no claim the app cannot keep', () => {
  it('uses none of the banned words or claims', () => {
    expect(offending()).toEqual([]);
  });

  it('reads the public sources it is meant to guard', () => {
    expect(PUBLIC_SOURCES.flatMap((dir) => files(path.join(root, dir))).length).toBeGreaterThan(5);
  });
});
