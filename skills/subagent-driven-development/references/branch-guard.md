# The Branch Guard

Part of superpowers:subagent-driven-development. Follow it in Setup,
before you dispatch Task 1: this workflow commits nothing — implementers
leave every change in the working tree, and commits happen only via
superpowers:categorize-changes when your human partner picks the
categories.

**Never on main without a word.** Run `git branch --show-current`. If it
prints `main` or `master`, check whether your human partner consented to
working on main. If they did not, create a branch for this plan before
touching any file (a worktree via superpowers:using-git-worktrees, or
`git switch -c <plan-file-basename>`), and say so in your final message.
"Execute the plan", "implement it" and "go ahead" are requests to do the
work, not consent to put it on main. Branching is the only git state
change you make on your own: you never commit — not on a branch, not on
main. The plan's changes become commits once, at the end, when your human
partner confirms the grouping and picks the categories.

| Excuse | Reality |
|--------|---------|
| "They said implement it, and the repo is on main, so main is fine" | The request is to do the work, not where to put it. Ask or branch first; they decide where it lands. |
| "I'll commit as I go so the work is safe" | The working tree and the ledger are the record. Commits happen once, via categorize-changes, with your human partner's selection. |
