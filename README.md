# TT Flow v3

TT Flow v3 is a Skill-first Codex plugin for complete frontend delivery in existing Vue, Nuxt, React, and Next.js Git repositories.

This repository currently contains the Foundation slice:

- Codex plugin manifest.
- Main `tt-flow` Skill skeleton.
- Required workflow, approval, and evidence references.
- Upstream source-governance metadata.
- Third-party notice scaffolding.
- Local validation through `pnpm verify`.

Run local validation:

```bash
pnpm verify
```

The remaining TT Flow v3 subsystems are intentionally handled by separate implementation plans: methodology Skill imports, Figma and Playwright Skill imports, self-authored domain Skills, runtime helper scripts, framework fixtures, and end-to-end plugin validation.
