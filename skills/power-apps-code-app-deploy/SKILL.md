---
name: power-apps-code-app-deploy
description: Deploy a Power Apps code app (the React/Vite apps pushed with the npm Power Apps CLI, `pa app push`) automatically from GitHub Actions as a service principal, so merging to main updates the live app with no Mac. Use when Tyler asks why a merged code-app change isn't showing in Power Apps or why a code app is blank or black in a Teams tab, wants a code app to deploy itself, asks to set up or fix that deploy, or a deploy run fails. Not for canvas or model-driven apps built in the maker portal, or for solutions moved with `pac solution import`.
---

# Auto-deploying a Power Apps code app from GitHub

## Why it's needed

Merging a code-app change on GitHub doesn't change the live app: someone
has to build it and run `pa app push`, which signs in as a person through a
browser. Cloud sessions can't do that (there's no browser sign-in, and
Power Apps hosts aren't on their network allowlist), so their changes stay
undeployed until Tyler builds on the Mac. When Tyler says "I can't see the
change", check this first: merged is not deployed.

The fix is a GitHub Actions workflow that runs the same build and push as a
service principal on every merge.

## How the CLI signs in without a person (`@microsoft/power-apps-cli`, checked at 1.5.0)

- With `CI=true` (GitHub Actions sets it) or `PA_CLI_USE_SP_AUTH=true`,
  the CLI uses a client-credential sign-in from `PA_CLI_SP_CLIENT_ID`,
  `PA_CLI_SP_CLIENT_SECRET` and `PA_CLI_SP_TENANT_ID`. It never falls back
  to a cached user, so missing values fail loudly.
- It reads the environment and app IDs from `power.config.json`; pass
  `--non-interactive`.
- `pa app share --principal <object-id> --access edit` shares the app with
  a service principal (by its **Enterprise application object ID**, not
  the client ID).

## The workflow

Keep it in the repo as `.github/workflows/<app>-deploy.yml`:

- trigger on `push` to `main` with `paths:` limited to the app folder and
  the workflow file, plus `workflow_dispatch` for on-demand runs;
- `concurrency` with `cancel-in-progress: false` (never cut a push off
  halfway);
- `environment: <app>` so the secrets live in a GitHub environment limited
  to `main`, not in repo-wide secrets;
- a first step that checks the three secrets exist and, if not, writes a
  `::notice` and skips the rest, so the workflow can merge before setup
  without failing;
- install with the repo's own lockfile (`bun install --frozen-lockfile` for
  `bun.lock`), build, then
  `npx -y @microsoft/power-apps-cli@<pinned version> app push --non-interactive`;
- pass the `PA_CLI_SP_*` values as `env:` **on the push step only**, so
  package install scripts never see them.

A working example: `western-us-brands/.github/workflows/taskjoy-deploy.yml`.

## One-time setup (Tyler does this; Claude walks through it)

1. **App registration** (entra.microsoft.com → App registrations → New
   registration): single tenant, no redirect URI, no API permissions.
   Copy the Application (client) ID and Directory (tenant) ID. Then
   Certificates & secrets → New client secret (6 months); copy the
   **Value** (shown once), not the Secret ID.
2. **Application user** (Power Platform admin center → Manage →
   Environments → the environment → Settings → Users + permissions →
   Application users → New app user): pick the app, the environment's
   top-level business unit (the box can start empty; it's usually named
   like the org's `orgxxxx` host), role System Administrator.
3. **Share the app with it as co-owner**, on the Mac from the app folder:
   `npx @microsoft/power-apps-cli app share --principal <object-id> --access edit`.
   Without this the push signs in fine, then fails with
   `PowerAppsNoAccess` ("The user does not have access to the app"); that
   error also prints the object ID.
4. **GitHub**: Settings → Environments → the environment (it exists
   already if the workflow has run once) → allow only `main` → three
   **environment secrets**, names typed exactly: `<APP>_SP_CLIENT_ID`,
   `<APP>_SP_CLIENT_SECRET`, `<APP>_SP_TENANT_ID`.
5. **First run**: start it with `workflow_dispatch` and read the push
   step's log for "App pushed successfully".

Tyler pastes the secret only into GitHub, never into the chat.

## Walking Tyler through it

- One screen at a time, then wait for "done" or a screenshot.
- GitHub's secret form has a box called **Value**, and so does Entra's
  secret list: say which one you mean. Tyler types each secret's **Name**;
  GitHub won't ask for "client ID".
- Ask for a screenshot of the environment's secret list (it shows names
  only) when a run says secrets are missing: a typo, such as a dropped
  last letter, is the usual cause.

## From a cloud session

What works through `gh api`: starting the workflow
(`POST .../actions/workflows/<file>/dispatches -f ref=main`), reading runs,
jobs and job logs. What's blocked: reading or writing environment or
secret settings, and deleting branches. So Claude can start and check
deploys; Tyler does the settings.

## When a run fails

| Log says | Cause |
|---|---|
| notice: secrets aren't set | A secret name is wrong or missing |
| `AADSTS7000215` | Wrong or expired client secret (or the Secret ID was pasted) |
| `AADSTS700016` | Wrong client or tenant ID |
| `PowerAppsNoAccess` | Step 3 missing |
| Forbidden on the environment | Step 2 missing |
| build error | Same as on the Mac; the live app is untouched |

## Notes

- If the tenant blocks the Azure CLI (`AADSTS50105`), don't script the
  setup with `az`: do steps 1–2 in the portals. Don't try another client
  app ID to get around the block.
- Put a calendar reminder a week before the secret expires. Rotating:
  new secret in Entra, paste it over the GitHub secret, delete the old one.
- Adding a connector, calling it, or testing locally against real
  connections before a deploy: `power-apps-code-app-connectors`. A deploy
  that adds a connector makes the app ask each user once to allow it.
- The Mac deploy still works alongside: `npm install`, `npm run build`,
  `npx @microsoft/power-apps-cli app push`. A hand push from a branch
  shows the change at once, but the next deploy from `main` replaces it.
- **Blank or black in a Teams tab** (checked 2026-12-11): it's not the
  deploy. Code apps send a Content Security Policy whose `frame-ancestors`
  allows only `'self' https://*.powerapps.com`, and every page above the
  app must match, so Teams is refused. An environment admin adds
  `https://teams.microsoft.com` and `https://teams.cloud.microsoft` under
  Power Platform admin center → the environment → Settings → Product →
  Privacy + Security → Content security policy → **App (code)** (turn off
  "Use default frame-ancestors", Add, Save); custom values are added to
  the default. It's per environment, so a new environment needs it again.
  Check the live header with `curl -sI` on the app's `index.html` (the
  `fullscreen-app-host` frame's `src` on the play page).
