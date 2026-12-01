# Contributing to BooHood

- Start with the [MVP spec](.kiro/specs/boohood-mvp/requirements.md) and pick a task from the [backlog](.kiro/specs/boohood-mvp/tasks.md). Update the design and acceptance criteria when behavior changes.
- Keep the application in one deployable and use feature boundaries. Validate input and resolve membership and authorization on the server.
- Use synthetic test data. Never commit secrets, real allergy profiles, home locations, family data, or judge credentials.
- Use npm scripts for local development and CI. Add and document `npm ci`, `npm run dev`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:e2e`, and `npm run build` as those scripts are introduced.
- Cover tenant isolation, invite redemption, and allergen warning states. Test the mobile invitation-to-recipe path and reduced-motion behavior.
- Update [project progress](docs/progress.md) with verification results. Record actual Kiro contributions with the surface, task, outcome, and commit or pull request when available.
- Keep public documentation bilingual. English `*.md` is canonical. Update the Spanish `*.es.md` sibling in the same change. Specs, steering, this file and code stay in English.
