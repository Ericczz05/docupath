import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Clock, FileText, Loader2, Map } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getApiErrorMessage } from '../lib/api';
import { formatDateTime } from '../lib/download';
import { listRoadmaps } from '../features/roadmaps/roadmapsApi';

export function RoadmapsListPage() {
  const query = useQuery({
    queryKey: ['roadmaps'],
    queryFn: listRoadmaps,
  });

  const roadmaps = query.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Lộ trình học tập</h1>
          <p className="mt-1 text-sm text-slate-500">
            Theo dõi tiến độ học tập theo từng chương được AI phân tích từ tài liệu của bạn.
          </p>
        </div>
        <Link
          to="/documents"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
        >
          <span>Tạo lộ trình mới từ tài liệu</span>
        </Link>
      </div>

      {query.isPending ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white py-14 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
          <span>Đang tải danh sách lộ trình...</span>
        </div>
      ) : query.isError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          {getApiErrorMessage(query.error, 'Không thể tải danh sách lộ trình.')}
        </div>
      ) : roadmaps.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <Map className="mx-auto h-10 w-10 text-slate-300" />
          <h2 className="mt-3 text-base font-semibold text-slate-900">Chưa có lộ trình nào</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
            Vào mục Tài liệu, tải lên giáo trình PDF/DOCX và nhấn &ldquo;Tạo lộ trình học&rdquo; để
            AI tự động chia chương cho bạn.
          </p>
          <Link
            to="/documents"
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <span>Đi tới Tài liệu</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {roadmaps.map((roadmap) => (
            <Link
              key={roadmap.id}
              to={`/roadmaps/${roadmap.id}`}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-indigo-300 hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-base font-bold text-slate-900 group-hover:text-indigo-700 line-clamp-2">
                    {roadmap.title}
                  </h2>
                  <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                    {roadmap.progressPercent}%
                  </span>
                </div>

                {roadmap.summary && (
                  <p className="mt-2 text-sm text-slate-600 line-clamp-2">{roadmap.summary}</p>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <FileText className="h-3.5 w-3.5" />
                    <span className="max-w-[180px] truncate">{roadmap.documentName}</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{roadmap.totalEstimatedHours} giờ</span>
                  </span>
                </div>
              </div>

              <div className="mt-5">
                <div className="mb-1.5 flex items-center justify-between text-xs text-slate-500">
                  <span>
                    Hoàn thành {roadmap.completedModules}/{roadmap.totalModules} chương
                  </span>
                  <span>{formatDateTime(roadmap.createdAt)}</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                    style={{ width: `${roadmap.progressPercent}%` }}
                  />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
