// Run: claude plugin test .
import { expect, test } from 'claude-code/testing'
import { addAll, addLine, answers, burstPicks, grillQuestions, removeLine } from '../hooks/picks'

const items = [
  { label: 'a', prompt: 'run the tests' },
  { label: 'b', prompt: 'commit' },
  { label: 'c', prompt: '/code-review high' },
]

test('add and remove lines', () => {
  const two = addLine(addLine('', 'run the tests'), 'commit')
  expect(two).toBe('run the tests\ncommit')
  expect(removeLine(two, 'run the tests')).toBe('commit')
  expect(removeLine('run the testz\ncommit', 'run the tests')).toBe(null) // edited: left alone
  expect(addLine('typed by hand\n\n', 'commit')).toBe('typed by hand\ncommit')
})

test('add all skips what is already there, in list order', () => {
  expect(addAll('commit', items)).toBe('commit\nrun the tests\n/code-review high')
})

test('burst picks', () => {
  expect(burstPicks('13', 3)).toEqual([1, 3])
  expect(burstPicks('9', 3)).toEqual([9])
  expect(burstPicks('9', 1)).toBe(null) // no add-all with one suggestion
  expect(burstPicks('4', 3)).toBe(null) // past the list
  expect(burstPicks('12312', 3)).toBe(null) // more than four
  expect(burstPicks('1a', 3)).toBe(null)
})

test('grill questions', () => {
  const answer = '❓ **Q1** - **Join format**: body\n\n➡️ rec\n\n---\n\n❓ **Q2** - **Unselect**: x\n❓ **Q2** - **Unselect**: dup'
  expect(grillQuestions(answer)).toEqual([
    { n: '1', title: 'Join format' },
    { n: '2', title: 'Unselect' },
  ])
  expect(grillQuestions('no questions here')).toEqual([])
  expect(grillQuestions('❓ **Q1** - **<question title>**: <body>')).toEqual([]) // a quoted example
})

test('a typed answer to a grill question counts as answered', () => {
  expect(answers('Q1: no, use b', 'Q1: yes')).toBe(true)
  expect(answers('Q10: yes', 'Q1: yes')).toBe(false)
  expect(answers('q1: no', 'Q1: yes')).toBe(true) // typed in lowercase
  const grill = [
    { label: 'Q1', prompt: 'Q1: yes' },
    { label: 'Q2', prompt: 'Q2: yes' },
  ]
  expect(addAll('Q1: no, use b', grill, answers)).toBe('Q1: no, use b\nQ2: yes')
})
