# TT Flow v3 Approvals

TT Flow v3 has two mandatory approval gates:

1. Design approval binds to `design.md`.
2. Plan approval binds to `implementation-plan.md`, `test-case.md`, and any referenced subfiles.

Each approval record stores approval time, approved files, SHA-256 hashes, and the user's approval text or message reference.

If approved content changes materially, the corresponding approval is invalid and the task returns to `WAITING_USER`.
