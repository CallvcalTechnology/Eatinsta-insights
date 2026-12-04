// The deploy kit for business.eatinsta.com (EATINSTA_BUSINESS_SITE_DESIGN §10–§11), copied from
// the super admin's. These pins keep it pointed at this site: a copy that still names the admin's
// folder, container or port would roll the wrong thing on the shared server.
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (file: string) => readFileSync(path.resolve(__dirname, '..', file), 'utf8');
/** The lines that do something: a comment may name the admin's repo, which is where the kit came from. */
const working = (file: string) =>
  read(file)
    .split('\n')
    .filter((line) => !/^\s*#/.test(line))
    .join('\n');

describe('the deploy kit', () => {
  it('acts on the business site and never on the super admin', () => {
    const config = read('deploy/server/config.sh');
    for (const expected of [
      'ECR_REPOSITORY="eatinsta-business"',
      'DOMAIN="business.eatinsta.com"',
      'DOMAIN="qa.business.eatinsta.com"',
      'APP_CONTAINER="eatinsta-pos-business"',
      'APP_CONTAINER="eatinsta-pos-qa-business"',
      'HOST_PORT="4140"',
      'HOST_PORT="4141"',
    ])
      expect(config).toContain(expected);
    for (const file of ['deploy/server/config.sh', 'deploy/server/apache-vhost.conf.example', '.github/workflows/deploy.yml'])
      expect(working(file)).not.toMatch(/eatinsta-pos(-qa)?-admin|eatinsta[-_]admin|\badmin\.eatinsta\.com|413[01]/);
  });

  it('builds each image for one address, as it does for the API and the Google client', () => {
    const workflow = read('.github/workflows/deploy.yml');
    expect(workflow).toContain(
      "BUILD_SITE_URL: ${{ github.ref_name == 'production' && 'https://business.eatinsta.com' || 'https://qa.business.eatinsta.com' }}",
    );
    expect(workflow).toContain('NEXT_PUBLIC_SITE_URL=${{ env.BUILD_SITE_URL }}');
    expect(read('Dockerfile')).toMatch(/NEXT_PUBLIC_SITE_URL must be an https:\/\/ URL/);
  });

  it('refuses a production build while anything still blocks the public launch', () => {
    const workflow = read('.github/workflows/deploy.yml');
    expect(workflow).toMatch(/- name: Production launch check\n\s+if: github\.ref_name == 'production'\n\s+run: npm run check:launch/);
    expect(JSON.parse(read('package.json')).scripts['check:launch']).toBe('LAUNCH_CHECK=1 vitest run test/launch-gate.test.ts');
  });

  it('says where every server file came from, so drift from the admin’s can be found', () => {
    const dir = path.resolve(__dirname, '../deploy/server');
    const files = readdirSync(dir).filter((name) => name !== 'README.md');
    expect(files.length).toBeGreaterThan(8);
    for (const name of files)
      expect(read(`deploy/server/${name}`)).toMatch(new RegExp(`^# From eatinsta-pos-admin [0-9a-f]{7} \\(deploy/server/${name.replace('.', '\\.')}\\)`, 'm'));
  });

  it('answers the deploy’s health check', () => {
    expect(read('src/app/healthz/route.ts')).toContain("Response.json({ status: 'ok' }");
  });
});
