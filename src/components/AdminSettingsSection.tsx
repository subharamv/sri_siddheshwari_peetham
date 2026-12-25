import { useState } from 'react';
import { KeyRound, Palette, Users } from 'lucide-react';
import { AdminProfile, can } from '../lib/adminApi';
import AdminAccountSection from './AdminAccountSection';
import AdminThemeSection from './AdminThemeSection';
import AdminUsersSection from './AdminUsersSection';

const TABS = [
  { id: 'theme', label: 'Homepage theme', icon: Palette },
  { id: 'account', label: 'My sign-in', icon: KeyRound },
  { id: 'users', label: 'Users', icon: Users },
] as const;

/** Settings: homepage theme, own sign-in and user accounts on one page. */
export default function AdminSettingsSection({ profile, onProfile }: { profile: AdminProfile; onProfile: (p: AdminProfile) => void }) {
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>(can(profile, 'theme') ? 'theme' : 'account');
  return (
    <div className="admin-settings space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-warm-cream">Settings</h2>
        <p className="mt-0.5 font-ui text-xs uppercase tracking-widest text-warm-cream/50">Homepage, sign-in and users</p>
      </div>
      <div role="group" aria-label="Settings sections" className="flex gap-1 overflow-x-auto border-b border-warm-cream/20">
        {TABS.filter(t => t.id === 'account' || (t.id === 'theme' ? can(profile, 'theme') : profile.user_role === 'super_admin')).map(({ id, label, icon: Icon }) => (
          <button key={id} aria-pressed={tab === id} onClick={() => setTab(id)}
            className={`-mb-px flex min-h-12 shrink-0 items-center gap-2 border-b-3 px-3 font-semibold focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-spiritual-gold sm:px-5 ${tab === id ? 'border-[var(--at-accent)] text-[var(--at-accent)]' : 'border-transparent text-warm-cream hover:bg-warm-cream/5'}`}>
            <Icon size={18} aria-hidden="true" className="hidden sm:block" />{label}
          </button>
        ))}
      </div>
      {/* The theme tab stays loaded, so unsaved slides are not lost when looking at another tab */}
      {can(profile, 'theme') && <div hidden={tab !== 'theme'}><AdminThemeSection /></div>}
      {tab === 'account' && <AdminAccountSection profile={profile} onProfile={onProfile} />}
      {tab === 'users' && <AdminUsersSection profile={profile} onProfile={onProfile} />}
    </div>
  );
}
