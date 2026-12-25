// Admin → Users: super admin manages admins + staff; an admin manages staff only.
// The server enforces the same rules (see /api/admin/users in worker/index.ts).
import { useCallback, useEffect, useState } from 'react';
import {
  Loader2, Plus, Save, Trash2, KeyRound, ShieldCheck, Shield, UserRound, X, Power, AlertCircle, Pencil,
} from 'lucide-react';
import { api, ApiError } from '../api';

export type Role = 'super_admin' | 'admin' | 'staff';
export type PageKey = 'dashboard' | 'scan' | 'counter' | 'donations' | 'bookings' | 'sevas' | 'reports';

export const PAGE_LABELS: Record<PageKey, string> = {
  dashboard: 'Dashboard',
  scan: 'Scan QR',
  counter: 'Counter tickets',
  donations: 'Donations',
  bookings: 'Seva Bookings',
  sevas: 'Seva Catalog',
  reports: 'Reports',
};
const ALL_PAGES = Object.keys(PAGE_LABELS) as PageKey[];

export const ROLE_LABELS: Record<Role, string> = { super_admin: 'Super admin', admin: 'Admin', staff: 'Staff' };
const ROLE_STYLE: Record<Role, string> = {
  super_admin: 'bg-sacred-red/10 text-sacred-red border-sacred-red/30',
  admin: 'bg-spiritual-gold/15 text-[#8a6d12] border-spiritual-gold/40',
  staff: 'bg-sky-500/10 text-sky-700 border-sky-500/30',
};

type User = {
  id: number; username: string; name: string; role: Role; is_active: boolean;
  permissions: PageKey[]; created_at?: string; created_by?: string | null;
};

const fieldCls = 'w-full px-3 py-2 rounded-lg text-sm text-warm-cream/90 bg-white border focus:outline-none focus:border-spiritual-gold/50 placeholder-warm-cream/25';
const fieldStyle = { borderColor: 'var(--at-border-input)' } as const;
const panel = { borderColor: 'var(--at-border-dim)', background: 'var(--at-card-bg)' } as const;
const errMsg = (e: unknown, fallback: string) => (e instanceof ApiError ? e.message : fallback);

function PagePicker({ value, onChange, disabled }: { value: PageKey[]; onChange: (v: PageKey[]) => void; disabled?: boolean }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {ALL_PAGES.map(p => {
        const on = value.includes(p);
        return (
          <button
            key={p}
            type="button"
            disabled={disabled}
            aria-pressed={on}
            onClick={() => onChange(on ? value.filter(x => x !== p) : [...value, p])}
            className={`px-2.5 py-1 rounded-full border text-[11px] transition-colors disabled:opacity-60 ${
              on ? 'bg-sacred-red text-white border-sacred-red' : 'text-warm-cream/60 hover:text-warm-cream'
            }`}
            style={on ? undefined : fieldStyle}
          >
            {PAGE_LABELS[p]}
          </button>
        );
      })}
    </div>
  );
}

