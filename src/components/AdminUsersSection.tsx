import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { LoaderCircle, Pencil, Trash2, UserPlus, X } from 'lucide-react';
import { AdminProfile, AdminUser, call, getUsers, PAGES, Role, ROLE_NAMES, roleOf } from '../lib/adminApi';
import { Field, fieldClass, Message, panelClass, PasswordField, PinField, primaryButton, quietButton, Status } from './AdminFields';

const ROLES: { id: Role; note: string }[] = [
  { id: 'staff', note: 'Only the pages you choose.' },
  { id: 'admin', note: 'Every page, but not users.' },
  { id: 'super_admin', note: 'Every page, and manages users.' },
];
const ALL = PAGES.map(p => p.id);
const access = (u: AdminUser) => roleOf(u) !== 'staff' ? 'All pages' : PAGES.filter(p => u.pages.includes(p.id)).map(p => p.label).join(', ') || 'No pages yet';

/** Settings > Users: the list of admin accounts, with a form that opens for adding or editing one. */
export default function AdminUsersSection({ profile, onProfile }: { profile: AdminProfile; onProfile: (p: AdminProfile) => void }) {
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [editing, setEditing] = useState<AdminUser | 'new' | null>(null);
  const [message, setMessage] = useState<Message>(null);
  const load = useCallback(async () => setUsers(await getUsers()), []);
  useEffect(() => { void load(); }, [load]);

  const remove = async (u: AdminUser) => {
    if (!confirm(`Delete ${u.name || u.email}? They will be signed out and cannot sign in again.`)) return;
    try { await call(`/admin/users/${u.id}`, 'DELETE'); setMessage({ ok: true, text: `${u.name || u.email} was deleted.` }); await load(); }
    catch (e) { setMessage({ ok: false, text: (e as Error).message }); }
  };

  return (
    <section className={panelClass}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-serif text-2xl">Users</h3>
          <p className="mt-1">People who can sign in to this dashboard.</p>
        </div>
        <button onClick={() => { setMessage(null); setEditing('new'); }} className={primaryButton}><UserPlus size={18} aria-hidden="true" />Add new user</button>
      </div>
      <Status message={message} />
      {!users ? <LoaderCircle aria-label="Loading" className="mx-auto my-10 animate-spin" /> : (
        <ul className="mt-5 divide-y divide-warm-cream/15 border-t border-warm-cream/15">
          {users.map(u => {
            const me = u.id === profile.id;
            return (
              <li key={u.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4">
                <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--at-nav-active)] font-bold text-[var(--at-accent)]">{(u.name || u.email)[0].toUpperCase()}</span>
                <div className="min-w-0 flex-1 basis-52">
                  <p className="truncate font-semibold">{u.name || u.email}{me && ' (you)'}</p>
                  <p className="truncate text-sm text-warm-cream/75">{u.email}</p>
                  <p className="mt-0.5 text-sm">Can open: {access(u)}</p>
                </div>
                <p className="basis-44 text-sm"><b>{ROLE_NAMES[roleOf(u)]}</b><br />{u.has_pin ? 'Password and PIN' : 'Password only'}</p>
                <p className="hidden basis-32 text-sm lg:block">Added {new Date(u.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                <div className="flex gap-2">
                  <button onClick={() => { setMessage(null); setEditing(u); }} aria-label={`Edit ${u.name || u.email}`} className={quietButton}><Pencil size={16} aria-hidden="true" />Edit</button>
                  <button disabled={me} onClick={() => remove(u)} aria-label={`Delete ${u.name || u.email}`} title={me ? 'You cannot delete your own account' : undefined} className={quietButton}><Trash2 size={16} aria-hidden="true" />Delete</button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {editing && <UserForm user={editing === 'new' ? null : editing} isMe={editing !== 'new' && editing.id === profile.id} onClose={() => setEditing(null)}
        onSaved={(text, name) => { if (editing !== 'new' && editing.id === profile.id) onProfile({ ...profile, name }); setEditing(null); setMessage({ ok: true, text }); void load(); }} />}
    </section>
  );
}

function UserForm({ user, isMe, onClose, onSaved }: { user: AdminUser | null; isMe: boolean; onClose: () => void; onSaved: (text: string, name: string) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [role, setRole] = useState<Role>(user ? roleOf(user) : 'staff');
  const [pages, setPages] = useState<string[]>(user && roleOf(user) === 'staff' ? user.pages : []);
  const [pin, setPin] = useState('');
  const [removePin, setRemovePin] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Message>(null);
  useEffect(() => { const d = dialog.current; d?.showModal(); return () => d?.close(); }, []);

  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget), name = String(f.get('name')).trim();
    if (pin && pin.length < 6) return setMessage({ ok: false, text: 'Enter all 6 digits of the PIN, or leave it empty.' });
    if (role === 'staff' && !pages.length) return setMessage({ ok: false, text: 'Choose at least one page this person can open.' });
    setBusy(true); setMessage(null);
    try {
      const data = { name, role: role === 'super_admin' ? role : 'admin', pages: role === 'staff' ? pages : ALL, ...(f.get('password') && { password: f.get('password') }), ...(pin && { pin }) };
      if (user) await call(`/admin/users/${user.id}`, 'PATCH', { ...data, ...(removePin && !pin && { removePin }) });
      else await call('/admin/users', 'POST', { ...data, email: f.get('email') });
      onSaved(user ? `${name} was updated.` : `${name} was added and can sign in now.`, name);
    } catch (err) { setMessage({ ok: false, text: (err as Error).message }); setBusy(false); }
  };

  return (
    <dialog ref={dialog} onCancel={e => { e.preventDefault(); if (!busy) onClose(); }} aria-labelledby="user-form-title"
      className="m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-xl overflow-y-auto rounded-2xl border border-warm-cream/25 bg-[var(--at-dialog)] p-0 text-warm-cream backdrop:bg-black/70">
      <form onSubmit={save} aria-busy={busy} className="space-y-5 p-5 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <h3 id="user-form-title" className="font-serif text-2xl">{user ? `Edit ${user.name || user.email}` : 'Add new user'}</h3>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 -mt-1 flex h-11 w-11 items-center justify-center rounded-lg hover:bg-warm-cream/10 focus-visible:outline-2 focus-visible:outline-spiritual-gold"><X size={20} aria-hidden="true" /></button>
        </div>
        <Field label="Full name">{id => <input id={id} name="name" defaultValue={user?.name} maxLength={120} required autoComplete="off" className={fieldClass} />}</Field>
        {!user && <Field label="Email" hint="They will use this to sign in.">{(id, hint) => <input id={id} name="email" type="email" maxLength={200} required autoComplete="off" aria-describedby={hint} className={fieldClass} />}</Field>}
        {!isMe && <>
          <fieldset>
            <legend className="mb-1.5 font-semibold">Role</legend>
            <div className="grid gap-3 sm:grid-cols-3">
              {ROLES.map(r => (
                <label key={r.id} className={`flex cursor-pointer gap-3 rounded-lg border p-4 focus-within:outline-2 focus-within:outline-spiritual-gold ${role === r.id ? 'border-[var(--at-accent)] bg-[var(--at-nav-active)]' : 'border-warm-cream/30'}`}>
                  <input type="radio" name="role" checked={role === r.id} onChange={() => setRole(r.id)} className="mt-0.5 h-5 w-5 shrink-0 accent-[#A02D23]" />
                  <span><b className="block">{ROLE_NAMES[r.id]}</b><span className="text-sm">{r.note}</span></span>
                </label>
              ))}
            </div>
          </fieldset>
          {role === 'staff' && (
            <fieldset>
              <legend className="mb-1.5 font-semibold">Pages this person can open</legend>
              <div className="rounded-lg border border-warm-cream/30">
                <label className="flex min-h-12 cursor-pointer items-center gap-3 border-b border-warm-cream/20 px-4 font-semibold">
                  <input type="checkbox" checked={pages.length === PAGES.length} onChange={e => setPages(e.target.checked ? ALL : [])} className="h-5 w-5 accent-[#A02D23]" />All pages
                </label>
                <div className="grid gap-x-4 p-2 sm:grid-cols-2">
                  {PAGES.map(p => (
                    <label key={p.id} className="flex cursor-pointer gap-3 rounded-lg px-2 py-2.5 hover:bg-warm-cream/5">
                      <input type="checkbox" checked={pages.includes(p.id)} onChange={e => setPages(e.target.checked ? [...pages, p.id] : pages.filter(x => x !== p.id))} className="mt-0.5 h-5 w-5 shrink-0 accent-[#A02D23]" />
                      <span><b className="block font-semibold">{p.label}</b><span className="text-sm text-warm-cream/75">{p.note}</span></span>
                    </label>
                  ))}
                </div>
              </div>
            </fieldset>
          )}
          <PasswordField label={user ? 'New password (optional)' : 'Password'} name="password" autoComplete="new-password" minLength={12} maxLength={200} required={!user}
            hint={user ? 'Leave empty to keep the current one. A new password signs them out and removes their PIN.' : '12 characters or more.'} />
          <PinField label={user?.has_pin ? 'New PIN (optional)' : 'PIN (optional)'} value={pin} onChange={setPin} hint="6 digits. They can also set or change it themselves in Settings." />
          {user?.has_pin && !pin && <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold"><input type="checkbox" checked={removePin} onChange={e => setRemovePin(e.target.checked)} className="h-5 w-5 accent-[#A02D23]" />Remove their PIN</label>}
        </>}
        {isMe && <p>Change your own PIN and password in the My sign-in tab.</p>}
        <Status message={message} />
        <div className="flex flex-wrap justify-end gap-3 border-t border-warm-cream/15 pt-5">
          <button type="button" onClick={onClose} disabled={busy} className={`${quietButton} min-h-12`}>Cancel</button>
          <button disabled={busy} className={primaryButton}>{busy ? 'Saving…' : user ? 'Save changes' : 'Add user'}</button>
        </div>
      </form>
    </dialog>
  );
}
