import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sentenceBank } from '../src/features/english/sentenceBank.ts';
import { isCorrect, makeQuestion, normalize, place, sentences } from '../src/features/english/sentenceQuestions.ts';

test('every preset supports both exercises', () => {
  for (const { english } of Object.values(sentenceBank).flat()) {
    const lines = sentences(english);
    assert.equal(lines.length, 1);
    const q = makeQuestion(lines[0]);
    assert.equal(q.before + q.gap + q.after, english);
    assert.equal(new Set(q.order).size, q.tokens.length);
    assert.equal(isCorrect(q.tokens, q.order), false);
    assert.equal(isCorrect(q.tokens, q.tokens.map((_, i) => i)), true);
  }
});

test('document sentences, apostrophes and duplicate words', () => {
  assert.equal(sentences("It's fine. Are you ready? Let's go!").length, 3);
  assert.equal(normalize(" IT’S "), "it's");
  assert.ok(isCorrect(['We', 'know', 'we', 'can'], [2, 1, 0, 3]));
  assert.deepEqual(place([0, 1, 2], 2, 0), [2, 0, 1]);
  assert.deepEqual(place([0, 1, 2], 0), [1, 2, 0]);
  assert.deepEqual(place([0, 2], 1, 2), [0, 1, 2]);
});