export default function AdminUsersPanel({ me }: { me: { id: number; role: Role } }) {
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [drafts, setDrafts] = useState<Record<number, { role?: Role; permissions?: PageKey[] }>>({});

  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ username: '', name: '', password: '', role: 'staff' as Role, permissions: ['scan'] as PageKey[] });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<{ users: User[]; manageable_roles: Role[] }>('/api/admin/users');
      setUsers(res.users);
      setRoles(res.manageable_roles);
      setForm(f => ({ ...f, role: res.manageable_roles.includes(f.role) ? f.role : res.manageable_roles[0] ?? 'staff' }));
      setError('');
    } catch (e) {
      setError(errMsg(e, 'Could not load users.'));
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const replace = (u: User) => setUsers(list => list.map(x => (x.id === u.id ? u : x)));
  const flash = (text: string) => { setNotice(text); window.setTimeout(() => setNotice(''), 4000); };

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusyId(-1);
    try {
      const { user } = await api.post<{ user: User }>('/api/admin/users', form);
      setUsers(list => [...list, user]);
      setForm(f => ({ ...f, username: '', name: '', password: '' }));
      setAdding(false);
      flash(`${ROLE_LABELS[user.role]} account "${user.username}" created.`);
    } catch (err) {
      setError(errMsg(err, 'Could not create the account.'));
    } finally {
      setBusyId(null);
    }
  };

  const patch = async (u: User, body: Record<string, unknown>, done?: string) => {
    setError('');
    setBusyId(u.id);
    try {
      const { user } = await api.patch<{ user: User }>(`/api/admin/users/${u.id}`, body);
      replace(user);
      setDrafts(d => { const n = { ...d }; delete n[u.id]; return n; });
      if (done) flash(done);
    } catch (err) {
      setError(errMsg(err, 'Update failed.'));
    } finally {
      setBusyId(null);
    }
  };

  // Rename: display name and / or login username (bookings keep pointing at the same person).
  const [renaming, setRenaming] = useState<{ id: number; name: string; username: string } | null>(null);
  const saveRename = async (u: User) => {
    if (!renaming) return;
    const username = renaming.username.trim().toLowerCase();
    const name = renaming.name.trim();
    const body: Record<string, unknown> = {};
    if (name !== u.name) body.name = name;
    if (username !== u.username) {
      if (!window.confirm(`Change the login username from "${u.username}" to "${username}"?\n\nThey will sign in with the new username from now on. Their password stays the same, and their past bookings and reports move to the new name.`)) return;
      body.username = username;
    }
    if (Object.keys(body).length === 0) { setRenaming(null); return; }
    await patch(u, body, `Saved: ${name || username} (${username}).`);
    setRenaming(r => (r && r.id === u.id ? null : r));
  };

  const resetPassword = (u: User) => {
    const pw = window.prompt(`New password for ${u.username} (at least 10 characters). They will be signed out everywhere.`);
    if (pw == null) return;
    if (pw.length < 10) { setError('Password must be at least 10 characters.'); return; }
    void patch(u, { password: pw }, `Password reset for ${u.username}.`);
  };

  const remove = async (u: User) => {
    if (!window.confirm(`Delete the ${ROLE_LABELS[u.role].toLowerCase()} account "${u.username}"? This cannot be undone.`)) return;
    setError('');
    setBusyId(u.id);
    try {
      await api.del(`/api/admin/users/${u.id}`);
      setUsers(list => list.filter(x => x.id !== u.id));
      flash(`Account "${u.username}" deleted.`);
    } catch (err) {
      setError(errMsg(err, 'Delete failed.'));
    } finally {
      setBusyId(null);
    }
  };

  const canManage = (u: User) => u.id !== me.id && roles.includes(u.role);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[220px]">
          <p className="font-serif text-xl text-warm-cream">Users & access</p>
          <p className="text-xs text-warm-cream/50">
            {me.role === 'super_admin'
              ? 'You can add and remove admins and staff, and choose which pages each one can open.'
              : 'You can add and remove staff accounts and choose which pages each one can open.'}
          </p>
        </div>
        {roles.length > 0 && (
          <button type="button" onClick={() => setAdding(a => !a)} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sacred-red hover:bg-[#8a261e] text-white text-xs font-ui tracking-widest uppercase">
            {adding ? <X size={14} /> : <Plus size={14} />} {adding ? 'Cancel' : 'Add user'}
          </button>
        )}
      </div>

      {notice && <div role="status" className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-800">{notice}</div>}
      {error && <div role="alert" className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-700"><AlertCircle size={14} /> {error}</div>}

      {adding && (
        <form onSubmit={create} className="rounded-2xl border p-4 sm:p-5 space-y-4" style={{ borderColor: 'var(--at-gold-border)', background: 'var(--at-gold-hint)' }}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block">
              <span className="block text-[10px] font-ui tracking-widest uppercase text-warm-cream/60 mb-1">Username / email *</span>
              <input required className={fieldCls} style={fieldStyle} value={form.username} autoComplete="off"
                onChange={e => setForm(f => ({ ...f, username: e.target.value.trim().toLowerCase() }))} placeholder="e.g. counter1" />
            </label>
            <label className="block">
              <span className="block text-[10px] font-ui tracking-widest uppercase text-warm-cream/60 mb-1">Display name</span>
              <input className={fieldCls} style={fieldStyle} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Full name" />
            </label>
            <label className="block">
              <span className="block text-[10px] font-ui tracking-widest uppercase text-warm-cream/60 mb-1">Password * (10+ chars)</span>
              <input required minLength={10} type="password" autoComplete="new-password" className={fieldCls} style={fieldStyle} value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
            </label>
            <label className="block">
              <span className="block text-[10px] font-ui tracking-widest uppercase text-warm-cream/60 mb-1">Role *</span>
              <select className={`${fieldCls} [&>option]:bg-white`} style={fieldStyle} value={form.role}
                onChange={e => {
                  const role = e.target.value as Role;
                  setForm(f => ({ ...f, role, permissions: role === 'admin' ? [...ALL_PAGES] : f.permissions }));
                }}>
                {roles.map(r => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
              </select>
            </label>
          </div>
          <div>
            <span className="block text-[10px] font-ui tracking-widest uppercase text-warm-cream/60 mb-1.5">Pages this account can open *</span>
            <PagePicker value={form.permissions} onChange={permissions => setForm(f => ({ ...f, permissions }))} />
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={busyId === -1 || form.permissions.length === 0} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sacred-red hover:bg-[#8a261e] disabled:opacity-50 text-white text-xs font-ui tracking-widest uppercase">
              {busyId === -1 ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Create account
            </button>
          </div>
        </form>
      )}

      <div className="rounded-2xl border overflow-hidden" style={panel}>
        {loading ? (
          <div className="py-12 flex justify-center"><Loader2 className="animate-spin text-warm-cream/40" /></div>
        ) : (
          <ul className="divide-y" style={{ borderColor: 'var(--at-border)' }}>
            {users.map(u => {
              const manage = canManage(u);
              const d = drafts[u.id] ?? {};
              const perms = d.permissions ?? u.permissions;
              const role = d.role ?? u.role;
              const dirty = d.permissions !== undefined || d.role !== undefined;
              const RoleIcon = u.role === 'super_admin' ? ShieldCheck : u.role === 'admin' ? Shield : UserRound;
              return (
                <li key={u.id} className={`p-4 sm:px-5 grid gap-3 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1.6fr)_auto] lg:items-center ${u.is_active ? '' : 'opacity-60'}`} style={{ borderColor: 'var(--at-border)' }}>
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`w-10 h-10 shrink-0 grid place-items-center rounded-xl border ${ROLE_STYLE[u.role]}`}><RoleIcon size={18} /></span>
                    <div className="min-w-0">
                      <p className="text-sm text-warm-cream truncate">
                        {u.name} {u.id === me.id && <span className="text-[10px] text-warm-cream/40">(you)</span>}
                      </p>
                      <p className="text-xs text-warm-cream/50 truncate">{u.username}</p>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1">
                        {manage && roles.length > 1 ? (
                          <select aria-label={`Role for ${u.username}`} value={role}
                            onChange={e => setDrafts(x => ({ ...x, [u.id]: { ...x[u.id], role: e.target.value as Role } }))}
                            className="px-2 py-0.5 rounded-full border text-[10px] uppercase tracking-wider bg-white text-warm-cream" style={fieldStyle}>
                            {roles.map(r => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                          </select>
                        ) : (
                          <span className={`px-2 py-0.5 rounded-full border text-[10px] uppercase tracking-wider ${ROLE_STYLE[u.role]}`}>{ROLE_LABELS[u.role]}</span>
                        )}
                        {!u.is_active && <span className="px-2 py-0.5 rounded-full border border-stone-300 text-[10px] uppercase tracking-wider text-warm-cream/60">Disabled</span>}
                      </div>
                    </div>
                  </div>

                  <div>
                    {u.role === 'super_admin' ? (
                      <p className="text-xs text-warm-cream/50">Full access to every page, all accounts, and deleting bookings.</p>
                    ) : (
                      <PagePicker value={perms} disabled={!manage} onChange={permissions => setDrafts(x => ({ ...x, [u.id]: { ...x[u.id], permissions } }))} />
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 lg:justify-end">
                    {manage ? (
                      busyId === u.id ? <Loader2 size={16} className="animate-spin text-warm-cream/50" /> : (
                        <>
                          <button type="button" disabled={!dirty || perms.length === 0} onClick={() => void patch(u, { ...(d.role ? { role: d.role } : {}), ...(d.permissions ? { permissions: d.permissions } : {}) }, `Access updated for ${u.username}.`)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-spiritual-gold/40 text-[#8a6d12] text-xs disabled:opacity-30">
                            <Save size={13} /> Save
                          </button>
                          <button type="button" title={u.is_active ? 'Disable account' : 'Enable account'} aria-label={u.is_active ? `Disable ${u.username}` : `Enable ${u.username}`}
                            onClick={() => void patch(u, { is_active: !u.is_active }, `${u.username} ${u.is_active ? 'disabled' : 'enabled'}.`)}
                            className="p-1.5 rounded-lg border text-warm-cream/60 hover:text-warm-cream" style={fieldStyle}><Power size={14} /></button>
                          <button type="button" title="Rename" aria-label={`Rename ${u.username}`}
                            onClick={() => setRenaming(r => (r?.id === u.id ? null : { id: u.id, name: u.name, username: u.username }))}
                            className={`p-1.5 rounded-lg border hover:text-warm-cream ${renaming?.id === u.id ? 'border-sacred-red text-sacred-red' : 'text-warm-cream/60'}`}
                            style={renaming?.id === u.id ? undefined : fieldStyle}><Pencil size={14} /></button>
                          <button type="button" title="Reset password" aria-label={`Reset password for ${u.username}`} onClick={() => resetPassword(u)}
                            className="p-1.5 rounded-lg border text-warm-cream/60 hover:text-warm-cream" style={fieldStyle}><KeyRound size={14} /></button>
                          <button type="button" title="Delete account" aria-label={`Delete ${u.username}`} onClick={() => void remove(u)}
                            className="p-1.5 rounded-lg border border-red-500/30 text-red-700 hover:bg-red-500/10"><Trash2 size={14} /></button>
                        </>
                      )
                    ) : (
                      <span className="text-[11px] text-warm-cream/35">{u.id === me.id ? 'Change your password under Account' : 'Managed by super admin'}</span>
                    )}
                  </div>

                  {manage && renaming?.id === u.id && (
                    <form onSubmit={e => { e.preventDefault(); void saveRename(u); }}
                      className="lg:col-span-3 rounded-xl border p-3 sm:p-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
                      style={{ borderColor: 'var(--at-gold-border)', background: 'var(--at-gold-hint)' }}>
                      <label className="block">
                        <span className="block text-[10px] font-ui tracking-widest uppercase text-warm-cream/60 mb-1">Display name</span>
                        <input autoFocus className={fieldCls} style={fieldStyle} value={renaming.name} maxLength={80}
                          onChange={e => setRenaming(r => r && { ...r, name: e.target.value })} placeholder="Full name" />
                      </label>
                      <label className="block">
                        <span className="block text-[10px] font-ui tracking-widest uppercase text-warm-cream/60 mb-1">Username / email (used to sign in)</span>
                        <input className={fieldCls} style={fieldStyle} value={renaming.username} maxLength={64} autoComplete="off"
                          onChange={e => setRenaming(r => r && { ...r, username: e.target.value.trim().toLowerCase() })} />
                      </label>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setRenaming(null)}
                          className="px-3 py-2 rounded-lg border text-xs text-warm-cream/70" style={fieldStyle}>Cancel</button>
                        <button type="submit" disabled={busyId === u.id || renaming.username.trim().length < 3}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-sacred-red hover:bg-[#8a261e] text-white text-xs disabled:opacity-50">
                          {busyId === u.id ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />} Save name
                        </button>
                      </div>
                      {renaming.username.trim().toLowerCase() !== u.username && (
                        <p className="sm:col-span-3 text-[11px] text-amber-800">
                          The login changes to <b>{renaming.username.trim().toLowerCase() || '…'}</b>. Their password stays the same, and past bookings and staff reports move to the new username.
                        </p>
                      )}
                    </form>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
