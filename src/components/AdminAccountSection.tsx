import { FormEvent, useState } from 'react';
import { AdminProfile, call } from '../lib/adminApi';
import { Message, panelClass, PasswordField, PinField, primaryButton, quietButton, Status } from './AdminFields';

/** Settings > My sign-in: the signed-in person's own PIN and password. */
export default function AdminAccountSection({ profile, onProfile }: { profile: AdminProfile; onProfile: (p: AdminProfile) => void }) {
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<'pin' | 'password' | null>(null); // the forms stay closed until asked for
  const [pin, setPin] = useState('');
  const [pinMessage, setPinMessage] = useState<Message>(null);
  const [message, setMessage] = useState<Message>(null);

  const show = (form: typeof open) => { setOpen(form); setPin(''); setPinMessage(null); setMessage(null); };
  const run = async (tell: (m: Message) => void, done: string, work: () => Promise<unknown>) => {
    setBusy(true); tell(null);
    try { await work(); tell({ ok: true, text: done }); return true; }
    catch (e) { tell({ ok: false, text: (e as Error).message }); return false; } finally { setBusy(false); }
  };
  const savePin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const current = new FormData(e.currentTarget).get('current');
    if (pin.length < 6) return setPinMessage({ ok: false, text: 'Enter all 6 digits of the new PIN.' });
    if (await run(setPinMessage, 'PIN saved. This device will ask for it next time you sign in.', () => call('/admin/pin', 'POST', { pin, current }))) {
      setOpen(null); setPin(''); onProfile({ ...profile, has_pin: true });
    }
  };
  const removePin = async () => {
    if (await run(setPinMessage, 'PIN removed. Sign in with your password from now on.', () => call('/admin/pin', 'DELETE'))) onProfile({ ...profile, has_pin: false });
  };
  const savePassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget), had = profile.has_pin;
    if (await run(setMessage, `Password changed. Other devices have been signed out.${had ? ' Your PIN was removed, so please set it again.' : ''}`, () => call('/admin/password', 'POST', { current: f.get('current'), next: f.get('next') }))) {
      setOpen(null); onProfile({ ...profile, has_pin: false });
    }
  };

  const cancel = (close: () => void) => <button type="button" disabled={busy} onClick={close} className={`${quietButton} min-h-12`}>Cancel</button>;
  return (
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <section className={panelClass}>
        <h3 className="font-serif text-2xl">Sign-in PIN</h3>
        <p className="mt-1">{profile.has_pin ? 'Your PIN is on.' : 'Set a 6-digit PIN to sign in faster. Your password keeps working too.'}</p>
        {open === 'pin' ? (
          <form onSubmit={savePin} className="mt-5 space-y-5">
            <input type="hidden" name="username" autoComplete="username" value={profile.email} readOnly />
            <PinField label="New PIN" value={pin} onChange={setPin} autoFocus hint="Avoid easy ones like 123456 or 111111." />
            <PasswordField label="Current password" name="current" autoComplete="current-password" required />
            <div className="flex flex-wrap gap-3">
              <button disabled={busy} className={primaryButton}>{busy ? 'Saving…' : 'Save PIN'}</button>
              {cancel(() => show(null))}
            </div>
          </form>
        ) : (
          <div className="mt-5 flex flex-wrap gap-3">
            <button onClick={() => show('pin')} disabled={busy} className={primaryButton}>{profile.has_pin ? 'Change PIN' : 'Set PIN'}</button>
            {profile.has_pin && <button onClick={removePin} disabled={busy} className={`${quietButton} min-h-12`}>Remove PIN</button>}
          </div>
        )}
        <Status message={pinMessage} />
      </section>
      <section className={panelClass}>
        <h3 className="font-serif text-2xl">Password</h3>
        <p className="mt-1">{open === 'password' ? 'Changing it signs out your other devices and removes your PIN.' : 'Your password is set.'}</p>
        {open === 'password' ? (
          <form onSubmit={savePassword} className="mt-5 space-y-5">
            <input type="hidden" name="username" autoComplete="username" value={profile.email} readOnly />
            <PasswordField label="Current password" name="current" autoComplete="current-password" autoFocus required />
            <PasswordField label="New password" name="next" autoComplete="new-password" minLength={12} required hint="12 characters or more." />
            <div className="flex flex-wrap gap-3">
              <button disabled={busy} className={primaryButton}>{busy ? 'Saving…' : 'Save password'}</button>
              {cancel(() => show(null))}
            </div>
          </form>
        ) : <button onClick={() => show('password')} disabled={busy} className={`${primaryButton} mt-5`}>Change password</button>}
        <Status message={message} />
      </section>
    </div>
  );
}
