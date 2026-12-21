import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  FileText,
  History,
  ListChecks,
  Loader2,
  Quote,
  RotateCcw,
  Send,
  Trash2,
  XCircle,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getApiErrorMessage } from '../lib/api';
import { formatDateTime } from '../lib/download';
import {
  deleteQuiz,
  exportQuiz,
  getQuiz,
  getQuizAttemptDetail,
  submitQuiz,
} from '../features/quizzes/quizzesApi';
import type { PublicQuestion, QuizSubmitResponse } from '../features/quizzes/types';

const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

function formatTimer(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function QuizDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [viewMode, setViewMode] = useState<'all' | 'single'>('all');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number | string>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [result, setResult] = useState<QuizSubmitResponse | null>(null);
  const [exportingFormat, setExportingFormat] = useState<'pdf' | 'docx' | null>(null);
  const [includeAnswers, setIncludeAnswers] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [loadingAttemptId, setLoadingAttemptId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const quizQuery = useQuery({
    queryKey: ['quizzes', id],
    queryFn: () => getQuiz(id!),
    enabled: Boolean(id),
  });

  // Reset local taking state when switching quiz ID
  useEffect(() => {
    setAnswers({});
    setResult(null);
    setCurrentIdx(0);
    setElapsedSeconds(0);
    setActionError(null);
  }, [id]);

  // Live timer while quiz is active and not yet submitted
  useEffect(() => {
    if (!quizQuery.data || result) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [quizQuery.data, result]);

  // Warn user before leaving page with unsubmitted answers
  useEffect(() => {
    if (result || Object.keys(answers).length === 0) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [answers, result]);

  const submitMutation = useMutation({
    mutationFn: () => submitQuiz(id!, answers),
    onSuccess: (res) => {
      setActionError(null);
      setResult(res);
      queryClient.invalidateQueries({ queryKey: ['quizzes', id] });
      queryClient.invalidateQueries({ queryKey: ['quizzes'] });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    onError: (err) => {
      setActionError(getApiErrorMessage(err, 'Nộp bài thất bại, vui lòng thử lại.'));
    },
  });

  const handleExport = async (format: 'pdf' | 'docx') => {
    if (!quizQuery.data) return;
    setActionError(null);
    setExportingFormat(format);
    try {
      await exportQuiz(quizQuery.data.id, quizQuery.data.title, format, includeAnswers);
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Xuất đề thi thất bại.'));
    } finally {
      setExportingFormat(null);
    }
  };

  const deleteMutation = useMutation({
    mutationFn: () => deleteQuiz(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quizzes'] });
      navigate('/quizzes', { replace: true });
    },
    onError: (err) => {
      setConfirmDelete(false);
      setActionError(getApiErrorMessage(err, 'Không thể xóa bài kiểm tra.'));
    },
  });

  const handleViewAttempt = async (attemptId: string) => {
    if (!id) return;
    setActionError(null);
    setLoadingAttemptId(attemptId);
    try {
      const detail = await getQuizAttemptDetail(id, attemptId);
      setResult(detail);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Không thể tải chi tiết lượt làm bài.'));
    } finally {
      setLoadingAttemptId(null);
    }
  };

  const handleRetake = () => {
    setAnswers({});
    setResult(null);
    setCurrentIdx(0);
    setElapsedSeconds(0);
    setActionError(null);
  };

  const selectAnswer = (questionIndex: number, optionIndex: number) => {
    if (result) return;
    setAnswers((prev) => ({ ...prev, [questionIndex]: optionIndex }));
  };

  if (quizQuery.isPending) {
    return (
      <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
        <span>Đang tải đề kiểm tra...</span>
      </div>
    );
  }

  if (quizQuery.isError || !quizQuery.data) {
    return (
      <div className="space-y-4">
        <Link
          to="/quizzes"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Quay lại danh sách bài kiểm tra</span>
        </Link>
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {getApiErrorMessage(quizQuery.error, 'Không tìm thấy bài kiểm tra.')}
        </div>
      </div>
    );
  }

  const quiz = quizQuery.data;
  const answeredCount = Object.keys(answers).length;

  const renderTakingQuestion = (q: PublicQuestion) => (
    <div key={q.index} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
        Câu {q.index + 1} / {quiz.totalQuestions}
      </p>
      <h3 className="mt-1.5 text-base font-semibold text-slate-900">{q.question}</h3>
      <div className="mt-4 space-y-2.5">
        {q.options.length === 0 && (
          <label className="block text-sm font-medium text-slate-700">
            Câu trả lời của bạn
            <textarea
              rows={2}
              maxLength={500}
              disabled={submitMutation.isPending}
              value={answers[q.index] ?? ''}
              placeholder="Nhập từ, cụm từ hoặc con số"
              className="mt-2 block w-full rounded-lg border border-slate-300 p-3 font-normal focus:border-indigo-500"
              onChange={(event) => {
                const value = event.target.value;
                setAnswers((previous) => {
                  const next = { ...previous };
                  if (value.trim()) next[q.index] = value;
                  else delete next[q.index];
                  return next;
                });
              }}
            />
            <span className="text-xs font-normal text-slate-500">
              Đáp án được so khớp với mẫu, bỏ qua chữ hoa và khoảng trắng thừa.
            </span>
          </label>
        )}
        {q.options.map((opt, optIdx) => {
          const selected = answers[q.index] === optIdx;
          return (
            <button
              key={optIdx}
              type="button"
              onClick={() => selectAnswer(q.index, optIdx)}
              className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                selected
                  ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950 ring-1 ring-indigo-600'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <span
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold ${
                  selected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {OPTION_LABELS[optIdx] ?? optIdx + 1}
              </span>
              <span className="leading-relaxed">{opt}</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <Link
        to="/quizzes"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Danh sách bài kiểm tra</span>
      </Link>

      {/* Header + Timer + Export Controls */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{quiz.title}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5" />
                <span>{quiz.documentName}</span>
              </span>
              {quiz.moduleTitle && (
                <span className="inline-flex items-center gap-1.5 text-indigo-600">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Chương: {quiz.moduleTitle}</span>
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                <ListChecks className="h-3.5 w-3.5" />
                <span>{quiz.totalQuestions} câu hỏi</span>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-mono font-semibold text-slate-800">
              <Clock className="h-4 w-4 text-indigo-600" />
              <span>{formatTimer(elapsedSeconds)}</span>
            </div>

            <button
              type="button"
              disabled={exportingFormat !== null}
              onClick={() => handleExport('pdf')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              {exportingFormat === 'pdf' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              <span>Xuất đề ra PDF</span>
            </button>

            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={includeAnswers}
                onChange={(e) => setIncludeAnswers(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>Kèm đáp án</span>
            </label>

            <button
              type="button"
              disabled={exportingFormat !== null}
              onClick={() => handleExport('docx')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              {exportingFormat === 'docx' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              <span>Xuất đề ra Word</span>
            </button>

            {confirmDelete ? (
              <div className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5">
                <button
                  type="button"
                  disabled={deleteMutation.isPending}
                  onClick={() => deleteMutation.mutate()}
                  className="text-xs font-semibold text-red-700 hover:text-red-800 disabled:opacity-50"
                >
                  {deleteMutation.isPending ? 'Đang xóa...' : 'Xác nhận xóa'}
                </button>
                <span className="text-red-300">|</span>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="text-xs font-medium text-slate-600 hover:text-slate-800"
                >
                  Hủy
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                title="Xóa bài kiểm tra"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Xóa</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {actionError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Result Mode vs Taking Mode */}
      {result ? (
        <div className="space-y-5">
          {/* Score Banner */}
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
                  Kết quả bài làm
                </p>
                <p className="mt-1 text-3xl font-extrabold text-slate-900">
                  {result.score} / {result.totalQuestions}{' '}
                  <span className="text-xl font-bold text-indigo-700">({result.percentage}%)</span>
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  Thời gian làm bài: {formatTimer(elapsedSeconds)}
                </p>
              </div>
              <button
                type="button"
                onClick={handleRetake}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Làm lại bài thi</span>
              </button>
            </div>
          </div>

          {/* Detailed Graded Answers with Green/Red highlights + Explanation + Citation */}
          <div className="space-y-4">
            {result.results.map((item) => (
              <div
                key={item.index}
                className={`rounded-2xl border bg-white p-5 shadow-sm ${
                  item.correct ? 'border-emerald-200' : 'border-red-200'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Câu {item.index + 1}
                    </p>
                    <h3 className="mt-1 text-base font-semibold text-slate-900">{item.question}</h3>
                  </div>
                  {item.correct ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Chính xác
                    </span>
                  ) : (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
                      <XCircle className="h-3.5 w-3.5" />
                      {item.selectedIndex === null && !item.writtenAnswer ? 'Bỏ trống' : 'Chưa đúng'}
                    </span>
                  )}
                </div>

                <div className="mt-4 space-y-2">
                  {item.acceptedAnswers?.length ? (
                    <div className="space-y-2 break-words text-sm">
                      <p>Bạn trả lời: {item.writtenAnswer || 'Bỏ trống'}</p>
                      <p className="font-medium text-emerald-800">
                        Đáp án được chấp nhận: {item.acceptedAnswers.join(' / ')}
                      </p>
                    </div>
                  ) : null}
                  {item.options.map((opt, optIdx) => {
                    const isCorrectOpt = optIdx === item.correctIndex;
                    const isWrongSelected = optIdx === item.selectedIndex && !isCorrectOpt;

                    let style = 'border-slate-200 bg-white text-slate-700';
                    if (isCorrectOpt) {
                      style = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-medium';
                    } else if (isWrongSelected) {
                      style = 'border-red-400 bg-red-50 text-red-900';
                    }

                    return (
                      <div
                        key={optIdx}
                        className={`flex items-start gap-3 rounded-xl border px-4 py-2.5 text-sm ${style}`}
                      >
                        <span className="mt-0.5 font-bold">
                          {OPTION_LABELS[optIdx] ?? optIdx + 1}.
                        </span>
                        <span className="flex-1">{opt}</span>
                        {isCorrectOpt && (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                        )}
                        {isWrongSelected && (
                          <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                        )}
                      </div>
                    );
                  })}
                </div>

                {(item.explanation || item.citation) && (
                  <div className="mt-4 space-y-2.5 rounded-xl bg-slate-50 p-4 text-sm">
                    {item.explanation && (
                      <div>
                        <span className="font-semibold text-slate-800">Giải thích: </span>
                        <span className="text-slate-700">{item.explanation}</span>
                      </div>
                    )}
                    {item.citation && (
                      <blockquote className="flex items-start gap-2 border-l-2 border-indigo-400 pl-3 text-xs italic text-slate-600">
                        <Quote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500" />
                        <span>Trích dẫn tài liệu: &ldquo;{item.citation}&rdquo;</span>
                      </blockquote>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Taking Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
            <div className="inline-flex rounded-lg bg-slate-100 p-1 text-xs font-medium">
              <button
                type="button"
                onClick={() => setViewMode('all')}
                className={`rounded-md px-3 py-1.5 transition-colors ${
                  viewMode === 'all'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Hiển thị cả đề
              </button>
              <button
                type="button"
                onClick={() => setViewMode('single')}
                className={`rounded-md px-3 py-1.5 transition-colors ${
                  viewMode === 'single'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Làm từng câu
              </button>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-slate-600">
                Đã chọn: <strong className="text-slate-900">{answeredCount}</strong> /{' '}
                {quiz.totalQuestions}
              </span>
              <button
                type="button"
                disabled={submitMutation.isPending}
                onClick={() => submitMutation.mutate()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
              >
                {submitMutation.isPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
                <span>Nộp bài</span>
              </button>
            </div>
          </div>

          {viewMode === 'all' ? (
            <div className="space-y-4">
              {quiz.questions.map((q) => renderTakingQuestion(q))}
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  disabled={submitMutation.isPending}
                  onClick={() => submitMutation.mutate()}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
                >
                  {submitMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  <span>Nộp bài ({answeredCount}/{quiz.totalQuestions} câu)</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Question Navigator Pills */}
              <div className="flex flex-wrap gap-1.5">
                {quiz.questions.map((q, idx) => {
                  const isAnswered = answers[q.index] !== undefined;
                  const isCurrent = idx === currentIdx;
                  return (
                    <button
                      key={q.index}
                      type="button"
                      onClick={() => setCurrentIdx(idx)}
                      className={`h-8 w-8 rounded-lg text-xs font-semibold transition-colors ${
                        isCurrent
                          ? 'bg-indigo-600 text-white'
                          : isAnswered
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              {quiz.questions[currentIdx] && renderTakingQuestion(quiz.questions[currentIdx])}

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Câu trước</span>
                </button>

                {currentIdx < quiz.questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIdx((i) => Math.min(quiz.questions.length - 1, i + 1))}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
                  >
                    <span>Câu tiếp theo</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={submitMutation.isPending}
                    onClick={() => submitMutation.mutate()}
                    className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                  >
                    {submitMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    <span>Nộp bài</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Attempt History */}
      {quiz.attempts.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <History className="h-4 w-4 text-slate-500" />
            <span>Lịch sử làm bài ({quiz.attempts.length})</span>
          </h2>
          <ul className="mt-3 divide-y divide-slate-100 text-sm">
            {quiz.attempts.map((attempt, i) => {
              const isSelected = result?.attemptId === attempt.id;
              const isLoading = loadingAttemptId === attempt.id;
              return (
                <li key={attempt.id} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="text-slate-600">Lần #{quiz.attempts.length - i}</span>
                  <span className="font-semibold text-slate-900">
                    {attempt.score}/{attempt.totalQuestions} ({attempt.percentage}%)
                  </span>
                  <span className="hidden text-xs text-slate-400 sm:inline">
                    {formatDateTime(attempt.submittedAt)}
                  </span>
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => handleViewAttempt(attempt.id)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      isSelected
                        ? 'bg-indigo-50 text-indigo-700'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {isLoading ? 'Đang tải...' : isSelected ? 'Đang xem' : 'Xem chi tiết'}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
