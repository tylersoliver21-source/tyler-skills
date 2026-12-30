# tyler-skills

Tyler's shared Claude Code skills, packaged as one plugin so every session
loads the same copy: on the Mac, in any repo, and in cloud sessions
(Claude Code on the web and the phone app).

Skills live in `skills/<name>/SKILL.md`. Skills scoped to one domain of
one repo (like `3d-prints`) stay in that repo's own `.claude/skills/`.

`creative-studio` makes finished videos and ads from a one-line request.
The other creative skills (ads, websites, video, logos) are copies of
other people's open-source work: see [THIRD_PARTY.md](THIRD_PARTY.md).

## How sessions get it
The plugin is added to Tyler's claude.ai account (Plugins → Add
marketplace → this repo, auto-sync on). Every session signed in to that
account loads it: the desktop app on the Mac and cloud sessions (web and
phone). Repo `.claude/settings.json` entries are not used; cloud sessions
ignore them.

Add the marketplace on **each** claude.ai login (personal and work): it
doesn't carry over from one login to the other. A session that can't see
the plugin is usually on a login that never had it added.

## Changing a skill
Edit it on a branch, open a PR and merge it. claude.ai syncs the change;
new sessions get it. This repo is public: no secrets or business data.
See `skills/skill-library/SKILL.md`.
