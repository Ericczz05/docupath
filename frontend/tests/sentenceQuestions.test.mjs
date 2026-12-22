import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sentenceBank } from '../src/features/english/sentenceBank.ts';
import { isCorrect, makeQuestion, normalize, place, sentences } from '../src/features/english/sentenceQuestions.ts';

test('every preset supports both exercises', () => {
  for (const { english, vietnamese } of Object.values(sentenceBank).flat()) {
    const lines = sentences(english, vietnamese);
    assert.equal(lines.length, 1);
    assert.equal(lines[0].hint, vietnamese);
    const q = makeQuestion(lines[0].line);
    assert.equal(q.before + q.gap + q.after, english);
    assert.equal(new Set(q.order).size, q.tokens.length);
    assert.equal(isCorrect(q.tokens, q.order), false);
    assert.equal(isCorrect(q.tokens, q.tokens.map((_, i) => i)), true);
  }
});

test('document sentences, apostrophes and duplicate words', () => {
  assert.equal(sentences("It's fine. Are you ready? Let's go!", "Ổn rồi. Sẵn sàng chưa? Đi thôi!").length, 3);
  assert.equal(normalize(" IT’S "), "it's");
  assert.ok(isCorrect(['We', 'know', 'we', 'can'], [2, 1, 0, 3]));
  assert.deepEqual(place([0, 1, 2], 2, 0), [2, 0, 1]);
  assert.deepEqual(place([0, 1, 2], 0), [1, 2, 0]);
  assert.deepEqual(place([0, 2], 1, 2), [0, 1, 2]);
});

test('aligns hints before filtering and avoids guessing when sentences are merged', () => {
  const lines = sentences('Hello! We read books. We study daily.', 'Chào! Chúng tôi đọc sách. Chúng tôi học mỗi ngày.');
  assert.deepEqual(lines.map(item => item.hint), ['Chúng tôi đọc sách.', 'Chúng tôi học mỗi ngày.']);
  assert.equal(sentences('We read. We write.', 'Chúng tôi đọc và viết.')[0].hint, undefined);
});
