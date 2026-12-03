# Releases (versions, tags and changelog)

**English** · [Español](RELEASING.es.md)

BooHood follows the same flow as fareso/taxi.io: Conventional Commits, a `VERSION` file, `v*` tags, and two workflows triggered by each tag. The workflows are **Update Changelog** (`.github/workflows/changelog.yml`) and **GitHub Release** (`.github/workflows/github-release.yml`).

## Branches (git flow)

```text
feature/* ─PR─▶ dev ─PR─▶ preprod ─PR─▶ main ─tag vX.Y.Z─▶ GitHub Release
                 │          │             │
         dev.boohood.app  preprod.boohood.app  boohood.app
```

| Branch | Purpose | Created from | Merges into | Vercel |
| --- | --- | --- | --- | --- |
| `feature/<topic>`, `fix/<topic>`, `docs/<topic>`, `chore/<topic>` | One change | `dev` | `dev` | Not deployed (CI only) |
| `dev` | Integration of finished features | — | `preprod` | `dev.boohood.app` |
| `preprod` | Final check and demo before production | — | `main` | `preprod.boohood.app` |
| `main` | Production. Releases are tagged here | — | — | `boohood.app` (and `boohood.faresoft.tech`) |
| `hotfix/<topic>` | Urgent production fix | `main` | `main`, then back into `preprod` and `dev` | Not deployed |

Rules:

1. `main`, `preprod` and `dev` only change through merges (pull requests). The `guard-shell` hook blocks direct commits on them; the only exception is the `chore(release)` and `chore(changelog)` commits that `make release` and `make bump` create on `main`.
2. GitHub branch protection on the three branches: CI checks `verify` and `security` must pass, no force push, no deletion.
3. Vercel deploys only these three branches (`git.deploymentEnabled` in `src/vercel.json`). Feature branches no longer create preview deployments.
4. Delete the feature branch after it is merged.

## Commits

1. Write each commit as Conventional Commits: `type(optional scope): description`.
   - **Types:** `feat`, `fix`, `perf`, `refactor`, `docs`, `test`, `chore`, `ci`, `build`, `revert`.
   - **Breaking changes:** add `!`, for example `feat(theme)!: rename theme ids`.
   - **Enforcement:** the Kiro `guard-shell` hook blocks commits whose subject does not follow the format.
2. Open pull requests with the template. Merge when **CI** is green.

## Semver for BooHood

| Part | When |
| --- | --- |
| **MAJOR** | Breaking change: incompatible data model or migration, removed URLs, invitation links that stop working |
| **MINOR** | New feature: a new screen, theme or invitation option, without breaking existing data |
| **PATCH** | Fixes, copy changes, dependencies, CI and docs |

## `VERSION` file

**When to release:** as soon as a user-visible feature, a security fix or a database migration is on `main`. Use a minor bump for features and migrations and a patch bump for fixes. Lesson learned: `v0.2.0` bundled six features because no tag was cut after each one.

`VERSION` holds the **next** version to tag. After publishing a tag, bump it for the following release with `make bump PART=patch|minor|major`, which commits `chore(release): bump version to X.Y.Z`.

## Cut a release

```bash
# after the preprod → main pull request is merged
git switch main
git pull --ff-only
make check                 # lint, types and tests must pass
make release               # regenerates CHANGELOG.md and creates tag vX.Y.Z (local only)
git push origin main
git push origin vX.Y.Z     # triggers Update Changelog and GitHub Release
make bump PART=patch       # prepare the next version
```

`make release` refuses to run outside `main`, with uncommitted changes, or when the tag already exists. It never pushes. Kiro's `guard-shell` hook allows a normal push and asks for confirmation on any force push.

**No `[skip ci]` in the local changelog commit.** GitHub skips every workflow of a push, tag pushes included, when the last commit of the push contains `[skip ci]`. Until v0.3.1 the local changelog commit carried it, so CI, Update Changelog and GitHub Release did not run for v0.3.0 and v0.3.1, and those releases were created by hand with the evidence in their description. Only the Update Changelog workflow, which pushes with `GITHUB_TOKEN`, may use `[skip ci]`.

## What happens on GitHub

| Trigger | Workflow | Result |
| --- | --- | --- |
| Pull request, or push to `dev`, `preprod` or `main` | **CI** | Lint, types, unit, integration and property-based tests, build, mobile e2e, `npm audit`, gitleaks |
| Push of tag `v*` | **Update Changelog** | Regenerates `CHANGELOG.md` on `main` and commits `chore(changelog): … [skip ci]` if it changed |
| Push of tag `v*` | **GitHub Release** | Creates the Release `BooHood vX.Y.Z`: a fixed link to `CHANGELOG.md` plus GitHub's notes, categorized by `.github/release.yml` |

## Deployment

Vercel deploys `main` to production (`boohood.app`), `preprod` to `preprod.boohood.app` and `dev` to `dev.boohood.app` on every merge (see [docs/deploy-vercel.md](docs/deploy-vercel.md)). Other branches are not deployed. This differs from taxi.io, which deploys to its own server only from `v*` tags. With Vercel, the tag marks and documents a version, while rollback is done by promoting an earlier deployment in Vercel.

## Changelog

- `CHANGELOG.md` is generated from commit subjects by `src/scripts/generate_changelog.py` (`make changelog`). Never edit it by hand.
- It lists releases (tags), then one section per day grouped as Features, Fixes, Documentation, and so on. Commits named `chore(changelog):` are skipped.
- It is in English only, because it is generated from English commit messages.

## Manual fallback

If the GitHub Release workflow fails, create the release by hand:

```bash
gh release create vX.Y.Z --repo yoplait/boohood --generate-notes --title "BooHood vX.Y.Z"
```
