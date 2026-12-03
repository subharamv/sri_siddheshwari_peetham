// Counter → Seva picker: one level at a time, as big tap-friendly pills.
//   Category → Seva → God / Goddess / Guru (→ Option, only when one seva sits in two shrines)
// Each choice hides its row and reveals the next; the choices made so far stay on top as
// chips, and tapping a chip goes back to that level. Single-choice levels are skipped.
import { useEffect, useMemo, useState } from 'react';
import { Check, ChevronRight, RotateCcw } from 'lucide-react';
import type { LalithaSeva } from '../data';
import { GroupIconBadge } from './GroupIcon';
import { godLabel, godsFor, groupsIn, itemsFor, kindsIn, sevaGroup, splitSeva, tidyName } from '../sevaUtils';

type Level = 'group' | 'kind' | 'god' | 'option' | 'done';

export default function CounterSevaPicker({ sevas, selected, onSelect, variant = 'admin' }: {
  sevas: LalithaSeva[];
  selected: LalithaSeva | null;
  onSelect: (s: LalithaSeva | null) => void;
  /** admin = counter colours; site = public booking form. */
  variant?: 'admin' | 'site';
}) {
  const site = variant === 'site';
  const pillCls = () => site
    ? 'inline-flex items-center gap-2 min-h-[46px] px-5 rounded-full border border-stone-200 bg-white text-[14px] font-semibold text-ink shadow-sm transition-all hover:border-spiritual-gold hover:shadow-md active:scale-[0.97]'
    : 'inline-flex items-center gap-2 min-h-[48px] px-5 rounded-full border bg-white text-[15px] font-semibold text-warm-cream transition-all hover:border-sacred-red/60 hover:bg-sacred-red/[0.04] active:scale-[0.97]';
  const pillStyle = () => (site ? undefined : { borderColor: 'var(--at-border-input)' });
  const titleCls = site ? 'mb-2.5 font-ui text-[10px] font-semibold tracking-[0.15em] uppercase text-stone-600' : 'mb-2.5 text-[11px] font-ui font-semibold tracking-widest uppercase text-warm-cream/60';
  const mutedCls = site ? 'text-stone-500 hover:text-sacred-red' : 'text-warm-cream/55 hover:text-warm-cream';
  const [group, setGroup] = useState('');
  const [kind, setKind] = useState('');
  const [god, setGod] = useState('');

  // A seva chosen elsewhere fills the chain in.
  useEffect(() => {
    if (!selected) return;
    const x = splitSeva(selected);
    setGroup(sevaGroup(selected)); setKind(x.seva); setGod(x.god);
  }, [selected]);

  const groups = useMemo(() => groupsIn(sevas), [sevas]);
  const kinds = useMemo(() => (group ? kindsIn(sevas, group) : []), [sevas, group]);
  const gods = useMemo(() => (group && kind ? godsFor(sevas, group, kind) : []), [sevas, group, kind]);
  const needsGod = gods.length > 0;
  const options = useMemo(
    () => (group && kind && (god || !needsGod) ? itemsFor(sevas, group, kind, needsGod ? god : '') : []),
    [sevas, group, kind, god, needsGod],
  );
  const count = (g: string) => sevas.filter(s => sevaGroup(s) === g).length;

  const level: Level = !group ? 'group' : !kind ? 'kind' : needsGod && !god ? 'god' : selected ? 'done' : options.length > 1 ? 'option' : 'done';

  // Picking a level resolves everything below it that has only one choice.
  const settle = (g: string, k: string, d: string) => {
    let kk = k;
    if (!kk) { const ks = kindsIn(sevas, g); if (ks.length === 1) kk = ks[0]; }
    let dd = d;
    if (kk && !dd) { const ds = godsFor(sevas, g, kk); if (ds.length === 1) dd = ds[0]; }
    setGroup(g); setKind(kk); setGod(dd);
    if (!kk) { onSelect(null); return; }
    const hasGod = godsFor(sevas, g, kk).length > 0;
    if (hasGod && !dd) { onSelect(null); return; }
    const list = itemsFor(sevas, g, kk, hasGod ? dd : '');
    onSelect(list.length === 1 ? list[0] : null);
  };

  const chips: { label: string; value: string; back: () => void }[] = [];
  if (group) chips.push({ label: 'Category', value: group, back: () => { setGroup(''); setKind(''); setGod(''); onSelect(null); } });
  if (kind && kinds.length > 1) chips.push({ label: 'Seva', value: kind, back: () => { setKind(''); setGod(''); onSelect(null); } });
  if (god && gods.length > 1) chips.push({ label: godLabel(group), value: god, back: () => { setGod(''); onSelect(null); } });
  if (selected && options.length > 1) chips.push({ label: 'Option', value: tidyName(selected.name), back: () => onSelect(null) });

  const stepTitle = level === 'group' ? 'Choose a category'
    : level === 'kind' ? 'Choose the seva'
      : level === 'god' ? `Choose the ${godLabel(group).toLowerCase()}`
        : level === 'option' ? 'Choose the option' : '';

  return (
    <div className="space-y-4">
      {chips.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {chips.map((c, i) => (
            <span key={c.label} className="inline-flex items-center gap-1.5">
              {i > 0 && <ChevronRight size={14} className={site ? 'text-stone-300' : 'text-warm-cream/30'} />}
              <button type="button" onClick={c.back} title={`Change ${c.label.toLowerCase()}`}
                className="group inline-flex items-center gap-1.5 pl-3 pr-2 py-1.5 rounded-full bg-sacred-red/10 border border-sacred-red/25 text-sm font-semibold text-sacred-red hover:bg-sacred-red/15">
                <Check size={14} /> {c.value}
                <span className="ml-0.5 text-[10px] font-ui tracking-widest uppercase text-sacred-red/60 group-hover:text-sacred-red">change</span>
              </button>
            </span>
          ))}
          <button type="button" onClick={() => { setGroup(''); setKind(''); setGod(''); onSelect(null); }}
            className={`ml-auto inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs ${mutedCls}`}>
            <RotateCcw size={13} /> Start over
          </button>
        </div>
      )}

      {level !== 'done' && (
        <div key={level} className="step-in">
          <p className={titleCls}>{stepTitle} *</p>
          <div className="flex flex-wrap gap-2.5">
            {level === 'group' && groups.map(g => (
              <button key={g} type="button" onClick={() => settle(g, '', '')} className={`${pillCls()} pl-2`} style={pillStyle()}>
                <GroupIconBadge group={g} className={site ? '' : 'bg-spiritual-gold/20'} />
                {g} <span className={`text-xs font-normal ${site ? 'text-stone-400' : 'text-warm-cream/45'}`}>{count(g)}</span>
              </button>
            ))}
            {level === 'kind' && kinds.map(k => (
              <button key={k} type="button" onClick={() => settle(group, k, '')} className={pillCls()} style={pillStyle()}>{k}</button>
            ))}
            {level === 'god' && gods.map(d => (
              <button key={d} type="button" onClick={() => settle(group, kind, d)} className={pillCls()} style={pillStyle()}>{d}</button>
            ))}
            {level === 'option' && options.map(o => (
              <button key={o.id} type="button" onClick={() => onSelect(o)} className={pillCls()} style={pillStyle()}>{tidyName(o.name)}</button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
