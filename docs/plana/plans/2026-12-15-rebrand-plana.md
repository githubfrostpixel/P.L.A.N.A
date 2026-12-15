# Rebrand P.L.A.N.A → P.L.A.N.A Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use P.L.A.N.A:subagent-driven-development (recommended) or P.L.A.N.A:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebrand the fork's visible identity from "P.L.A.N.A" to "P.L.A.N.A" via a repeatable, idempotent script on a new branch.

**Architecture:** One bash script (`scripts/rebrand/apply.sh`) driven by an ordered mapping table (`scripts/rebrand/mappings.tsv`). The script renames paths with `git mv`, applies sed replacements most-specific-first, protects upstream attributions (`obra/superpowers`) and historical files (`RELEASE-NOTES.md`), and is a no-op when run twice.

**Tech Stack:** bash, git, sed (GNU), Node (verification only).

**Spec:** `docs/plana/specs/2026-12-15-rebrand-plana-design.md`

**Testing:** NONE — no new test files. Each task ends with the verification step named in it (grep allowlist sweep, existing suites, `node --check`, live `opencode run`).

## Global Constraints

- Protected (must NEVER change): any `obra/superpowers` URL/mention; all of `RELEASE-NOTES.md`; anything under `.git/`.
- Renames: `docs/plana` → `docs/plana`; `skills/using-plana` → `skills/using-plana`; `skills/diagnosing-plana` → `skills/diagnosing-plana`; `tests/diagnosing-plana` → `tests/diagnosing-plana`; `.opencode/plugins/plana.js` → `plana.js`; `assets/plana-small.svg` → `plana-small.svg`; `.pi/extensions/plana.ts` → `plana.ts`.
- Replacement order (most specific first): `PlanaPlugin`→`PlanaPlugin`; `PLANA`→`PLANA`; `P.L.A.N.A`→`P.L.A.N.A`; `planaSkillsDir`→`planaSkillsDir`; `plana.js`→`plana.js`; `plana-small.svg`→`plana-small.svg`; `plana.ts`→`plana.ts`; `docs/plana`→`docs/plana`; `.plana`→`.plana`; `using-plana`→`using-plana`; `diagnosing-plana`→`diagnosing-plana`; `P.L.A.N.A:`→`P.L.A.N.A:`; then generic `P.L.A.N.A`→`P.L.A.N.A` (case-sensitive, lowercase source); then slug cleanups `plana-dev`→`plana-dev`, machine `name`/`id` fields → lowercase `plana`, and the repair rule `diagnosing-plana`→`diagnosing-plana` LAST.
- Historical spec/eval documents under `docs/plana/specs/` (renamed dir): content IS rebranded along with the corpus (amended from the original "content is NOT rewritten" — the mechanism cannot partially sed, and the specs are living fork docs); `RELEASE-NOTES.md` alone stays pristine.
- Scripts written LF-only (no CRLF); all `git mv` before any sed.
- Skill byte caps: `skills/subagent-driven-development/SKILL.md` and `skills/executing-plans/SKILL.md` stay ≤ 20,000 bytes after rebrand (replacements shrink text, so no growth expected — verify).
- No commits anywhere in the plan; working tree only (categorize-changes at the end).
- Do not touch `~/.config/opencode/opencode.jsonc` — its `plugin` key points at the repo directory, which is unchanged.

## Review Focus

- **Upstream attributions survive:** after the rebrand, `grep -rn 'obra/superpowers'` returns the same hits as before — the script's placeholder protection restores them byte-identical. (Verified in Task 2.)
- **Rename/sed ordering:** a sed that runs before its `git mv` would miss renamed paths, or a generic rule would clobber a path before its specific rule runs. The script must do all renames first, then sed specific→generic. (Verified in Task 1.)
- **Bootstrap marker and test expectations mutate together:** the plugin string `'You have P.L.A.N.A.'` and any test asserting it must both change or both stay — a half-mutation fails the suite. Verify by running the opencode suite, not by reading. (Verified in Task 3.)
- **Hidden case variants:** `P.L.A.N.A`/`PLANA` (capitalized prose, logos alt-text) — check with a case-insensitive sweep; leave only protected hits. (Verified in Task 2.)
- **Plugin still loads under the new filename:** OpenCode discovers plugins by scanning the directory, so `plana.js` must register skills — proven by the live `opencode run` check, not assumed. (Verified in Task 3.)

