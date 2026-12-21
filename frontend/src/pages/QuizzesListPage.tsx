import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  BookOpen,
  ClipboardCheck,
  FileText,
  Loader2,
  Plus,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { getApiErrorMessage } from '../lib/api';
import { formatDateTime } from '../lib/download';
import { listDocuments } from '../features/documents/documentsApi';
import { generateQuiz, listQuizzes } from '../features/quizzes/quizzesApi';

export function QuizzesListPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [shortAnswer, setShortAnswer] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState('');
  const [numQuestions, setNumQuestions] = useState(10);
  const [createError, setCreateError] = useState<string | null>(null);

  const quizzesQuery = useQuery({
    queryKey: ['quizzes'],
    queryFn: listQuizzes,
  });

  const documentsQuery = useQuery({
    queryKey: ['documents'],
    queryFn: listDocuments,
    enabled: showCreateModal,
  });

  const createMutation = useMutation({
    mutationFn: generateQuiz,
    onSuccess: (quiz) => {
      setShowCreateModal(false);
      setCreateError(null);
      queryClient.invalidateQueries({ queryKey: ['quizzes'] });
      navigate(`/quizzes/${quiz.id}`);
    },
    onError: (err) => {
      setCreateError(getApiErrorMessage(err, 'Không thể tạo bài kiểm tra.'));
    },
  });

  const extractedDocs = (documentsQuery.data ?? []).filter((d) => d.status === 'EXTRACTED');
  const quizzes = quizzesQuery.data ?? [];

  const openCreateModal = () => {
    setCreateError(null);
    setShowCreateModal(true);
  };

  const handleGenerate = () => {
    const targetId = selectedDocId || extractedDocs[0]?.id;
    if (!targetId) {
      setCreateError('Bạn cần có ít nhất một tài liệu đã trích xuất văn bản.');
      return;
    }
    setCreateError(null);
    createMutation.mutate({ documentId: targetId, numQuestions, shortAnswer });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Bài kiểm tra</h1>
          <p className="mt-1 text-sm text-slate-500">
            Luyện tập với câu hỏi AI bám sát giáo trình, có giải thích chi tiết và trích dẫn gốc.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          <span>Tạo bài kiểm tra mới</span>
        </button>
      </div>

      {quizzesQuery.isPending ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white py-14 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
          <span>Đang tải danh sách bài kiểm tra...</span>
        </div>
      ) : quizzesQuery.isError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          {getApiErrorMessage(quizzesQuery.error, 'Không thể tải danh sách bài kiểm tra.')}
        </div>
      ) : quizzes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <ClipboardCheck className="mx-auto h-10 w-10 text-slate-300" />
          <h2 className="mt-3 text-base font-semibold text-slate-900">Chưa có bài kiểm tra nào</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
            Bạn có thể tạo đề kiểm tra trực tiếp tại đây hoặc theo từng chương bên trong Lộ trình
            học.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            <span>Tạo bài kiểm tra đầu tiên</span>
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {quizzes.map((quiz) => (
            <Link
              key={quiz.id}
              to={`/quizzes/${quiz.id}`}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-indigo-300 hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-base font-bold text-slate-900 group-hover:text-indigo-700 line-clamp-2">
                    {quiz.title}
                  </h2>
                  <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                    {quiz.totalQuestions} câu
                  </span>
                </div>

                <div className="mt-3 space-y-1 text-xs text-slate-500">
                  <p className="flex items-center gap-1.5 truncate">
                    <FileText className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{quiz.documentName}</span>
                  </p>
                  {quiz.moduleTitle && (
                    <p className="flex items-center gap-1.5 truncate text-indigo-600">
                      <BookOpen className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">Chương: {quiz.moduleTitle}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                {quiz.latestScore !== null && quiz.latestPercentage !== null ? (
                  <span className="font-semibold text-emerald-700">
                    Lần gần nhất: {quiz.latestScore}/{quiz.totalQuestions} ({quiz.latestPercentage}
                    %) • {quiz.attemptCount} lượt
                  </span>
                ) : (
                  <span className="text-slate-500">Chưa làm bài</span>
                )}
                <span className="text-slate-400">{formatDateTime(quiz.createdAt)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">Tạo bài kiểm tra từ tài liệu</h3>

            {createError && (
              <div
                role="alert"
                className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{createError}</span>
              </div>
            )}

            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="quiz-doc-select" className="block text-sm font-medium text-slate-700">
                  Chọn tài liệu
                </label>
                {documentsQuery.isPending ? (
                  <p className="mt-2 text-xs text-slate-500">Đang tải danh sách tài liệu...</p>
                ) : extractedDocs.length === 0 ? (
                  <p className="mt-2 text-xs text-amber-700">
                    Chưa có tài liệu nào trích xuất thành công. Hãy tải tài liệu lên trước.
                  </p>
                ) : (
                  <select
                    id="quiz-doc-select"
                    value={selectedDocId || extractedDocs[0].id}
                    onChange={(e) => setSelectedDocId(e.target.value)}
                    className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                  >
                    {extractedDocs.map((doc) => (
                      <option key={doc.id} value={doc.id}>
                        {doc.originalName}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <label className="flex flex-wrap items-center gap-2 text-sm font-medium text-slate-700">
                Dạng bài
                <select
                  value={shortAnswer ? 'written' : 'choice'}
                  onChange={(event) => setShortAnswer(event.target.value === 'written')}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="choice">Trắc nghiệm</option>
                  <option value="written">Tự luận ngắn (điền đáp án)</option>
                </select>
              </label>
              <div>
                <label
                  htmlFor="quiz-num-questions"
                  className="block text-sm font-medium text-slate-700"
                >
                  Số lượng câu hỏi
                </label>
                <select
                  id="quiz-num-questions"
                  value={numQuestions}
                  onChange={(e) => setNumQuestions(Number(e.target.value))}
                  className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  <option value={10}>10 câu</option>
                  <option value={20}>20 câu</option>
                  <option value={50}>50 câu</option>
                </select>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={createMutation.isPending}
                onClick={() => setShowCreateModal(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={createMutation.isPending || extractedDocs.length === 0}
                onClick={handleGenerate}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {createMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{createMutation.isPending ? 'AI đang sinh đề...' : 'Tạo đề ngay'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
