// Pure draft logic for picking several suggestions: no engine calls, so it is
// tested on its own (test/picks.test.ts).

export type Suggestion = { label: string; prompt: string }

// Each picked suggestion is one line of the draft. Prompts are single-line:
// clean() in register.tsx folds every whitespace run to one space.
export function addLine(draft: string, prompt: string): string {
  const body = draft.replace(/\n+$/, '')
  return body === '' ? prompt : `${body}\n${prompt}`
}

// Removes the line that is exactly `prompt`; null when it is no longer there
// (the person edited it), so the caller leaves the draft alone.
export function removeLine(draft: string, prompt: string): string | null {
  const lines = draft.split('\n')
  const at = lines.indexOf(prompt)
  if (at === -1) return null
  lines.splice(at, 1)
  return lines.join('\n')
}

export function hasLine(draft: string, prompt: string): boolean {
  return draft.split('\n').includes(prompt)
}

// Adds every suggestion the draft does not already hold, in list order.
export function addAll(
  draft: string,
  items: readonly Suggestion[],
  holds: (draft: string, prompt: string) => boolean = hasLine,
): string {
  return items.reduce((text, item) => (holds(text, item.prompt) ? text : addLine(text, item.prompt)), draft)
}

// A grill row's prompt is "Qn: yes"; any line starting "Qn:" (say "Q1: no, use b")
// already answers that question.
export function answers(draft: string, prompt: string): boolean {
  const prefix = prompt.slice(0, prompt.indexOf(':') + 1).toLowerCase()
  return prefix !== '' && draft.split('\n').some(line => line.trimStart().toLowerCase().startsWith(prefix))
}

// A grilling round: "❓ **Q1** - **Title**: ...". One row per question;
// pressing it toggles "Q1: yes" (accept the recommendation) in the draft.
// A "<placeholder>" title is a quoted example of the format, not a question.
const GRILL_QUESTION = /❓\s*\*\*Q(\d+)\*\*\s*[-–—]\s*\*\*(?!<)([^*\n]+)\*\*/gu
const GRILL_MAX = 8 // digits 1-8; 9 is "add all", 0 dismisses

export function grillQuestions(answer: string): { n: string; title: string }[] {
  const seen = new Set<string>()
  const out: { n: string; title: string }[] = []
  for (const match of answer.matchAll(GRILL_QUESTION)) {
    const n = match[1] ?? ''
    if (seen.has(n)) continue
    seen.add(n)
    out.push({ n, title: (match[2] ?? '').trim() })
    if (out.length === GRILL_MAX) break
  }
  return out
}

// The digits a typed burst picks, or null when it must be typed as usual:
// more than four, not all digits, or one past the list.
export function burstPicks(inputText: string, count: number): number[] | null {
  if (!/^[0-9]{1,4}$/.test(inputText)) return null
  const picks = [...inputText].map(Number)
  const valid = (d: number): boolean => d === 0 || (d >= 1 && d <= count) || (d === 9 && count >= 2)
  return picks.every(valid) ? picks : null
}
