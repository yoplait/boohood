# Architecture

**English** · [Español](README.es.md)

The architecture as built, with the decisions behind it, lives in the Kiro spec: [.kiro/specs/boohood-mvp/design.md](../.kiro/specs/boohood-mvp/design.md). That spec also explains which parts of the original proposal were simplified or deferred.

This folder keeps the original proposal material:

| File | Content |
| --- | --- |
| [Seasonal-Theme-Engine.pdf](Seasonal-Theme-Engine.pdf) | "One platform. Endless celebrations." Theme collection, reference architecture, implementation plan |
| [04_arquitectura.png](04_arquitectura.png) | Layered architecture diagram: client, Next.js, API, PostgreSQL, storage, AI, Kiro |
| [arquitectura_estacional.svg](arquitectura_estacional.svg) / [.png](arquitectura_estacional.png) | Seasonal theme engine diagram (editable SVG) |
| [themes.example.json](themes.example.json) | Illustrative theme configuration, not a production schema |

## Summary of what was built

- **Single deployable:** Next.js 16 (App Router and Server Actions), React 19, TypeScript, Tailwind CSS 4, PostgreSQL 17 with Prisma 7, and Zod. No microservices or Kubernetes.
- **Feature modules:** `src/features/` groups auth, neighborhoods, invitations, recipes and allergens. The services run on the server only.
- **Tenant isolation:** every query passes `requireMembership` and filters by neighborhood in the same query.
- **Theme engine:** `src/theme/themes.ts` is the registry of the 8 themes and `src/theme/tokens.css` holds the CSS tokens. The domain stores only the theme id.
- **Deferred:** photo storage and AI (Bedrock), because there are no authorized credentials and the AI will not be faked.
