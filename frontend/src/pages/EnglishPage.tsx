import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { listDocuments } from '../features/documents/documentsApi';
import { lessons, levelLabels, type Lesson, type LessonLevel, type Word } from '../features/english/lessons';
import { WordGame } from '../features/english/WordGame';
import { Dictation } from '../features/english/Dictation';
import { SentencePractice } from '../features/english/SentencePractice';
import { vocabularyBank } from '../features/english/vocabulary';
import { api, getApiErrorMessage } from '../lib/api';

const field = 'max-w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm';
const action = 'rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50';
const LEVELS: LessonLevel[] = ['A1', 'A2', 'B1', 'B2'];

function anotherSentenceIndex(total: number, current: number): number {
  if (total < 2) return 0;
  return (current + 1 + Math.floor(Math.random() * (total - 1))) % total;
}

function Practice({ lesson, audio, wordPool, nextPreset }: {
  lesson: Lesson; audio?: string; wordPool?: Word[]; nextPreset?: () => void;
}) {
  const [activity, setActivity] = useState(audio ? 'Nghe chép chính tả' : 'Đọc song ngữ');
  const activities = ['Đọc song ngữ', 'Chọn nghĩa đúng', 'Điền từ còn thiếu', 'Sắp xếp câu'];
  if (audio) activities.unshift('Nghe chép chính tả');
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex flex-wrap gap-2 border-b pb-4">
        {activities.map(name => (
          <button key={name} aria-pressed={activity === name} onClick={() => setActivity(name)}
            className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 aria-pressed:bg-indigo-50 aria-pressed:text-indigo-700">
            {name}
          </button>
        ))}
      </div>
      {activity === 'Đọc song ngữ' && (
        <>
          <div className="grid gap-5 leading-7 md:grid-cols-2">
            <p lang="en">{lesson.english}</p>
            <p className="text-slate-600">{lesson.vietnamese}</p>
          </div>
          <h2 className="mb-3 mt-6 font-bold">Từ vựng trong bài</h2>
          <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {lesson.words.map(word => (
              <div className="rounded-xl bg-slate-50 p-3" key={word.term}>
                <dt lang="en" className="font-semibold text-indigo-800">{word.term}</dt>
                <dd className="text-sm text-slate-600">{word.meaning}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
      {(activity === 'Điền từ còn thiếu' || activity === 'Sắp xếp câu') &&
        <SentencePractice key={activity + lesson.english} passage={lesson.english}
          arrange={activity === 'Sắp xếp câu'} nextPreset={nextPreset}
          hint={audio ? lesson.vietnamese : undefined} />}
      {audio && <div hidden={activity !== 'Nghe chép chính tả'}>
        <Dictation key={audio} audio={audio} text={lesson.english} />
      </div>}
      <div hidden={activity !== 'Chọn nghĩa đúng'}><WordGame words={wordPool ?? lesson.words} /></div>
    </section>
  );
}

export function EnglishPage() {
  const [fromDocument, setFromDocument] = useState(false);
  const [topic, setTopic] = useState(0);
  const [sentenceIndex, setSentenceIndex] = useState(
    () => Math.floor(Math.random() * lessons[0].sentences.length),
  );
  const [id, setId] = useState('');
  const documents = useQuery({ queryKey: ['documents'], queryFn: listDocuments, enabled: fromDocument });
  const available = documents.data?.filter(doc => doc.status === 'EXTRACTED') ?? [];
  const selected = available.find(doc => doc.id === id) ?? available[0];
  const generate = useMutation({
    mutationFn: async (documentId: string) => {
      const response = await api.post<Lesson>('/english/documents/' + documentId);
      return response.data;
    },
  });
  const preset = lessons[topic];
  const sentence = preset.sentences[sentenceIndex] ?? preset.sentences[0];
  const nextPreset = () => setSentenceIndex(current => anotherSentenceIndex(preset.sentences.length, current));
  const lesson = fromDocument
    ? (selected && generate.variables === selected.id ? generate.data : undefined)
    : { english: sentence.english, vietnamese: sentence.vietnamese, words: preset.words };

  function changeTopic(nextTopic: number) {
    setTopic(nextTopic);
    setSentenceIndex(Math.floor(Math.random() * lessons[nextTopic].sentences.length));
  }

  return (
    <div className="space-y-5 text-slate-900">
      <h1 className="text-2xl font-bold tracking-tight">Học tiếng Anh</h1>
      <div className="inline-flex rounded-xl bg-slate-200/70 p-1">
        {['Học độc lập', 'Từ tài liệu'].map((label, index) => (
          <button key={label} onClick={() => setFromDocument(index === 1)}
            aria-pressed={fromDocument === (index === 1)}
            className="rounded-lg px-4 py-2 text-sm font-semibold aria-pressed:bg-white aria-pressed:text-indigo-700 aria-pressed:shadow-sm">
            {label}
          </button>
        ))}
      </div>
      {!fromDocument ? (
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
          <span className="text-xs text-slate-500">{preset.sentences.length} câu trong chủ đề</span>
        </div>
      ) : documents.isPending ? <p>Đang tải tài liệu…</p>
        : documents.isError ? <button className={action} onClick={() => documents.refetch()}>Tải lại tài liệu</button>
        : !selected ? <Link className="block text-indigo-700 underline" to="/documents">Tải tài liệu có văn bản để tạo bài học</Link>
        : (
          <div className="flex flex-wrap items-center gap-3">
            <select className={field} aria-label="Tài liệu" value={selected.id} disabled={generate.isPending}
              onChange={event => { setId(event.target.value); generate.reset(); }}>
              {available.map(doc => <option value={doc.id} key={doc.id}>{doc.originalName}</option>)}
            </select>
            <button className={action} disabled={generate.isPending} onClick={() => generate.mutate(selected.id)}>
              {generate.isPending ? 'Đang tạo bài…' : 'Tạo bài học bằng AI'}
            </button>
            {generate.isError && <p role="alert" className="text-red-700">{getApiErrorMessage(generate.error)}</p>}
          </div>
        )}
      {lesson && <Practice key={fromDocument ? selected.id : preset.id} lesson={lesson}
        audio={fromDocument ? undefined : sentence.audio}
        nextPreset={fromDocument ? undefined : nextPreset}
        wordPool={fromDocument ? undefined : vocabularyBank} />}
    </div>
  );
}
