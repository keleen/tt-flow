---
name: tt-flow
description: "用于用户要求在已有 Vue、Nuxt、React 或 Next.js 仓库中交付前端开发需求的完整交付，包括设计审批、实施计划审批、TDD、独立验收、代码审查、分支评估和证据交付。"
---

# TT Flow v3

Use this Skill when the user asks for a complete frontend development delivery in an existing Vue, Nuxt, React, or Next.js Git repository.

## Required References

- Read `references/workflow.md` before orchestrating phases.
- Read `references/approvals.md` before requesting or verifying approval.
- Read `references/evidence.md` before final validation and delivery reporting.

## Runtime Boundaries

- 禁止自动执行 Git 写操作，包括 `git add`、`git commit`、`git push`、branch、stash、reset、restore、clean、merge、rebase、cherry-pick、revert、fetch、pull、tag 和 worktree 操作。
- Keep orchestration, approval, role isolation, aggregation, and terminal-state decisions in this Skill.
- Delegate implementation, validation, review, and branch assessment to the required specialist Skills.
- Enter `WAITING_USER` when required materials, approval, permissions, or multi-agent capability are unavailable.
