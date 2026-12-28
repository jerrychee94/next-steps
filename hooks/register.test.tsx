// Mod tests, run against the engine itself: `claude plugin test .`
import { expect, test } from 'claude-code/testing'
import type { Engine } from 'claude-code/testing'
import type { On, PromptEditInput, PromptEditResult } from 'claude-code'

const ME = { kind: 'composer' } as const
const GRILL = '❓ **Q1** - **One**: a\n\n❓ **Q2** - **Two**: b\n\n❓ **Q3** - **Three**: c'

/** What sits beneath the mod: a prompt box the editor splices, as the composer does. */
function world(on: On) {
  const box = { text: '', cursor: 0 }
  on('turn.complete', ($, e) => ({ text: e.answer }))
  on('prompt.read', () => ({ value: { ...box } }))
  on('prompt.fill', ($, e) => {
    box.text = e.mode === 'append' ? box.text + e.text : e.text
    box.cursor = box.text.length
    return { isFilled: true, text: box.text, cursor: box.cursor }
  })
  on('prompt.edit', ($, e) => {
    box.text = e.text.slice(0, e.start) + e.inputText + e.text.slice(e.end)
    box.cursor = e.start + e.inputText.length
    return { ...box }
  })
  on('ui.toast', () => ({ value: undefined }))
  return box
}

// One key typed at `at` (a bare cursor move when `inputText` is '').
// The test engine runs prompt.edit, but the vendored types (2.1.347) leave it off `$.prompt`.
type Edit = (e: PromptEditInput) => Promise<PromptEditResult>
const type = ($: Engine, text: string, at: number, inputText: string) =>
  ($.prompt as unknown as { edit: Edit }).edit({ origin: ME, text, cursor: at, start: at, end: at, inputText })

test('a digit after a pick picks; after a cursor move it is typed', async ($, on) => {
  const box = world(on)
  await $.turn.complete({ answer: GRILL, durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer' } as never)
  await $.ui.mount({
    plugin: 'next-steps',
    surface: 'terminal',
    component: 'AbovePrompt',
    props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 20, bodyColumns: 80 } as never,
  })

  await $.ui.press({ plugin: 'next-steps', key: 'row:0' })
  expect(box.text).toBe('Q1: yes')

  // Typed at the end of the plugin's own draft: picks row 2, not typed.
  let r = await type($, box.text, box.text.length, '2')
  expect(r.text).toBe('Q1: yes\nQ2: yes')

  // A cursor move disarms; the next 2 is typed as usual.
  await type($, r.text, 0, '')
  r = await type($, box.text, box.text.length, '2')
  expect(r.text).toBe('Q1: yes\nQ2: yes2')
})
