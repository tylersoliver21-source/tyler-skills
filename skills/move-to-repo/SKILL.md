---
name: move-to-repo
description: Move an ad hoc local project folder (sitting on Desktop, Downloads, OneDrive/iCloud, or anywhere else outside a repo) into the right GitHub repo, following Tyler's conventions for secrets hygiene, data/output splitting, and domain docs. Trigger on "move this to my repo", "move this into personal-workspace", "put this folder in GitHub", "this needs to live in a repo", "make this a proper project", or when a working folder outside any repo needs adopting. Companion to `business-repo-setup` (which this defers to when the destination is a business repo) and `skill-library` (which this defers to when the thing being saved is a skill, not a project).
---

# Moving a local folder into a repo

A session noticing it's working in a plain folder (not a git repo) is the
usual trigger — don't wait to be asked exactly this way.

**First, confirm "this" actually means a folder.** "Move this to the
`<repo>` repo" can mean two different things: moving a folder's
*contents* in (the rest of this doc), or just pointing the *current
session* at a different repo with nothing to copy — e.g. the user says
"move this chat" / "move this to X", or describes the mismatch directly
("this chat is still showing up under `<old>`, I want it under `<new>`"),
with no folder named or discussed anywhere earlier in the conversation.
If there's no folder in play —
no path mentioned, nothing just created, opened, or worked on — don't
default to hunting the filesystem for candidates and asking "which
folder?". Ask the more basic question first: a folder to move, or just
this session redirected there? For the redirect case, skip everything
below — no git, no rsync, just move the session's own working directory
to the destination repo (the `change_directory` tool, or a plain `cd`
if there's no such tool available) and stop. See the closing section
for why that's a genuinely different job from the rest of this file.

## Step 1 — pick the destination, don't assume personal-workspace

- **Tyler's own project, no business/client tie** (like `3d-prints`) →
  a new top-level domain folder in `personal-workspace`
  (`~/code/personal-workspace`).
- **Work for or at a specific business/client** → that business's own
  repo, not `personal-workspace`. If it doesn't exist yet or isn't filled
  out, use `business-repo-setup` for that half of the job instead of
  improvising here.
- **A skill, not a project** (reusable instructions/scripts meant to
  trigger across sessions) → use `skill-library` instead; don't run this
  skill on a skill.

If it's ambiguous, ask — don't guess which business, or whether it's
personal vs business.

**If the destination is a business repo, read its own `CLAUDE.md`/
`README.md` before moving anything.** Several already declare a "code
only" boundary that excludes real business documents (pro formas,
investor financials, brand/strategy materials) by name. A folder that's
entirely the excluded category — all brand assets, no code at all, say
— is a genuine policy conflict, not a false alarm, even when the repo's
own doc says the folder's exact contents don't belong. Don't silently
comply (dumping financials into git because the user said "move this")
and don't silently refuse either — surface the conflict explicitly
(quote what the policy says, name what's actually in the folder) and
let the user decide. Their answer is often a split, not all-or-nothing
— see the box below.

## Step 2 — check what's actually in the source folder first

Before copying anything, scan the source folder for:

- **Real secrets** — API keys, access codes, tokens, passwords, filled-in
  `config.json`/`.env` files (not the `.example` versions).
- **Real third-party/business data** — PII, financial exports, anything
  with real names/addresses/numbers.
- **An existing git history worth keeping** (`.git/` with commits) vs. a
  plain folder — most ad hoc folders are the latter; if it already has
  meaningful history, ask whether to preserve it (e.g. via
  `git subtree`/filter) rather than flattening it into a single copy.
- **Unresolved, flagged security issues** (a hardcoded secret in source,
  a noted-but-unfixed vulnerability) — hold off moving it in until the
  user confirms it's actually fixed, same as `business-repo-setup` Step 3.

### A folder isn't always one destination

A source folder can genuinely split: part of it is safe for git (brand
assets, docs, non-sensitive reference material), part of it isn't
(pro formas, investor financials, any real PII or deal data). When it
does:

- The non-sensitive part can go into the repo as a **named exception**
  to the "code only" boundary — document the exception and the reasoning
  in the repo's own `CLAUDE.md`, `README.md`, and `docs/decisions.md`
  (see Step 5), not just in the commit message.
- The sensitive part routes to wherever the business actually keeps real
  financial/strategy documents — typically SharePoint. Getting files
  there without browser automation or scripted uploads is `m365-entra-admin`'s
  job: use PnP PowerShell only to discover or create the right
  site/library, then have the user click "Sync" once in their browser so
  OneDrive mounts it locally (`~/Library/CloudStorage/OneDrive-<name>`),
  then move files into it with a plain local copy — see that skill's
  SKILL.md for the full pattern.
- Verify each destination independently (see Step 6) before deleting
  anything from the source.

## Step 3 — shape it to match the destination's convention

Give the moved folder the same shape every domain/project-area already
has in that repo (check an existing one, e.g. `3d-prints/`, rather than
inventing a new shape):

```
<name>/
  CLAUDE.md              # this folder's own rules (secrets, gitignore specifics)
  README.md              # setup/usage for a human
  config.example.json    # or .env.example — template only, real values gitignored
  .gitignore             # excludes the real config + real data/output
  data/raw/              # real inputs/exports — never committed (.gitkeep only)
  output/                # generated files — never committed (.gitkeep only)
  <actual source/scripts>
```

Write real secrets out of anything before it's committed — don't commit
a filled-in `config.json` and gitignore it *after*; gitignore first, then
add.

**Not every moved folder is a code pipeline.** A folder of finished
static assets (images, PDFs, brand files) has no secrets and generates
no output — skip `.env.example`/`config.example.json` and
`data/raw/`/`output/` entirely rather than forcing them in. Still give
it `CLAUDE.md` and `README.md`:
- `CLAUDE.md`'s Map should say what each file *is*, not just its name —
  for a folder with several historical rounds of the same thing (concept
  drafts, old proposals), call out which one is current and which are
  superseded, so a later session doesn't treat an old draft as live.
- A related resource that isn't a local file at all (a live hosted
  artifact, a deployed URL) belongs in the README as a link out, not
  copied in — there's nothing to `rsync`.

