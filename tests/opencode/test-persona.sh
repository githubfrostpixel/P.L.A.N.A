#!/usr/bin/env bash
# Test: Persona Injection (P.L.A.N.A fork)
# Verifies the plugin ships the optional Plana persona inside the bootstrap
# part: injected when present, nothing when missing, off via OPENCODE_NO_PERSONA.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "=== Test: Persona Injection ==="

source "$SCRIPT_DIR/setup.sh"
trap cleanup_test_env EXIT

run_present_file_check() {
    node "$SCRIPT_DIR/test-persona.mjs" "$SUPERPOWERS_PLUGIN_FILE" present
}

run_missing_file_check() {
    mv "$SUPERPOWERS_DIR/persona/PLANA.md" "$TEST_HOME/PLANA.md.bak"

    node "$SCRIPT_DIR/test-persona.mjs" "$SUPERPOWERS_PLUGIN_FILE" missing
}

run_disabled_check() {
    node "$SCRIPT_DIR/test-persona.mjs" "$SUPERPOWERS_PLUGIN_FILE" disabled
}

echo "Test 1: Injects the persona with the bootstrap and caches it..."
run_present_file_check
echo "  [PASS] Persona rides the bootstrap part, cached, no Sensei addressing"

echo "Test 2: Caches missing persona file result..."
run_missing_file_check
echo "  [PASS] Missing persona file injects nothing, cached, bootstrap unaffected"

echo "Test 3: OPENCODE_NO_PERSONA disables injection..."
run_disabled_check
echo "  [PASS] OPENCODE_NO_PERSONA=1 suppresses the persona"

echo ""
echo "=== All persona injection tests passed ==="
