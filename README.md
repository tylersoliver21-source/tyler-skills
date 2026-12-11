# tyler-skills

Tyler's shared Claude Code skills, packaged as one plugin so every session
loads the same copy: on the Mac, in any repo, and in cloud sessions
(Claude Code on the web and the phone app).

Skills live in `skills/<name>/SKILL.md`. Skills scoped to one domain of
one repo (like `3d-prints`) stay in that repo's own `.claude/skills/`.

## How sessions get it
- **Mac:** `~/.claude/settings.json` lists this repo under
  `extraKnownMarketplaces` and turns on `tyler-skills@tyler-skills` in
  `enabledPlugins`.
- **Each repo that cloud sessions open:** the same two entries in that
  repo's `.claude/settings.json`.

## Changing a skill
Edit it here, commit and push. Sessions load the updated plugin after the
marketplace refreshes: run `/plugin` and update `tyler-skills`, or start a new session.
See `skills/skill-library/SKILL.md`.
