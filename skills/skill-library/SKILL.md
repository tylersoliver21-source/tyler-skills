---
name: skill-library
description: Save, publish, or add a skill Tyler has been developing or iterating on (in any repo) to his personal skill library so it persists on GitHub and is available everywhere, including cloud sessions. Trigger on phrases like "save that skill", "save this as a skill", "add this to my skills", "keep this for later", "make this reusable" — even said while working in a business repo (Allo Pest Control, Western US Brands, or any future one), not just personal-workspace. Also use this to explain where Tyler's skills live or how the shared-skills plugin works, since he's asked about this before.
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

## Step 2 — commit and push

Use the existing local clone, not a throwaway one:

```bash
cd ~/code/tyler-skills
git pull
# write/copy the skill files into skills/<name>/
git add skills/<name>
git commit -m "Add <name> skill"
git push
```

Bump `version` in `.claude-plugin/plugin.json` (e.g. 1.0.0 → 1.1.0) so
sessions notice the update.

## Step 3 — refresh the plugin

Installed plugins are a cached copy, not a live link, so a pushed change
reaches local sessions only after the marketplace refreshes: in Claude
Code run `/plugin` and update the `tyler-skills` marketplace, or start a
new session. Cloud sessions install fresh each time, so they get the
pushed version.

## Step 4 — make sure the repo is wired up

A repo that cloud sessions open needs the plugin turned on in its own
`.claude/settings.json` (the Mac already has it in `~/.claude/settings.json`):

```json
{
  "extraKnownMarketplaces": {
    "tyler-skills": {
      "source": { "source": "git", "url": "https://github.com/tylersoliver21-source/tyler-skills.git" }
    }
  },
  "enabledPlugins": { "tyler-skills@tyler-skills": true }
}
```

Merge these keys into an existing file rather than overwriting it.

## Step 5 — confirm back to Tyler

State the skill's path in the repo, that it's pushed, and whether anything
needs refreshing.

## Why a plugin rather than symlinks

Skills used to be symlinked from `personal-workspace` into
`~/.claude/skills/`. That only works on the Mac: cloud sessions start from
a fresh clone of one repo and never see `~/.claude`. A plugin repo that
each repo's settings point to gives every session, local or cloud, the
same single copy, and it keeps cloud sessions from cloning the rest of
`personal-workspace`.
