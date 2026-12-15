# Merge Upstream v7.1.0 into P.L.A.N.A Fork — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: P.L.A.N.A:executing-plans (recommended; see handoff). Steps use checkbox (`- [ ]`) syntax.

**Goal:** Merge upstream `obra/superpowers` v7.1.0 (`522986d`) into the fork (fork point `v7.0.2` = `22f0b46`), keeping the fork's vocabulary, rules, and persona intact.

**Architecture:** Real git merge (upstream history is already an ancestor) with conflict resolution following one policy: *take upstream's structure, re-apply the fork's blocks on top*. Conflicts confined to 13 files identified by cross-referencing both diffs.

**Tech Stack:** git, bash (Git for Windows), Node (test suites), PowerShell host.

**Spec:** This conversation's analysis (fork diff `22f0b46..HEAD` = 28 files; upstream diff `v7.0.2...v7.1.0` = 96 files; 13-file conflict set).

**Testing:** LITE — no new test files; verification runs the fork's existing suites plus upstream's updated tests. Throwaway probes deleted when their task completes.

## Global Constraints

- `skills/subagent-driven-development/SKILL.md` and `skills/executing-plans/SKILL.md` must stay ≤ 20,000 bytes after merge (currently 19,995 / 19,991 — upstream additions require compensating trims).
- Fork vocabulary carried verbatim into every reconciled skill: `Testing: FULL / LITE (default) / NONE / OTHER:`, commits only via `categorize-changes` (agent never commits unilaterally), `task-done` uses `VERIFY_COMMAND` (not upstream's "test command").
- Persona machinery untouched: `BOOTSTRAP_MARKER`, `getPersonaContent`, `PERSONA_MARKER` in `.opencode/plugins/plana.js`; `persona/PLANA.md` unmodified by upstream (no conflict expected there).
- Primary target stays OpenCode V1 1.19.3 on Windows.
- No CRLF in edited `.sh` files (verify with `grep -c $'\r'`).

## Review Focus

1. **Merged SDD/executing-plans SKILL exceeds 20,000 bytes** → compaction truncation silently drops the fix loop. Check: byte count after every reconciliation step (`wc -c`).
2. **Vocabulary dropped during conflict resolution** — a merged skill says "test command" or instructs committing → contradicts fork rules. Check: grep sweep in Task 5.
3. **Upstream rewrote `tests/opencode/test-bootstrap-caching.mjs`** to assert the new V1/V2 mapping text (`write`/`edit` fallback, `todowrite`) — the plugin resolution must include upstream's mapping constants verbatim or that test fails. Check: opencode suite in Task 6.
4. **Persona injection regression during plugin merge** → persona silently stops injecting. Check: `test-persona.sh` passes in Task 6.
5. **Failure-count drift** — merged tree must show exactly the 2 known pre-existing environment failures, no new ones. Check: compare suite output against Task 1 baseline.

---

### Task 1: Baseline + fetch upstream

**Files:** none modified.

**Interfaces:** Produces the baseline record (suite pass/fail counts) Tasks 5–6 compare against; produces `v7.1.0` ref.

- [ ] **Step 1: Record baseline.** Run and save output: `tests/opencode/run-tests.sh` (expect 4 pass / 2 fail: symlink-permission + harness quirk), shell-lint suite, skill-size/layout check, SDD helper-path checks. Also `git status --short` must be empty and `git rev-parse HEAD` = `a2b3a81`.
- [ ] **Step 2: Fetch.** If no `upstream` remote: `git remote add upstream https://github.com/obra/superpowers.git`, then `git fetch upstream tag v7.1.0`.
- [ ] **Step 3: Verify tag.** `git rev-parse v7.1.0` — expected `522986dabe61efd8bee711a6ffe30df679cf6195`.

### Task 2: Start merge, resolve infra + small conflicts

**Files:**
- Modify (conflict resolution): `.opencode/plugins/plana.js`, `.opencode/INSTALL.md`, `README.md`, `tests/opencode/setup.sh`, `skills/executing-plans/scripts/task-done`, `skills/subagent-driven-development/scripts/review-package`, `skills/subagent-driven-development/references/final-review.md`, `skills/using-plana/references/codex-tools.md`, `skills/systematic-debugging/SKILL.md`, `skills/requesting-code-review/SKILL.md`

**Interfaces:** Produces a working tree with only the 4 heavy + 2 medium skill files still in conflict; the plugin retains both upstream mappings and persona code (later tasks' tests depend on this).

- [ ] **Step 1: `git merge v7.1.0`** — expect conflicts; record the actual conflicted list and compare against the predicted 13 (report any surprise file before resolving it).
- [ ] **Step 2: Resolve each Task-2 file** with the policy: upstream content + fork blocks. Specifics:
  - `plana.js`: keep upstream's V1_MAPPING (`write`/`edit` fallback) and V2_MAPPING (`todowrite` when `experimental.todo`) **verbatim** (upstream tests assert this text); keep our persona block, `getPersonaContent`, `PERSONA_MARKER`, and the injection suffix in `getBootstrapContent` untouched. Regions don't overlap — expect auto-merge or trivial hunk placement.
  - `setup.sh`: both upstream's `cp package.json` line and our `cp -r persona` line.
  - `task-done`: keep our `VERIFY_COMMAND` rename + no-commit wording; apply upstream's meaningful diff.
  - `review-package`, `final-review.md`, `codex-tools.md`, `systematic-debugging/SKILL.md` (upstream tmp-dir fix + our Testing-NONE smoke-check), `requesting-code-review/SKILL.md` (upstream skip-duplicate-review + our checks), `INSTALL.md`, `README.md`: same policy.
- [ ] **Step 3: Syntax check.** `node --check .opencode/plugins/plana.js` passes (ESM parse).
- [ ] **Step 4: `git status`** shows conflicts remaining only in: `skills/brainstorming/SKILL.md`, `skills/writing-plans/SKILL.md`, `skills/executing-plans/SKILL.md`, `skills/subagent-driven-development/SKILL.md`, `skills/finishing-a-development-branch/SKILL.md`, `skills/subagent-driven-development/implementer-prompt.md`.

### Task 3: Reconcile the four heavy skills

**Files:**
- Modify: `skills/brainstorming/SKILL.md`, `skills/writing-plans/SKILL.md`, `skills/executing-plans/SKILL.md`, `skills/subagent-driven-development/SKILL.md`

**Interfaces:** Produces the vocabulary placement that Tasks 5–6 grep for; final byte counts the trim steps record.

- [ ] **Step 1 (per file): read both versions** — `git show v7.1.0:<path>` and `git show HEAD:<path>`; upstream version becomes the structural base.
- [ ] **Step 2: re-apply fork blocks** onto upstream structure:
  - `brainstorming`: upstream's fast path (small fix → show edits → approve; design-in-first-reply) kept; our Testing-mode decision block and categorize-changes/no-commit rules re-inserted at their current positions.
  - `writing-plans`: upstream header changes (executor choice left open, paths not line numbers) kept; Testing FULL/LITE/NONE/OTHER vocabulary re-inserted.
  - `executing-plans`: upstream closing-checks reading kept; carry-testing-decision + no-commit blocks re-inserted.
  - `subagent-driven-development`: upstream restructure kept, **except** the branch-guard instruction is *adapted, not copied* — one line: executors never commit; commits happen only via `categorize-changes` with the user's selected categories (fork rule supersedes upstream's "new branch on main" default).
- [ ] **Step 3: byte check.** `wc -c` each file; SDD + executing-plans must be ≤ 20,000 — trim compensating (the technique from `72150aa`) if over.
- [ ] **Step 4: `git status`** — no unmerged paths remain.

### Task 4: Reconcile the two medium skills

**Files:**
- Modify: `skills/finishing-a-development-branch/SKILL.md`, `skills/subagent-driven-development/implementer-prompt.md`

- [ ] **Step 1: `finishing-a-development-branch`**: upstream's uncommitted-file protection + brainstorm-save/plan-workspace checks kept; our categorize-changes pointer re-applied.
- [ ] **Step 2: `implementer-prompt.md`**: upstream's "brief includes plan goal + global constraints" kept; our Testing modes + no-commit lines re-applied.
- [ ] **Step 3: consistency check** — SDD SKILL.md's pointers to `implementer-prompt.md` sections still match the reconciled file.

### Task 5: Vocabulary sweep + lint

- [ ] **Step 1: grep sweep** across `skills/`: no stale "test command"/`TEST_COMMAND` in merged files (expect `VERIFY_COMMAND`/verification wording); no merged skill instructs unilateral commits; `categorize-changes` pointers intact.
- [ ] **Step 2: CRLF check** on every modified `.sh`/extensionless script: `grep -rlc $'\r'` returns nothing.
- [ ] **Step 3: shell-lint suite** passes.

### Task 6: Full verification

- [ ] **Step 1: `tests/opencode/run-tests.sh`** — pass count ≥ baseline's 4 (upstream updated `test-bootstrap-caching.mjs`/`test-skill-registration.mjs` and added tests), and the **only** failures are the 2 known environment failures from Task 1. Any new failure: fix before proceeding.
- [ ] **Step 2: `tests/opencode/test-persona.sh`** passes (all three scenarios).
- [ ] **Step 3: skill-size/layout + SDD helper-path checks** pass; `wc -c` SDD ≤ 20,000, executing-plans ≤ 20,000.
- [ ] **Step 4: new upstream test** `tests/claude-code/test-worktree-finishing-mechanics.sh` runs green.
- [ ] **Step 5: live sanity** — `opencode run "list your skills and greet me"`: skills register (18 + categorize-changes), reply carries the Plana voice, bootstrap intact. (OpenCode points live at this tree.)
- [ ] **Step 6: brainstorm-server tests remain skipped** (pre-existing missing `ws` module — not a regression; note it).

### Task 7: Commit the merge (PRE-APPROVED by human partner) + finalize

- [ ] **Step 1 (pre-authorized): `git commit`** the resolved merge — single merge commit, message: `Merge upstream v7.1.0: brainstorming fast path, OpenCode mapping fixes, SDD helper robustness`.
- [ ] **Step 2: any post-merge polish** found in verification stays in the working tree → `categorize-changes` proposes categories, human partner picks what commits.
