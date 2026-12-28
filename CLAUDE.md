Plugin API types: `types/engine/claude-code/index.d.ts` (events, `$` calls, components) and `modules.d.ts` (`claude-code/testing`). They are a vendored copy; refresh from a newer Claude Code's types when an API is missing.

Tests run on the engine's test kit: `hooks/register.test.tsx` shows the fake prompt box. Hooks answering a `$` call (`prompt.read`) return `{ value }`; hooks answering an event (`prompt.fill`, `prompt.edit`) return the result itself.

Check a change: `npx -p typescript tsc -p .` and `claude plugin test .`.
