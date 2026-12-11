---
name: business-repo-setup
description: Set up or fill out a new GitHub repo for a business or client (not a personal project) that will hold code and skills, while real business documents, data, and anything needing granular permissions stay in SharePoint/elsewhere. Trigger on "set up a repo for [business]", "create a GitHub repo for X", "fill out the X repo", "what should go in this repo", or when deciding what from an existing local project folder is safe to commit versus what needs to be held back. Companion to m365-entra-admin, which handles the SharePoint/permissions half of the same "give this business a structure" job.
---

# Setting up a new business repo

A business repo is not a personal project repo (see `skill-library` for
where personal skills live) — it's code written *for* or *at* a specific
business/client, where the business's real documents, financial data,
HR records, and anything needing per-person or per-group permissions
belong in SharePoint (or wherever the business already stores that),
never in GitHub — regardless of whose GitHub account hosts the repo.
GitHub holds code, scripts, and skills; nothing else.

## Step 1 — the code-only boundary, stated explicitly

Every business repo's root `CLAUDE.md` and `README.md` should say this
boundary out loud, not just imply it — future sessions (and the user)
need to see it without re-deriving it:

```markdown
## What belongs here (and what doesn't)

This repo holds code, scripts, and Claude Code skills only. Business
documents, real financial/HR data, and anything needing per-person or
per-group permissions live in [SharePoint site name/URL], not here —
regardless of whose GitHub account hosts this repo.
```

## Step 2 — standard structure

Same multi-domain shape as `personal-workspace`, adapted for one
business instead of Tyler's personal projects:

```
<business-repo>/
  CLAUDE.md              # the map + the code-only boundary
  README.md              # same map, human-facing
  docs/decisions.md       # dated log, workspace-wide decisions only
  <project-area>/         # one folder per distinct tool/script area
    CLAUDE.md             # that area's own rules (secrets, gitignore specifics)
    README.md
    config.example.json   # or .env.example — template only
    .gitignore            # excludes the real config/data for this area
  .claude/skills/<name>/  # skills scoped to this business's own work
```

Shared, reusable skills don't get copied in: they come from the
`tyler-skills` plugin on Tyler's claude.ai account, which every session
loads. Don't add plugin entries to the repo's `.claude/settings.json`
either; cloud sessions ignore them.

Each `<project-area>/` is self-contained with its own `CLAUDE.md` so the
root file doesn't bloat with area-specific detail (it loads every
session).

## Step 3 — deciding what to add from an existing local project

Before copying an existing local folder into the repo, check it for:

- **Real secrets** — API keys, access codes, tokens, passwords. These
  never get committed; only a `.example` template with placeholder
  values does. Gitignore the real file.
- **Real third-party data** — customer/lead/employee PII, financial
  exports, anything with real names/addresses/numbers. Gitignore the
  data files/exports themselves (`*.csv`, `*.db`, `*.xlsx`, etc.) even
  though the code that processes them is fine to commit.
- **Unresolved security issues.** If the project has a known, flagged,
  not-yet-fixed security problem (a hardcoded secret in source, a
  leaked credential, anything the project's own docs flag as a
  temporary workaround) — **hold off adding it** until the issue is
  actually confirmed fixed, not just noted. Tell the user what's
  blocking it and wait for confirmation, then fix the underlying code
  (move the secret server-side, out of committed/bundled code) before
  it goes in, even after the immediate credential has been rotated —
  rotating the secret doesn't fix the pattern that leaked it.

Copy with `rsync`, excluding `.git`, `node_modules`, `.venv`, `.env`,
`data/`, and any other locally-gitignored real-data folder — don't
blindly copy everything then clean up after.

## Step 4 — secrets hygiene per project area

Same pattern as personal-workspace: `.gitignore` the real
`config.json`/`.env`, commit only `*.example` versions, note the real
data-file extensions to exclude (`*.csv`, `*.db`, `*.xlsx`, etc. —
whatever applies to that area).

## Step 5 — make it ready for cloud sessions

If Tyler will run work on this repo from a phone or with the Mac off,
follow the `cloud-sessions` skill: scope and draft-only rules in the root
`CLAUDE.md`, a cloud section listing what's Mac-only, and the cloud
environment's setup script and secrets. Cloud sessions don't see Tyler's
global `~/.claude/CLAUDE.md`, so anything that must hold there goes in
the repo.

## Step 6 — decisions log and map

One dated line in `docs/decisions.md` for each thing added (what, and
why — e.g. "held off adding X pending confirmation its flagged security
issue is resolved"), and update the root `CLAUDE.md`/`README.md` map
table to list the new project area.

## If this business also needs a SharePoint structure

That's the companion half of the same job — groups, sites, document
library permissions. See the `m365-entra-admin` skill (same plugin) rather than trying to
improvise it here.

## Local clone location

Clone it to `~/code/<repo-name>` (lowercase, hyphenated, matching the
GitHub repo name) — not under Desktop or any cloud-synced folder: OneDrive/iCloud sync and
git fight over the same files.
