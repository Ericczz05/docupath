import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api, getApiErrorMessage } from '../../lib/api';
import type { Lesson, Word } from './lessons';

export interface Card extends Word {
  id: string;
  dueAt: number;
  days: number;
}

export interface Deck {
  lesson: Lesson | null;
  cards: Card[];
  units: { title: string; lesson: Lesson; completed: string[] }[];
  current: number;
}

export const deckKey = (id: string) => ['english-deck', id] as const;
export const deckUrl = (id: string) => '/english/documents/' + id;

export function useDueCards(cards: Card[]) {
  const [now, setNow] = useState(Date.now);
  const next = cards.filter(card => card.dueAt > now).sort((a, b) => a.dueAt - b.dueAt)[0];
  useEffect(() => {
    if (!next) return;
    const timer = window.setTimeout(() => setNow(Date.now()),
      Math.min(86_400_000, Math.max(0, next.dueAt - Date.now())));
    return () => window.clearTimeout(timer);
  }, [next, now]);
  return cards.filter(card => card.dueAt <= now);
}

export function DocumentReview({ id, cards, due }: { id: string; cards: Card[]; due: Card[] }) {
  const client = useQueryClient();
  const [revealed, setRevealed] = useState<string>();
  const review = useMutation({
    scope: { id: 'study-' + id },
    mutationFn: async ({ cardId, rating }: { cardId: string; rating: string }) =>
      (await api.post<Deck>(deckUrl(id) + '/reviews/' + cardId, null, { params: { rating } })).data,
    onSuccess: deck => {
      client.setQueryData(deckKey(id), deck);
      setRevealed(undefined);
    },
    onError: () => client.invalidateQueries({ queryKey: deckKey(id) }),
  });

  const card = due[0];
  if (!card) {
    const next = Math.min(...cards.map(item => item.dueAt));
    return <div className="space-y-2 py-6 text-center" role="status">
      <p className="font-semibold text-emerald-700">Đã ôn hết thẻ đến hạn.</p>
      {!!cards.length && <p>Lần ôn tiếp theo vào {new Date(next).toLocaleString('vi-VN')}.</p>}
    </div>;
  }

  const ratings = [
    ['AGAIN', 'Chưa nhớ', '10 phút'],
    ['HARD', 'Khó', Math.min(365, Math.max(1, Math.ceil(card.days * 1.2))) + ' ngày'],
    ['GOOD', 'Nhớ', Math.min(365, card.days * 2 || 3) + ' ngày'],
    ['EASY', 'Dễ', Math.min(365, Math.max(7, card.days * 3)) + ' ngày'],
  ];
  return <div className="mx-auto max-w-xl space-y-5 text-center">
    <p className="text-sm text-slate-600">Còn {due.length} thẻ cần ôn · Tổng {cards.length} thẻ trong tài liệu</p>
    <div className="space-y-3 rounded-2xl bg-indigo-50 px-4 py-8">
      <h2 className="break-words text-2xl font-bold text-indigo-900" lang="en">{card.term}</h2>
      <p className="break-words">{revealed === card.id ? card.meaning : 'Bạn còn nhớ nghĩa của từ này không?'}</p>
    </div>
    {revealed !== card.id ?
      <button className="rounded-lg bg-indigo-600 px-5 py-2 text-white"
        onClick={() => setRevealed(card.id)}>Xem nghĩa</button> :
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {ratings.map(([rating, label, delay]) =>
          <button key={rating} disabled={review.isPending}
            className="rounded-xl border border-slate-200 p-3 hover:border-indigo-500 disabled:opacity-50"
            onClick={() => review.mutate({ cardId: card.id, rating })}>
            <span className="block font-semibold">{label}</span>
            <span className="text-sm text-slate-600">{delay}</span>
          </button>)}
      </div>}
    {review.isError && <p role="alert" className="text-red-700">{getApiErrorMessage(review.error)}</p>}
  </div>;
}
