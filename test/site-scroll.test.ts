// The public pages must scroll. globals.css (the console's, an exact copy of the super admin's)
// pins html and body to the window and hides body overflow; the public layout undoes that for
// itself alone. jsdom cannot scroll, so this pins the two halves of the arrangement; the real
// check is a browser wheel-and-PageDown probe (EATINSTA_BUSINESS_SITE_PLAN build record).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (file: string) => readFileSync(path.resolve(__dirname, '..', file), 'utf8');

describe('scrolling', () => {
  it('lets the public pages scroll the document, while the console keeps its own scroll region', () => {
    expect(read('src/app/globals.css')).toMatch(/body \{[^}]*overflow: hidden;/);
    expect(read('src/app/(site)/site.css')).toMatch(/body:has\(\.site-root\) \{\s*overflow: visible;\s*\}/);
    expect(read('src/app/(site)/site.css')).toMatch(/html:has\(\.site-root\),\s*body:has\(\.site-root\) \{\s*height: auto;\s*\}/);
    expect(read('src/app/(site)/layout.tsx')).toMatch(/className=\{`\$\{display\.variable\} site-root /);
  });
});
