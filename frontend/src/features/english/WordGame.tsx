import { useState } from 'react';
import type { Word } from './lessons';

function shuffle<T>(items: T[]) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const ROUND_SIZE = 10;

function makeRound(words: Word[], size = ROUND_SIZE) {
  const seenTerms = new Set<string>();
  const uniqueWords = words.filter(word => {
    const key = word.term.trim().toLowerCase();
    if (!key || !word.meaning.trim() || seenTerms.has(key)) return false;
    seenTerms.add(key);
    return true;
  });
  const meaningsByKey = new Map<string, string>();
  for (const word of uniqueWords) {
    const meaning = word.meaning.trim();
    const key = meaning.toLowerCase();
    if (!meaningsByKey.has(key)) meaningsByKey.set(key, meaning);
  }
  const allMeanings = [...meaningsByKey.values()];

  return shuffle(uniqueWords).slice(0, Math.min(size, uniqueWords.length)).map((word) => {
    const term = word.term.trim();
    const meaning = word.meaning.trim();
    const others = allMeanings.filter(item => item.toLowerCase() !== meaning.toLowerCase());
    return { term, meaning, choices: shuffle([meaning, ...shuffle(others).slice(0, 3)]) };
  });
}

export function WordGame({ words }: { words: Word[] }) {
  const [round, setRound] = useState(() => makeRound(words));
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const current = round[index];
  const selected = answers[index];
  const score = answers.filter((answer, i) => answer === round[i].meaning).length;
  const action = 'mt-5 rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-700';

  if (!current) {
    return (
      <div className="text-center">
        <h2 className="text-xl font-semibold">Bạn trả lời đúng {score}/{round.length} từ</h2>
        {round.map((word, i) => answers[i] !== word.meaning && (
          <p key={word.term} className="mt-2">{word.term} — {word.meaning}</p>
        ))}
        <button className={action} onClick={() => {
          setRound(makeRound(words));
          setAnswers([]);
          setIndex(0);
        }}>Chơi lại</button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl text-center">
      <div className="flex justify-between text-sm text-slate-600">
        <span>Từ {index + 1}/{round.length}</span><span>Đúng {score} câu</span>
      </div>
      <h2 lang="en" className="my-6 break-words text-3xl font-bold">{current.term}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {current.choices.map(choice => {
          let color = 'border-slate-200 enabled:hover:border-indigo-500';
          if (selected && choice === current.meaning) color = 'border-emerald-500 bg-emerald-50';
          else if (selected === choice) color = 'border-red-500 bg-red-50';
          return (
            <button key={choice} disabled={!!selected}
              onClick={() => setAnswers([...answers, choice])}
              className={'rounded-xl border p-4 font-medium ' + color}>{choice}</button>
          );
        })}
      </div>
      <div aria-live="polite" className="mt-4">
        {selected && (selected === current.meaning ? 'Chính xác!' : 'Đáp án đúng là “' + current.meaning + '”.')}
      </div>
      {selected && <button className={action} onClick={() => setIndex(index + 1)}>
        {index + 1 === round.length ? 'Xem kết quả' : 'Từ tiếp theo'}
      </button>}
    </div>
  );
}
