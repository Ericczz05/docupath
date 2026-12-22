import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  ArrowLeftRight,
  CheckCircle2,
  Download,
  FileText,
  Languages,
  Loader2,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api, getApiErrorMessage } from '../lib/api';
import { formatDateTime, formatFileSize } from '../lib/download';
import {
  convertLocalFile,
  convertStoredDocument,
  deleteDocument,
  downloadDocument,
  listDocuments,
  translateLocalFile,
  uploadDocument,
  validateLocalConvertFile,
  validateLocalDocumentFile,
  type TranslationDirection,
} from '../features/documents/documentsApi';
import type { DocumentItem } from '../features/documents/types';

const DOCUMENTS_KEY = ['documents'] as const;

const TARGET_LEVELS = [
  { value: 'BEGINNER', label: 'Cơ bản (Mới bắt đầu)' },
  { value: 'INTERMEDIATE', label: 'Trung cấp (Đã có nền tảng)' },
  { value: 'ADVANCED', label: 'Nâng cao (Chuyên sâu & thực chiến)' },
] as const;

export function DocumentsPage() {
  const [preserveLayout, setPreserveLayout] = useState(true);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const uploadInputRef = useRef<HTMLInputElement>(null);
  const convertInputRef = useRef<HTMLInputElement>(null);
  const translateInputRef = useRef<HTMLInputElement>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );
  const [busyDocId, setBusyDocId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [roadmapDoc, setRoadmapDoc] = useState<DocumentItem | null>(null);
  const [targetLevel, setTargetLevel] = useState<string>('INTERMEDIATE');
  const [translationDirection, setTranslationDirection] = useState<TranslationDirection>('vi-en');

  const documentsQuery = useQuery({
    queryKey: DOCUMENTS_KEY,
    queryFn: listDocuments,
  });

  const uploadMutation = useMutation({
    mutationFn: uploadDocument,
    onSuccess: (doc) => {
      queryClient.invalidateQueries({ queryKey: DOCUMENTS_KEY });
      setFeedback({
        type: 'success',
        text:
          doc.status === 'EXTRACTED'
            ? `Đã tải lên "${doc.originalName}" và trích xuất ${doc.extractedCharCount.toLocaleString('vi-VN')} ký tự.`
            : `Đã tải lên "${doc.originalName}", nhưng không trích xuất được văn bản (tệp có thể chỉ gồm ảnh scan).`,
      });
    },
    onError: (err) => {
      setFeedback({ type: 'error', text: getApiErrorMessage(err, 'Tải tài liệu lên thất bại.') });
    },
  });

  const quickConvertMutation = useMutation({
    mutationFn: (file: File) => convertLocalFile(file, preserveLayout),
    onSuccess: () => {
      setFeedback({ type: 'success', text: 'Chuyển đổi định dạng thành công và đang tải tệp về.' });
    },
    onError: (err) => {
      setFeedback({
        type: 'error',
        text: getApiErrorMessage(err, 'Chuyển đổi định dạng thất bại.'),
      });
    },
  });

  const translateMutation = useMutation({
    mutationFn: (file: File) => translateLocalFile(file, translationDirection),
    onSuccess: () => {
      setFeedback({ type: 'success', text: 'Đã dịch tài liệu thành công và đang tải tệp về.' });
    },
    onError: (err) => {
      setFeedback({
        type: 'error',
        text: getApiErrorMessage(err, 'Dịch tài liệu thất bại.'),
      });
    },
  });

  const generateRoadmapMutation = useMutation({
    mutationFn: async ({ documentId, level }: { documentId: string; level: string }) => {
      const { data } = await api.post<{ id: string }>('/roadmaps/generate', {
        documentId,
        targetLevel: level,
      });
      return data;
    },
    onSuccess: (roadmap) => {
      setRoadmapDoc(null);
      queryClient.invalidateQueries({ queryKey: ['roadmaps'] });
      navigate(`/roadmaps/${roadmap.id}`);
    },
    onError: (err) => {
      setFeedback({
        type: 'error',
        text: getApiErrorMessage(err, 'Không thể sinh lộ trình học lúc này.'),
      });
    },
  });

  const handleUploadFile = (file: File | undefined) => {
    if (!file) return;
    setFeedback(null);
    const error = validateLocalDocumentFile(file);
    if (error) {
      setFeedback({ type: 'error', text: error });
      return;
    }
    uploadMutation.mutate(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleUploadFile(e.dataTransfer.files[0]);
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleUploadFile(e.target.files?.[0]);
    e.target.value = '';
  };

  const handleQuickConvertChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setFeedback(null);
    const error = validateLocalConvertFile(file);
    if (error) {
      setFeedback({ type: 'error', text: error });
      return;
    }
    quickConvertMutation.mutate(file);
  };

  const handleTranslateChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setFeedback(null);
    const error = validateLocalDocumentFile(file);
    if (error) {
      setFeedback({ type: 'error', text: error });
      return;
    }
    translateMutation.mutate(file);
  };

  const handleRowAction = async (doc: DocumentItem, action: 'download' | 'convert' | 'delete') => {
    setFeedback(null);
    setBusyDocId(doc.id);
    try {
      if (action === 'download') {
        await downloadDocument(doc);
      } else if (action === 'convert') {
        await convertStoredDocument(doc, preserveLayout);
        setFeedback({
          type: 'success',
          text: `Đã chuyển đổi "${doc.originalName}" sang ${doc.fileType === 'PDF' ? 'Word (.docx)' : 'PDF (.pdf)'}.`,
        });
      } else {
        await deleteDocument(doc.id);
        setConfirmDeleteId(null);
        await queryClient.invalidateQueries({ queryKey: DOCUMENTS_KEY });
        setFeedback({ type: 'success', text: `Đã xóa "${doc.originalName}".` });
      }
    } catch (err) {
      setFeedback({ type: 'error', text: getApiErrorMessage(err) });
    } finally {
      setBusyDocId(null);
    }
  };

  const documents = documentsQuery.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Tài liệu học tập</h1>
          <p className="mt-1 text-sm text-slate-500">
            Tải lên tài liệu PDF/DOCX để tạo lộ trình học AI, chuyển đổi định dạng hoặc dịch giữ bố cục.
          </p>
        </div>

        <div>
          <input
            ref={convertInputRef}
            type="file"
            accept=".pdf,.docx"
            onChange={handleQuickConvertChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={quickConvertMutation.isPending}
            onClick={() => convertInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 disabled:opacity-60"
          >
            {quickConvertMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
            ) : (
              <ArrowLeftRight className="h-4 w-4 text-indigo-600" />
            )}
            <span>Chuyển đổi PDF ↔ Word</span>
          </button>
        </div>
      </div>

      <label className="flex flex-wrap items-center gap-3 text-sm font-medium text-slate-700">
        PDF → Word
        <select
          value={preserveLayout ? 'layout' : 'text'}
          onChange={event => setPreserveLayout(event.target.value === 'layout')}
          className="max-w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
        >
          <option value="layout">Giữ bố cục gốc (ảnh từng trang)</option>
          <option value="text">Văn bản có thể chỉnh sửa</option>
        </select>
        <span className="font-normal text-slate-600">
          {preserveLayout ? 'Chữ trong ảnh không thể sửa trực tiếp.' : 'Bố cục, hình ảnh và bảng có thể thay đổi.'}
        </span>
      </label>

      {feedback && (
        <div
          role="alert"
          className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <section className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
              <Languages className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-semibold text-slate-900">Dịch tài liệu giữ bố cục</h2>
              <p className="mt-1 text-sm leading-5 text-slate-600">
                Dịch qua lại giữa tiếng Việt và tiếng Anh cho PDF/DOCX, cố giữ trang, bảng, ảnh và định dạng. Tối đa 15MB.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Hướng dịch"
              value={translationDirection}
              disabled={translateMutation.isPending}
              onChange={event => setTranslationDirection(event.target.value as TranslationDirection)}
              className="max-w-full rounded-lg border border-indigo-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 disabled:opacity-60"
            >
              <option value="vi-en">Tiếng Việt → Tiếng Anh</option>
              <option value="en-vi">Tiếng Anh → Tiếng Việt</option>
            </select>
            <input
              ref={translateInputRef}
              type="file"
              accept=".pdf,.docx"
              onChange={handleTranslateChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={translateMutation.isPending}
              onClick={() => translateInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:opacity-60"
            >
              {translateMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Languages className="h-4 w-4" />
              )}
              <span>{translateMutation.isPending ? 'Đang dịch tài liệu…' : 'Chọn tệp và dịch'}</span>
            </button>
          </div>
        </div>
        <p className="mt-3 text-xs leading-5 text-slate-500">
          PDF cần có lớp văn bản (không phải ảnh scan), nền sáng và trang không bị xoay. Bản dịch dùng AI nên có thể mất vài phút với tài liệu dài.
        </p>
      </section>

      {/* Drag & Drop Upload Area */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
          isDragging
            ? 'border-indigo-500 bg-indigo-50/60'
            : 'border-slate-300 bg-white hover:border-slate-400'
        }`}
      >
        <input
          ref={uploadInputRef}
          type="file"
          accept=".pdf,.docx"
          onChange={handleFileInputChange}
          className="hidden"
        />
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          {uploadMutation.isPending ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : (
            <Upload className="h-6 w-6" />
          )}
        </div>
        <p className="text-sm font-semibold text-slate-900">
          {uploadMutation.isPending
            ? 'Đang tải lên và trích xuất nội dung...'
            : 'Kéo thả tệp PDF hoặc DOCX vào đây'}
        </p>
        <p className="mt-1 text-xs text-slate-500">Hỗ trợ .pdf, .docx — dung lượng tối đa 15MB</p>
        <button
          type="button"
          disabled={uploadMutation.isPending}
          onClick={() => uploadInputRef.current?.click()}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:opacity-60"
        >
          Chọn tệp từ máy tính
        </button>
      </div>

      {/* Document List */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
          <h2 className="text-sm font-semibold text-slate-900">
            Tài liệu của bạn ({documents.length})
          </h2>
        </div>

        {documentsQuery.isPending ? (
          <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
            <span>Đang tải danh sách tài liệu...</span>
          </div>
        ) : documentsQuery.isError ? (
          <div className="px-5 py-8 text-center text-sm text-red-600">
            {getApiErrorMessage(documentsQuery.error, 'Không thể tải danh sách tài liệu.')}
          </div>
        ) : documents.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <FileText className="mx-auto h-9 w-9 text-slate-300" />
            <p className="mt-2 text-sm font-medium text-slate-700">Chưa có tài liệu nào</p>
            <p className="mt-1 text-xs text-slate-500">
              Hãy tải lên giáo trình PDF hoặc file Word đầu tiên ở khung phía trên.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {documents.map((doc) => {
              const isBusy = busyDocId === doc.id;
              return (
                <li
                  key={doc.id}
                  className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-slate-50/70 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      className={`mt-0.5 inline-flex shrink-0 rounded-md px-2 py-1 text-[11px] font-bold tracking-wide ${
                        doc.fileType === 'PDF'
                          ? 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200'
                          : 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200'
                      }`}
                    >
                      {doc.fileType}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {doc.originalName}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                        <span>{formatFileSize(doc.fileSize)}</span>
                        <span>•</span>
                        <span>{formatDateTime(doc.createdAt)}</span>
                        <span>•</span>
                        {doc.status === 'EXTRACTED' ? (
                          <span className="font-medium text-emerald-700">
                            Đã trích xuất ({doc.extractedCharCount.toLocaleString('vi-VN')} ký tự)
                          </span>
                        ) : (
                          <span className="font-medium text-amber-700">Chưa trích xuất được văn bản</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2 lg:max-w-sm lg:justify-end">
                    <button
                      type="button"
                      disabled={isBusy || doc.status !== 'EXTRACTED'}
                      onClick={() => setRoadmapDoc(doc)}
                      title={
                        doc.status !== 'EXTRACTED'
                          ? 'Tài liệu chưa có văn bản trích xuất'
                          : 'Tạo lộ trình học từ tài liệu này'
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Tạo lộ trình học</span>
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRowAction(doc, 'convert')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50"
                    >
                      {isBusy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ArrowLeftRight className="h-3.5 w-3.5 text-slate-500" />
                      )}
                      <span>{doc.fileType === 'PDF' ? 'Đổi sang Word' : 'Đổi sang PDF'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRowAction(doc, 'download')}
                      className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
                      aria-label={`Tải xuống ${doc.originalName}`}
                      title="Tải xuống"
                    >
                      <Download className="h-4 w-4" />
                    </button>

                    {confirmDeleteId === doc.id ? (
                      <div className="w-full max-w-xs rounded-lg border border-red-200 bg-red-50 p-3">
                        <p id={`delete-warning-${doc.id}`} role="alert" className="text-xs text-red-800">
                          Xóa tài liệu sẽ xóa cả lộ trình, bài trắc nghiệm và lịch sử làm bài liên quan. Thao tác này không thể hoàn tác.
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            autoFocus
                            disabled={isBusy}
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-md border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-red-50 disabled:opacity-50"
                          >
                            Hủy
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleRowAction(doc, 'delete')}
                            aria-describedby={`delete-warning-${doc.id}`}
                            className="rounded-md bg-red-700 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-800 disabled:opacity-50"
                          >
                            {isBusy ? 'Đang xử lý…' : 'Xác nhận xóa'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setConfirmDeleteId(doc.id)}
                        className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                        aria-label={`Xóa ${doc.originalName}`}
                        title="Xóa tài liệu"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Generate Roadmap Modal */}
      {roadmapDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">Tạo lộ trình học AI</h3>
            <p className="mt-1 text-sm text-slate-500">
              Tài liệu: <span className="font-medium text-slate-700">{roadmapDoc.originalName}</span>
            </p>

            <div className="mt-4">
              <label
                htmlFor="roadmap-target-level"
                className="block text-sm font-medium text-slate-700"
              >
                Mức độ mục tiêu
              </label>
              <select
                id="roadmap-target-level"
                value={targetLevel}
                onChange={(e) => setTargetLevel(e.target.value)}
                className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {TARGET_LEVELS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={generateRoadmapMutation.isPending}
                onClick={() => setRoadmapDoc(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={generateRoadmapMutation.isPending}
                onClick={() =>
                  generateRoadmapMutation.mutate({
                    documentId: roadmapDoc.id,
                    level: targetLevel,
                  })
                }
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
              >
                {generateRoadmapMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>
                  {generateRoadmapMutation.isPending ? 'AI đang tạo lộ trình...' : 'Bắt đầu tạo'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
