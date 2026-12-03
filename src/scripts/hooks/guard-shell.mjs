#!/usr/bin/env node
// Kiro PreToolUse hook: block shell commands that could leak secrets or destroy history.
// Receives the hook event as JSON on stdin. Exit 2 blocks the command (stderr is shown to the agent).
import { execFileSync } from "node:child_process";

function currentBranch() {
  try {
    return execFileSync("git", ["branch", "--show-current"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return "";
  }
}

let raw = "";
process.stdin.on("data", (c) => (raw += c));
process.stdin.on("end", () => {
  let cmd = "";
  try {
    const evt = JSON.parse(raw || "{}");
    const input = evt.tool_input ?? evt.toolInput ?? evt.input ?? evt.arguments ?? {};
    cmd = String(input.command ?? "");
  } catch {
    process.exit(0);
  }
  const rules = [
    [/\bgit\s+add\b[^\n;&|]*(^|\s)\.env(\.(?!example\b)[\w-]+)?(\s|$)/, "Do not stage .env files. Secrets stay out of git (testing-and-security steering)."],
    [/\bgit\s+add\s+(-A|--all|\.)(\s|$)/, "Stage explicit paths instead of everything, so .env, dietary data or tokens are never committed by accident."],
    [/\bgit\s+(reset\s+--hard|filter-branch|rebase\s+-i)/, "This rewrites or discards history. PROVENANCE.md requires history to be preserved. Ask the user first."],
    [/\bgit\s+commit\b.*--date/, "Do not change commit dates. Provenance must stay truthful."],
  ];
  // A normal push is not blocked: Kiro asks the user to confirm it in the IDE.
  // The owner authorized normal pushes; only force pushes still need confirmation.
  const ask = [
    [/\bgit\s+push\b.*(--force(-with-lease)?(=\S*)?|-f|\s\+\S+)(\s|$)/, "FORCE PUSH: this overwrites history on GitHub and cannot be undone. Confirm only if you asked for it."],
  ];
  // Conventional Commits check for the first -m message (same rule as fareso/taxi.io git_guard).
  const commit = /\bgit\b(?:\s+-c\s+\S+(?:\s+\S+)?)*\s+commit\b[^\n]*?\s-m\s+(["'])([\s\S]*?)\1/.exec(cmd);
  if (commit) {
    const subject = commit[2].split("\n")[0];
    const ok = /^(feat|fix|perf|refactor|docs|test|chore|ci|build|revert)(\([\w./-]+\))?!?: \S/.test(subject);
    if (!ok) {
      process.stderr.write(
        `Blocked by guard-shell hook: commit subject must follow Conventional Commits, for example "feat(theme): add Easter scene".\nSubject: ${subject.slice(0, 120)}\n`,
      );
      process.exit(2);
    }
  }
  // Git flow: main, preprod and dev only change through merges. The release commits that
  // `make release` creates on main (chore(release)/chore(changelog)) are the only direct commits.
  if (/\bgit\b(?:\s+-c\s+\S+(?:\s+\S+)?)*\s+commit\b/.test(cmd)) {
    const branch = process.env.GUARD_BRANCH ?? currentBranch();
    const release = commit && /^chore\((release|changelog)\): /.test(commit[2]);
    if (["main", "preprod", "dev"].includes(branch) && !release) {
      process.stderr.write(
        `Blocked by guard-shell hook: do not commit directly on ${branch}. Create feature/<topic> or fix/<topic> from dev and merge it (git flow, see RELEASING.md).\n`,
      );
      process.exit(2);
    }
  }
  for (const [re, why] of rules) {
    if (re.test(cmd)) {
      process.stderr.write(`Blocked by guard-shell hook: ${why}\nCommand: ${cmd.slice(0, 200)}\n`);
      process.exit(2);
    }
  }
  for (const [re, why] of ask) {
    if (re.test(cmd)) {
      process.stdout.write(
        JSON.stringify({ hookSpecificOutput: { permissionDecision: "ask", permissionDecisionReason: why } }),
      );
      process.exit(0);
    }
  }
  process.exit(0);
});
