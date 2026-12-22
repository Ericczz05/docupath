const words = /[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu;

function split(text: string, locale: string) {
  return Array.from(new Intl.Segmenter(locale, { granularity: 'sentence' }).segment(text),
    item => item.segment.trim()).filter(Boolean);
}

export function sentences(text: string, translation: string) {
  const english = split(text, 'en');
  const vietnamese = split(translation, 'vi');
  // Pair before skipping short prompts so later hints stay aligned.
  return english.map((line, i) => ({
    line,
    hint: english.length === vietnamese.length ? vietnamese[i] : undefined,
  })).filter(({ line }) => (line.match(words)?.length ?? 0) >= 2);
}

export function normalize(text: string) {
  return text.trim().toLowerCase().replace(/’/g, "'");
}

export function makeQuestion(line: string) {
  const matches = Array.from(line.matchAll(words));
  const tokens = matches.map(match => match[0]);
  const preferred = matches.filter(match => match[0].length >= 3 && /\p{L}/u.test(match[0]));
  const pool = preferred.length ? preferred : matches;
  const gap = pool[Math.floor(Math.random() * pool.length)];
  const order = tokens.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  if (isCorrect(tokens, order)) order.push(order.shift()!);
  return { tokens, order, gap: gap[0], before: line.slice(0, gap.index),
    after: line.slice(gap.index! + gap[0].length) };
}

export function isCorrect(tokens: string[], order: number[]) {
  return order.length === tokens.length &&
    order.every((id, index) => normalize(tokens[id]) === normalize(tokens[index]));
}

export function place(order: number[], id: number, before?: number) {
  if (id === before) return order;
  const next = order.filter(item => item !== id);
  next.splice(before === undefined ? next.length : next.indexOf(before), 0, id);
  return next;
}
