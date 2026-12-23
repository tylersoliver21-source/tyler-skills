---
name: power-apps-code-app-deploy
description: Deploy a Power Apps code app (the React/Vite apps pushed with the npm Power Apps CLI, `pa app push`) automatically from GitHub Actions as a service principal, so merging to main updates the live app with no Mac. Use when Tyler asks why a merged code-app change isn't showing in Power Apps or why a code app is blank or black in a Teams tab, wants a code app to deploy itself, is creating a new code app, asks to set up or fix that deploy, a deploy run fails, or a push to another environment is refused (`CodeAppOperationNotAllowedInEnvironment`). Not for canvas or model-driven apps built in the maker portal, or for solutions moved with `pac solution import`.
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
  `--non-interactive`. `pa app list` and `pa app push` take no
  environment flag (checked 2026-12-22).
- `pa app share --principal <object-id> --access edit` shares the app with
  a service principal (by its **Enterprise application object ID**, not
  the client ID).

## The workflow

Set every new code app up to deploy on merge when it's first pushed, not
after a "why isn't it showing" moment.

With more than one code app in a repo, keep **one shared reusable
workflow** (`on: workflow_call`, e.g. `.github/workflows/code-app-deploy.yml`)
and a short caller per app (`.github/workflows/<app>-deploy.yml`, a single
job with `uses: ./.github/workflows/code-app-deploy.yml`,
`secrets: inherit` and `with:` inputs). The shared one holds:

- `environment: <env>` **on its own job**: a caller can't pass
  environment secrets, and a job that names the environment gets them;
- inputs for the app folder, `npm` or `bun`, whether to run tests, and
  optional `app-id`, `environment-id` and `display-name`;
- checkout, then a check step that `::notice`s and skips the rest when a
  secret or ID is missing, so a caller can merge before setup;
- install with the app's own lockfile (`npm ci`, or
  `bun install --frozen-lockfile`), build, test, then
  `npx -y @microsoft/power-apps-cli@<pinned version> app push --non-interactive`,
  **without `--solution-id`**: with it the CLI first looks the
  environment up, and a service principal gets a 403
  (`BusinessAppPlatformRequestFailed` on `checkAccess`, CLI 1.5.0). The
  option only matters on an app's first push, so do that one from the
  Mac with the solution; later pushes update the app in place and it
  stays in its solution;
- the `PA_CLI_SP_*` values as `env:` **on the push step only**, so
  package install scripts never see them.

Each caller holds the trigger: `push` to `main` with `paths:` for the app
folder, its own file and the shared file (so a change to the shared
workflow redeploys, and so tests, every app), `workflow_dispatch`, and
`concurrency` with `cancel-in-progress: false` (never cut a push off
halfway).

**`power.config.json` kept out of git** (an app meant to be redeployed in
other tenants): commit `power.config.example.json` with blank IDs, keep
the IDs in repo variables (`gh variable set <APP>_APP_ID`, `<APP>_ENVIRONMENT_ID`),
pass them as caller inputs, and have the shared workflow write the file
with `jq` before pushing. `pa app list` gives app IDs (it has no
`--environment-id` flag; see "Looking at another environment").

Working examples: `western-us-brands/.github/workflows/code-app-deploy.yml`
and its callers.

## One identity per environment

An identity that's already an application user in the environment, with
its secrets in a GitHub environment, can deploy every code app there. A
new app then needs only step 3 below (share it as co-owner) and a caller
workflow: no new app registration, secret or admin request. Find the
identity's **object ID** (not the client ID) in Dataverse: the
`azureactivedirectoryobjectid` of its application user in `systemusers`
(e.g. `pac env fetch --xmlFile` with a FetchXML on `systemuser` where
`applicationid` is not null). The trade-off: one secret expiry stops every
app's deploys, and a Required reviewers gate on that GitHub environment
applies to all of them.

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
   `<APP>_SP_CLIENT_SECRET`, `<APP>_SP_TENANT_ID`. Check the branch rule
   really took: `gh api repos/<owner>/<repo>/environments/<env>` must show
   a `deployment_branch_policy` (`null` means any branch can use the
   secrets). Claude can set it from the Mac with a `PUT` on that path
   (`{"deployment_branch_policy":{"protected_branches":false,"custom_branch_policies":true}}`)
   and a `POST .../deployment-branch-policies` with `name=main`. With it
   on, a branch can't run a deploy, so test a workflow change by merging
   it (the shared file is in every caller's paths) or with Run workflow on
   `main`.
5. **First run**: start it with `workflow_dispatch` and read the push
   step's log for "App pushed successfully". An open copy of the app then
   shows a yellow "You're using an old version" bar: Refresh loads the new
   build.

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
| `CodeAppOperationNotAllowedInEnvironment` (403) | Code apps are turned off in that environment; only its admin can turn them on |
| Forbidden on the environment | Step 2 missing |
| build error | Same as on the Mac; the live app is untouched |

## Looking at another environment

To list or test-push code apps in an environment other than the app's
own (checked 2026-12-22):

- Make a scratch folder outside the repo with a `power.config.json`
  holding that `environmentId`, a blank `appId`, `"appType": "CodeApp"`
  and `"buildPath": "./dist"`, then run `pa app list --non-interactive`
  there. Run it against a known environment too, so an empty list means
  something.
- **Are code apps allowed there?** An empty list doesn't say. A push
  does: add `dist/index.html`, name the app "... (delete me)", and run
  `pa app push --non-interactive`. A refusal is a 403
  `CodeAppOperationNotAllowedInEnvironment` and creates nothing. If it
  succeeds, delete the app in make.powerapps.com (the CLI has no delete).
  Ask Tyler before pushing to an environment other people use.
- The switch is environment Settings → Features → "Enable code apps".
  Tenant default environments often have it off, and only an
  environment admin can change it. In a developer environment the
  owner usually can.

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
