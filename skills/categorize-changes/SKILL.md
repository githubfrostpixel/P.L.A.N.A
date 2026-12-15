---
name: categorize-changes
description: Use when work is complete and its changes sit uncommitted in the working tree, or when asked to sort, group, or commit the changes - the agent never commits on its own; commits happen only here, after your human partner confirms the grouping
---

# Categorize Changes

## Overview

Commits are your human partner's decision, never yours. This skill is the
one place work becomes commits: you propose how the changes group into
categories, they confirm or reshape it, they choose which categories to
commit, and only then does anything get committed.

**Announce at start:** "I'm using the categorize-changes skill to sort and commit the changes."

## When to Use

- Work just finished — a plan executed, a task done, a fix verified — and
  the working tree is dirty.
- Your human partner asks to sort, group, categorize, or commit the changes.
- superpowers:finishing-a-development-branch needs commits before a merge
  or push; if the tree is dirty, it sends you here first.

**Not for:** mid-task staging for your own bookkeeping; changes you did not
make and cannot explain (ask your human partner what they are first); work
your human partner said to keep uncommitted.

## The Process

```dot
digraph process {
    rankdir=TB;
    "Survey: git status --porcelain + git diff --stat" [shape=box];
    "Propose numbered categories: kind, files, message each" [shape=box];
    "Human partner confirms or corrects?" [shape=diamond];
    "Human partner picks which categories to commit" [shape=box];
    "Commit the picked categories: add only their files, approved message" [shape=box];
    "Report: SHA + subject + files per commit; name anything left out" [shape=box];

    "Survey: git status --porcelain + git diff --stat" -> "Propose numbered categories: kind, files, message each";
    "Propose numbered categories: kind, files, message each" -> "Human partner confirms or corrects?";
    "Human partner confirms or corrects?" -> "Human partner picks which categories to commit" [label="yes"];
    "Human partner confirms or corrects?" -> "Propose numbered categories: kind, files, message each" [label="corrections"];
    "Human partner picks which categories to commit" -> "Commit the picked categories: add only their files, approved message";
    "Commit the picked categories: add only their files, approved message" -> "Report: SHA + subject + files per commit; name anything left out";
}
```

### 1. Survey

Run `git status --porcelain` and `git diff --stat` (untracked files
included). Read enough of the diff to know what each change actually does.
Never group by file path alone — a file moved between directories may be a
fix, a rename, or a refactor.

### 2. Propose categories

Draft one category per kind of change: feat, fix, refactor, docs, test,
chore, perf, style. Custom names are fine when the standard ones do not
fit. Rules:

- Every changed file lands in exactly one category. A file serving two
  kinds goes where its dominant change is — say so when you place it.
- Propose one conventional, specific message per category: what changed and
  why, not which files.
- Fewer, honest categories beat many forced ones — and one category is a
  valid proposal when that is genuinely what the work is. It still needs
  their confirmation.

### 3. Confirm and select

Present the grouping — numbered, so your human partner can point at it:
number, kind, files, proposed message. Wait for their approval or
corrections. They may merge, split, rename, or reassign anything. Revise
and re-present until they approve. **No commit happens before their word.**

Then they choose which categories to commit. They may pick a subset
("just 1 and 3"), all of them, or none. Committing a category they did
not select is a decision made in secret — never.

### 4. Commit the selected categories

For each selected category, in the order agreed:

```bash
git add <that category's files only>
git commit -m "<approved message>"
```

Stage only that category's files — never `git add -A` or `git add .`.
Stop and ask if anything changed between the survey and the commit.

### 5. Report

List each commit: short SHA, subject, files. Categories your human
partner left uncommitted are named in the report with their files —
never silently dropped.

## Common Rationalizations

| Excuse | Reality |
|--------|---------|
| "It's one logical change, one commit is fine" | Maybe — but the grouping is theirs to confirm, not yours to assume. |
| "They said go ahead earlier, no need to ask again" | "Go ahead" covered the proposal they saw. A different grouping or selection was never approved. |
| "They approved the grouping, so commit all of it" | Approval covers the categories, not the selection. Which ones commit is their pick. |
| "git add -A is faster" | Staging everything commits files the grouping never covered. |
| "I'll fix the message in a follow-up" | A wrong message in history is a lie with a SHA. Get it approved now. |
| "They're away; committing keeps things safe" | Uncommitted work is safe in the working tree. An unapproved commit is a decision made in secret. |
