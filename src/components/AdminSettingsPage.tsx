import { FormEvent, useEffect, useState } from 'react';
import AdminDashboardPage from './AdminDashboardPage';
import AdminSignIn from './AdminSignIn';
import { AdminProfile, call, toProfile } from '../lib/adminApi';

/** /admin: the sign-in screen, then the dashboard. */
export default function AdminSettingsPage() {
  const [user, setUser] = useState<AdminProfile | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    call('/admin/me').then(r => setUser(toProfile(r.user))).catch(() => setUser(null));
    const signedOut = () => { setUser(null); setError('Your session has ended. Please sign in again.'); };
    window.addEventListener('admin-signed-out', signedOut);
    return () => window.removeEventListener('admin-signed-out', signedOut);
  }, []);

  const signIn = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true); setError('');
    try { setUser(toProfile((await call('/admin/login', 'POST', { email: f.get('email'), password: f.get('password') })).user)); }
    catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  };
  const signOut = async () => { await call('/admin/logout', 'POST').catch(() => {}); setUser(null); };

  if (user === undefined) return <div className="min-h-screen bg-[#0d0806]" />;
  if (!user) return <AdminSignIn onSubmit={signIn} busy={busy} error={error} />;
  return <AdminDashboardPage profile={user} onLogout={signOut} onBack={() => { window.location.href = '/'; }} />;
}
