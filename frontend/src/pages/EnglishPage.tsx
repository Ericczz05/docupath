import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { listDocuments } from '../features/documents/documentsApi';
import { lessons, levelLabels, type LessonLevel } from '../features/english/lessons';
import { Practice } from '../features/english/Practice';
import { DocumentStudy } from '../features/english/DocumentStudy';
import { vocabularyBank } from '../features/english/vocabulary';

const field = 'max-w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm';
const action = 'rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50';
const LEVELS: LessonLevel[] = ['A1', 'A2', 'B1', 'B2'];

function anotherSentenceIndex(total: number, current: number): number {
  if (total < 2) return 0;
  return (current + 1 + Math.floor(Math.random() * (total - 1))) % total;
}

export function EnglishPage() {
  const [tab, setTab] = useState(0);
  const [topic, setTopic] = useState(0);
  const [sentenceIndex, setSentenceIndex] = useState(
    () => Math.floor(Math.random() * lessons[0].sentences.length),
  );
  const [id, setId] = useState(() => localStorage.getItem('english-document') ?? '');
  const documents = useQuery({ queryKey: ['documents'], queryFn: listDocuments, enabled: tab !== 0 });
  const available = documents.data?.filter(doc => doc.status === 'EXTRACTED') ?? [];
  const selected = available.find(doc => doc.id === id) ?? available[0];
  const preset = lessons[topic];
  const sentence = preset.sentences[sentenceIndex] ?? preset.sentences[0];
  const nextPreset = () => setSentenceIndex(current => anotherSentenceIndex(preset.sentences.length, current));
  function changeTopic(nextTopic: number) {
    setTopic(nextTopic);
    setSentenceIndex(Math.floor(Math.random() * lessons[nextTopic].sentences.length));
  }

  return (
    <div className="space-y-5 text-slate-900">
      <h1 className="text-2xl font-bold tracking-tight">Học tiếng Anh</h1>
      <div className="inline-flex rounded-xl bg-slate-200/70 p-1">
        {['Học độc lập', 'Từ tài liệu', 'Sổ tay'].map((label, index) => (
          <button key={label} onClick={() => setTab(index)}
            aria-pressed={tab === index}
            className="rounded-lg px-2 py-2 text-sm font-semibold sm:px-4 aria-pressed:bg-white aria-pressed:text-indigo-700 aria-pressed:shadow-sm">
            {label}
          </button>
        ))}
      </div>
      {tab === 0 ? (<>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex flex-wrap items-center gap-3 text-sm font-medium">
            Chủ đề
            <select className={field} value={topic} onChange={event => changeTopic(Number(event.target.value))}>
              {LEVELS.map(level => (
                <optgroup key={level} label={`Trình độ ${level} · ${levelLabels[level]}`}>
                  {lessons.map((item, i) => item.level === level
                    && <option value={i} key={item.id}>{item.title}</option>)}
                </optgroup>
              ))}
            </select>
          </label>
          <button type="button" onClick={nextPreset}
            title="Chọn ngẫu nhiên một câu khác trong cùng chủ đề"
            className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-100">
            Câu khác ngẫu nhiên
          </button>
        </div>
        <Practice key={preset.id} lesson={{ english: sentence.english, vietnamese: sentence.vietnamese, words: preset.words }}
          audio={sentence.audio} nextPreset={nextPreset} wordPool={vocabularyBank} />
      </>) : documents.isPending ? <p>Đang tải tài liệu…</p>
        : documents.isError ? <button className={action} onClick={() => documents.refetch()}>Tải lại tài liệu</button>
        : !selected ? <Link className="block text-indigo-700 underline" to="/documents">Tải tài liệu có văn bản để tạo bài học</Link>
        : <DocumentStudy key={selected.id + tab} selected={selected} documents={available}
            notebook={tab === 2} onStudy={() => setTab(1)}
            onSelect={value => { setId(value); localStorage.setItem('english-document', value); }} />}
    </div>
  );
}