## Step 4 — move it

```bash
cd ~/code/<destination-repo>
git pull
mkdir -p <name>/data/raw <name>/output
touch <name>/data/raw/.gitkeep <name>/output/.gitkeep
rsync -av --exclude='.git' --exclude='node_modules' --exclude='.venv' \
  --exclude='venv' --exclude='config.json' --exclude='.env' \
  "<source-folder>/" <name>/
```

Then add the `CLAUDE.md`/`README.md`/`.gitignore` from Step 3 if the
source didn't already have them.

## Step 5 — update the destination repo's own docs

- Root `CLAUDE.md`/`README.md` map table: add the new folder, one line,
  matching the existing rows' style.
- `docs/decisions.md`: one dated line — what got moved, and why (e.g.
  "wasn't in a repo yet" / "was under a cloud-synced Desktop folder,
  which doesn't mix well with git"). If this move was a named exception
  to the repo's own "code only" boundary (see Step 1), say so here too,
  plus what got routed elsewhere instead and why — the decision log is
  what a later session reads before assuming the boundary is absolute.

## Step 6 — commit, push, then clean up the source

```bash
git add <name>
git commit -m "Add <name>"
git push
```

Only after that's pushed, confirm with the user before deleting the
original source folder — verify every destination the source was split
across, not just git. `diff` works for text; for binaries (`.xlsx`,
`.pdf`, `.jpg`, `.zip` — anything a byte-level change wouldn't show up
as a readable diff) compare checksums instead, source against each
destination:

```bash
diff <(cd "<source>" && shasum *.ext | sort) <(cd "<destination>" && shasum *.ext | sort)
```

Empty output means every file matches byte-for-byte. Don't delete the
source until this comes back clean for *every* destination it went to —
a clean git push doesn't verify a SharePoint copy, and vice versa.

## Why not just fork the session into the destination's working tree

Forking a session into a different working tree is a session-continuity
trick — useful for picking a conversation back up pointed at a different
directory, but it doesn't do the actual move, and it's not something to
repeat per-folder. In this harness that's the `change_directory` tool
(from the directory-access MCP, when available); outside it, a plain
`cd` into the destination repo does the same job. The move itself is
this procedure: decide the destination, check for secrets/data, shape
it to match, `rsync` it in, commit, push, clean up. Any session, forked
or not, can run it as long as it ends up with a shell in the right
local clone.
