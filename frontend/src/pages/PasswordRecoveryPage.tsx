import { useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { api, getApiErrorMessage } from '../lib/api';
import { useAuth } from '../features/auth/AuthContext';

const inputStyle = 'mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-indigo-600';

export function PasswordRecoveryPage() {
  const { pathname, hash } = useLocation();
  const { logout } = useAuth();
  const reset = pathname === '/reset-password';
  const token = hash.slice(1);
  const invalid = reset && !/^[a-f0-9]{64}$/.test(token);
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = form.get('password');
    if (reset && password !== form.get('confirm')) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }
    setError('');
    setPending(true);
    try {
      if (reset) {
        await api.post('/auth/reset-password', { token, password });
        logout();
        window.history.replaceState(window.history.state, '', pathname);
      } else {
        await api.post('/auth/forgot-password', { email: String(form.get('email')).trim() });
      }
      setDone(true);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 text-slate-900 shadow-sm">
        <KeyRound className="mx-auto mb-4 h-9 w-9 text-indigo-600" />
        <h1 className="mb-4 text-center text-2xl font-bold">
          {reset ? 'Đặt lại mật khẩu' : 'Quên mật khẩu?'}
        </h1>
        {done ? (
          <p role="status" className="text-sm leading-6 text-slate-700">
            {reset ? 'Đã đổi mật khẩu. Hãy đăng nhập lại bằng mật khẩu mới.'
              : 'Nếu email đã đăng ký, bạn sẽ nhận được liên kết có hiệu lực trong 15 phút. Kiểm tra cả thư rác. Bạn có thể yêu cầu lại sau 1 phút.'}
          </p>
        ) : invalid ? (
          <p role="alert">Liên kết không đầy đủ. Hãy yêu cầu liên kết mới.</p>
        ) : (
          <form onSubmit={submit} className="space-y-4 text-sm font-medium">
            {reset ? (
              <>
                <label className="block">Mật khẩu mới (ít nhất 8 ký tự)
                  <input name="password" type="password" autoComplete="new-password" required
                    minLength={8} maxLength={100} className={inputStyle} />
                </label>
                <label className="block">Xác nhận mật khẩu mới
                  <input name="confirm" type="password" autoComplete="new-password" required className={inputStyle} />
                </label>
              </>
            ) : (
              <label className="block">Email đã đăng ký
                <input name="email" type="email" autoComplete="email" required maxLength={255}
                  placeholder="ban@example.com" className={inputStyle} />
              </label>
            )}
            {error && <p role="alert" className="text-red-700">{error}</p>}
            <button disabled={pending} className="w-full rounded-lg bg-indigo-600 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
              {pending ? 'Đang xử lý…' : reset ? 'Lưu mật khẩu mới' : 'Gửi liên kết đặt lại mật khẩu'}
            </button>
          </form>
        )}
        <div className="mt-5 space-y-3 text-center text-sm font-semibold text-indigo-700">
          {reset && !done && <Link className="block" to="/forgot-password">Yêu cầu liên kết mới</Link>}
          {!reset && done && <button onClick={() => setDone(false)}>Nhập lại email</button>}
          <Link className="block" to="/login">Quay lại đăng nhập</Link>
        </div>
      </section>
    </main>
  );
}
