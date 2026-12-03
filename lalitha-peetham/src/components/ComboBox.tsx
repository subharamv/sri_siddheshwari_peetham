// Search-and-select box: type to filter the list, pick with mouse or keyboard, and (optionally) add a value
// that is not in the list yet. Used for Category / God in the admin and for the God filter on the Sevas page.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Pencil, Plus, Search, Trash2, X } from 'lucide-react';

export type ComboOption = string | { value: string; label?: string; hint?: string };
const norm = (o: ComboOption) => (typeof o === 'string' ? { value: o, label: o, hint: '' } : { value: o.value, label: o.label ?? o.value, hint: o.hint ?? '' });

export default function ComboBox({
  value, onChange, options, placeholder = 'Search or select…', allowNew = true, newLabel = 'Add', format, disabled, emptyText = 'Nothing found', ariaLabel, className = '', variant = 'admin', onEdit, onDelete,
}: {
  value: string;
  onChange: (v: string) => void;
  options: ComboOption[];
  placeholder?: string;
  /** Lets the user type a value that is not in the list. */
  allowNew?: boolean;
  newLabel?: string;
  /** Tidies a newly typed value (e.g. Title Case) before it is used. */
  format?: (v: string) => string;
  disabled?: boolean;
  emptyText?: string;
  ariaLabel?: string;
  className?: string;
  /** admin: the admin theme; site: the public website look. */
  variant?: 'admin' | 'site';
  /** Shows a pencil on each option (rename it everywhere it is used). */
  onEdit?: (value: string) => void;
  /** Shows a bin on each option (remove it from the catalog). */
  onDelete?: (value: string) => void;
}) {
  const site = variant === 'site';
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [hi, setHi] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const list = useMemo(() => options.map(norm), [options]);
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return t ? list.filter(o => `${o.label} ${o.hint}`.toLowerCase().includes(t)) : list;
  }, [list, q]);
  const typed = q.trim();
  const canAdd = allowNew && typed.length > 0 && !list.some(o => o.label.toLowerCase() === typed.toLowerCase());
  const rows = [...shown.map(o => ({ kind: 'opt' as const, ...o })), ...(canAdd ? [{ kind: 'new' as const, value: format ? format(typed) : typed, label: '', hint: '' }] : [])];

  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', away);
    return () => document.removeEventListener('mousedown', away);
  }, [open]);
  useEffect(() => { setHi(0); }, [q, open]);

  const pick = (v: string) => { onChange(v); setOpen(false); setQ(''); };
  const display = list.find(o => o.value === value)?.label ?? value;

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setHi(h => Math.min(h + 1, rows.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHi(h => Math.max(h - 1, 0)); }
    else if (e.key === 'Enter') { if (open && rows[hi]) { e.preventDefault(); pick(rows[hi].value); } }
    else if (e.key === 'Escape') { setOpen(false); }
  };

  const text = site ? 'text-ink' : 'text-warm-cream/90';
  const muted = site ? 'text-stone-400' : 'text-warm-cream/40';
  const box = site
    ? 'rounded-xl border-stone-300 px-3.5 py-2.5 shadow-sm focus-within:border-sacred-red/60 focus-within:ring-4 focus-within:ring-sacred-red/10'
    : 'rounded-lg px-3 py-2 focus-within:border-spiritual-gold/60';

  return (
    <div ref={root} className={`relative ${className}`}>
      <div className={`flex items-center gap-2 border bg-white text-sm ${box} ${disabled ? 'opacity-50' : ''}`} style={site ? undefined : { borderColor: 'var(--at-border-input)' }}>
        <Search size={14} className={`shrink-0 ${muted}`} />
        <input
          aria-label={ariaLabel} disabled={disabled} role="combobox" aria-expanded={open} autoComplete="off"
          className={`min-w-0 flex-1 bg-transparent ${text} focus:outline-none ${site ? 'placeholder:text-stone-400' : 'placeholder:text-warm-cream/40'}`}
          placeholder={value ? display : placeholder}
          value={open ? q : display}
          onFocus={() => { setOpen(true); setQ(''); }}
          onChange={e => { setQ(e.target.value); setOpen(true); }}
          onKeyDown={onKey}
        />
        {value && !disabled && (
          <button type="button" aria-label="Clear" onMouseDown={e => e.preventDefault()} onClick={() => pick('')} className={`shrink-0 rounded p-0.5 ${muted} hover:text-sacred-red`}><X size={14} /></button>
        )}
        <ChevronDown size={14} className={`shrink-0 transition-transform ${muted} ${open ? 'rotate-180' : ''}`} />
      </div>
      {open && !disabled && (
        <ul role="listbox" className={`absolute z-30 left-0 right-0 mt-1 max-h-64 overflow-y-auto border bg-white py-1 shadow-xl ${site ? 'rounded-2xl border-stone-200' : 'rounded-xl'}`} style={site ? undefined : { borderColor: 'var(--at-border-dim, #e7e5e4)' }}>
          {rows.length === 0 && <li className={`px-3 py-2 text-xs ${muted}`}>{emptyText}</li>}
          {rows.map((r, i) => (
            <li key={`${r.kind}-${r.value}`} role="option" aria-selected={r.kind === 'opt' && r.value === value}
              onMouseDown={e => e.preventDefault()} onClick={() => pick(r.value)} onMouseEnter={() => setHi(i)}
              className={`flex cursor-pointer items-center gap-2 px-3.5 ${onEdit || onDelete ? 'py-1' : 'py-2'} text-sm ${i === hi ? 'bg-sacred-red/10' : ''} ${r.kind === 'new' ? 'border-t font-semibold text-[#8a6d12]' : text}`}
              style={r.kind === 'new' && !site ? { borderColor: 'var(--at-border)' } : undefined}>
              {r.kind === 'new'
                ? <><Plus size={14} /> {newLabel} “{r.value}”</>
                : <><span className="flex-1 min-w-0 truncate">{r.label}</span>{r.hint && <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] ${site ? 'bg-stone-100 text-stone-500' : 'text-warm-cream/45'}`}>{r.hint}</span>}{r.value === value && <Check size={14} className="shrink-0 text-sacred-red" />}
                  {onEdit && (
                    <button type="button" aria-label={`Rename ${r.label}`} title="Rename"
                      onClick={e => { e.stopPropagation(); setOpen(false); setQ(''); onEdit(r.value); }}
                      className={`shrink-0 grid h-7 w-7 place-items-center rounded-md ${muted} hover:bg-black/5 hover:text-sacred-red`}><Pencil size={13} /></button>
                  )}
                  {onDelete && (
                    <button type="button" aria-label={`Delete ${r.label}`} title="Delete"
                      onClick={e => { e.stopPropagation(); setOpen(false); setQ(''); onDelete(r.value); }}
                      className={`shrink-0 grid h-7 w-7 place-items-center rounded-md ${muted} hover:bg-red-50 hover:text-red-600`}><Trash2 size={13} /></button>
                  )}</>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
