import { useId, useRef, useState } from 'react';
import { checkDictation, type DictationWordStatus } from './dictationCheck';

const voiceKey = 'docupath.dictation.voice';

const badge = 'inline-flex flex-wrap items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-sm';
const badgeByStatus: Record<DictationWordStatus, string> = {
  correct: 'border-emerald-300 bg-emerald-50 text-emerald-900',
  incorrect: 'border-red-300 bg-red-50 text-red-800',
  missing: 'border-dashed border-amber-400 bg-amber-50 text-amber-900',
};
const statusLabel: Record<DictationWordStatus, string> = {
  correct: 'Đúng',
  incorrect: 'Sai',
  missing: 'Còn thiếu',
};

function wordHint(word: string): string {
  return word[0].toLowerCase() + '·'.repeat(Math.max(0, word.length - 1));
}

export function Dictation({ audio, text }: { audio: string; text: string }) {
  const player = useRef<HTMLAudioElement>(null);
  const answerInput = useRef<HTMLTextAreaElement>(null);
  const inputId = useId();
  const [voice, setVoice] = useState(() => localStorage.getItem(voiceKey) === 'michael' ? 'michael' : 'heart');
  const source = voice === 'michael' ? audio.replace(/\.mp3$/, '-michael.mp3') : audio + '?voice=heart';
  const [answer, setAnswer] = useState('');
  const [checked, setChecked] = useState(false);
  const [hints, setHints] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const result = checkDictation(text, answer);
  const missingCount = result.words.filter((word) => word.status === 'missing').length;

  function reset() {
    setAnswer('');
    setChecked(false);
    setHints(false);
    setRevealed(false);
    if (player.current) {
      player.current.pause();
      player.current.currentTime = 0;
    }
    answerInput.current?.focus();
  }

  const answerBorder = !checked
    ? 'border-slate-300'
    : result.perfect
      ? 'border-emerald-400 bg-emerald-50/40'
      : 'border-red-300 bg-red-50/30';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <audio ref={player} controls preload="metadata" src={source} className="max-w-full flex-auto"
          aria-label="Đoạn nghe tiếng Anh" />
        <label className="text-sm">Giọng đọc
          <select className="ml-2 rounded-lg border px-2 py-1" value={voice}
            onChange={event => {
              setVoice(event.target.value);
              localStorage.setItem(voiceKey, event.target.value);
            }}>
            <option value="heart">Heart · Nữ</option>
            <option value="michael">Michael · Nam</option>
          </select>
        </label>
        <label className="text-sm">Tốc độ
          <select className="ml-2 rounded-lg border px-2 py-1" defaultValue="1"
            onChange={event => {
              if (player.current) {
                player.current.defaultPlaybackRate = Number(event.target.value);
                player.current.playbackRate = player.current.defaultPlaybackRate;
              }
            }}>
            {[0.5, 0.75, 1, 1.25].map(speed => <option key={speed} value={speed}>{speed}×</option>)}
          </select>
        </label>
      </div>
      <p className="text-sm text-slate-600">
        Nghe rồi nhập cả câu vào một ô. Không cần gõ dấu câu hoặc viết hoa; hệ thống sẽ tách và kiểm tra từng từ.
        Từ đúng được tính theo từng từ, không phụ thuộc vị trí. Nhấn Ctrl + Enter để kiểm tra.
      </p>
      <label htmlFor={inputId} className="block text-sm font-medium text-slate-700">
        Câu trả lời của bạn
        <textarea id={inputId} ref={answerInput} rows={3} value={answer}
          autoComplete="off" autoCapitalize="none" spellCheck={false} aria-invalid={checked && !result.perfect}
          aria-describedby={`${inputId}-score`} placeholder="Nhập câu tiếng Anh bạn nghe được…"
          onChange={event => setAnswer(event.target.value)}
          onKeyDown={event => {
            if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
              event.preventDefault();
              setChecked(true);
            }
          }}
          className={'mt-2 block w-full resize-y rounded-xl border p-3 text-base leading-7 text-slate-900 focus:outline-indigo-600 ' + answerBorder} />
      </label>
      <p className="text-sm text-slate-500">
        Bạn đã nhập {result.typedCount}/{result.total} từ.
      </p>
      {checked && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-slate-700">Kiểm tra từng từ</p>
          <ul className="flex flex-wrap gap-2" aria-label="Kết quả kiểm tra từng từ">
            {result.words.map((word, index) => (
              <li key={index} className={`${badge} ${badgeByStatus[word.status]}`}>
                <span className="text-[10px] font-semibold opacity-60">{index + 1}</span>
                <span className="sr-only">{statusLabel[word.status]}: </span>
                <span lang="en">{word.status === 'correct' ? word.expected : word.typed ?? 'Thiếu'}</span>
                {hints && word.status !== 'correct' && (
                  <span className="font-mono text-xs font-semibold" title="Gợi ý chữ cái đầu">
                    {wordHint(word.expected)}
                  </span>
                )}
              </li>
            ))}
            {result.extraWords.map((word, index) => (
              <li key={`extra-${index}`} title="Từ thừa, không có trong câu gốc"
                className={`${badge} border-dashed border-rose-300 bg-rose-50 text-rose-800`}>
                <span aria-hidden="true">+</span>
                <span className="sr-only">Từ thừa: </span>
                <span lang="en" className="line-through decoration-rose-400">{word}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <button type="button" onClick={() => setChecked(true)}
          className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white">
          Kiểm tra
        </button>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={hints} onChange={event => {
            setHints(event.target.checked);
            if (event.target.checked) setChecked(true);
          }} />
          Gợi ý từ chưa đúng
        </label>
        <button type="button" onClick={reset} className="font-medium text-indigo-700">Làm lại</button>
      </div>
      <p id={`${inputId}-score`} aria-live="polite" className="font-semibold">
        {checked && `Đúng ${result.correct}/${result.total} từ`}
        {checked && missingCount > 0 && ` · thiếu ${missingCount} từ`}
        {checked && result.extraWords.length > 0 && ` · ${result.extraWords.length} từ thừa`}
        {checked && result.perfect && ' · Chính xác toàn bộ câu!'}
      </p>
      {checked && <button type="button" className="text-sm text-indigo-700" onClick={() => setRevealed(!revealed)}>
        {revealed ? 'Ẩn lời đọc' : 'Xem lời đọc'}
      </button>}
      {revealed && <p lang="en">{text}</p>}
    </div>
  );
}
