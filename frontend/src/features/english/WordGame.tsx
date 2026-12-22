import { useMemo, useState } from 'react';
import type { Word } from './lessons';

function shuffle<T>(items: T[]) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

interface WordPool {
  words: Word[];
  meanings: string[];
}

function buildPool(words: Word[]): WordPool {
  const seenTerms = new Set<string>();
  const seenMeanings = new Set<string>();
  const poolWords: Word[] = [];
  const meanings: string[] = [];

  for (const word of words) {
    const term = word.term.trim();
    const meaning = word.meaning.trim();
    const termKey = term.toLowerCase();
    if (!term || !meaning || seenTerms.has(termKey)) continue;
    seenTerms.add(termKey);
    poolWords.push({ term, meaning });

    const meaningKey = meaning.toLowerCase();
    if (!seenMeanings.has(meaningKey)) {
      seenMeanings.add(meaningKey);
      meanings.push(meaning);
    }
  }
  return { words: poolWords, meanings };
}

function buildChoices(word: Word, pool: WordPool): string[] {
  const others = pool.meanings.filter(item => item.toLowerCase() !== word.meaning.toLowerCase());
  return shuffle([word.meaning, ...shuffle(others).slice(0, 3)]);
}

export function WordGame({ words, onCorrect, completed }: {
  words: Word[]; onCorrect?: (index: number) => void; completed?: string[];
}) {
  const [pool] = useState(() => buildPool(words));
  const indexOf = (word: Word) => words.findIndex(item => item.term === word.term);
  const [deck, setDeck] = useState(() => {
    const items = shuffle(pool.words);
    if (!completed?.length) return items;
    const done = (word: Word) => Number(completed.includes('word:' + indexOf(word)));
    return items.sort((a, b) => done(a) - done(b));
  });
  const [deckIndex, setDeckIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [answered, setAnswered] = useState(0);
  const [correct, setCorrect] = useState(0);
  const action = 'mt-5 rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-700';
  const current = deck[deckIndex];
  const choices = useMemo(() => current ? buildChoices(current, pool) : [], [current, pool]);

  if (!current) {
    return <p className="text-center text-sm text-slate-500">Chưa có từ vựng để luyện tập.</p>;
  }

  function nextQuestion() {
    setSelected(null);
    const nextIndex = deckIndex + 1;
    if (nextIndex < deck.length) {
      setDeckIndex(nextIndex);
      return;
    }

    // Hết vòng thì xáo lại toàn bộ kho và tránh lặp lại từ vừa hỏi.
    const nextDeck = shuffle(pool.words);
    if (nextDeck.length > 1 && nextDeck[0].term.toLowerCase() === current.term.toLowerCase()) {
      const swapWith = 1 + Math.floor(Math.random() * (nextDeck.length - 1));
      [nextDeck[0], nextDeck[swapWith]] = [nextDeck[swapWith], nextDeck[0]];
    }
    setDeck(nextDeck);
    setDeckIndex(0);
  }

  return (
    <div className="mx-auto max-w-xl text-center">
      <div className="flex flex-wrap justify-between gap-2 text-sm text-slate-600">
        <span>Câu {answered + (selected ? 0 : 1)} · Không giới hạn</span>
        <span>Đúng {correct} câu</span>
      </div>
      <h2 lang="en" className="my-6 break-words text-3xl font-bold">{current.term}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {choices.map(choice => {
          let color = 'border-slate-200 enabled:hover:border-indigo-500';
          if (selected && choice === current.meaning) color = 'border-emerald-500 bg-emerald-50';
          else if (selected === choice) color = 'border-red-500 bg-red-50';
          return (
            <button key={choice} disabled={!!selected}
              onClick={() => {
                if (selected) return;
                setSelected(choice);
                setAnswered(answered + 1);
                if (choice === current.meaning) {
                  setCorrect(correct + 1);
                  onCorrect?.(indexOf(current));
                }
              }}
              className={'rounded-xl border p-4 font-medium ' + color}>{choice}</button>
          );
        })}
      </div>
      <div aria-live="polite" className="mt-4">
        {selected && (selected === current.meaning ? 'Chính xác!' : 'Đáp án đúng là “' + current.meaning + '”.')}
      </div>
      <p className="mt-3 text-xs text-slate-500">
        Đã trả lời {answered} câu. Trò chơi tiếp tục với từ mới sau mỗi vòng.
      </p>
      {selected && <button type="button" className={action} onClick={nextQuestion}>
        Câu tiếp theo
      </button>}
    </div>
  );
}
