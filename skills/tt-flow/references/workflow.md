# TT Flow v3 Workflow

TT Flow v3 runs a complete delivery through these phases:

1. Preflight: confirm the current directory is an existing named-branch Git repository and identify the target frontend application.
2. Design: run requirement analysis and brainstorming, then stop after producing `design.md`.
3. Planning: run writing-plans and produce the approval package `implementation-plan.md` plus `test-case.md`.
4. Implementation: use RED-GREEN-REFACTOR through implementation subagents.
5. Validation: run independent E2E, visual, accessibility, SSR, SEO, analytics, or performance checks when applicable.
6. Review: run independent code review and process P0-P2 findings.
7. Finalization: run branch assessment, final verification, evidence indexing, and delivery reporting.

The main Skill coordinates the phases and does not replace specialist Skills.
