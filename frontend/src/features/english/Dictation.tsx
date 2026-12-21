import { useRef, useState } from 'react';

export function Dictation({ audio, text }: { audio: string; text: string }) {
  const player = useRef<HTMLAudioElement>(null);
  const fields = useRef<Array<HTMLInputElement | null>>([]);
  const words = text.match(/[A-Za-z]+(?:['-][A-Za-z]+)*/g) ?? [];
  const [answers, setAnswers] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [hints, setHints] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const correct = words.map((word, i) => answers[i]?.trim().toLowerCase() === word.toLowerCase());
  const score = correct.filter(Boolean).length;

  function reset() {
    setAnswers([]);
    setChecked(false);
    setHints(false);
    setRevealed(false);
    if (player.current) {
      player.current.pause();
      player.current.currentTime = 0;
    }
    fields.current[0]?.focus();
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <audio ref={player} controls preload="metadata" src={audio} className="max-w-full flex-auto"
          aria-label="Đoạn nghe tiếng Anh" />
        <label className="text-sm">Tốc độ
          <select className="ml-2 rounded-lg border px-2 py-1" defaultValue="1"
            onChange={event => {
              if (player.current) player.current.playbackRate = Number(event.target.value);
            }}>
            {[0.5, 0.75, 1, 1.25].map(speed => <option key={speed} value={speed}>{speed}×</option>)}
          </select>
        </label>
      </div>
      <p className="text-sm text-slate-600">
        Mỗi ô điền một từ, bỏ qua dấu câu và chữ hoa. Nhấn phím cách để sang ô kế tiếp.
      </p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
        {words.map((word, i) => {
          const wrong = checked && !correct[i];
          let status = '';
          if (checked) status = correct[i] ? '✓ Đúng' : answers[i]?.trim() ? 'Sai' : 'Còn trống';
          const hint = wrong && hints ? word[0].toLowerCase() + '·'.repeat(word.length - 1) : '';
          return (
            <label key={i} className="min-w-0 text-xs font-medium text-slate-600">
              Từ {i + 1}
              <input ref={node => { fields.current[i] = node; }}
                autoComplete="off" autoCapitalize="none" spellCheck={false}
                value={answers[i] ?? ''} aria-invalid={wrong}
                className={'mt-1 block w-full rounded-lg border p-2 text-base text-slate-900 focus:outline-indigo-600 ' +
                  (!checked ? 'border-slate-300' : wrong ? 'border-red-400 bg-red-50' : 'border-emerald-500 bg-emerald-50')}
                onChange={event => {
                  const next = [...answers];
                  next[i] = event.target.value;
                  setAnswers(next);
                }}
                onKeyDown={event => {
                  if (event.nativeEvent.isComposing) return;
                  if (event.key === ' ' || event.key === 'Enter') {
                    event.preventDefault();
                    if (i === words.length - 1) setChecked(true);
                    else fields.current[i + 1]?.focus();
                  } else if (event.key === 'Backspace' && !answers[i]) {
                    fields.current[i - 1]?.focus();
                  }
                }} />
              {checked && <span className={wrong ? 'text-red-700' : 'text-emerald-700'}>
                {status} {hint && <span className="font-mono">{hint}</span>}
              </span>}
            </label>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <button onClick={() => setChecked(true)} className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white">
          Kiểm tra
        </button>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={hints} onChange={event => {
            setHints(event.target.checked);
            if (event.target.checked) setChecked(true);
          }} />
          Gợi ý ô chưa đúng
        </label>
        <button onClick={reset} className="font-medium text-indigo-700">Làm lại</button>
      </div>
      <p aria-live="polite" className="font-semibold">
        {checked && 'Đúng ' + score + '/' + words.length + ' từ'}
      </p>
      {checked && <button className="text-sm text-indigo-700" onClick={() => setRevealed(!revealed)}>
        {revealed ? 'Ẩn lời đọc' : 'Xem lời đọc'}
      </button>}
      {revealed && <p lang="en">{text}</p>}
    </div>
  );
}
