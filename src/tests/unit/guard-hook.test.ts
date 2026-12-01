/** The Kiro PreToolUse guard hook (scripts/hooks/guard-shell.mjs). */
import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";

function run(command: string) {
  const r = spawnSync("node", ["scripts/hooks/guard-shell.mjs"], {
    input: JSON.stringify({ tool_name: "execute_bash", tool_input: { command } }),
    encoding: "utf8",
  });
  return r.status;
}

describe("guard-shell hook", () => {
  it.each([
    "git add .env",
    "git add src .env.local",
    "git add -A",
    "git add .",
    "git push origin main",
    "git push --force",
    "git reset --hard HEAD~1",
    'git commit --date="2026-10-01" -m x',
  ])("blocks %s", (cmd) => expect(run(cmd)).toBe(2));

  it.each([
    "git add .env.example src tests",
    "git commit -m 'feat: x'",
    "git status --short",
    "npm test",
  ])("allows %s", (cmd) => expect(run(cmd)).toBe(0));

  it("ignores malformed input", () => {
    const r = spawnSync("node", ["scripts/hooks/guard-shell.mjs"], { input: "not json", encoding: "utf8" });
    expect(r.status).toBe(0);
  });
});
