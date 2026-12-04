# Deploying Eatinsta Insights

From eatinsta-pos-admin 808a6e4 (`deploy/server/`, the super admin's runbook), with this site's names. The scripts are the
admin's, word for word, apart from `config.sh`'s values and a few comments. Keep them in step.

**Insights' domain is not given yet** (owner, 2026-12-04). Until it is, every address below reads `[INSIGHTS DOMAIN]`,
and so do `.github/workflows/deploy.yml`, `config.sh` and `apache-vhost.conf.example`. While any of those three still
holds it, the workflow's first check fails on every branch, and nothing is built or deployed. First-time setup, step 1,
writes it in.

| Branch | Environment | URL | Server folder | Container | Port |
|---|---|---|---|---|---|
| `production` | production | https://[INSIGHTS DOMAIN] | `/var/www/eatinsta_pos/insights` | `eatinsta-pos-insights` | 127.0.0.1:4140 |
| `qa` | qa | https://qa.[INSIGHTS DOMAIN] | `/var/www/eatinsta_pos_qa/insights` | `eatinsta-pos-qa-insights` | 127.0.0.1:4141 |

Each folder sits beside pos-backend's (`server`), the super admin's (`admin`) and pos-business's (`business`) in its
environment's folder. The scripts are the same in both; the folder they are in decides which environment they act on
(`config.sh`).

```bash
git push origin qa            # builds the qa image and deploys it to qa
git push origin production    # builds the production image and deploys it to production
```

No other branch deploys anything. A commit whose message contains `[skip ci]` starts no run at all.

**Production waits for the launch gate** (EATINSTA_BUSINESS_SITE_DESIGN §11). On the `production` branch the workflow runs
`npm run check:launch`, which fails while the WhatsApp number, the email, the company's name or the published privacy
policy is still missing from `src/lib/site/contact.ts`. qa has no such check. The device checks in §11 (printers, two
phones, backup) are people's work and are not automated; do them before pushing `production`.

## One image per environment

`next build` compiles the API origin, the Google client ID, this site's own address and its environment (production or
qa) into the browser bundle, the Content-Security-Policy, every page's links and robots.txt, so production and qa are
**different images**, built from their own branch with their own values (`.github/workflows/deploy.yml`, `env:`). Only
the production image is offered to search engines; qa's asks them to read nothing. Their tags carry the environment's name:
`production-<git sha>` and `latest`, `qa-<git sha>` and `qa`. `config.sh` refuses to run the other environment's tag,
which would point this site at the other API. There is nothing to configure on the server: `.env` is optional and cannot
change any of those values (`.env.example` says why).

## Everyday

```bash
cd /var/www/eatinsta_pos/insights       # or /var/www/eatinsta_pos_qa/insights
./status.sh                             # container, memory, /healthz
./logs.sh                               # follow the log
./deploy.sh                             # redeploy the environment's latest build
IMAGE_TAG=production-<git sha> ./deploy.sh   # roll back to (or forward to) one build
./stop.sh && ./app.sh                   # restart on the image already pulled
```

`deploy.sh` pulls, restarts, waits for `/healthz`, and puts the previous image back if the new one does not answer within
60 seconds. `prune.sh` (run by every deploy) removes this site's old images; any build can still be brought back from ECR
by its tag. The ECR repository, `eatinsta-insights`, is created by the workflow's first run.

## First-time setup (not done yet), in this order

1. **The domain:** once the owner gives it, replace every `[INSIGHTS DOMAIN]` with it in one commit: in
   `.github/workflows/deploy.yml`, `deploy/server/config.sh` and `deploy/server/apache-vhost.conf.example` (the three
   the check reads), in this runbook and in the Dockerfile's example. qa's address follows: `qa.` and the domain.
   `npm test` checks that the workflow, `config.sh` and the Apache example name the same domain.
2. **DNS:** A records `[INSIGHTS DOMAIN]` and `qa.[INSIGHTS DOMAIN]` → the server (the same address as
   `api.eatinsta.com`).
3. **The server**, for each environment (shown for production; qa uses `_qa`, `qa.[INSIGHTS DOMAIN]`, 4141 and
   `eatinsta-pos-qa-insights`). Check that the port is still free first: `ss -ltn | grep 414`.

   ```bash
   # From a checkout of this repo on your machine: the folder, and the example the next lines use
   # (the first deploy brings the scripts).
   ssh ubuntu@13.205.83.22 "mkdir -p /var/www/eatinsta_pos/insights" &&
     scp deploy/server/apache-vhost.conf.example deploy/server/.env.example ubuntu@13.205.83.22:/var/www/eatinsta_pos/insights/
   # Then on the server:
   cd /var/www/eatinsta_pos/insights
   sudo cp apache-vhost.conf.example /etc/apache2/sites-available/eatinsta-pos-insights.conf
   sudo a2ensite eatinsta-pos-insights && sudo apache2ctl configtest && sudo systemctl reload apache2
   sudo certbot --apache -d [INSIGHTS DOMAIN] --redirect
   ```

   The first push of the branch copies the scripts and `.env.example` into the folder; a `.env` is optional and can
   be made from it afterwards.

4. **Google:** the web client's **Authorised JavaScript origins** must list both addresses, or the sign-in button refuses
   to load (Google Cloud console → Credentials → the web client). Before the public launch, the OAuth consent screen's
   home page and privacy-policy link should point at this site too.
5. **pos-backend:** add both addresses to `CORS_ORIGINS` in both servers' `.env`, then recreate the API on its running
   image (`IMAGE=<running image id> ./api.sh`). Without that the browser refuses every sign-in and sales call.
6. **GitHub:** the settings below, on this repository.
7. Push `qa`. Push `production` only after the launch gate.

## GitHub settings the workflow needs

Repository → Settings → Secrets and variables → Actions, the same as the super admin's:

| Kind | Name | What |
|---|---|---|
| secret | `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | the `ecr` IAM user's keys (it can push to ECR in ap-south-1) |
| secret | `SSH_PRIVATE_KEY` | the key for `ubuntu@` the server (the whole file) |
| variable | `SSH_HOST` | the server's hostname |
| variable | `SSH_KNOWN_HOSTS` (optional) | output of `ssh-keyscan <SSH_HOST>`; pins the host key |
| variable | `SSH_USER` (optional) | defaults to `ubuntu` |
