// The deploy kit for business.eatinsta.com (EATINSTA_BUSINESS_SITE_DESIGN §10–§11), copied from
// the super admin's. These pins keep it pointed at this site: a copy that still names the admin's
// folder, container or port would roll the wrong thing on the shared server.
import { spawnSync } from 'node:child_process';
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

/** Runs a script with nothing of this machine's environment but PATH (and NODE_ENV), plus `env`. */
function shell(program: 'sh' | 'bash', script: string, { cwd, env = {} }: { cwd?: string; env?: Record<string, string> } = {}) {
  return spawnSync(program, ['-c', script], {
    cwd,
    env: { PATH: process.env.PATH, NODE_ENV: process.env.NODE_ENV, ...env },
    encoding: 'utf8',
  });
}

/** The Dockerfile's build stage, the one that runs `npm run build`. */
function buildStage(): string {
  const dockerfile = read('Dockerfile');
  return dockerfile.slice(dockerfile.indexOf('FROM base AS build'), dockerfile.indexOf('FROM base AS runtime'));
}

/** The build stage's check of its build args, run as `docker build` runs it: continued lines joined, by sh -c. */
function checkBuildArgs(args: Record<string, string>) {
  const run = buildStage()
    .replace(/\\\n/g, '')
    .split('\n')
    .find((line) => line.startsWith('RUN case '));
  if (!run) throw new Error('the build stage has no RUN that checks its build args');
  return shell('sh', run.slice('RUN '.length), { env: args });
}

const QA_BUILD = {
  NEXT_PUBLIC_API_BASE: 'https://qa.api.eatinsta.com',
  NEXT_PUBLIC_GOOGLE_CLIENT_ID: 'a-web-client-id',
  NEXT_PUBLIC_SITE_URL: 'https://qa.insights.example.com',
  NEXT_PUBLIC_SITE_ENV: 'qa',
};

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

  it('builds each image for one environment and one address, and gives both to next build', () => {
    const workflow = read('.github/workflows/deploy.yml');
    expect(workflow).toContain("BUILD_SITE_ENV: ${{ github.ref_name == 'production' && 'production' || 'qa' }}");
    expect(workflow).toContain(
      "BUILD_SITE_URL: ${{ github.ref_name == 'production' && 'https://business.eatinsta.com' || 'https://qa.business.eatinsta.com' }}",
    );
    expect(workflow).toContain('NEXT_PUBLIC_SITE_ENV=${{ env.BUILD_SITE_ENV }}');
    expect(workflow).toContain('NEXT_PUBLIC_SITE_URL=${{ env.BUILD_SITE_URL }}');
    // A build arg reaches `npm run build` only if the stage that runs it declares the arg first.
    const stage = buildStage();
    for (const name of ['NEXT_PUBLIC_SITE_ENV', 'NEXT_PUBLIC_SITE_URL']) {
      expect(stage).toMatch(new RegExp(`^ARG ${name}$`, 'm'));
      expect(stage.indexOf(`ARG ${name}`)).toBeLessThan(stage.indexOf('npm run build'));
    }
  });

  it('refuses to build an image that does not say whether it is production or qa', () => {
    expect(checkBuildArgs(QA_BUILD).status).toBe(0);
    expect(checkBuildArgs({ ...QA_BUILD, NEXT_PUBLIC_SITE_ENV: 'production' }).status).toBe(0);
    for (const env of ['', 'prod', 'staging', 'Production']) {
      const result = checkBuildArgs({ ...QA_BUILD, NEXT_PUBLIC_SITE_ENV: env });
      expect(result.status, `NEXT_PUBLIC_SITE_ENV=${env}`).toBe(1);
      expect(result.stderr).toContain(`NEXT_PUBLIC_SITE_ENV must be production or qa, got '${env}'`);
    }
  });

  it('refuses to build an image with no https address of its own', () => {
    for (const url of ['', 'http://localhost:3320']) {
      const result = checkBuildArgs({ ...QA_BUILD, NEXT_PUBLIC_SITE_URL: url });
      expect(result.status, `NEXT_PUBLIC_SITE_URL=${url}`).toBe(1);
      expect(result.stderr).toContain(`NEXT_PUBLIC_SITE_URL must be an https:// URL, got '${url}'`);
    }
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
