# Contributing to BooHood

- Start with the [MVP spec](.kiro/specs/boohood-mvp/requirements.md) and pick a task from the [backlog](.kiro/specs/boohood-mvp/tasks.md). Update the design and acceptance criteria when behavior changes.
- Keep the application in one deployable and use feature boundaries. Validate input and resolve membership and authorization on the server.
- Use synthetic test data. Never commit secrets, real allergy profiles, home locations, family data, or judge credentials.
- The application lives in `src/`. Use the root `Makefile` (`make setup`, `make start`, `make stop`, `make check`, `make test-e2e`), which wraps the npm scripts in `src/package.json`. CI runs the npm scripts with `working-directory: src`.
- Cover tenant isolation, invite redemption, and allergen warning states. Test the mobile invitation-to-recipe path and reduced-motion behavior.
- Update [project progress](docs/progress.md) with verification results. Record actual Kiro contributions with the surface, task, outcome, and commit or pull request when available.
- Follow git flow ([RELEASING.md](RELEASING.md)): create `feature/`, `fix/`, `docs/` or `chore/` branches from `dev`, then promote `dev` → `preprod` → `main` through pull requests with green CI. Never commit directly on `main`, `preprod` or `dev` (the `guard-shell` hook blocks it), and delete feature branches after merging. Write Conventional Commits (`type(scope): description`); the `guard-shell` hook enforces the format. Releases follow [RELEASING.md](RELEASING.md): `VERSION`, `make release`, then push `main` and the `vX.Y.Z` tag, and GitHub Actions regenerate `CHANGELOG.md` and publish the Release. Never edit `CHANGELOG.md` by hand.
- Cut a release as soon as a user-visible feature, a security fix or a data migration reaches `main`: `make bump PART=minor` for features or migrations, `PART=patch` for fixes. Do not let several features pile up without a tag.
- Keep public documentation bilingual. English `*.md` is canonical. Update the Spanish `*.es.md` sibling in the same change. Specs, steering, this file and code stay in English.
