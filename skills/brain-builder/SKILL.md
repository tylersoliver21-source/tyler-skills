---
name: brain-builder
description: Build, grow and maintain a "brain" for Tyler - a folder of short, dated notes (role, priorities, people, organizations, terms, decisions) that Claude reads at the start of every session for one purpose, such as a business division, a brand, a project or a side business. Use when Tyler asks to make a brain, a second brain, a context or knowledge base for Claude, "something that remembers everything about X", or asks to add to, sort the inbox of, check, prune or connect an existing brain. Not for Claude Code's own auto-memory or for skills (how to do a job); a brain holds what is true about the world the work happens in.
---

# Building a brain

A brain is a folder of short markdown notes plus a pointer that makes
every session read its index first. Claude doesn't learn between
sessions; the brain is how context carries over. It works when it's
**curated and dated**. It fails when it's a dump: too much text crowds out
what matters, and stale facts get acted on with confidence.

What goes where:
- **Rules** (how to work in a repo) → that repo's `CLAUDE.md`.
- **Know-how** (how to do a job) → a skill.
- **Tool and code facts** → the repo and Claude's auto-memory.
- **The world the work happens in** (who, what, why, priorities, terms,
  business decisions) → the brain. Link to the other places; never copy them.

Ask Tyler **one question at a time**, most important first. Where a
sensible default exists, take it and say so.

## Step 1: purpose and home

1. **Purpose.** One brain per purpose ("help me run the division",
   "this brand", "this side business"). If Tyler wants several, build one
   now and reuse this skill for the next.
2. **Home.** It must be private, durable, and readable by every session
   that will use it, on the Mac and in cloud sessions. Business data stays
   in that business's own storage: for an employer, its OneDrive or
   SharePoint (the Mac reads the synced folder; cloud sessions use the
   Microsoft 365 connector). A personal brain can be a private repo.
   **Never a public repo, and never a repo the business data is barred
   from.** Check the repo's `CLAUDE.md` for data rules before choosing.
3. Stay inside the login's scope rules. A brain for one business never
   reads another business's files.

## Step 2: create the layout

Create the files from [references/templates.md](references/templates.md):

```
<Brain>/
  README.md     rules: how Claude reads and updates it, what never goes in
  INDEX.md      one line per note; read first, every session; under ~100 lines
  me.md         Tyler's role, accountability, current priorities, how Tyler works
  glossary.md   terms and abbreviations
  <orgs>/       one note per organization the purpose covers (brands, clients...)
  people/       one note per person: name, role, what they own
  projects/     what's being built or run and why (business view, links to repos)
  decisions/    business decisions, newest first, one dated line each
  inbox/        raw material waiting to be sorted
```

Rename `<orgs>/` to fit the purpose (`brands/`, `clients/`, `vendors/`).

## Step 3: seed from what already exists

Before asking anything, read what's already written down and in scope:
the repo's `CLAUDE.md` files and docs, Claude's auto-memory for that
project, folder names in the business's synced storage. Write what you
can confirm and mark every gap `?`. Expect existing memory to be mostly
about tools; the brain's job is the business around them.

Verify before you trust a guess. File metadata is a cheap check: an
Office file's `docProps/core.xml` (`unzip -p file.xlsx docProps/core.xml`)
names its creator and last editor, which settles who someone is or how a
name is spelled. Say what the evidence was in the note.

## Step 4: interview

One question per turn, in this order, writing the answer into the notes
before asking the next (show the change in a line or two):

1. Tyler's role and what Tyler is accountable for (note any out-of-date
   titles still showing in systems).
2. The people: boss, the leaders of each organization, key partners.
3. Top 3 priorities right now. Add "when a task could go several ways,
   favor what moves one of these."
4. Terms and abbreviations Claude would get wrong (start from the `?`s).

Then offer a **deeper round** (roughly 10-15 more questions, still one at
a time), naming what it would add, and run it if Tyler says yes:

5. What each organization is: markets, service lines, rough size, the
   systems it runs on.
6. The rest of the people: finance, marketing, ops and corporate contacts.
7. What the targets are measured on (names of the measures, not figures).
8. The calendar rhythm: recurring meetings, reviews, corporate deadlines.
9. How big recurring processes work (for example acquisitions), without
   confidential specifics.
10. Tyler's voice with each audience, so drafts sound like Tyler.
11. Known sore spots: what's been tried and failed, politics to steer around.
    Answers here often carry personal judgments about named people (who's
    invested, who rubs people the wrong way, who's leaving). Keep only the
    business-level facts ("leadership at X is in transition", "2026 was a
    record low year") in a `sensitive.md` marked never to appear in drafts,
    posts or anything others see. Say what you left out and why, and point
    plans away from depending on any one person.

After that, the brain grows through use, not a longer survey.

## Step 5: connect it

Add the pointer section from [references/templates.md](references/templates.md)
to the `CLAUDE.md` that sessions for this purpose load (the repo's, so
cloud sessions get it too; not `~/.claude/CLAUDE.md` if other logins share
that file). Give both paths: the synced Mac path and how a cloud session
reaches it. Land it through a PR the usual way (`pr-merge-workflow`).

## Step 6: keep it alive

- **At wrap-up of any session** that taught something lasting about the
  business, propose the update in one line; write it on Tyler's yes.
- **Inbox:** when asked, sort each item in `inbox/` into the right notes,
  then delete the raw file.
- **Check-up** (monthly, or when asked): re-read every note; fix or delete
  anything whose date makes it doubtful; merge duplicates; keep `INDEX.md`
  in step with the files. Report what changed in a few lines.
- Later, if Tyler wants hands-off capture, a scheduled flow can drop a
  weekly digest (meetings, threads) into `inbox/`. Build it the repo's way
  for automation (cloud flow, test mode first), not as a Mac script.

## Guardrails

- **Never** in a brain: payment card data, SSNs or other government IDs,
  passwords, keys, tokens.
- **No HR or talent details** about individuals (reviews, pay, discipline,
  health, succession or retention ratings). A role and what someone owns
  is fine.
- **No raw financial figures or deal materials** (acquisition targets,
  terms). Record that the thing exists and link to where it lives.
- Date every fact that can change ("as of YYYY-MM-DD").
- Refer to people by name. Use they/them unless the person's pronouns
  were stated; a name doesn't tell you.
- Follow the organization's own rules for its data (internal only, cite
  sources, who to ask about AI policy).
