import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Clock,
  Download,
  FileText,
  Loader2,
  Trash2,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { generateQuiz } from '../features/quizzes/quizzesApi';
import { getApiErrorMessage } from '../lib/api';
import {
  deleteRoadmap,
  exportRoadmap,
  getRoadmap,
  toggleRoadmapModule,
} from '../features/roadmaps/roadmapsApi';
import type { RoadmapDetail } from '../features/roadmaps/types';

export function RoadmapDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [shortAnswer, setShortAnswer] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [generatingModuleId, setGeneratingModuleId] = useState<string | null>(null);
  const [exportingFormat, setExportingFormat] = useState<'pdf' | 'docx' | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const deleteMutation = useMutation({
    mutationFn: () => deleteRoadmap(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roadmaps'] });
      navigate('/roadmaps', { replace: true });
    },
    onError: (err) => {
      setConfirmDelete(false);
      setActionError(getApiErrorMessage(err, 'Không thể xóa lộ trình học.'));
    },
  });

  const roadmapQuery = useQuery({
    queryKey: ['roadmaps', id],
    queryFn: () => getRoadmap(id!),
    enabled: Boolean(id),
  });

  const toggleMutation = useMutation({
    mutationFn: toggleRoadmapModule,
    onSuccess: (res) => {
      setActionError(null);
      queryClient.setQueryData<RoadmapDetail>(['roadmaps', id], (prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          totalModules: res.totalModules,
          completedModules: res.completedModules,
          progressPercent: res.progressPercent,
          modules: prev.modules.map((m) => (m.id === res.module.id ? res.module : m)),
        };
      });
      queryClient.invalidateQueries({ queryKey: ['roadmaps'] });
    },
    onError: (err) => {
      setActionError(getApiErrorMessage(err, 'Không thể cập nhật tiến độ chương học.'));
    },
  });

  const generateQuizMutation = useMutation({
    mutationFn: generateQuiz,
    onSuccess: (quiz) => {
      setGeneratingModuleId(null);
      queryClient.invalidateQueries({ queryKey: ['quizzes'] });
      navigate(`/quizzes/${quiz.id}`);
    },
    onError: (err) => {
      setGeneratingModuleId(null);
      setActionError(getApiErrorMessage(err, 'Không thể tạo bài kiểm tra cho chương này.'));
    },
  });

  const toggleExpand = (moduleId: string, defaultExpanded: boolean) => {
    setExpandedIds((prev) => ({
      ...prev,
      [moduleId]: prev[moduleId] === undefined ? !defaultExpanded : !prev[moduleId],
    }));
  };

  const handleExport = async (format: 'pdf' | 'docx') => {
    if (!roadmapQuery.data) return;
    setActionError(null);
    setExportingFormat(format);
    try {
      await exportRoadmap(roadmapQuery.data.id, roadmapQuery.data.title, format);
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Xuất lộ trình thất bại.'));
    } finally {
      setExportingFormat(null);
    }
  };

  if (roadmapQuery.isPending) {
    return (
      <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
        <span>Đang tải chi tiết lộ trình...</span>
      </div>
    );
  }

  if (roadmapQuery.isError || !roadmapQuery.data) {
    return (
      <div className="space-y-4">
        <Link
          to="/roadmaps"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Quay lại danh sách lộ trình</span>
        </Link>
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {getApiErrorMessage(roadmapQuery.error, 'Không tìm thấy lộ trình học.')}
        </div>
      </div>
    );
  }

  const roadmap = roadmapQuery.data;

  return (
    <div className="space-y-6">
      <Link
        to="/roadmaps"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Danh sách lộ trình</span>
      </Link>

      {/* Summary & Progress Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{roadmap.title}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5" />
                <span>{roadmap.documentName}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                <span>Tổng dự kiến: {roadmap.totalEstimatedHours} giờ</span>
              </span>
            </div>
            {roadmap.summary && (
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{roadmap.summary}</p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2">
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
              <span>Xuất PDF</span>
            </button>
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
              <span>Xuất Word</span>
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
                title="Xóa lộ trình"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Xóa</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-6 rounded-xl bg-slate-50 p-4">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-semibold text-slate-800">Tiến độ hoàn thành tổng thể</span>
            <span className="font-bold text-indigo-700">
              {roadmap.progressPercent}% ({roadmap.completedModules}/{roadmap.totalModules} chương)
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-300"
              style={{ width: `${roadmap.progressPercent}%` }}
            />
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

      {/* Quiz Count Selector + Timeline / Accordion Modules */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-bold text-slate-900">
          Danh sách chương học ({roadmap.modules.length})
        </h2>
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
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
          <label htmlFor="quiz-count-select">Số câu</label>
          <select
            id="quiz-count-select"
            value={questionCount}
            onChange={(e) => setQuestionCount(Number(e.target.value))}
            className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-800"
          >
            <option value={10}>10 câu</option>
            <option value={20}>20 câu</option>
            <option value={50}>50 câu</option>
          </select>
        </div>
      </div>

      <div className="relative space-y-3 pl-4 before:absolute before:bottom-4 before:left-1.5 before:top-4 before:w-0.5 before:bg-slate-200">
        {roadmap.modules.map((mod, index) => {
          const defaultExpanded = index === 0;
          const isExpanded = expandedIds[mod.id] ?? defaultExpanded;
          const isGeneratingQuiz = generatingModuleId === mod.id && generateQuizMutation.isPending;

          return (
            <div key={mod.id} className="relative">
              {/* Timeline Dot */}
              <span
                className={`absolute -left-4 top-6 flex h-3 w-3 items-center justify-center rounded-full ring-4 ring-slate-50 ${
                  mod.completed ? 'bg-emerald-500' : 'bg-indigo-500'
                }`}
              />

              <div
                className={`overflow-hidden rounded-2xl border bg-white shadow-sm transition-colors ${
                  mod.completed ? 'border-emerald-200' : 'border-slate-200'
                }`}
              >
                <div className="flex items-center gap-3 px-5 py-4">
                  <button
                    type="button"
                    disabled={toggleMutation.isPending}
                    onClick={() => toggleMutation.mutate(mod.id)}
                    aria-label={
                      mod.completed
                        ? `Bỏ đánh dấu hoàn thành ${mod.title}`
                        : `Đánh dấu hoàn thành ${mod.title}`
                    }
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors ${
                      mod.completed
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-300 bg-white text-transparent hover:border-indigo-500'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleExpand(mod.id, defaultExpanded)}
                    className="flex min-w-0 flex-1 items-center justify-between gap-3 text-left"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                          Chương {mod.orderIndex}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                          <Clock className="h-3 w-3" />
                          {mod.estimatedHours} giờ
                        </span>
                      </div>
                      <h3
                        className={`mt-0.5 text-sm font-bold sm:text-base ${
                          mod.completed ? 'text-slate-500 line-through' : 'text-slate-900'
                        }`}
                      >
                        {mod.title}
                      </h3>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                    )}
                  </button>
                </div>

                {isExpanded && (
                  <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-4 space-y-4">
                    {mod.description && (
                      <p className="text-sm leading-relaxed text-slate-700">{mod.description}</p>
                    )}

                    {mod.keyTopics.length > 0 && (
                      <div>
                        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Chủ đề trọng tâm
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {mod.keyTopics.map((topic) => (
                            <span
                              key={topic}
                              className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-800"
                            >
                              {topic}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="pt-1">
                      <button
                        type="button"
                        disabled={generateQuizMutation.isPending}
                        onClick={() => {
                          setActionError(null);
                          setGeneratingModuleId(mod.id);
                          generateQuizMutation.mutate({
                            documentId: roadmap.documentId,
                            moduleId: mod.id,
                            numQuestions: questionCount,
                            shortAnswer,
                          });
                        }}
                        className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:opacity-60"
                      >
                        {isGeneratingQuiz ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <ClipboardCheck className="h-3.5 w-3.5" />
                        )}
                        <span>
                          {isGeneratingQuiz
                            ? 'AI đang sinh bài kiểm tra...'
                            : 'Tạo bài kiểm tra cho chương này'}
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
