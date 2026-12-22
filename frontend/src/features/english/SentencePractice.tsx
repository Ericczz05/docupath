import { useState } from 'react';
import { isCorrect, makeQuestion, normalize, place, sentences } from './sentenceQuestions';

const primary = 'rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white disabled:opacity-50';
const chip = 'rounded-lg border border-indigo-200 bg-white px-3 py-2 font-medium text-indigo-900 shadow-sm hover:bg-indigo-50';

interface Props {
  passage: string;
  arrange: boolean;
  nextPreset?: () => void;
  translation: string;
  onCorrect?: (index: number) => void;
  startIndex?: number;
}

export function SentencePractice(props: Props) {
  const lines = sentences(props.passage, props.translation);
  const [index, setIndex] = useState(props.startIndex ?? 0);
  const [round, setRound] = useState(0);
  if (!lines.length) return <p>Chưa có câu đủ dài để luyện tập.</p>;
  return <div className="mx-auto max-w-3xl space-y-4">
    {!props.nextPreset && <p className="text-sm text-slate-500">Câu {index + 1} / {lines.length} trong bài đọc</p>}
    {props.arrange && <div className="rounded-xl bg-indigo-50 px-4 py-3 text-indigo-950" lang="vi">
      <p className="text-sm font-semibold text-indigo-700">
        {lines[index].hint ? 'Gợi ý tiếng Việt' : 'Gợi ý theo cả đoạn'}
      </p>
      <p className="mt-1 text-lg leading-relaxed">{lines[index].hint ?? props.translation}</p>
    </div>}
    <Question key={round} line={lines[index].line} arrange={props.arrange}
      onCorrect={() => props.onCorrect?.(index)}
      hint={props.nextPreset ? props.translation : undefined}
      next={() => {
        if (props.nextPreset) props.nextPreset();
        else setIndex((index + 1) % lines.length);
        setRound(round + 1);
      }} />
  </div>;
}

function Question({ line, arrange, hint, next, onCorrect }: {
  line: string; arrange: boolean; hint?: string; next: () => void; onCorrect: () => void;
}) {
  const [q] = useState(() => makeQuestion(line));
  const [order, setOrder] = useState<number[]>([]);
  const [input, setInput] = useState('');
  const [checked, setChecked] = useState(false);
  const [dragging, setDragging] = useState<number | null>(null);
  const correct = arrange ? isCorrect(q.tokens, order) : normalize(input) === normalize(q.gap);
  const ready = arrange ? order.length === q.tokens.length : !!input.trim();
  const remaining = q.order.filter(id => !order.includes(id));

  function tiles(ids: number[], answer: boolean) {
    return <div className={'flex min-h-20 flex-wrap items-center gap-2 rounded-xl border-2 border-dashed p-3 ' +
      (dragging !== null ? 'border-indigo-400 bg-indigo-50' : 'border-slate-200 bg-slate-50')}
      onDragOver={event => event.preventDefault()}
      onDrop={event => {
        event.preventDefault();
        if (dragging === null || checked) return;
        const target = (event.target as HTMLElement).closest('button');
        const before = target ? Number(target.dataset.id) : undefined;
        setOrder(answer ? place(order, dragging, before) : order.filter(id => id !== dragging));
        setDragging(null);
      }}>
      {!ids.length && <span className="text-sm text-slate-500">{answer ? 'Thả từ vào đây' : 'Đã dùng hết từ'}</span>}
      {ids.map(id => <button key={id} data-id={id} type="button" className={chip}
        draggable={!checked} disabled={checked} lang="en"
        onDragStart={event => {
          event.dataTransfer.setData('text/plain', q.tokens[id]);
          setDragging(id);
        }}
        onDragEnd={() => setDragging(null)}
        onClick={() => setOrder(answer ? order.filter(item => item !== id) : [...order, id])}>
        {q.tokens[id]}
      </button>)}
    </div>;
  }

  return <form className="space-y-4" onSubmit={event => {
    event.preventDefault();
    if (checked) next();
    else if (ready) {
      setChecked(true);
      if (correct) onCorrect();
    }
  }}>
    {arrange ? <>
      <p>Kéo từ vào ô trên hoặc bấm từng từ để ghép câu. Thả lên một từ để chèn trước nó.</p>
      {tiles(order, true)}
      {tiles(remaining, false)}
    </> : <>
      <p>Điền từ còn thiếu vào chỗ trống.</p>
      <p lang="en" className="text-lg leading-loose">{q.before}<input aria-label="Từ còn thiếu"
        autoComplete="off" spellCheck={false} disabled={checked} value={input}
        className="mx-1 w-40 max-w-full border-b-2 border-indigo-500 bg-indigo-50 px-2 text-center"
        onChange={event => setInput(event.target.value)} />{q.after}</p>
      {!checked && <details className="text-sm text-slate-600"><summary className="cursor-pointer">Gợi ý</summary>
        {q.gap[0]}{'·'.repeat(q.gap.length - 1)} {hint && ' · ' + hint}</details>}
    </>}
    <div aria-live="polite">{checked && <div className={correct ? 'text-emerald-700' : 'text-red-700'}>
      {correct ? 'Chính xác!' : 'Chưa đúng. Câu gốc là'} <span lang="en">{line}</span>
    </div>}</div>
    <div className="flex flex-wrap gap-3">
      <button className={primary} disabled={!ready}>{checked ? 'Câu tiếp theo' : 'Kiểm tra'}</button>
      <button type="button" className={chip} onClick={() => {
        setChecked(false); setInput(''); setOrder([]);
      }}>Làm lại</button>
      {!checked && <button type="button" className="text-sm text-indigo-700" onClick={next}>Bỏ qua</button>}
    </div>
  </form>;
}
