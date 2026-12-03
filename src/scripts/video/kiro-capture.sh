#!/bin/sh
# Captures real outputs for the "Built with Kiro" part of the demo video (run from src/).
# 1. The guard-shell hook blocking unsafe commands. 2. The property-based tests running.
set -u
OUT="../05-hackathon/video/kiro"
mkdir -p "$OUT"

hook() { # $1 = command the agent tries, $2 = branch
  printf '{"tool_name":"execute_bash","tool_input":{"command":%s}}' "$(node -e 'process.stdout.write(JSON.stringify(process.argv[1]))' "$1")" |
    GUARD_BRANCH="$2" node scripts/hooks/guard-shell.mjs > /dev/null 2> "$OUT/hook.tmp"
  code=$?
  printf '$ %s\n' "$1"
  cat "$OUT/hook.tmp"
  printf 'exit %s\n\n' "$code"
}
{
  hook 'git commit -m "feat(ui): quick fix"' main
  hook 'git add .env' feature/demo
  hook 'git commit -m "update stuff"' feature/demo
} > "$OUT/hook.txt"
rm -f "$OUT/hook.tmp"

NO_COLOR=1 npx vitest run tests/unit/warnings.test.ts tests/unit/i18n.test.ts --reporter=verbose 2>&1 |
  grep -E "✓|Tests |Test Files" | head -32 > "$OUT/pbt.txt"
NO_COLOR=1 npx vitest run tests/unit 2>&1 | grep -E "Tests |Test Files" >> "$OUT/pbt.txt"
echo DONE
