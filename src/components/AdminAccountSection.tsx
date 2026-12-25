import { FormEvent, useState } from 'react';
import { AdminProfile, call } from '../lib/adminApi';
import { Message, panelClass, PasswordField, PinField, primaryButton, quietButton, Status } from './AdminFields';

/** Settings > My sign-in: the signed-in person's own PIN and password. */
export default function AdminAccountSection({ profile, onProfile }: { profile: AdminProfile; onProfile: (p: AdminProfile) => void }) {
  const [busy, setBusy] = useState(false);
  const [pin, setPin] = useState('');
  const [pinMessage, setPinMessage] = useState<Message>(null);
  const [message, setMessage] = useState<Message>(null);

  const run = async (show: (m: Message) => void, done: string, work: () => Promise<unknown>) => {
    setBusy(true); show(null);
    try { await work(); show({ ok: true, text: done }); return true; }
    catch (e) { show({ ok: false, text: (e as Error).message }); return false; } finally { setBusy(false); }
  };
  const savePin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget, current = new FormData(form).get('current');
    if (pin.length < 6) return setPinMessage({ ok: false, text: 'Enter all 6 digits of the new PIN.' });
    if (await run(setPinMessage, 'PIN saved. This device will ask for it next time you sign in.', () => call('/admin/pin', 'POST', { pin, current }))) {
      form.reset(); setPin(''); onProfile({ ...profile, has_pin: true });
    }
  };
  const removePin = async () => {
    if (await run(setPinMessage, 'PIN removed. Sign in with your password from now on.', () => call('/admin/pin', 'DELETE'))) onProfile({ ...profile, has_pin: false });
  };
  const savePassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form), had = profile.has_pin;
    if (await run(setMessage, `Password changed. Other devices have been signed out.${had ? ' Your PIN was removed, so please set it again.' : ''}`, () => call('/admin/password', 'POST', { current: f.get('current'), next: f.get('next') }))) {
      form.reset(); onProfile({ ...profile, has_pin: false });
    }
  };

  return (
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <form onSubmit={savePin} className={`${panelClass} space-y-5`}>
        <input type="hidden" name="username" autoComplete="username" value={profile.email} readOnly />
        <div>
          <h3 className="font-serif text-2xl">Sign-in PIN</h3>
          <p className="mt-1">{profile.has_pin ? 'Your PIN is on. Enter a new one below to change it.' : 'Set a 6-digit PIN to sign in faster. Your password keeps working too.'}</p>
        </div>
        <PinField label="New PIN" value={pin} onChange={setPin} hint="Avoid easy ones like 123456 or 111111." />
        <PasswordField label="Current password" name="current" autoComplete="current-password" required />
        <div className="flex flex-wrap gap-3">
          <button disabled={busy} className={primaryButton}>{profile.has_pin ? 'Change PIN' : 'Set PIN'}</button>
          {profile.has_pin && <button type="button" disabled={busy} onClick={removePin} className={`${quietButton} min-h-12`}>Remove PIN</button>}
        </div>
        <Status message={pinMessage} />
      </form>
      <form onSubmit={savePassword} className={`${panelClass} space-y-5`}>
        <input type="hidden" name="username" autoComplete="username" value={profile.email} readOnly />
        <div>
          <h3 className="font-serif text-2xl">Password</h3>
          <p className="mt-1">Changing it signs out your other devices and removes your PIN.</p>
        </div>
        <PasswordField label="Current password" name="current" autoComplete="current-password" required />
        <PasswordField label="New password" name="next" autoComplete="new-password" minLength={12} required hint="12 characters or more." />
        <button disabled={busy} className={primaryButton}>Change password</button>
        <Status message={message} />
      </form>
    </div>
  );
}
