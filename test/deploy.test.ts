// The deploy kit for Eatinsta Insights' own site (EATINSTA_BUSINESS_SITE_DESIGN §10–§11, read with
// its banner: owner, 2026-12-04), copied from the super admin's. Insights' domain is given later, so
// every pin here holds before and after it is written in. The same server runs pos-backend, the
// super admin and pos-business, one folder per environment: a kit that names one of their folders,
// containers or ports would roll the wrong thing.
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';

const root = path.resolve(__dirname, '..');
const read = (file: string) => readFileSync(path.join(root, file), 'utf8');
/** The lines that do something: a comment may name the admin's repo, which is where the kit came from. */
const working = (file: string) =>
  read(file)
    .split('\n')
    .filter((line) => !/^\s*#/.test(line))
    .join('\n');

const made: string[] = [];
afterAll(() => {
  for (const dir of made) rmSync(dir, { recursive: true, force: true });
});

function tmp(name: string): string {
  const dir = mkdtempSync(path.join(os.tmpdir(), `ein-deploy-${name}-`));
  made.push(dir);
  return dir;
}

/** Runs a script with nothing of this machine's environment but PATH (and NODE_ENV), plus `env`. */
function shell(program: 'sh' | 'bash', script: string, { cwd, env = {} }: { cwd?: string; env?: Record<string, string> } = {}) {
  return spawnSync(program, ['-c', script], {
    cwd,
    env: { PATH: process.env.PATH, NODE_ENV: process.env.NODE_ENV, ...env },
    encoding: 'utf8',
  });
}

/** Every file of the kit that acts: the server's scripts and examples (not the runbook), the workflow and the image. */
const KIT = [
  ...readdirSync(path.join(root, 'deploy/server'))
    .filter((name) => name !== 'README.md')
    .map((name) => `deploy/server/${name}`),
  '.github/workflows/deploy.yml',
  'Dockerfile',
];

/** The other products on the shared server, by the names their own kits use. */
const OTHERS: Record<string, RegExp> = {
  'pos-backend': /eatinsta_pos(_qa)?\/server|\b412[01]\b/,
  'the super admin': /eatinsta_pos(_qa)?\/admin|eatinsta-pos(-qa)?-admin|eatinsta[-_]admin|\badmin\.eatinsta\.com|\b413[01]\b/,
  'pos-business': /eatinsta_pos(_qa)?\/business|eatinsta-pos(-qa)?-business|eatinsta[-_]business|\bbusiness\.eatinsta\.com|\b415[01]\b/,
};

/** What config.sh decides when it sits in Insights' folder inside an environment's folder on the server. */
function configIn(environmentFolder: 'eatinsta_pos' | 'eatinsta_pos_qa') {
  const dir = path.join(tmp('config'), environmentFolder, 'insights');
  mkdirSync(dir, { recursive: true });
  copyFileSync(path.join(root, 'deploy/server/config.sh'), path.join(dir, 'config.sh'));
  const result = shell('bash', 'source ./config.sh && printf "%s\\n" "$DEPLOY_ENV" "$DOMAIN" "$APP_CONTAINER" "$HOST_PORT" "$IMAGE"', {
    cwd: dir,
  });
  if (result.status !== 0) throw new Error(`config.sh failed: ${result.stderr}`);
  const [env, domain, container, port, image] = result.stdout.trimEnd().split('\n');
  return { env, domain, container, port, image };
}

/** The check job's steps, in order, each as its text. */
function checkSteps(workflow = read('.github/workflows/deploy.yml')): string[] {
  const job = workflow.slice(workflow.indexOf('\n  check:\n'), workflow.indexOf('\n  build:\n'));
  return job
    .slice(job.indexOf('\n    steps:\n'))
    .split(/\n(?=      - )/)
    .slice(1);
}

const GUARD = "Insights' domain is written in";
/** The files the domain is written into: the ones the guard reads. */
const DOMAIN_FILES = ['.github/workflows/deploy.yml', 'deploy/server/config.sh', 'deploy/server/apache-vhost.conf.example'];

/** The guard step's script in `workflow`, as the runner hands it to bash. */
function guardScript(workflow?: string): string {
  const step = checkSteps(workflow).find((text) => text.startsWith(`      - name: ${GUARD}\n`));
  if (!step) throw new Error(`the check job has no step named "${GUARD}"`);
  const lines = step.split('\n');
  const start = lines.indexOf('        run: |');
  if (start < 0) throw new Error(`"${GUARD}" has no run: | block`);
  const body: string[] = [];
  for (const line of lines.slice(start + 1)) {
    if (line !== '' && !line.startsWith('          ')) break;
    body.push(line.slice(10));
  }
  return body.join('\n');
}

/** The placeholder the guard looks for. It spells it with printf, so that it cannot find itself. */
function placeholder(): string {
  const word = guardScript().match(/printf '\[%s\]' '([^']+)'/)?.[1];
  if (!word) throw new Error('the guard does not say which placeholder it looks for');
  return `[${word}]`;
}

/** The three files as they are, with a domain written in wherever the placeholder stands. */
function withDomain(domain: string): Record<string, string> {
  return Object.fromEntries(DOMAIN_FILES.map((file) => [file, read(file).split(placeholder()).join(domain)]));
}

