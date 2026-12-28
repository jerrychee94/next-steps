Plugin API types: `types/engine/claude-code/index.d.ts` (events, `$` calls, components) and `modules.d.ts` (`claude-code/testing`). They are a vendored copy; refresh from a newer Claude Code's types when an API is missing.

Tests run on the engine's test kit: `hooks/register.test.tsx` shows the fake prompt box. In test hooks, `prompt.read` returns `{ value }`; `prompt.fill` and `prompt.edit` return their result directly. The engine's error message names the shape it wants.

Check a change: `npx -p typescript tsc -p .` and `claude plugin test .`.
