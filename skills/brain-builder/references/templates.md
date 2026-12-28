# Brain templates

Replace `<...>`. Keep every file short.

## README.md

```markdown
# <Purpose> Brain

Context for Claude about <purpose>: the business, the people, what Tyler
is working on and how Tyler likes things done. Started <YYYY-MM-DD>.

## How Claude uses it
- At the start of a session, read `INDEX.md`. Open only the notes the task needs.
- Facts about code and tools live in the repo (<repo path>). Link to them;
  don't copy them here.
- When a session teaches something lasting about the business (a role,
  a fact, a decision, a priority), propose the update to Tyler in one line
  at wrap-up. Write it once Tyler says yes.
- Date every fact that can change ("as of YYYY-MM-DD"). Fix or delete
  stale facts; don't pile new ones on top.

## What never goes in
- Payment card data, SSNs, passwords, keys or tokens.
- HR/talent details about individuals. A role and what someone owns is fine.
- Raw financial figures or deal materials. Link to where they live.

## Layout
- `INDEX.md`: one line per note. Keep it under ~100 lines.
- `me.md`: Tyler's role, priorities and how Tyler works.
- `<orgs>/`: one note per <organization type>.
- `people/`: one note per person Tyler works with often.
- `projects/`: what is being built or run, and why.
- `decisions/`: business decisions, newest first.
- `glossary.md`: terms and abbreviations.
- `inbox/`: raw material waiting to be sorted.
```

## INDEX.md

```markdown
# Brain index

Read this first. Open only what the task needs.

- [me.md](me.md): Tyler, <title>: role, top priorities, how Tyler works
- [glossary.md](glossary.md): <purpose> terms
- [<orgs>/<name>.md](<orgs>/<name>.md): <Org> (<leader>): <what's in it>
- [people/<first-last>.md](people/<first-last>.md): <Name>, <role>
- [projects/README.md](projects/README.md): what's being built, business view
- [decisions/README.md](decisions/README.md): business decisions log
```

## me.md

```markdown
# Tyler

## Role (as of <date>)
- <Title>, <organization>.
- Owns: <what Tyler is accountable for>.
- <Out-of-date titles still showing in some systems, if any.>

## Priorities right now (as of <date>)
1. <...>
2. <...>
3. <...>
When a task could go several ways, favor what moves one of these.

## How Tyler works (as of <date>)
- <working preferences, from CLAUDE.md and memory>
```

## People note (`people/<first-last>.md`)

```markdown
# <Full Name>

- Role: <role> (as of <date>)
- <What they own; how Tyler works with them; links to org notes.>
```

## CLAUDE.md pointer section

```markdown
## Brain (business context)
Tyler's brain holds what the repo doesn't: Tyler's role and priorities,
<orgs>, people, terms and business decisions. It lives at <home>
(on the Mac: `<synced path>`; in cloud sessions: <how to reach it>).
<If business data: It is <Org> data, so it never gets copied into this repo.>
- At the start of a task, read `<Brain>/INDEX.md` and open only the notes
  the task needs. Its `README.md` has the rules for what goes in.
- At wrap-up, if the work taught something lasting about the business
  (not the code), propose the brain update to Tyler in one line, and write
  it once Tyler says yes.
```