/**
 * A checkout holding only `files`, running the guard of its own workflow as the runner runs a
 * `shell: bash` step (-eo pipefail). Its own, so that writing the domain in reaches the guard too.
 */
function guardOver(files: Record<string, string>) {
  const dir = tmp('guard');
  for (const [file, body] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    writeFileSync(path.join(dir, file), body);
  }
  return shell('bash', `set -eo pipefail\n${guardScript(files['.github/workflows/deploy.yml'])}`, { cwd: dir });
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
  it('acts on Insights alone: its own folder, container, port and image in each environment', () => {
    expect(configIn('eatinsta_pos')).toMatchObject({
      env: 'production',
      container: 'eatinsta-pos-insights',
      port: '4140',
      image: expect.stringMatching(/\/eatinsta-insights:latest$/),
    });
    expect(configIn('eatinsta_pos_qa')).toMatchObject({
      env: 'qa',
      container: 'eatinsta-pos-qa-insights',
      port: '4141',
      image: expect.stringMatching(/\/eatinsta-insights:qa$/),
    });
    const workflow = read('.github/workflows/deploy.yml');
    expect(workflow).toContain('\n  ECR_REPOSITORY: eatinsta-insights\n');
    expect(workflow).toContain(
      "\n  DEPLOY_DIR: ${{ github.ref_name == 'production' && '/var/www/eatinsta_pos/insights' || '/var/www/eatinsta_pos_qa/insights' }}\n",
    );
    expect(workflow).toContain('\n  group: deploy-eatinsta-insights-${{ github.ref_name }}\n');
    const vhost = read('deploy/server/apache-vhost.conf.example');
    expect(vhost).toContain('\n    ProxyPass / http://127.0.0.1:4140/\n');
    expect(vhost).toContain('\n    ErrorLog ${APACHE_LOG_DIR}/eatinsta-pos-insights-error.log\n');
    expect(vhost).toContain('\n    CustomLog ${APACHE_LOG_DIR}/eatinsta-pos-insights-access.log combined\n');
  });

  it('names no other product’s folder, container, port, repository or domain on a line that does something', () => {
    for (const file of KIT)
      for (const [product, names] of Object.entries(OTHERS)) expect(working(file), `${file} names ${product}`).not.toMatch(names);
  });

  it('writes one domain everywhere it goes: production at it, qa at qa. in front of it', () => {
    const [, site, qaSite] =
      read('.github/workflows/deploy.yml').match(
        /\n {2}BUILD_SITE_URL: \$\{\{ github\.ref_name == 'production' && 'https:\/\/([^']+)' \|\| 'https:\/\/([^']+)' \}\}\n/,
      ) ?? [];
    expect(site, 'BUILD_SITE_URL names no domain').toBeTruthy();
    expect(qaSite).toBe(`qa.${site}`);
    expect(configIn('eatinsta_pos').domain).toBe(site);
    expect(configIn('eatinsta_pos_qa').domain).toBe(`qa.${site}`);
    expect(read('deploy/server/apache-vhost.conf.example')).toContain(`\n    ServerName ${site}\n`);
  });

  describe('until Insights’ domain is written in', () => {
    it('stops every run before anything else is checked, on every branch, and so before any build', () => {
      const steps = checkSteps();
      expect(steps[0]).toMatch(/^ {6}- uses: actions\/checkout@v4\n/);
      expect(steps[1]).toMatch(new RegExp(`^ {6}- name: ${GUARD}\\n`));
      expect(steps[1]).not.toMatch(/^ {8}if:/m);
      const workflow = read('.github/workflows/deploy.yml');
      expect(workflow).toMatch(/\n {2}build:\n(?: {4}.*\n)*? {4}needs: check\n/);
      expect(workflow).toMatch(/\n {2}deploy:\n(?: {4}.*\n)*? {4}needs: build\n/);
    });

    it('fails while any of the three files still holds the placeholder, and names all three', () => {
      for (const file of DOMAIN_FILES) {
        const files = withDomain('insights.example.com');
        files[file] += `# https://${placeholder()}\n`;
        const result = guardOver(files);
        expect(result.status, `${file} still holds the placeholder`).toBe(1);
        const error = result.stdout.split('\n').find((line) => line.startsWith('::error::'));
        expect(error).toContain(placeholder());
        for (const named of DOMAIN_FILES) expect(error).toContain(named);
      }
    });

    it('lets the run go on once the domain is written in, its own step included', () => {
      const result = guardOver(withDomain('insights.example.com'));
      expect(result.status, result.stdout + result.stderr).toBe(0);
      expect(result.stdout).not.toContain('::error::');
    });

    it('looks for the one placeholder the kit uses', () => {
      expect(guardScript()).toContain("printf '[%s]' 'INSIGHTS DOMAIN'");
      for (const file of DOMAIN_FILES)
        for (const found of read(file).match(/\[[A-Z][A-Z ]+\]/g) ?? []) expect(found, file).toBe(placeholder());
    });
  });

  it('builds each image for one environment and one address, and gives both to next build', () => {
    const workflow = read('.github/workflows/deploy.yml');
    expect(workflow).toContain("\n  BUILD_SITE_ENV: ${{ github.ref_name == 'production' && 'production' || 'qa' }}\n");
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
