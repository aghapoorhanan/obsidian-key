import { test } from 'node:test'
import assert from 'node:assert/strict'
import { insertedText, typingMetrics } from '../src/typing.ts'

test('typing metrics count correct current characters and all attempted keystrokes', () => {
  assert.deepEqual(typingMetrics('abcdX', 'abcde', 12000, 5, 4), { wpm: 4, accuracy: 80 })
  assert.deepEqual(typingMetrics('abcde', 'abcde', 12000, 6, 5), { wpm: 5, accuracy: 83 })
})

test('typing metrics handle idle, early completion, and erased text', () => {
  assert.deepEqual(typingMetrics('', 'abcde', 0, 0, 0), { wpm: 0, accuracy: 0 })
  assert.deepEqual(typingMetrics('abcde', 'abcde', 100, 5, 5), { wpm: 60, accuracy: 100 })
  assert.deepEqual(typingMetrics('', 'abcde', 5000, 2, 1), { wpm: 0, accuracy: 50 })
})

test('typing edits track insertions, replacements, and deletions', () => {
  assert.deepEqual(insertedText('ab', 'abc'), { start: 2, added: 'c' })
  assert.deepEqual(insertedText('abde', 'abcde'), { start: 2, added: 'c' })
  assert.deepEqual(insertedText('abXde', 'abcde'), { start: 2, added: 'c' })
  assert.deepEqual(insertedText('abcde', 'abde'), { start: 2, added: '' })
})
