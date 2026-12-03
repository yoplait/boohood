# Kiroween 2026 rules compliance and submission checklist

**English** · [Español](Requirements.es.md)

This is the single compliance and submission checklist for BooHood. The other drafts in this folder ([Demo-Script.md](Demo-Script.md), [Devpost-Submission.md](Devpost-Submission.md) and [Project-Story.md](Project-Story.md)) must describe only implemented features.

Source: [Official Rules](https://kiroween.devpost.com/rules), read on 2026-12-01 (page states "Updated November 16, 2026"). The Devpost site blocks some automated fetchers, so re-read the page in a browser before submitting. The Official Rules prevail over this summary. Eligibility cannot be guaranteed by this document.

**Category:** Costume Contest

## Dates (Pacific Time)

| Event | Date |
| --- | --- |
| Submission period | 30 Oct 2026 09:00 – 4 Dec 2026 14:00 (23:00 CET). No extensions. |
| Kiro credit request deadline | 1 Dec 2026 12:00 (21:00 CET) |
| Credit redemption deadline | 4 Dec 2026 |
| Judging period | 16 Dec 2026 – 29 Jan 2027 13:00 |
| Winners announced | around 3 Feb 2027 |

## Hard requirements (disqualification risk)

| # | Rule | Status |
| --- | --- | --- |
| 1 | Working app built with Kiro (IDE, CLI, Web or Crew). "Insufficient use of Kiro" disqualifies. | Done. Live app built with Kiro IDE. Real usage, with commits and test results, is recorded in `docs/progress.md`. |
| 2 | Project newly created during the submission period. Disclose pre-existing code or work beyond standard frameworks, libraries and templates. | First commit 2026-11-30. Planning material disclosed in `PROVENANCE.md`. |
| 3 | Public GitHub repo (not GitLab or Bitbucket) with an open source license visible in the repo About section. | Done. Checked on 2026-12-02 through the GitHub API: public, license detected as "MIT License", homepage https://boohood.app. |
| 4 | `/.kiro` at the repo root and committed. Never add `.kiro` to `.gitignore`. | OK. Checked with `git check-ignore`. |
| 5 | Repo contains all source, assets and instructions needed to run the app. | Done: README instructions and `make` targets, verified from scratch with tests, build and Docker. CI runs the same checks on every push. |
| 6 | Public URL to the working app. Judge credentials go in the Devpost form field only. The app must stay free and unrestricted until 29 Jan 2027. | Done: https://boohood.app (Vercel Hobby and Neon free, no paywall). Keep both until 29 Jan 2027. |
| 7 | Demo video under 3 minutes, public on YouTube, shows the app on its target device (the mobile flow), no third-party trademarks or copyrighted music. | Done: https://youtu.be/dyiEdwDXEoA (2:54, published; generated from the real app, original music). Scenes in `Demo-Script.md`. |
| 8 | Text description of the implemented features. All materials in English. | Draft updated for v0.4.1 in `Devpost-Submission.md`, describing only live features. |
| 9 | Write-up on how Kiro was used (see below). | Draft updated in `Devpost-Submission.md` ("How we used Kiro"). Evidence in `docs/progress.md` and in each release. |
| 10 | Select the category (Costume Contest) and any bonus categories. | Pending. |
| 11 | Original work owned by the entrant. Third-party SDKs, APIs, data and open source used within their licenses. | Dependencies under open licenses. `npm audit` in CI. |
| 12 | No financial or preferential support from AWS or Devpost for the project. | Confirm with the entrant. Also confirm that the entrant is not an AWS or Devpost employee or a relative of one (rules exclude them). |

## Prior work and AI tools

The facts and evidence are in [PROVENANCE.md](../PROVENANCE.md). In short:

- **Planning pack:** prepared with ChatGPT on 30 Nov–1 Dec 2026, inside the submission period. It contains no application code. Disclose it in the Devpost write-up.
- **Initial setup:** Codex drafted the first two commits on 2026-11-30. They contain only Markdown, `LICENSE` and `.gitignore`. Disclose this too.
- **Other AI tools:** the rules reviewed on 2026-12-01 do not prohibit them. Using Kiro as the only coding agent from now on is the participant's own policy, not a rule.
- **Planned features:** never present them as finished in the description, video or write-up.

### Clarification request for organizers (draft, not sent)

Send through the Devpost discussion board or to the address in rules section 15 before submitting:

> Hello Kiroween team. For our Costume Contest entry, BooHood, we used ChatGPT during the submission period to prepare concept documents and illustrations. We also used Codex to draft the first repository files (Markdown specs, README, MIT license); these contain no application code. All application code, tests and debugging are done with Kiro. We disclose all of this in the repository's PROVENANCE.md and in the Devpost write-up. Could you confirm that (1) using other AI tools for planning and initial documentation is allowed when it is disclosed, and (2) Kiro-authored refinement of specs first drafted with another tool counts as Kiro usage? Thank you.

## Eligibility checks for the entrant

- Age of majority where you live.
- Not a resident of an excluded place. The rules list Quebec, Argentina, Brazil, Italy, the Philippines, Russia, Cuba, Iran, North Korea, Syria, Belarus, Crimea, DNR, LNR and the UAE, plus any OFAC-sanctioned country. Spain is not listed.
- Teams: at most 3 people, with one authorized Representative.
- Not an employee or relative of AWS or Devpost, and not a judge.
- Kiro features and models vary by region. Check <https://kiro.dev> for restrictions that apply to you.

## Judging criteria (Stage 2, 20% each)

1. Potential impact: real problem, real audience, usable and accessible.
2. Technological implementation: depth and variety of Kiro use, thoughtful AI strategy, experimentation.
3. Design: complete, coherent, polished product. This is the Costume Contest focus.
4. Innovation and idea.
5. Presentation: end-to-end demo video, clear pitch.

Stage 1 is pass/fail: the project fits the theme and applies Kiro.

## Kiro usage write-up checklist

Record real evidence for each item in `docs/progress.md`, and write "not used" where that is true. Do not invent usage.

- [x] Kiro surfaces used (IDE, CLI, Web, Crew) and how they differed. IDE only.
- [ ] Custom agents. Not used yet.
- [x] Agent hooks and the workflows they automate.
- [x] Spec-driven development versus vibe coding.
- [x] Steering docs and which strategy helped most.
- [x] MCP servers and what they enabled. GitHub (CI job logs, the `effect` advisory, run and job checks) and Context7 (OAuth library docs); Playwright, Vercel and fetch configured and probed.
- [x] Property-based testing and any bugs it found.
- [ ] Kiro powers. Not used yet.

## Optional bonus prizes

| Prize | Requirement | Deadline |
| --- | --- | --- |
| Blog post (2,000 credits) | Public post on a third-party platform, mentions Kiroween 2026, published in the submission period. Add the URL. | Done: [dev.to](https://dev.to/perezpardojc/from-vibe-coding-to-spec-driven-engineering-how-we-built-boohood-with-kiro-5hjp). Mentions Kiroween 2026 (checked 2026-12-03) |
| Social Blitz | Post starting with `#KiroweenHackathon26`, published in the submission period. Add the link. | Posted: [X](https://x.com/perezpardojc/status/2128463126014095393), [LinkedIn](https://www.linkedin.com/feed/update/urn:li:share:7534229648726228992/). Check that each post **starts** with the hashtag |
| Best Demo | Presentation score, top 10% overall. | none |
| Startup, Student, Ghost of Kiroween Past, Kiro Crew | Extra proof or fields. Decide whether they apply. | 4 Dec |

## Final submission steps

- [x] Verify the repo is public and GitHub shows the MIT license in About (2026-12-02).
- [ ] Verify the working app URL from a phone on mobile data.
- [ ] Put judge demo credentials only in the Devpost testing field.
- [ ] Write the English description of implemented features, based on `05-hackathon/` drafts and actual results.
- [x] Upload the video to YouTube as public, under 3 minutes.
- [ ] Select Costume Contest, review everything in English, and submit before 4 Dec 2026 14:00 PST.
- [ ] Keep the app running until 29 Jan 2027 13:00 PT.

## Consequences for the build

- Keep `.kiro/` committed and growing with real specs, steering and hooks.
- Provide seeded demo accounts with synthetic data.
- Do not ship third-party logos, unlicensed images, copyrighted music, or the Kiro and AWS marks beyond fair reference.
- The README must give run instructions that work from a clean clone.
