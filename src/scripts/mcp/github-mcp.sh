#!/bin/sh
# GitHub MCP server for Kiro, read-only.
# The token comes from your existing `gh` login at start-up, so no secret is stored in any file.
set -e
GITHUB_PERSONAL_ACCESS_TOKEN="$(gh auth token)"
export GITHUB_PERSONAL_ACCESS_TOKEN
exec docker run -i --rm \
  -e GITHUB_PERSONAL_ACCESS_TOKEN \
  -e GITHUB_READ_ONLY=1 \
  -e GITHUB_TOOLSETS="repos,actions,pull_requests,issues,dependabot" \
  ghcr.io/github/github-mcp-server
