---
name: cloud-sessions
description: Make Tyler's work run without the Mac — Claude Code cloud sessions (web and the phone app), cloud scheduled tasks, and Power Automate cloud flows — and decide where a piece of automation should run. Use when Tyler asks to work from a phone, keep things running with the computer off, make a repo "cloud ready", set up a cloud environment, test something in a cloud session, or asks whether something should be a flow, a Claude session, or a Mac script. Also use when a cloud session is missing a skill, connector, file or secret it has on the Mac.
---

# Cloud sessions: working with the Mac off

## What a cloud session is (tested 2026-12-11)

A cloud session runs in Anthropic's cloud on a fresh Linux machine with a
clone of **one** GitHub repo. It keeps going with the Mac off, and Tyler
can open and steer it from the Claude app on Tyler's phone (Code tab), the
web (claude.ai/code), or the desktop app.

It has:
- the repo's own files, `CLAUDE.md` and `.claude/skills/`;
- plugins added to Tyler's **claude.ai account** (Plugins page), such as
  `tyler-skills`;
- connectors from that account, including **Microsoft 365** (SharePoint/
  OneDrive search, read, upload, update, copy, move, rename, create
  folder, delete; Outlook; Teams);
- the cloud environment's setup script, environment variables and
  network allowlist.

It does **not** have:
- anything on the Mac: `~/.claude/CLAUDE.md`, `~/.claude/skills`, the
  OneDrive-synced folders, `~/.local/bin` tools, `.env` files, keychain,
  PnP PowerShell sign-ins, desktop Excel/AppleScript;
- plugins declared in the repo's `.claude/settings.json`
  (`extraKnownMarketplaces`/`enabledPlugins` are ignored: the cloud
  runtime sets `SKIP_PLUGIN_MARKETPLACE` and blanks the plugin list);
- GitHub access to other repos until it attaches them with the
  `add_repo` tool (Tyler may be asked to approve);
- any sign-in as Tyler: it can't run `pa app push`, PnP, or anything else
  that opens a browser. Deploy from GitHub Actions instead
  (`power-apps-code-app-deploy`);
- permission to delete branches, or to read or change repo/environment
  secrets and settings (the GitHub proxy refuses them).

## Where should this run?

| | Power Automate cloud flow (+ Office Scripts) | Claude cloud session / `/schedule` | The Mac |
|---|---|---|---|
| Use for | Recurring, rule-based work that must happen the same way every time: schedules, a file landing, an email arriving; sending the result | Judgment: building and changing flows, one-off tasks, analysis, drafting, code | Changing the Mac itself (folders, local files), desktop-app automation, PnP admin sign-in, anything on the home network (the 3D printer) |
| Sends on its own? | Yes, once Tyler takes it out of test mode | No: drafts only unless Tyler OKs each message | n/a |

Default to a flow for anything recurring, kept as code in the business
repo (the way `western-us-brands/monthly-reporting/flows` is), with
Office Scripts for Excel. Before building on a connector, check it isn't
premium (licensing) or blocked by the tenant's data policies, and
remember flows in Tyler's developer environment run under Tyler's account.

**Work that needs the home network** (the 3D printer, other LAN devices)
can't run in a cloud session, which has no route to it. Don't try to
attach the Mac to a cloud chat by walking Tyler through Remote Control
settings from memory: on 2026-12-14 the steps didn't match his desktop app
and no folder appeared. Tell him to start the session on the Mac (desktop
app, **Code**, in the repo's folder) and continue it from the phone if he
wants. Everything a cloud chat produced is in the repo, so give him a
first message to paste that names the files.

## Making a repo cloud-ready

1. **Root `CLAUDE.md`** gets what the global `~/.claude/CLAUDE.md`
   would have said, because cloud sessions never see it:
   - *Scope*: which business/tenant this repo's sessions may touch.
   - *Draft, don't send*: Claude acting through a connector never sends
     email, posts to Teams/Slack, shares files or changes permissions
     without Tyler's OK for that specific message; unattended runs
     draft only. (Flows Tyler has approved are separate.)
   - *Cloud sessions*: use the connector instead of synced folders;
     real business files pulled into the sandbox go in `/tmp`, never
     the repo; deletes go to the recycle bin; finish with a branch and
     PR (`pr-merge-workflow`).
   - *Mac-only*: list each script that needs the Mac and its cloud
     alternative, if any.
2. **Skills**: shared skills come from the `tyler-skills` plugin on the
   claude.ai account. Don't copy them into the repo and don't add plugin
   settings. Repo-specific skills go in `.claude/skills/<domain>/`.
3. **Cloud environment** (claude.ai/code → environment settings), which
   is Tyler's to edit:
   - setup script installing dependencies (e.g.
     `pip install -r <area>/requirements.txt`);
   - environment variables for secrets the scripts need (`.env` files
     aren't there);
   - network access for any outside hosts the scripts call.
4. **Log it**: one line in the repo's `docs/decisions.md`.

## Testing in a cloud session

From the desktop app, start a cloud session on the repo with a
**read-only** brief: "list the skills and connectors you have, check X,
change nothing, end with a one-line verdict". Read its answer with the
cloud-session reader tool once it reports back. Things worth checking:
- skills: are the `tyler-skills:` skills listed?
- plugins on disk: `~/.claude/plugins/synced/` (account plugins) vs
  `installed_plugins.json`;
- the connector: one search and one read; writes only inside a
  throwaway folder in Tyler's own OneDrive, cleaned up afterwards.

A cloud session only reports back on its first turn. For later turns,
read it again or ask Tyler to open it.

## Commands for Tyler to run on the Mac

When a step has to run on the Mac (a deploy, a sign-in, a setup script):
- start each command with `cd` into the repo (for example
  `cd ~/<Repo> && …`): Tyler's Terminal opens in `~`;
- no Homebrew and no `sudo`: Tyler's work Mac can't install them, so use
  user-space installs (npm, a Python venv, release tarballs);
- if a command fails, ask for a screenshot of the end of the output
  rather than guessing, and give the next command whole, not a fragment.

## Phone

Tyler installs the Claude app, signs in with the same account, and opens
**Code**, with notifications on. Remote Control is separate: it drives a
session running *on the Mac*, so it needs the Mac awake.
