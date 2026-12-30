---
name: skill-library
description: Save, publish, or add a skill Tyler has been developing or iterating on (in any repo) to Tyler's personal skill library so it persists on GitHub and is available everywhere, including cloud sessions. Trigger on phrases like "save that skill", "save this as a skill", "add this to my skills", "keep this for later", "make this reusable" — even said while working in a business or client repo, not just personal-workspace. Also use this to explain where Tyler's skills live or how the shared-skills plugin works, since Tyler has asked about this before.
---

# Saving a skill to Tyler's skill library

Every shared skill lives in one place: the `tyler-skills` plugin,
`tylersoliver21-source/tyler-skills` on GitHub, cloned locally at
`~/code/tyler-skills`, under `skills/<name>/`. Every session loads it as
the `tyler-skills` plugin, so it works from every repo on the Mac *and*
in cloud sessions (web and phone), which can't see anything on the Mac.
There's no "does this belong here" decision: a reusable skill always
goes here. Tyler chose this deliberately: one place to look, one copy.

The one exception: a skill that only makes sense inside one domain folder
of one repo (like `personal-workspace/3d-prints`) stays in that repo's
own `.claude/skills/<domain>/`.

## Step 1 — write the files

Standard skill shape: `SKILL.md` (frontmatter + instructions) plus
`references/`, `scripts/`, or `assets/` as needed, under 500 lines in the
main file — push detail into a reference file rather than bloating
SKILL.md, since the main file loads into context every time the skill
triggers.

Write it into `~/code/tyler-skills/skills/<name>/`.

A skill being global doesn't mean its description should be vague —
write the description specifically (what it's for, which business/domain
it applies to if any) so it only triggers on genuinely relevant tasks,
not every loosely related one.

## Step 2 — branch, PR and merge

Changes reach `main` through a pull request, as in any of Tyler's repos
(`pr-merge-workflow`), never a direct push. Start from the existing
clone, on a branch of your own:

```bash
cd ~/code/tyler-skills
git fetch origin
git worktree add -b <topic> ~/code/tyler-skills-<topic> origin/main
# write/copy the skill files into skills/<name>/ there
```

(If the clone is clean and on `main`, a plain branch in place works too.)

In the same PR, bump `version` in `.claude-plugin/plugin.json` (e.g.
1.3.0 → 1.4.0) so sessions notice the update. The repo is public: before
committing, read `git diff --cached` for business names, people,
internal URLs, IDs or data. Then push the branch, open the PR
(`gh pr create --repo tylersoliver21-source/tyler-skills`) and merge it
the `pr-merge-workflow` way: wording fixes on your own, a new skill or
a change in behavior after Tyler's OK. Remove the worktree after the merge.

## Step 3 — it syncs on its own

The plugin is added to Tyler's claude.ai account (Plugins → marketplace
`tylersoliver21-source/tyler-skills`, auto-sync on), and that account
copy is what every session loads: the desktop app on the Mac, and cloud
sessions on the web and phone. After the merge, claude.ai picks up the
change by itself; a session already running keeps the version it started
with, so start a new one to use the update.

Tyler has two claude.ai logins (personal and work), and each needs the
marketplace added on its own Plugins page: adding it on one doesn't carry
over to the other. If a session says it can't find the plugin or its
skills, check which login it uses (the session's account email) and add
the marketplace there, then start a new session (found 2026-12-29). An
organization login may block adding marketplaces; then ask that org's
admins.

Don't list the plugin in a repo's `.claude/settings.json` or in
`~/.claude/settings.json`: cloud sessions ignore repo-declared plugins
(tested 2026-12-11), and on the Mac it would load the skills twice.

## Step 4 — confirm back to Tyler

State the skill's path in the repo and link the merged PR.

## Why a plugin rather than symlinks

Skills used to be symlinked from `personal-workspace` into
`~/.claude/skills/`. That only works on the Mac: cloud sessions start from
a fresh clone of one repo and never see `~/.claude`. A plugin synced from
the claude.ai account gives every session, local or cloud, the same single
copy, and it keeps cloud sessions from seeing the rest of
`personal-workspace`. The repo is public because claude.ai and cloud
sessions need to read it; keep secrets and business data out of it.
