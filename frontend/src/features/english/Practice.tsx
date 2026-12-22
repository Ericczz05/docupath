import { useState } from 'react';
import type { Lesson, Word } from './lessons';
import { WordGame } from './WordGame';
import { Dictation } from './Dictation';
import { SentencePractice } from './SentencePractice';
import { DocumentReview, useDueCards, type Deck } from './DocumentReview';
import { sentences } from './sentenceQuestions';

export function Practice({ lesson, audio, wordPool, nextPreset, documentId, deck, completed = [], onTask }: {
  lesson: Lesson; audio?: string; wordPool?: Word[]; nextPreset?: () => void;
  documentId?: string; deck?: Deck;
  completed?: string[]; onTask?: (task: string) => void;
}) {
  const due = useDueCards(deck?.cards ?? []);
  const activities = ['Chọn nghĩa đúng', 'Điền từ còn thiếu', 'Sắp xếp câu'];
  if (audio) activities.unshift('Nghe chép chính tả');
  if (documentId) activities.push('Ôn tập thông minh');
  const count = audio ? 0 : sentences(lesson.english, lesson.vietnamese).length;
  const missing = (kind: string, size: number) =>
    Array.from({ length: size }, (_, i) => i).find(i => !completed.includes(kind + ':' + i));
  const [activity, setActivity] = useState(() => {
    if (audio || missing('word', lesson.words.length) !== undefined) return activities[0];
    if (missing('gap', count) !== undefined) return activities[1];
    return missing('order', count) !== undefined ? activities[2] : activities[0];
  });
  const kind = activity === 'Sắp xếp câu' ? 'order' : 'gap';
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex flex-wrap gap-2 border-b pb-4">
        {activities.map((name, index) => (
          <button key={name} aria-pressed={activity === name} onClick={() => setActivity(name)}
            className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 aria-pressed:bg-indigo-50 aria-pressed:text-indigo-700">
            {name}{name === 'Ôn tập thông minh' && <span className="ml-2 rounded-full bg-indigo-100 px-2 text-indigo-800">{due.length}</span>}
            {documentId && index < 3 && <span className="ml-2 text-xs tabular-nums">
              {completed.filter(task => task.startsWith(['word:', 'gap:', 'order:'][index])).length}/{index ? count : lesson.words.length}
            </span>}
          </button>
        ))}
      </div>
      {activity === 'Ôn tập thông minh' && documentId && deck &&
        <DocumentReview id={documentId} cards={deck.cards} due={due} />}
      {(activity === 'Điền từ còn thiếu' || activity === 'Sắp xếp câu') &&
        <SentencePractice key={activity + lesson.english} passage={lesson.english}
          arrange={activity === 'Sắp xếp câu'} nextPreset={nextPreset}
          startIndex={missing(kind, count)} onCorrect={i => onTask?.(kind + ':' + i)}
          translation={lesson.vietnamese} />}
      {audio && <div hidden={activity !== 'Nghe chép chính tả'}>
        <Dictation key={audio} audio={audio} text={lesson.english} />
      </div>}
      <div hidden={activity !== 'Chọn nghĩa đúng'}><WordGame words={wordPool ?? lesson.words}
        completed={completed} onCorrect={i => onTask?.('word:' + i)} /></div>
    </section>
  );
}
