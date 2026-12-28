// Run: claude plugin test .
import { expect, test } from 'claude-code/testing'
import { addAll, addLine, burstPicks, grillQuestions, removeLine } from '../hooks/picks'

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
})
