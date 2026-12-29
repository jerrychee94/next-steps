# next-steps

After each turn, suggests up to three next prompts above the input box.

```
next:
  1: run the tests you just wrote
  2: do the same for the settings page
  3: /code-review high (added)
  9: add all
  r: new ideas
  0: dismiss
```

Press `1`, `2` or `3` from an empty prompt box (or click one) and that prompt is written into the box as a draft. Edit it, then press Enter yourself. `0` dismisses. The top suggestion also shows as the box's dim ghost text, so Tab takes it.

The plugin never submits a prompt on its own.

## Install

```
claude plugin marketplace add jerrychee94/next-steps
claude plugin install next-steps@next-steps-fork
```

Then run `/reload-plugins`. The installer may say "2 userConfig options not yet set": that is safe to ignore, both options have defaults (see Options below). If the original `next-steps@claude-community` is installed, disable it first: both draw the same rows.

## Fork additions

- **Pick several.** Each pick is one line of the draft and its row shows `(added)`. Press it again to take that line back out. If you edited the line, the draft is left alone and the mark clears.
- **9 adds all** (shown with two or more suggestions): every suggestion not already in the draft, in list order.
- **Keep typing numbers.** After a pick, while the draft is exactly what the plugin last wrote, a digit typed at its end picks from the list instead of typing (0 dismisses). A quick burst of up to four digits picks each in order. Any other key, a cursor move or a number past the list types as usual and ends this until the next pick. A paste of up to four digits right after a pick also picks: the engine cannot tell it from fast typing. After editing, press ctrl+x tab, then the number, or click the row.
- **r** asks for new ideas (one more fork).
- **Grill mode.** When an answer is a grilling round (`❓ **Q1** - **Title**: ...`), the rows are its questions. Pressing one toggles `Q1: yes` (accept the recommendation) in the draft, and 9 accepts all. A question you already answered yourself (any line starting `Q1:`) is left as you wrote it. No fork is made.
- **Preview.** The focused row shows its whole prompt under it.
- **`/next-steps off`** pauses suggestions for this session; `/next-steps on` resumes.

Check a change with `npx -p typescript tsc -p .` (types) and `claude plugin test .` (tests: draft helpers in `test/picks.test.ts`, the typed-digit hook in `hooks/register.test.tsx`).

## How it works

It is a function-hooks plugin (`hooks/register.tsx`):

- `turn.complete`: forks the session with `$.model.fork` to ask for likely next prompts. The fork shares the session's prompt cache, so it costs about one short reply.
- `$.command.list`: the session's skills and slash commands (plugin, user and MCP ones with their descriptions) go into the fork's question, so a suggestion can be `/skill arguments`. A suggestion that names a command the session does not have is dropped.
- `ui.render` on `AbovePrompt`: draws the suggestions as buttons.
- A press calls `$.prompt.fill`; the top suggestion goes to `$.prompt.suggest`.
- `turn.start`: hides the suggestions.

Suggestions draw in the terminal. Other surfaces show nothing.

## Options

| Option | Default | What it does |
| --- | --- | --- |
| `minAnswerChars` | `80` | Skip suggestions after answers shorter than this |
| `suggestSkills` | `true` | Tell the suggester which skills and slash commands the session has |

## Known shortcuts

Deliberate limits, each marked in the code with a `shortcut:` comment (list them with `grep -rn 'shortcut:' hooks`):

| Where | Limit | Revisit when |
| --- | --- | --- |
| `hooks/register.tsx` (`prompt.edit` hook) | A paste of 1-4 digits right after a pick picks rows instead of typing: the engine sends a paste and a fast burst of keys the same way. | The engine marks pastes in `prompt.edit`. |
