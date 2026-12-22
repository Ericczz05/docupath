import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2, ChevronRight, Circle, FileText, PlayCircle, RefreshCw } from 'lucide-react';
import { api, getApiErrorMessage } from '../../lib/api';
import type { DocumentItem } from '../documents/types';
import { DocumentReview, deckKey, deckUrl, useDueCards, type Deck, type Card } from './DocumentReview';
import { Practice } from './Practice';
import { sentences } from './sentenceQuestions';

const panel = 'rounded-2xl border border-slate-200 bg-white shadow-sm';
const button = 'rounded-lg border border-indigo-200 bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 disabled:opacity-50';
const primary = 'rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50';

function progress(unit: Deck['units'][number]) {
  const { lesson, completed } = unit;
  const lines = sentences(lesson.english, lesson.vietnamese);
  const tasks = [...lesson.words.map((_, i) => 'word:' + i),
    ...lines.flatMap((_, i) => ['gap:' + i, 'order:' + i])];
  const done = tasks.filter(key => completed.includes(key)).length;
  return Math.floor(100 * done / tasks.length);
}

function Notebook({ cards, due }: { cards: Card[]; due: Card[] }) {
  const [query, setQuery] = useState('');
  const [onlyDue, setOnlyDue] = useState(false);
  const visible = (onlyDue ? due : cards).filter(card =>
    (card.term + ' ' + card.meaning).toLowerCase().includes(query.trim().toLowerCase()));
  return <section className={panel + ' p-5'}>
    <div className="mb-4 flex flex-wrap items-center gap-4">
      <input className="min-w-0 flex-1 rounded-lg border px-3 py-2" type="search" value={query}
        onChange={event => setQuery(event.target.value)} placeholder="Tìm từ hoặc nghĩa…" aria-label="Tìm từ hoặc nghĩa" />
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={onlyDue}
        onChange={event => setOnlyDue(event.target.checked)} />Chỉ từ cần ôn ({due.length})</label>
    </div>
    {!visible.length && <p>Không có từ phù hợp.</p>}
    <ul className="divide-y">{visible.map(card => <li key={card.id}
      className="grid gap-1 break-words py-3 text-sm sm:grid-cols-3 sm:gap-4">
      <strong lang="en" className="text-indigo-800">{card.term}</strong><span>{card.meaning}</span>
      <span className="text-slate-500 sm:text-right">{due.includes(card) ? 'Cần ôn' :
        'Ôn lúc ' + new Date(card.dueAt).toLocaleString('vi-VN')}</span>
    </li>)}</ul>
  </section>;
}

interface Props {
  selected: DocumentItem; documents: DocumentItem[]; notebook: boolean;
  onStudy: () => void; onSelect: (id: string) => void;
}

