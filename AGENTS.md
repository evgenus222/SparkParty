# Instructions for coding assistants

Before making any change in this repository, read [PROJECT_JOURNAL.md](./PROJECT_JOURNAL.md) in full. It is the canonical source for the owner's product preferences, design expectations, known game requirements, project history, and current outstanding issues.

Follow these rules:
- Preserve existing working behavior. Investigate the complete flow before changing code.
- Prefer small, focused changes over broad rewrites.
- Fix root causes across frontend and Worker state where necessary; do not hide logic bugs with CSS or timeouts.
- Check desktop host and mobile player experiences.
- Run the relevant build and Worker checks, then test the changed game flow with host and players when possible.
- Never claim a build, deployment, or manual test succeeded unless it actually did.
- Do not merge a PR with unexplained failing checks.
- Update PROJECT_JOURNAL.md after each completed task with the cause, exact changes, checks run, and remaining work.
- Make the result polished, colorful, energetic, readable, and easy to use, without unnecessary decoration or cramped layouts.

If a task conflicts with an explicit requirement in PROJECT_JOURNAL.md, follow the latest clearly dated owner instruction and document the resolution in the journal. If the requirement is ambiguous, ask one focused clarification instead of guessing.
