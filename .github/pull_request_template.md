## Summary
- 

## Spec traceability
- Requirements / tasks: (for example `.kiro/specs/boohood-mvp` requirement 6.3, task 9)

## Checks
- [ ] `CI` workflow is green (lint, typecheck, tests, build, e2e, audit, secret scan)
- [ ] Title follows Conventional Commits (`feat(scope): …`, `fix: …`, `docs: …`)
- [ ] English and Spanish docs updated together (`make test-docs`)
- [ ] `docs/progress.md` records real verification results
- [ ] No direct push to `main` was used for this change

## Risk & Rollback
- Risk level: low / medium / high
- Rollback plan: (Vercel: promote the previous deployment)

## Deploy notes
- [ ] Requires a database migration (`make prod-migrate` before merge)
- [ ] Requires new environment variables in Vercel
- [ ] Requires a DNS change (fareso/infra Terraform)
