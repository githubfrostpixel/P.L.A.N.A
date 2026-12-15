# Rebrand P.L.A.N.A → P.L.A.N.A — Short Design (2026-12-15)

**Intent:** Rebrand the fork's visible identity from "P.L.A.N.A" to "P.L.A.N.A" (scope C), as a repeatable mechanism so future upstream merges can be rebranded by re-running one script.

**Approaches considered:** (A) full blanket rebrand including historical docs and upstream attributions — rejected: falsifies history, breaks upstream URL references; (B) prose-only rebrand, internal paths keep upstream names — rejected: `.plana/` workspaces and `docs/plana/specs` are things the human reads; (C, chosen) full visible rebrand via a category-mapped, idempotent script, leaving upstream attributions and historical release notes untouched.

**Design:**
- New branch `rebrand-plana` off main.
- `scripts/rebrand/mappings.tsv` — ordered, category-mapped replacements; `scripts/rebrand/apply.sh` — idempotent applier: protects `obra/superpowers` upstream attributions and `RELEASE-NOTES.md`, renames old paths into the new names (merging/overwriting when an upstream merge recreates an old path), then applies sed replacements (specific path/identifier rules first, generic prose `P.L.A.N.A`→`P.L.A.N.A` last, slug cleanups for machine identifiers last of all).
- Second run of apply.sh is a no-op (patterns only match "P.L.A.N.A", absent after rebrand).

**Testing: NONE** — verification is a grep-allowlist sweep (zero surface "P.L.A.N.A" outside the protected set), existing suites green (opencode 4 pass / 2 known env failures, persona 3 scenarios, shell-lint), `node --check` on renamed plugin, live `opencode run` sanity.
