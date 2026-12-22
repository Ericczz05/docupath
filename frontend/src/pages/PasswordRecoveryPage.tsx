import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { api, getApiErrorMessage } from '../lib/api';
import { useAuth } from '../features/auth/AuthContext';

const inputStyle = 'mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-indigo-600';

export function PasswordRecoveryPage() {
  const { logout } = useAuth();
  const [step, setStep] = useState<'email' | 'code' | 'done'>('email');
  const [email, setEmail] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  async function requestCode(targetEmail: string) {
    setError('');
    setInfo('');
    setPending(true);
    try {
      await api.post('/auth/forgot-password', { email: targetEmail });
      setEmail(targetEmail);
      setStep('code');
      setCooldown(60);
      setInfo('Nếu email đã đăng ký, mã xác nhận 6 số đã được gửi (hiệu lực 15 phút). Kiểm tra cả thư rác.');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setPending(false);
    }
  }

  async function submitEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get('email')).trim();
    await requestCode(value);
  }

  async function submitReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const code = String(form.get('code')).trim();
    const password = String(form.get('password'));
    if (!/^\d{6}$/.test(code)) {
      setError('Mã xác nhận gồm đúng 6 chữ số.');
      return;
    }
    if (password !== form.get('confirm')) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }
    setError('');
    setPending(true);
    try {
      await api.post('/auth/reset-password', { email, code, password });
      logout();
      setStep('done');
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
          {step === 'code' ? 'Nhập mã xác nhận' : step === 'done' ? 'Đặt lại mật khẩu' : 'Quên mật khẩu?'}
        </h1>
        {step === 'done' ? (
          <p role="status" className="text-center text-sm leading-6 text-slate-700">
            Đã đổi mật khẩu thành công. Hãy đăng nhập lại bằng mật khẩu mới.
          </p>
        ) : step === 'code' ? (
          <form onSubmit={submitReset} className="space-y-4 text-sm font-medium">
            {info && (
              <p role="status" className="rounded-lg bg-emerald-50 p-3 text-xs leading-5 text-emerald-800">
                {info}
              </p>
            )}
            <p className="text-xs text-slate-600">
              Email: <span className="font-semibold text-slate-900">{email}</span>
            </p>
            <label className="block">Mã xác nhận (6 chữ số)
              <input
                name="code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                pattern="\d{6}"
                maxLength={6}
                placeholder="123456"
                className={`${inputStyle} text-center font-mono text-lg tracking-[0.4em]`}
              />
            </label>
            <label className="block">Mật khẩu mới (ít nhất 8 ký tự)
              <input name="password" type="password" autoComplete="new-password" required
                minLength={8} maxLength={100} className={inputStyle} />
            </label>
            <label className="block">Xác nhận mật khẩu mới
              <input name="confirm" type="password" autoComplete="new-password" required className={inputStyle} />
            </label>
            {error && <p role="alert" className="text-red-700">{error}</p>}
            <button disabled={pending} className="w-full rounded-lg bg-indigo-600 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
              {pending ? 'Đang xử lý…' : 'Xác nhận đổi mật khẩu'}
            </button>
          </form>
        ) : (
          <form onSubmit={submitEmail} className="space-y-4 text-sm font-medium">
            <label className="block">Email đã đăng ký
              <input name="email" type="email" autoComplete="email" required maxLength={255}
                defaultValue={email} placeholder="ban@example.com" className={inputStyle} />
            </label>
            {error && <p role="alert" className="text-red-700">{error}</p>}
            <button disabled={pending} className="w-full rounded-lg bg-indigo-600 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
              {pending ? 'Đang gửi…' : 'Gửi mã xác nhận'}
            </button>
          </form>
        )}
        <div className="mt-5 space-y-2.5 text-center text-sm font-semibold text-indigo-700">
          {step === 'code' && (
            <>
              <button
                type="button"
                disabled={pending || cooldown > 0}
                onClick={() => void requestCode(email)}
                className="block w-full disabled:cursor-not-allowed disabled:text-slate-400"
              >
                {cooldown > 0 ? `Gửi lại mã sau ${cooldown}s` : 'Gửi lại mã xác nhận'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setStep('email');
                  setError('');
                  setInfo('');
                }}
                className="block w-full text-slate-600 hover:text-slate-900"
              >
                Đổi email khác
              </button>
            </>
          )}
          <Link className="block" to="/login">Quay lại đăng nhập</Link>
        </div>
      </section>
    </main>
  );
}
