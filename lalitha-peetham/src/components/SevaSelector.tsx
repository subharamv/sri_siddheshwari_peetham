// Category → Seva → God / Goddess / Guru picker, shared by the booking form and the counter.
//   Category   Poojas & Abhishekams · Gurus · Other sevas
//   Seva       the seva types in that category (Archana, Pooja, Abhishekam, Homam, Kalyanam…)
//   God        only those who have that seva (a shrine choice appears only if the same seva is listed in two shrines)
// Emits the catalog row once it is fully chosen, or null while a choice is still missing.
import { useEffect, useMemo, useState } from 'react';
import type { LalithaSeva } from '../data';
import {
  godLabel, godsFor, groupsIn, itemsFor, kindsIn, sevaGroup, sevaKey, splitSeva, tidyName,
} from '../sevaUtils';

function Field({ label, id, wide, children, wrap, labelCls }: { label: string; id: string; wide?: boolean; children: React.ReactNode; wrap: boolean; labelCls: string }) {
  return wrap
    ? <label className={`${labelCls} ${wide ? 'sm:col-span-2' : ''}`}>{label}{children}</label>
    : <div className={wide ? 'sm:col-span-2' : ''}><label className={labelCls} htmlFor={id}>{label}</label>{children}</div>;
}

export default function SevaSelector({ sevas, selected, onSelect, selectCls, labelCls, wrapLabel = false }: {
  sevas: LalithaSeva[];
  selected: LalithaSeva | null;
  onSelect: (s: LalithaSeva | null) => void;
  selectCls: string;
  labelCls: string;
  /** true: the <select> sits inside its <label> (admin style); false: separate label + htmlFor. */
  wrapLabel?: boolean;
}) {
  const [group, setGroup] = useState('');
  const [kind, setKind] = useState('');
  const [god, setGod] = useState('');

  // A seva chosen elsewhere (e.g. "Book this seva" on the Sevas page) fills all the dropdowns.
  useEffect(() => {
    if (!selected) return;
    const x = splitSeva(selected);
    setGroup(sevaGroup(selected)); setKind(x.seva); setGod(x.god);
  }, [selected]);

  const groups = useMemo(() => groupsIn(sevas), [sevas]);
  const kinds = useMemo(() => (group ? kindsIn(sevas, group) : []), [sevas, group]);
  const gods = useMemo(() => (group && kind ? godsFor(sevas, group, kind) : []), [sevas, group, kind]);
  const needsGod = gods.length > 0;
  // Rows for the chosen God (or the deity-less rows when the seva has no God).
  const options = useMemo(() => (group && kind && (god || !needsGod) ? itemsFor(sevas, group, kind, needsGod ? god : '') : []), [sevas, group, kind, god, needsGod]);

  const finish = (list: LalithaSeva[]) => onSelect(list.length === 1 ? list[0] : null);
  const chooseGroup = (g: string) => { setGroup(g); setKind(''); setGod(''); onSelect(null); };
  const chooseKind = (k: string) => {
    setKind(k); setGod('');
    if (!k) { onSelect(null); return; }
    if (godsFor(sevas, group, k).length === 0) finish(itemsFor(sevas, group, k, '')); else onSelect(null);
  };
  const chooseGod = (g: string) => { setGod(g); if (!g) onSelect(null); else finish(itemsFor(sevas, group, kind, g)); };

  const cls = `${selectCls}${wrapLabel ? ' mt-1 [&>option]:bg-white' : ''}`;
  const fp = { wrap: wrapLabel, labelCls };
  return (
    <>
      <Field {...fp} label="Category *" id="lp-cat">
        <select id="lp-cat" className={cls} value={group} onChange={e => chooseGroup(e.target.value)}>
          <option value="">{wrapLabel ? 'Choose…' : 'Select'}</option>
          {groups.map(g => <option key={g} value={g}>{g}</option>)}
        </select>
      </Field>
      <Field {...fp} label="Seva *" id="lp-kind">
        <select id="lp-kind" className={cls} value={kind} disabled={!group} onChange={e => chooseKind(e.target.value)}>
          <option value="">{group ? (wrapLabel ? 'Choose…' : 'Select') : 'Select category first'}</option>
          {kinds.map(k => <option key={k} value={k}>{k}</option>)}
        </select>
      </Field>
      {kind && needsGod && (
        <Field {...fp} label={`${godLabel(group)} *`} id="lp-god" wide>
          <select id="lp-god" className={cls} value={god} onChange={e => chooseGod(e.target.value)}>
            <option value="">{wrapLabel ? 'Choose…' : 'Select'}</option>
            {gods.map(g => <option key={g} value={g}>{g}</option>)}
          </select>
        </Field>
      )}
      {options.length > 1 && (
        <Field {...fp} label="Option *" id="lp-shrine" wide>
          <select id="lp-shrine" className={cls} value={selected ? sevaKey(selected) : ''}
            onChange={e => onSelect(options.find(o => sevaKey(o) === e.target.value) ?? null)}>
            <option value="">{wrapLabel ? 'Choose…' : 'Select'}</option>
            {options.map(o => (
              <option key={o.id} value={sevaKey(o)}>{tidyName(o.name)}</option>
            ))}
          </select>
        </Field>
      )}
    </>
  );
}
