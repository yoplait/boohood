---
inclusion: always
---

# Structure

Keep Kiro requirements, design and tasks in `.kiro/specs/`. Keep the whole application (code, config, Prisma, tests, scripts, Docker) in `src/`, and run tasks through the root `Makefile`. Organize application modules by feature and separate server-only persistence and authorization from components. Locate shared UI and theme tokens outside domain logic. Keep product, architecture, design and hackathon documents in `01-product/` to `05-hackathon/`, marketing copy in `06-marketing/`, and the progress log in `docs/`. Update the progress log when a task is verified.

Public documentation is bilingual. English (`*.md`) is canonical because the hackathon requires English. Spanish lives in a sibling `*.es.md` with the same content, and each file links to the other at the top. Specs, steering, `AGENTS.md` and code stay in English only. `src/tests/unit/docs.test.ts` checks links and language pairs (`make test-docs`).
