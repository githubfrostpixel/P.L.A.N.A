#!/usr/bin/env bash
# Rebrand "superpowers" -> "P.L.A.N.A" across the fork (scope C).
# Idempotent: a second run changes nothing. Re-run after future upstream
# merges to re-apply the rebrand.
#
# Protected (never changed): obra/superpowers attributions, RELEASE-NOTES.md,
# .git internals, and this script + its mapping table (they contain the
# source patterns and must survive to re-apply the rebrand later).
#
# Usage: bash scripts/rebrand/apply.sh
set -euo pipefail

cd "$(git rev-parse --show-toplevel)"

MAPPINGS="$(dirname "$0")/mappings.tsv"
PROTECT_TOKEN="__OBRAPROTECT_TOKEN__"
HISTORY_FILE="RELEASE-NOTES.md"

# --- Phase 0: renames (before sed, so seds see new paths) ----------------
# After a future upstream merge, upstream may have RECREATED old paths
# (docs/superpowers, superpowers.js, ...) next to the rebranded targets.
# Renaming must merge/overwrite into the target, never skip: a surviving
# superpowers.js beside plana.js would make OpenCode load BOTH plugins.
rebrand_path() {
  local from="$1" to="$2"
  [ -e "$from" ] || return 0
  if [ -f "$from" ] || [ -f "$to" ]; then
    mkdir -p "$(dirname "$to")"
    if git ls-files --error-unmatch "$from" >/dev/null 2>&1; then
      git mv -f "$from" "$to" 2>/dev/null || mv -f "$from" "$to"
    else
      mv -f "$from" "$to"
    fi
    echo "moved: $from -> $to"
    return
  fi
  # directory: move every leaf into the target, source wins on collision
  mkdir -p "$to"
  while IFS= read -r rel; do
    mkdir -p "$to/$(dirname "$rel")"
    if git ls-files --error-unmatch "$from/$rel" >/dev/null 2>&1; then
      git mv -f "$from/$rel" "$to/$rel" 2>/dev/null || { mv -f "$from/$rel" "$to/$rel"; }
    else
      mv -f "$from/$rel" "$to/$rel"
    fi
  done < <(cd "$from" && find . -type f | sed 's|^\./||')
  find "$from" -depth -type d -empty -delete 2>/dev/null || true
  [ -d "$from" ] && rmdir "$from" 2>/dev/null
  echo "merged: $from -> $to"
}
rebrand_path docs/superpowers docs/plana
rebrand_path skills/using-superpowers skills/using-plana
rebrand_path .opencode/plugins/superpowers.js .opencode/plugins/plana.js
rebrand_path assets/superpowers-small.svg assets/plana-small.svg
rebrand_path .pi/extensions/superpowers.ts .pi/extensions/plana.ts
rebrand_path skills/diagnosing-superpowers skills/diagnosing-plana
rebrand_path tests/diagnosing-superpowers tests/diagnosing-plana

# Tracked + untracked text files; never: .git, history file, this script,
# its mapping table.
mapfile -t files < <(git ls-files -c -o --exclude-standard \
  | grep -v '^\.git/' \
  | grep -v "^${HISTORY_FILE}$" \
  | grep -v '^scripts/rebrand/' \
  | grep -Ev '\.(png|jpg|jpeg|gif|ico|woff|woff2|ttf|eot|zip|gz|svg)$'
)

is_text() { grep -Il . "$1" >/dev/null 2>&1; }

# --- Phase 1: protect upstream attributions ------------------------------
for f in "${files[@]}"; do
  [ -f "$f" ] || continue          # files may have been git mv'd away
  is_text "$f" || continue
  if grep -q 'obra/superpowers' "$f"; then
    sed -i "s|obra/superpowers|${PROTECT_TOKEN}|g" "$f"
  fi
done

# --- Phase 2: apply mappings, most specific first -------------------------
while IFS=$'\t' read -r from to; do
  [ -n "${from:-}" ] || continue
  for f in "${files[@]}"; do
    [ -f "$f" ] || continue
    is_text "$f" || continue
    if grep -qF -- "$from" "$f"; then
      sed -i "s|$(printf '%s' "$from" | sed 's/[.[\*^$/]/\\&/g')|${to}|g" "$f"
    fi
  done
done < "$MAPPINGS"

# --- Phase 3: restore protected attributions ------------------------------
for f in "${files[@]}"; do
  [ -f "$f" ] || continue
  is_text "$f" || continue
  if grep -qF "$PROTECT_TOKEN" "$f"; then
    sed -i "s|${PROTECT_TOKEN}|obra/superpowers|g" "$f"
  fi
done

# --- Phase 4: summary ------------------------------------------------------
if [ -n "$(git status --porcelain 2>/dev/null)" ]; then
  changed=$(git status --porcelain | wc -l)
fi
echo "apply.sh: done (${changed} changed/untracked paths in git status; 0 = idempotent no-op)"
