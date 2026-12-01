# Provenance

**English** · [Español](PROVENANCE.es.md)

This file records where each part of BooHood came from. It serves the Kiroween 2026 rule that entrants "must disclose any other pre-existing code or work incorporated into the Project" ([Official Rules, section 4, New Projects Only](https://kiroween.devpost.com/rules)).

Reviewed on 2026-12-01 against `git log --all` and file metadata. The submission period runs from 30 Oct 2026 09:00 PT to 4 Dec 2026 14:00 PT.

## Summary

| Phase | Tool | Dates (evidence) | Contains application code? |
| --- | --- | --- | --- |
| Work from before the submission period | none found | No file or commit predates 30 Oct 2026 | No |
| Conceptual planning (PDFs, illustrations, briefs) | ChatGPT | 2026-11-30 and 2026-12-01 (PDF metadata, file dates) | No |
| Initial repository setup (2 commits) | Codex | 2026-11-30 (git history) | No. Markdown, LICENSE and `.gitignore` only |
| Application implementation, tests, debugging | Kiro (IDE) | From 2026-12-01 | Yes |

All the work found was created during the submission period.

## 1. Conceptual planning (ChatGPT)

The product idea, the concept documents and the illustrations were prepared with ChatGPT. They contain no application code.

| File | Evidence |
| --- | --- |
| `01-product/Product-Vision.pdf` | PDF metadata `CreationDate` 2026-12-01 02:45 UTC, ReportLab |
| `02-architecture/Seasonal-Theme-Engine.pdf` | PDF metadata `CreationDate` 2026-12-01 02:53 UTC, ReportLab. Page 6 is headed "Guía técnica para Codex y Kiro · propuesta, no estado implementado", an early proposal for how agents could follow the plan |
| `02-architecture/*.png`, `*.svg`, `themes.example.json` | Concept diagrams and an illustrative configuration |
| `03-design/**/*.png` | Original vector concept illustrations. No third-party web imagery was downloaded or reused. The app does not ship these files: it redraws the scenes as its own SVG (`src/components/VillageScene.tsx`) |
| `04-development/KIRO-PROMPT.md` | Instructions written for Kiro |
| `05-hackathon/Demo-Script.md`, `Devpost-Submission.md`, `Project-Story.md` | Early submission drafts. Kiro rewrote `Demo-Script.md` and `Devpost-Submission.md` on 2026-12-01 from verified results. The originals remain in commit `8fb0338` |

The planning pack also held short notes and a merged PDF. During this Kiro session, the notes were folded into the detailed documents (`01-product/MVP-Scope.md`, `03-design/Design-System.md`, `05-hackathon/Requirements.md` and the `.kiro` specs). The merged PDF was removed because it only joined the two PDFs above.

## 2. Initial repository setup (Codex)

| Commit | Date | Content |
| --- | --- | --- |
| `47ea78d` "Initialize BooHood for Kiroween 2026" | 2026-11-30 17:36 CET | 13 files: `.gitignore`, `LICENSE` (MIT), `README.md`, `AGENTS.md`, `docs/kiroween-submission.md`, `docs/progress.md`, and the first drafts of `.kiro/steering/*.md` and `.kiro/specs/boohood-mvp/{requirements,design,tasks}.md` |
| `83c3f60` "Record public repository verification" | 2026-11-30 18:02 CET | One edit to `docs/kiroween-submission.md` |

Neither commit contains application code. No `.ts`, `.tsx`, `.js`, `.json`, `.prisma`, `.css`, `.yml` or `.sql` file appears anywhere in the history. `docs/progress.md` in `47ea78d` already states: "Codex drafted the repository documentation, MVP specifications, and steering."

## 3. Kiro development (from 2026-12-01)

Kiro IDE agent sessions produced every commit from `8fb0338` onward. Each commit message ends with `Assisted-by: Kiro IDE agent`.

- **Specs:** refined `requirements.md`, `design.md` and `tasks.md` (commit `befcfa1`). Tasks are traced to tests and commits.
- **Scaffold:** ran `create-next-app` (a standard Next.js starter, allowed by the rules as a standard development resource), installed the dependencies, and set up the Prisma schema, the migrations and Docker Compose (`d4013e1`).
- **Application code:** everything under `src/` (`f19e9fe`, `a5e9b73`, `c2a1e0d`).
- **Tests:** unit, integration, property-based and end-to-end tests (`9d9b578`, `a953d75`).
- **Hooks, CI and deployment:** `.kiro/hooks`, GitHub Actions and the Dockerfile (`24c1007`, `021ab83`).
- **Diagnosis:** the sandbox and Docker socket permissions, plus four bugs found during verification (listed in `docs/progress.md`).

## Author email correction (2026-12-01)

At the owner's request, the author, committer and tagger email of every commit was changed from the GitHub noreply address (`2921648+yoplait@users.noreply.github.com`) to the owner's address (`perezpardojc@gmail.com`). The change used `git fast-export`/`fast-import` and touched only identity metadata. Commit dates, messages, file contents and order are unchanged, so commit hashes changed. The commit references in these documents were updated to the new hashes. The full history before the change is kept in a local git bundle, `boohood-pre-email-rewrite.bundle`.

## Open question for organizers

The rules require "a working software application using Kiro" and state that "insufficient use of Kiro will result in disqualification". They do not prohibit other AI tools. They also say a submission must be "the result of the Entrant's ideas and creativity", and that entrants "may contract with a third party for technical assistance". It is not clear whether AI-assisted planning, or AI-drafted initial repository documents, count as "pre-existing work" that needs disclosure. This file discloses them anyway. A clarification request is drafted in `05-hackathon/Requirements.md`.

## Third-party resources

- Open source dependencies are listed in `package.json` and remain under their own licenses.
- The fonts are Creepster and Lato from Google Fonts, under the SIL Open Font License 1.1.
- No third-party images, music or trademarks are included.
