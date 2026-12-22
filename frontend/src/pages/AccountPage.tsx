import { useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { KeyRound, MonitorSmartphone, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AUTH_ME_KEY, useAuth } from '../features/auth/AuthContext';
import type { User } from '../features/auth/types';
import { api, getApiErrorMessage } from '../lib/api';

const panel = 'space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6';
const heading = 'flex items-center gap-2 text-lg font-semibold text-slate-900';
const field = 'mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2.5 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100';
const primary = 'rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50';

export function AccountPage() {
  const { user, logout } = useAuth();
  const client = useQueryClient();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.fullName ?? '');
  const [saved, setSaved] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [pending, setPending] = useState('');
  const [error, setError] = useState({ section: '', message: '' });
  if (!user) return null;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const section = event.currentTarget.id;
    setPending(section);
    setError({ section: '', message: '' });
    try {
      if (section === 'profile') {
        const { data } = await api.patch<User>('/auth/me', { fullName: name.trim() });
        client.setQueryData(AUTH_ME_KEY, data);
        setName(data.fullName);
        setSaved(true);
        return;
      }
      if (section === 'password') {
        const form = new FormData(event.currentTarget);
        const newPassword = form.get('newPassword');
        if (newPassword !== form.get('confirmation')) {
          setError({ section, message: 'Mật khẩu xác nhận không khớp.' });
          return;
        }
        await api.post('/auth/change-password', { currentPassword: form.get('currentPassword'), newPassword });
      } else {
        await api.post('/auth/logout-all');
      }
      const accountMessage = section === 'password'
        ? 'Đã đổi mật khẩu và đăng xuất mọi thiết bị. Hãy đăng nhập bằng mật khẩu mới.'
        : 'Đã đăng xuất khỏi tất cả thiết bị.';
      logout();
      navigate('/login', { replace: true, state: { accountMessage } });
    } catch (err) {
      setError({ section, message: getApiErrorMessage(err) });
    } finally {
      setPending('');
    }
  }

  const feedback = (section: string) => error.section === section &&
    <p role="alert" className="text-red-700">{error.message}</p>;

  return <div className="space-y-6 text-sm text-slate-700">
    <h1 className="text-2xl font-bold tracking-tight text-slate-900">Tài khoản cá nhân</h1>
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <form className={panel} id="profile" onSubmit={submit}>
        <h2 className={heading}><UserRound className="h-5 w-5 text-indigo-600" />Hồ sơ</h2>
        <dl className="space-y-3 rounded-xl bg-slate-50 p-4">
          <div><dt className="text-slate-500">Email đăng nhập</dt>
            <dd className="break-all font-medium">{user.email}</dd></div>
          <div><dt className="text-slate-500">Ngày tham gia</dt>
            <dd className="font-medium">{new Date(user.createdAt).toLocaleDateString('vi-VN')}</dd></div>
        </dl>
        <label className="block">Họ và tên
          <input className={field} autoComplete="name" maxLength={150} required value={name}
            disabled={!!pending} onChange={event => { setName(event.target.value); setSaved(false); }} />
        </label>
        {feedback('profile')}
        <div className="flex flex-wrap items-center gap-3">
          <button className={primary} disabled={!!pending || !name.trim() || name.trim() === user.fullName}>
            {pending === 'profile' ? 'Đang lưu…' : 'Lưu thay đổi'}
          </button>
          {saved && <span role="status" className="text-emerald-700">Đã lưu hồ sơ.</span>}
        </div>
      </form>
      <form className={panel} id="password" onSubmit={submit}>
        <h2 className={heading}><KeyRound className="h-5 w-5 text-indigo-600" />Đổi mật khẩu</h2>
        <input type="hidden" autoComplete="username" value={user.email} />
        <label className="block">Mật khẩu hiện tại
          <input type="password" autoComplete="current-password" className={field} name="currentPassword" required />
        </label>
        <label className="block">Mật khẩu mới
          <input type="password" autoComplete="new-password" className={field} name="newPassword"
            placeholder="Tối thiểu 8 ký tự" minLength={8} maxLength={100} required />
        </label>
        <label className="block">Xác nhận mật khẩu mới
          <input type="password" autoComplete="new-password" className={field} name="confirmation" required />
        </label>
        <p className="text-slate-600">Sau khi đổi mật khẩu, bạn cần đăng nhập lại trên mọi thiết bị.</p>
        {feedback('password')}
        <button className={primary} disabled={!!pending}>{pending === 'password' ? 'Đang đổi…' : 'Đổi mật khẩu'}</button>
      </form>
    </div>
    <form className={panel} id="sessions" onSubmit={submit}>
      <h2 className={heading}><MonitorSmartphone className="h-5 w-5 text-indigo-600" />Phiên đăng nhập</h2>
      <p>Đăng xuất khỏi tất cả thiết bị, bao gồm cả thiết bị bạn đang dùng.</p>
      {feedback('sessions')}
      {confirmLogout ? <div className="flex flex-wrap items-center gap-4">
        <button disabled={!!pending} className="rounded-lg bg-red-600 px-4 py-2.5 font-semibold text-white">
          {pending === 'sessions' ? 'Đang đăng xuất…' : 'Xác nhận đăng xuất'}
        </button>
        <button type="button" disabled={!!pending} onClick={() => setConfirmLogout(false)}>Hủy</button>
      </div> : <button type="button" disabled={!!pending} onClick={() => setConfirmLogout(true)}
        className="rounded-lg border border-red-200 px-4 py-2.5 font-semibold text-red-700 hover:bg-red-50">
        Đăng xuất mọi thiết bị
      </button>}
    </form>
  </div>;
}
