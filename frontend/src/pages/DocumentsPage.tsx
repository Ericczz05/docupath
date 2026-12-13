import { CheckCircle2, FileText } from 'lucide-react';
import { useAuth } from '../features/auth/AuthContext';

export function DocumentsPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Tài liệu học tập</h1>
        <p className="mt-1 text-sm text-slate-500">
          Xin chào, <span className="font-medium text-slate-700">{user?.fullName}</span>. Quản lý
          tài liệu PDF/Word và tạo lộ trình học của bạn tại đây.
        </p>
      </div>

      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 flex items-start gap-3">
        <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
        <div className="text-sm">
          <p className="font-semibold text-emerald-900">Phase 1 — Xác thực JWT đã sẵn sàng</p>
          <p className="mt-0.5 text-emerald-800">
            Phiên đăng nhập của bạn đã được xác thực qua <code className="font-mono text-xs">/api/auth/me</code> với
            email <span className="font-medium">{user?.email}</span>.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
          <FileText className="h-6 w-6" />
        </div>
        <h2 className="text-base font-semibold text-slate-900">
          Tải lên PDF / DOCX &amp; Chuyển đổi định dạng
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
          Khu vực kéo-thả tài liệu lên MinIO, trích xuất văn bản và chuyển đổi PDF ↔ Word sẽ được
          kích hoạt ở Phase 2.
        </p>
      </div>
    </div>
  );
}