export function DocumentStudy({ selected, documents, notebook, onStudy, onSelect }: Props) {
  const { id } = selected;
  const [choosing, setChoosing] = useState(false);
  const [view, setView] = useState<number | 'home' | 'review'>('home');
  const [count, setCount] = useState(3);
  const client = useQueryClient();
  const url = deckUrl(id);
  const study = useQuery({
    queryKey: deckKey(id), queryFn: async () => (await api.get<Deck>(url)).data,
    refetchOnWindowFocus: true,
  });
  const save = useMutation({
    scope: { id: 'study-' + id },
    mutationFn: async (request: { index: number; task?: string } | { count: number }) =>
      ('count' in request
        ? await api.post<Deck>(url + '/course', null, { params: request })
        : await api.post<Deck>(url + '/units/' + request.index, null, { params: { task: request.task } })).data,
    onSuccess: data => client.setQueryData(deckKey(id), data),
  });
  const deck = study.data;
  const due = useDueCards(deck?.cards ?? []);
  if (study.isPending) return <p>Đang tải bài học…</p>;
  if (!deck) return <button className={button} onClick={() => study.refetch()}>Tải lại bài học</button>;
  const { units, cards, current } = deck;
  const scores = units.map(progress);
  const average = Math.floor(scores.reduce((sum, value) => sum + value, 0) / (scores.length || 1));
  const resume = scores[current] < 100 ? current : scores.findIndex(value => value < 100);
  const open = (index: number) => {
    setView(index);
    save.mutate({ index });
  };
  const unit = typeof view === 'number' ? units[view] : undefined;
  const error = save.isError && <div role="alert" className="text-sm text-red-700">
    {getApiErrorMessage(save.error)} <button className="underline" onClick={() => save.mutate(save.variables)}>Thử lại</button>
  </div>;
  if (view !== 'home') return <>
    <button className="flex items-center gap-2 text-sm font-semibold text-indigo-700" onClick={() => setView('home')}>
      <ArrowLeft size={16} />{notebook ? 'Sổ tay' : 'Danh sách bài học'}
    </button>
    {error}
    {view === 'review' ? <section className={panel + ' p-5'}>
      <h2 className="mb-4 font-bold">Ôn tập hôm nay · {selected.originalName}</h2>
      <DocumentReview id={id} cards={cards} due={due} />
    </section> : unit && <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">{view + 1}. {unit.title} · {scores[view]}%</h2>
        {view + 1 < units.length && <button className={button} onClick={() => open(view + 1)}>Bài tiếp theo</button>}
      </div>
      <Practice key={view} lesson={unit.lesson} documentId={id} deck={deck} completed={unit.completed}
        onTask={task => { if (!unit.completed.includes(task)) save.mutate({ index: view, task }); }} />
    </>}
  </>;

  return <>
    <section className={panel + ' space-y-5 p-5 sm:p-6'}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex min-w-0 items-center gap-3 text-lg font-bold">
          <FileText className="shrink-0 text-indigo-600" /><span className="break-all">{selected.originalName}</span>
        </h2>
        <button type="button" className="text-sm font-semibold text-indigo-700" aria-expanded={choosing}
          onClick={() => setChoosing(!choosing)}>{choosing ? 'Đóng' : 'Đổi tài liệu'}</button>
      </div>
      {choosing && <select aria-label="Tài liệu" className="w-full rounded-lg border p-2" value={id}
        onChange={event => onSelect(event.target.value)}>
        {documents.map(doc => <option key={doc.id} value={doc.id}>{doc.originalName}</option>)}
      </select>}
      <div className="grid grid-cols-3 gap-2 text-sm text-slate-600">
        {[[units.length, 'bài học'], [cards.length, 'từ vựng'], [due.length, 'từ cần ôn']].map(([n, label]) =>
          <div key={label}><strong className="block text-2xl text-slate-900 sm:mr-2 sm:inline">{n}</strong>{label}</div>)}
      </div>
      <div className="flex items-center gap-4">
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100" role="progressbar"
          aria-label="Tiến độ tài liệu" aria-valuenow={average}>
          <div className="h-full rounded-full bg-indigo-600" style={{ width: average + '%' }} />
        </div>
        <strong className="text-indigo-700">{average}%</strong>
      </div>
      <div className="flex flex-wrap gap-3 empty:hidden">
        {notebook ? <button className={primary} onClick={onStudy}>Danh sách bài học</button> :
          !!units.length && <button className={primary} onClick={() => open(resume < 0 ? 0 : resume)}>
            {resume < 0 ? 'Học lại' : 'Tiếp tục học'}</button>}
        {!!cards.length && <button className={button + ' flex items-center gap-2'} onClick={() => setView('review')}>
          <RefreshCw size={16} />Ôn tập hôm nay</button>}
      </div>
    </section>
    {notebook ? <Notebook cards={cards} due={due} /> : <section className={panel + ' overflow-hidden'}>
      <div className="flex flex-wrap items-center justify-between gap-3 p-5">
        <h2 className="font-bold">Danh sách bài học</h2>
        <div className="flex items-center gap-2">
          <select aria-label="Số bài cần tạo" className="rounded-lg border p-2 text-sm" value={count}
            disabled={save.isPending} onChange={event => setCount(Number(event.target.value))}>
            {Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{i + 1} bài</option>)}
          </select>
          <button className={button} disabled={save.isPending} onClick={() => save.mutate({ count })}>
            {save.isPending && 'count' in save.variables ? 'Đang tạo…' : units.length ? 'Tạo thêm bài' : 'Tạo bài học bằng AI'}
          </button>
        </div>
      </div>
      {error && <div className="px-5 pb-4">{error}</div>}
      {!units.length && <p className="px-5 pb-5 text-sm text-slate-600">Chọn số bài để tạo từ nội dung tài liệu này.</p>}
      {units.map((item, i) => {
        const Icon = scores[i] === 100 ? CheckCircle2 : i === resume ? PlayCircle : Circle;
        return <button key={i} onClick={() => open(i)}
          className={'flex w-full items-center gap-3 border-t border-slate-100 px-5 py-4 text-left hover:bg-indigo-50 ' +
            (i === resume ? 'bg-indigo-50/60 text-indigo-800' : '')}>
          <Icon size={20} className={'shrink-0 ' + (scores[i] === 100 ? 'text-emerald-600' :
            i === resume ? 'text-indigo-600' : 'text-slate-400')} />
          <span className="min-w-0 flex-1 break-words font-medium">{String(i + 1).padStart(2, '0')}. {item.title}</span>
          <span className="text-sm font-semibold tabular-nums">{scores[i]}%</span>
          <ChevronRight size={16} className="shrink-0 text-slate-400" />
        </button>;
      })}
    </section>}
  </>;
}
