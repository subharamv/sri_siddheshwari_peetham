// Admin layout.
//   Desktop / tablet (md+): left sidebar that collapses to icons; the choice is remembered in this
//           browser. Tablets (< 1280px wide) start collapsed so forms get the full width.
//   Mobile: slim top bar + bottom bar with the main pages, Scan QR as a floating centre button,
//           and "More", which opens an icon grid above the bar for the remaining pages.
import React, { useEffect, useState } from 'react';
import { Download, LogOut, PanelLeftClose, PanelLeftOpen, Grid2x2, X } from 'lucide-react';
import { isStandalone, useInstallPrompt } from '../pwa';
import BrandLogo from '../components/BrandLogo';

export type NavItem<K extends string> = { key: K; label: string; icon: React.ReactNode };

const SIDEBAR_KEY = 'lp-admin-sidebar';
const readCollapsed = () => {
  let saved: string | null = null;
  try { saved = localStorage.getItem(SIDEBAR_KEY); } catch { /* storage blocked */ }
  if (saved) return saved === 'collapsed';
  return window.innerWidth < 1280; // tablet: icon rail by default
};

export default function AdminShell<K extends string>({
  nav, section, onNavigate, scanKey, primaryKeys, subtitle, onLogout, children,
}: {
  nav: NavItem<K>[];
  section: K;
  onNavigate: (k: K) => void;
  /** Page shown as the floating button on mobile (if the user can open it). */
  scanKey: K;
  /** Pages shown in the mobile bottom bar, in order of preference; the rest go under "More". */
  primaryKeys: K[];
  subtitle: string;
  onLogout: () => void;
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [moreOpen, setMoreOpen] = useState(false);
  const { canInstall, install } = useInstallPrompt();
  const showInstall = canInstall && !isStandalone();

  const toggleCollapsed = () => setCollapsed(c => {
    try { localStorage.setItem(SIDEBAR_KEY, c ? 'expanded' : 'collapsed'); } catch { /* storage blocked */ }
    return !c;
  });

  useEffect(() => {
    if (!moreOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMoreOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [moreOpen]);

  const go = (k: K) => { onNavigate(k); setMoreOpen(false); window.scrollTo({ top: 0 }); };

  // Mobile: scan in the middle, up to 3 main pages around it, the rest in "More".
  const scan = nav.find(n => n.key === scanKey);
  const others = nav.filter(n => n.key !== scanKey);
  const primary = [
    ...primaryKeys.map(k => others.find(n => n.key === k)).filter((n): n is NavItem<K> => !!n),
    ...others.filter(n => !primaryKeys.includes(n.key)),
  ].slice(0, scan ? 3 : 4);
  const more = others.filter(n => !primary.includes(n));
  const moreActive = more.some(n => n.key === section);
  const left = primary.slice(0, 2);
  const right = primary.slice(2);

  const tab = (n: NavItem<K>) => (
    <button key={n.key} type="button" onClick={() => go(n.key)} aria-current={section === n.key ? 'page' : undefined}
      className={`flex-1 min-w-0 flex flex-col items-center gap-1 pt-2.5 pb-2 text-[10px] ${section === n.key ? 'text-sacred-red' : 'text-warm-cream/55'}`}>
      {n.icon}<span className="truncate max-w-full px-1">{n.label}</span>
    </button>
  );

  const sideW = collapsed ? 'md:w-[72px]' : 'md:w-60';
  const mainPad = collapsed ? 'md:pl-[72px]' : 'md:pl-60';

  return (
    <div className="min-h-screen" style={{ background: 'var(--at-bg)' }}>
      {/* ── Desktop sidebar ─────────────────────────────────────────────── */}
      <aside className={`hidden md:flex fixed inset-y-0 left-0 z-40 flex-col border-r transition-[width] duration-200 ${sideW}`}
        style={{ background: 'var(--at-header-bg)', borderColor: 'var(--at-border)', paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className={`h-16 flex items-center gap-3 border-b ${collapsed ? 'justify-center px-2' : 'px-4'}`} style={{ borderColor: 'var(--at-border)' }}>
          <BrandLogo className="w-10 h-10" />
          {!collapsed && (
            <div className="min-w-0">
              <p className="font-serif text-warm-cream leading-tight truncate">Sri Lalitha Peetam</p>
              <p className="font-ui text-[9px] tracking-[0.2em] uppercase text-warm-cream/40 truncate">{subtitle}</p>
            </div>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto p-2 space-y-1" aria-label="Admin">
          {nav.map(n => {
            const active = section === n.key;
            return (
              <button key={n.key} type="button" onClick={() => go(n.key)} title={collapsed ? n.label : undefined} aria-current={active ? 'page' : undefined}
                className={`w-full flex items-center gap-3 rounded-lg text-sm transition-colors ${collapsed ? 'justify-center h-12' : 'px-3 h-11'} ${active ? 'text-sacred-red font-medium' : 'text-warm-cream/60 hover:text-warm-cream hover:bg-black/[0.03]'}`}
                style={active ? { background: 'var(--at-nav-active)' } : undefined}>
                <span className="shrink-0">{n.icon}</span>
                {!collapsed && <span className="truncate">{n.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="p-2 border-t space-y-1" style={{ borderColor: 'var(--at-border)' }}>
          {[
            ...(showInstall ? [{ label: 'Install app', icon: <Download size={18} />, onClick: () => { void install(); }, cls: 'text-sacred-red hover:text-sacred-red' }] : []),
            { label: 'Sign out', icon: <LogOut size={18} />, onClick: onLogout, cls: 'hover:text-red-600' },
            { label: collapsed ? 'Expand sidebar' : 'Collapse sidebar', icon: collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />, onClick: toggleCollapsed, cls: 'hover:text-warm-cream' },
          ].map(b => (
            <button key={b.label} type="button" onClick={b.onClick} title={collapsed ? b.label : undefined} aria-label={b.label}
              className={`w-full flex items-center gap-3 rounded-lg text-sm text-warm-cream/50 ${b.cls} ${collapsed ? 'justify-center h-11' : 'px-3 h-11'}`}>
              <span className="shrink-0">{b.icon}</span>{!collapsed && <span className="truncate">{b.label}</span>}
            </button>
          ))}
        </div>
      </aside>

      {/* ── Mobile top bar ──────────────────────────────────────────────── */}
      <header className="md:hidden sticky top-0 z-30 border-b backdrop-blur" style={{ background: 'var(--at-header-bg)', borderColor: 'var(--at-border)', paddingTop: 'env(safe-area-inset-top)' }}>
        <div className="px-4 h-14 flex items-center gap-3">
          <BrandLogo className="w-9 h-9" />
          <div className="min-w-0 flex-1">
            <p className="font-serif text-warm-cream leading-tight truncate">Sri Lalitha Peetam</p>
            <p className="font-ui text-[9px] tracking-[0.2em] uppercase text-warm-cream/40 truncate">{subtitle}</p>
          </div>
          {showInstall && (
            <button type="button" onClick={() => { void install(); }}
              className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-sacred-red px-3 py-1.5 text-xs font-semibold text-white">
              <Download size={14} /> Install
            </button>
          )}
        </div>
      </header>

      {/* --admin-side: sidebar width, so fixed bars (bulk actions) can centre over the content. */}
      <div className={`transition-[padding] duration-200 ${mainPad}`}
        style={{ '--admin-side': collapsed ? '72px' : '240px' } as React.CSSProperties}>{children}</div>

      {/* ── Mobile "More" grid (opens above the bar) ───────────────────── */}
      {moreOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-black/30" onClick={() => setMoreOpen(false)} aria-hidden />
      )}
      <div role="dialog" aria-modal="true" aria-label="More pages" hidden={!moreOpen}
        className="md:hidden fixed left-3 right-3 z-50 rounded-2xl border shadow-2xl p-3"
        style={{ bottom: 'calc(76px + env(safe-area-inset-bottom))', background: 'var(--at-bg)', borderColor: 'var(--at-border-dim)' }}>
        <div className="grid grid-cols-4 gap-1">
          {more.map(n => (
            <button key={n.key} type="button" onClick={() => go(n.key)}
              className={`flex flex-col items-center gap-1.5 rounded-xl py-3 text-[11px] ${section === n.key ? 'text-sacred-red' : 'text-warm-cream/70'}`}
              style={section === n.key ? { background: 'var(--at-nav-active)' } : undefined}>
              <span className="w-10 h-10 grid place-items-center rounded-xl border" style={{ borderColor: 'var(--at-border-input)' }}>{n.icon}</span>
              <span className="text-center leading-tight">{n.label}</span>
            </button>
          ))}
          <button type="button" onClick={() => { setMoreOpen(false); onLogout(); }} className="flex flex-col items-center gap-1.5 rounded-xl py-3 text-[11px] text-red-700">
            <span className="w-10 h-10 grid place-items-center rounded-xl border border-red-500/30"><LogOut size={18} /></span>
            <span>Sign out</span>
          </button>
        </div>
      </div>

      {/* ── Mobile bottom bar ───────────────────────────────────────────── */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t backdrop-blur-lg" aria-label="Admin"
        style={{ background: 'var(--at-header-bg)', borderColor: 'var(--at-border)' }}>
        <div className="flex items-stretch">
          {left.map(tab)}
          {scan && (
            <div className="flex-1 flex flex-col items-center">
              <button type="button" onClick={() => go(scan.key)} aria-label={scan.label} aria-current={section === scan.key ? 'page' : undefined}
                className={`-mt-6 w-14 h-14 grid place-items-center rounded-full text-white shadow-lg shadow-sacred-red/30 ring-4 ${section === scan.key ? 'bg-[#8a261e]' : 'bg-sacred-red'}`}
                style={{ ['--tw-ring-color' as string]: 'var(--at-bg)' }}>
                {scan.icon}
              </button>
              <span className={`mt-0.5 text-[10px] ${section === scan.key ? 'text-sacred-red' : 'text-warm-cream/55'}`}>{scan.label}</span>
            </div>
          )}
          {right.map(tab)}
          <button type="button" onClick={() => setMoreOpen(o => !o)} aria-expanded={moreOpen} aria-label="More pages"
            className={`flex-1 min-w-0 flex flex-col items-center gap-1 pt-2.5 pb-2 text-[10px] ${moreOpen || moreActive ? 'text-sacred-red' : 'text-warm-cream/55'}`}>
            {moreOpen ? <X size={18} /> : <Grid2x2 size={18} />}<span>More</span>
          </button>
        </div>
        <div className="h-[env(safe-area-inset-bottom)]" />
      </nav>
    </div>
  );
}