---

### Task 1: Rebrand mechanism (script + branch + first application)

**Files:**
- Create: `scripts/rebrand/mappings.tsv`
- Create: `scripts/rebrand/apply.sh`

**Interfaces:**
- Produces: `scripts/rebrand/apply.sh` — runnable any time after a future upstream merge to re-apply the rebrand; exit 0 on success, no-op on second run.

- [ ] **Step 1: Create branch** `rebrand-plana` off main (`git switch -c rebrand-plana`).

- [ ] **Step 2: Write `scripts/rebrand/mappings.tsv`** — tab-separated, one `from<TAB>to` pair per line, in the Global Constraints order. Protected patterns are not mappings; the script hardcodes them.

- [ ] **Step 3: Write `scripts/rebrand/apply.sh`** — bash, `set -euo pipefail`:
  1. Refuse to run if not in repo root (`test -f .opencode/plugins/plana.js -a -f skills/categorize-changes/SKILL.md` as sanity, or accept either old/new filename for idempotency).
  2. Protect: replace `obra/superpowers` with placeholder `obra/superpowers` in all target files; skip `RELEASE-NOTES.md` entirely.
  3. `git mv` the five renames (skip any already-renamed path).
  4. For each tracked text file (git ls-files, excluding `.git`, `RELEASE-NOTES.md`, binary assets): apply mappings in order with `sed -i`.
  5. Restore the placeholder → `obra/superpowers`.
  6. Print a summary count of files changed.

- [ ] **Step 4: Run it once** — `bash scripts/rebrand/apply.sh`.

- [ ] **Step 5: Run it twice** — second run must change nothing (`git status --short` identical before/after second run; script prints 0 files changed or equivalent).

- [ ] **Step 6: Verify (Verification)** — `git ls-files | grep -i P.L.A.N.A` returns ONLY: `RELEASE-NOTES.md`, upstream-attribution-bearing files per grep (not filenames), and zero path/filename hits. `node --check .opencode/plugins/plana.js` passes.

### Task 2: Residual sweep + protected-reference audit

**Files:**
- Modify: any file the sweep flags (hand-fixes the script cannot express — e.g., split tokens like `super powers`, logo alt text, `.github` workflow display names).

**Interfaces:**
- Consumes: rebranded tree from Task 1.
- Produces: a tree whose only remaining lowercase `P.L.A.N.A` occurrences are upstream attributions and `RELEASE-NOTES.md`.

- [ ] **Step 1: Case-insensitive sweep** — `grep -rin 'P.L.A.N.A'` across tracked files; classify every hit: upstream attribution (keep), `RELEASE-NOTES.md` (keep), or residual (fix with the edit tool, respecting Global Constraints).

- [ ] **Step 2: Protected-reference audit (Verification)** — record `grep -rc 'obra/superpowers'` count before (80, from recon) and after; counts must match. Confirm the previous session's untracked plan doc `docs/plana/plans/2026-12-15-merge-upstream-v7.1.0.md` either moved with the `git mv` of the tracked dir (it is untracked — `git mv` skips it) or was moved by hand to `docs/plana/plans/` to stay consistent.

- [ ] **Step 3: Byte-cap check (Verification)** — `wc -c` on the two capped SKILL.md files, both ≤ 20,000.

### Task 3: Full verification

**Files:**
- No new files (Testing: NONE).

- [ ] **Step 1: Suites** — `tests/opencode/run-tests.sh` (expect 4 pass / 2 fail: the two known env failures), `tests/opencode/test-persona.sh` (3 scenarios green), `tests/shell-lint/test-lint-shell.sh` (all pass). If the opencode suite's symlink test now looks for `plana.js`, it must have been updated by the script's sed (it rewrites test text too).

- [ ] **Step 2: Live check (Verification)** — `opencode run "list your skills and greet me"` exits 0, lists 18 skills, greets in Plana voice. If the host caches the old plugin filename, note it; the directory-based plugin loading should pick up `plana.js`.

- [ ] **Step 3: Leave everything in the working tree.** No commit. Hand off to P.L.A.N.A:categorize-changes.
