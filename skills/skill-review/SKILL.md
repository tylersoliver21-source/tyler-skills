---
name: skill-review
description: End-of-task check on whether what a session learned should go into a skill, so Tyler never has to ask. Run it while wrapping up any task (each repo's CLAUDE.md and Tyler's global CLAUDE.md say to), and when Tyler asks "do any skills need updating?", "should this be a skill?" or "skill check". It finds lessons worth keeping, checks the skills that would hold them, asks Tyler once, and on yes makes the change.
---

# Skill review: should this session change a skill?

Tyler wants this question asked at the end of every task without having to
ask it. Do it as part of wrapping up, before the closing message. Most
tasks teach nothing new: then skip it and don't mention it.

## 1. Look for lessons

Go back over the session for:

- a gotcha that cost time and will bite again: a wrong path, a tool or API
  that behaves unlike its docs, a setting that silently blocks something;
- a workflow that ran end to end and will repeat: how to check, ship,
  confirm or troubleshoot something;
- a correction from Tyler about how to work;
- a skill you used that was wrong, out of date or missing a step.

Skip one-off facts about this task, anything the code, docs or git history
already record, and anything not yet shown to be true (check it first).

## 2. Read before proposing

Open the skills the lesson would land in: the repo's
`.claude/skills/<domain>/SKILL.md`, and this plugin's
`skills/<name>/SKILL.md` (on the Mac, `~/code/tyler-skills`; in a cloud
session, the loaded plugin copy). Don't propose what's already there, and
look for a newer skill another session added that fits better.

## 3. Decide where each lesson goes

| Lesson | Goes in |
|---|---|
| Works in any repo or business | a skill in this plugin (public: no business names, people, internal URLs, IDs or data) |
| Specific to one repo's domain or one business | that repo's `.claude/skills/<domain>/` |
| How a codebase is built, or a rule for it | that repo's `CLAUDE.md` or docs |
| About Tyler or how he likes to work | memory, not a skill |

A lesson found while building one business's app often isn't about that
business. If it's about the platform or the craft (how a Power Apps code
app, a flow, a connector or a UI layout behaves, or one of Tyler's UI
rules), it goes in this plugin's skill for it (`power-apps-code-app-design`,
`-connectors`, `-deploy`), with business names taken out; the repo skill
keeps only what's about that business (its brand, its apps, its data) and
points to the plugin skill. Tyler asked for this on 2026-12-29: lessons
that apply to code apps belong in this plugin.

Update an existing skill before creating one. Create a skill only for a
workflow with its own trigger ("deploy X", "set up Y").

## 4. Ask once

If anything qualifies, list each proposed change in a line or two (which
skill, what it gains) and ask one question: in the desktop app, the
wrap-up box's question with a yes button; elsewhere, the last line of
the reply. In a scheduled or unattended run, put the list in the report
and change nothing.

## 5. On yes, make the change

- Skills in this plugin: write them as `skill-library` says, bump the
  version in `.claude-plugin/plugin.json`, and get them to `main` with
  `pr-merge-workflow`.
- Repo skills, `CLAUDE.md` and docs: branch, PR and merge with
  `pr-merge-workflow`. Skill text and docs are small changes.

Write each lesson at the step where it's needed, as an instruction, not a
story of the session. Date facts that can go stale. Keep each `SKILL.md`
under 500 lines; move detail to `references/`.
