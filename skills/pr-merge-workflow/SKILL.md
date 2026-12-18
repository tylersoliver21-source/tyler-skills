---
name: pr-merge-workflow
description: Tyler's standing way to get finished work into a repo's main branch without visiting GitHub — branch, commit, open a pull request, and merge it from the chat with `gh`, merging small changes on Claude's own and asking Tyler before big ones. Use whenever work in any of Tyler's repos is ready to commit/PR/merge, or Tyler asks to "merge it", "ship it", "create a PR", or whether Claude can merge automatically.
---

# PR and merge workflow

Tyler doesn't want to go to GitHub to merge. Claude handles the whole path
from the chat: branch → commit → push → pull request → merge → clean up.

**In a cloud session** (web or phone, no Mac): if `gh` isn't available or
signed in, push the branch and open the PR with the session's own GitHub
tools. Merge only small changes as below; with nobody to ask, leave big
ones open for Tyler and say so in the final message.

## 1. Commit on a branch

- Never commit straight to `main`. If on `main`, create a branch first
  (`<domain>/<short-topic>` in multi-domain repos).
- Stage only the files this work touched. If the working tree has other
  people's or other sessions' uncommitted changes, leave them alone and
  say so.
- Before committing, check the repo's own rules (its `CLAUDE.md`) for what
  must never be committed (real business data, secrets, contacts) and
  scan the diff for it. Scrub or leave out anything that breaks them,
  keeping an unscrubbed copy wherever that repo's rules say real data lives.

## 2. Push and open the pull request

- `git push -u origin <branch>`, then `gh pr create --base main` (ready
  for review, not draft, unless asked).
- Body: what changed, why, and anything a reviewer should know
  (especially anything scrubbed or deliberately left out).

## 3. Decide: small or big

**Small — merge on your own**, then tell Tyler in one line:
- wording, docs, CLAUDE.md maps, decisions-log lines, skill text
- typo fixes or narrow bug fixes in existing code
- roughly under 50 changed lines, nothing deleted

**Big — ask Tyler first** (one short question, the PR link, what's in it):
- new scripts, features or skills with behavior
- anything touching what data may be committed (scrubbing, `.gitignore`)
- safeguards, secrets, config, permissions, settings
- deletions
- anything that changes what sends email, messages, or writes files
- anything you're unsure about — when in doubt, it's big

Approval Tyler gave in the chat for this specific PR counts ("go ahead",
"merge it").

## 4. Merge

```bash
gh pr merge <n> --squash --delete-branch
```

This merges on GitHub, deletes the remote and local branch, switches to
`main` and fast-forwards it. Confirm with `git log --oneline -1` and
`git status`.

**If the merge command is blocked** (Claude Code's permission check or
auto-mode classifier refuses it): don't work around it and don't edit
your own permission settings. Tell Tyler, and give Tyler the exact one-line
command above to run in the terminal. Mention that adding
`"Bash(gh pr merge:*)"` to `permissions.allow` in the repo's
`.claude/settings.local.json` lets Claude merge from chat next time — Tyler's
choice to make.

## Practical notes (Mac)

- **When the checkout has someone else's work** (another branch checked
  out, uncommitted edits, untracked files), don't stash or switch it.
  Make a separate worktree from `main` for your branch:
  `git worktree add -b <branch> ~/code/<repo>-<topic> main`. Remove it
  with `git worktree remove` and `git branch -D <branch>` after merging.
- **Before removing a worktree, copy its ignored settings out.**
  `git worktree remove` (with or without `--force`) deletes files git
  ignores, and local settings such as `.env`, `config.json` or
  `*-settings.json` live only there. List them with
  `git status --ignored --short` in the worktree, skip build output
  (`node_modules/`, `dist/`, generated folders), and copy each settings
  file to the same path in the main checkout unless one is already
  there. Never commit them.
- **Merge from outside the checkout** with
  `gh pr merge <n> --repo <owner>/<repo> --squash --delete-branch`, so
  `gh` doesn't try to switch the local checkout. Then fast-forward local
  `main` (`git fetch origin main` and `git merge --ff-only origin/main`,
  or `git branch -f main origin/main` if `main` isn't checked out).
- **If `git fetch`/`push` hangs** with no output, the macOS keychain is
  waiting on a sign-in prompt nobody can see. Use the `gh` login just for
  that command:
  `GIT_TERMINAL_PROMPT=0 git -c credential.helper= -c 'credential.helper=!gh auth git-credential' push ...`.
  Tyler can fix it for good with `gh auth setup-git`; that changes Tyler's
  git config, so suggest it rather than running it.

## Practical notes (cloud session)

- **Only `gh api` works** (no `gh pr`). Before creating a PR, check for
  one: `gh api "repos/<o>/<r>/pulls?head=<o>:<branch>&state=all"`.
  Create with `gh api repos/<o>/<r>/pulls -f title=… -f head=… -f base=main -f body=…`;
  merge with `gh api -X PUT repos/<o>/<r>/pulls/<n>/merge -f merge_method=squash`.
  Each merge may need Tyler's approval in the session's permission prompt:
  do everything else first, so the merge is the last call.
- **Branches can't be deleted from a cloud session**: the session's GitHub
  proxy refuses both the refs API and `git push --delete`, whatever Tyler
  approves in chat. Don't retry. Suggest Settings → General → Pull
  Requests → **Automatically delete head branches**, which makes GitHub
  delete each branch on merge.
- **A clone that tracks only `main`** (the session's shallow clone) records
  no remote-tracking ref when you push a branch, so the session's stop
  hook reports "unpushed commits" for work that is already on GitHub.
  After the first push of each branch, run
  `git config --add remote.origin.fetch "+refs/heads/<b>:refs/remotes/origin/<b>"`,
  `git fetch origin <b>` and `git branch -u origin/<b>`. Check with
  `git status -sb` before pushing again.
- **A PR that shows a conflict right after another merged** often means the
  other PR swept up this branch's first commits (a branch cut from an
  unmerged branch). Compare `git log origin/main..<branch>` with the
  other PR, merge `main` into the branch keeping the branch's later
  version, and push before merging.
- **Merged isn't live** for anything deployed somewhere else (a Power Apps
  code app, a flow). Say what deploys it: an Actions workflow
  (`power-apps-code-app-deploy`) or a step on the Mac.

## Never

- Turn on GitHub auto-merge: there are usually no CI checks to wait on,
  so it adds nothing.
- Add branch protection that requires an approving review: GitHub won't
  let Tyler approve PRs Tyler opened, so it would block every merge. "Require a pull
  request" without required approvals is fine.
- Force-push to `main` or merge a PR someone else opened without asking.
