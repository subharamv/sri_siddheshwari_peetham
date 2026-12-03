import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Helmet } from 'react-helmet-async';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight, Check, CheckCircle2, ChevronRight, Droplets, Flame, Flower2, Heart, Home, Landmark, Mountain,
  Package, Search, Sparkles, Star, Sun, Moon, Users, Building2, Wheat, Milk, X,
} from 'lucide-react';
import { api } from '../api';
import { DEFAULT_SEVAS, FREQUENCIES, HOMAM_LIST, POOJA_LIST, PUJA_ITEMS, formatINR, priceFor, type LalithaSeva, type SevaFrequency } from '../data';
import { SEVA_GROUPS, godLabel, groupsIn, kindsIn, sevaGroup, sevaKey, sevaKind, setPendingSeva, shortCategory, splitSeva, tidyCategory, tidyName, titleCase, type SevaKind } from '../sevaUtils';
import { navigateTo } from '../nav';
import Phrase from '../components/Phrase';
import { GroupIconBadge } from '../components/GroupIcon';
import SiteHeaderV2 from '../components/SiteHeaderV2';
import { SiteFooter } from './HomePage';

const KIND_ICON: Record<SevaKind, ReactNode> = {
  abhishekam: <Droplets size={22} />, pooja: <Flower2 size={22} />, archana: <Sparkles size={22} />, homam: <Flame size={22} />,
  kalyanam: <Heart size={22} />, anna: <Wheat size={22} />, other: <Star size={22} />,
};
const CAT_ICONS = [Flower2, Mountain, Droplets, Flame, Users, Landmark, Building2, Flame, Sun, Moon, Sparkles, Wheat, Milk];

type View = { by: 'all' } | { by: 'category'; c: string } | { by: 'kind'; k: SevaKind } | { by: 'kinds'; ks: SevaKind[] };

function SevaCard({ s, showCategory }: { s: LalithaSeva; showCategory?: boolean }) {
  const plans = FREQUENCIES.map(f => ({ ...f, price: priceFor(s, f.key) })).filter(p => p.price != null) as { key: SevaFrequency; label: string; price: number }[];
  const [plan, setPlan] = useState<SevaFrequency | undefined>(plans[0]?.key);
  const { god: godOfSeva, seva: sevaOfSeva } = splitSeva(s);
  const chosen = plans.find(p => p.key === plan) ?? plans[0];
  const book = () => { setPendingSeva({ key: sevaKey(s), type: chosen?.key }); navigateTo('/book'); };
  return (
    <article className="group relative flex flex-col rounded-3xl bg-white border border-stone-200/80 p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_28px_-16px_rgba(120,53,15,0.25)] hover:border-spiritual-gold/70 hover:shadow-[0_18px_36px_-18px_rgba(160,45,35,0.4)] hover:-translate-y-0.5 transition-all duration-300">
      <div className="flex items-start gap-3.5">
        <span className="grid place-items-center w-11 h-11 shrink-0 rounded-2xl bg-gradient-to-br from-[#fbe9b0] to-[#e8c25a] text-[#7a5a06] ring-1 ring-spiritual-gold/40">
          {KIND_ICON[sevaKind(s)] && <span className="scale-[0.82]">{KIND_ICON[sevaKind(s)]}</span>}
        </span>
        <div className="min-w-0">
          {showCategory && <p className="font-ui text-[9.5px] font-semibold tracking-[0.18em] uppercase text-[#8a6d12] mb-0.5 truncate">{titleCase(shortCategory(s.category))}</p>}
          <h3 className="font-serif text-[21px] font-bold leading-snug text-ink">{tidyName(s.name)}</h3>
          {godOfSeva && <p className="mt-0.5 text-[13px] text-sacred-red/85">{godOfSeva} · {sevaOfSeva}</p>}
        </div>
      </div>

      <div className="mt-5 mb-6">
        {plans.length > 1 && <p className="font-ui text-[9.5px] font-semibold tracking-[0.18em] uppercase text-stone-500 mb-2">Choose a plan</p>}
        <div role="radiogroup" aria-label={`Plan for ${s.name}`} className={`grid gap-2 ${plans.length > 2 ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'}`}>
          {plans.map(p => {
            const on = chosen?.key === p.key;
            return (
              <button key={p.key} type="button" role="radio" aria-checked={on} onClick={() => setPlan(p.key)}
                className={`relative text-left rounded-xl border px-3 py-2 transition-all focus:outline-none focus-visible:ring-4 focus-visible:ring-sacred-red/20 ${on
                  ? 'border-sacred-red bg-sacred-red/[0.06] shadow-[inset_0_0_0_1px_rgba(160,45,35,0.5)]'
                  : 'border-stone-200 bg-cream hover:border-spiritual-gold/70'} ${plans.length === 1 ? 'cursor-default' : ''}`}>
                <span className={`block font-ui text-[9px] font-semibold tracking-[0.16em] uppercase ${on ? 'text-sacred-red' : 'text-stone-500'}`}>{p.label}</span>
                <span className="block text-[17px] font-bold tabular-nums text-ink leading-tight">{formatINR(p.price)}</span>
                {on && plans.length > 1 && <span className="absolute top-2 right-2 grid place-items-center w-4 h-4 rounded-full bg-sacred-red text-white"><Check size={10} strokeWidth={3} /></span>}
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={book}
        className="relative mt-auto w-full overflow-hidden inline-flex items-center justify-center gap-2.5 rounded-full px-6 py-3.5 text-white font-ui text-[12px] font-semibold tracking-[0.16em] uppercase bg-gradient-to-b from-[#b8342a] to-[#8a1f17] border border-spiritual-gold/70 shadow-[0_8px_20px_-8px_rgba(160,45,35,0.75),inset_0_1px_0_rgba(255,255,255,0.25)] transition-all hover:brightness-110 hover:shadow-[0_12px_26px_-8px_rgba(160,45,35,0.85),inset_0_1px_0_rgba(255,255,255,0.25)] active:scale-[0.98] focus:outline-none focus-visible:ring-4 focus-visible:ring-sacred-red/25"
      >
        <Flower2 size={15} className="text-[#f6dd8a]" />
        <Phrase k="bookThisSeva" />
        {chosen && plans.length > 1 && <span className="normal-case tracking-normal font-medium text-white/85">· {chosen.label}</span>}
        <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
      </button>
    </article>
  );
}

const GROUP_TE: Record<string, string> = {
  'Poojas & Abhishekams': 'పూజలు & అభిషేకాలు', Gurus: 'గురువులు', Homams: 'హోమాలు', 'Kalyanams & Vratams': 'కళ్యాణాలు & వ్రతాలు',
  'Anna Prasadam': 'అన్నప్రసాదం', 'Go Seva': 'గోసేవ', 'Special Sevas': 'ప్రత్యేక సేవలు',
};

export default function SevasPage() {
  const [sevas, setSevas] = useState<LalithaSeva[]>(DEFAULT_SEVAS);
  const [query, setQuery] = useState('');
  const params = () => new URLSearchParams(window.location.search);
  // Category → Seva → God / Goddess / Guru. Older links (?kind=abhishekam, ?kinds=…, ?category=shrine) still work.
  const [group, setGroup] = useState(() => {
    const g = params().get('group') ?? '';
    if (g && g !== 'Other sevas') return g;
    if (params().get('kind') === 'anna') return 'Anna Prasadam';
    return /guruvulu/i.test(params().get('category') ?? '') ? 'Gurus' : '';
  });
  const [kind, setKind] = useState(() => { const k = params().get('kind') ?? ''; return k === 'anna' ? '' : k; });
  const [god, setGod] = useState(() => params().get('god') ?? '');
  const [shrine, setShrine] = useState('');
  const [godQuery, setGodQuery] = useState('');
  // Link filters (?kind=, ?god=) are checked only against the live catalog, not the built-in fallback.
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api.get<{ sevas: LalithaSeva[] }>('/api/sevas')
      .then(({ sevas: list }) => { if (!cancelled && list.length) setSevas(list); })
      .catch(() => { /* keep built-in catalog */ })
      .finally(() => { if (!cancelled) setLoaded(true); });
    return () => { cancelled = true; };
  }, []);

  const q = query.trim().toLowerCase();
  const inShrine = useMemo(() => (shrine ? sevas.filter(s => s.category === shrine) : sevas), [sevas, shrine]);
  const groupCounts = useMemo(() => {
    const m: Record<string, number> = {};
    inShrine.forEach(s => { const g = sevaGroup(s); m[g] = (m[g] ?? 0) + 1; });
    return m;
  }, [inShrine]);
  const inGroup = useMemo(() => (group ? inShrine.filter(s => sevaGroup(s) === group) : inShrine), [inShrine, group]);
  const kindCounts = useMemo(() => {
    const m = new Map<string, number>();
    inGroup.forEach(s => { const k = splitSeva(s).seva; m.set(k, (m.get(k) ?? 0) + 1); });
    return kindsIn(inGroup, 'all').map(k => [k, m.get(k) ?? 0] as [string, number]);
  }, [inGroup]);
  // Match the seva type case-insensitively (links use ?kind=Abhishekam or ?kind=abhishekam).
  const kindName = kindCounts.find(([k]) => k.toLowerCase() === kind.toLowerCase())?.[0] ?? '';
  useEffect(() => { if (loaded && kind && kindCounts.length && !kindName) setKind(''); }, [loaded, kind, kindName, kindCounts.length]);

  const baseList = useMemo(() => inGroup.filter(s => {
    const x = splitSeva(s);
    if (kindName && x.seva !== kindName) return false;
    return !q || `${s.name} ${x.god} ${x.seva} ${s.category}`.toLowerCase().includes(q);
  }), [inGroup, kindName, q]);

  // God / Goddess / Guru list: only those who have a seva in the current choice.
  const godCounts = useMemo(() => {
    const m = new Map<string, number>();
    baseList.forEach(s => { const g = splitSeva(s).god; if (g) m.set(g, (m.get(g) ?? 0) + 1); });
    return [...m].sort((a, b) => a[0].localeCompare(b[0]));
  }, [baseList]);
  useEffect(() => { if (loaded && god && !godCounts.some(([g]) => g === god)) setGod(''); }, [loaded, god, godCounts]);
  const list = useMemo(() => (god ? baseList.filter(s => splitSeva(s).god === god) : baseList), [baseList, god]);

  useEffect(() => {
    if (params().get('focus') === 'gods') {
      window.setTimeout(() => document.getElementById('god-filter')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 300);
    }
  }, []);

  const sync = (g: string, k: string, d: string) => {
    const sp = new URLSearchParams();
    if (g) sp.set('group', g);
    if (k) sp.set('kind', k);
    if (d) sp.set('god', d);
    window.history.replaceState({}, '', sp.toString() ? `/sevas?${sp}` : '/sevas');
  };
  const chooseGroup = (g: string) => { setGroup(g); setKind(''); setGod(''); setShrine(''); setQuery(''); sync(g, '', ''); };
  const chooseKind = (k: string) => { setKind(k); setGod(''); sync(group, k, ''); };
  const chooseGod = (d: string) => { setGod(d); sync(group, kindName, d); };

  const title = q ? `Results for “${query.trim()}”` : [group || 'All Sevas', kindName, god].filter(Boolean).join(' · ');
  const subtitle = q ? '' : group ? (GROUP_TE[group] ?? '') : 'అన్ని సేవలు';
  const listKey = `${group}|${kindName}|${god}|${q}|${shrine}`;
  const showCategory = true;
  const gLabel = godLabel(group);

  const pill = 'shrink-0 inline-flex items-center gap-2 min-h-[46px] rounded-full border border-stone-200 bg-white pl-2 pr-4 py-1.5 font-ui text-[13px] font-semibold tracking-[0.03em] text-ink shadow-sm transition-all hover:border-spiritual-gold hover:shadow-md hover:-translate-y-0.5 active:scale-[0.97] focus:outline-none focus-visible:ring-4 focus-visible:ring-sacred-red/20';

  return (
    <div className="bg-cream text-ink min-h-screen">
      <SiteHeaderV2 />
      <Helmet>
        <title>Sevas & Offerings — Sri Lalitha Peetam</title>
        <meta name="description" content="All sevas, poojas, abhishekams and homams offered at Sri Lalitha Peetam with prices. Choose a seva and plan and book it online." />
      </Helmet>

      {/* Page banner */}
      <section className="relative overflow-hidden pt-36 md:pt-40 pb-10 md:pb-12 bg-[radial-gradient(ellipse_at_top_right,rgba(212,175,55,0.25),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(160,45,35,0.10),transparent_50%)]">
        <div className="max-w-7xl mx-auto px-4">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 font-ui text-[11px] tracking-wide text-stone-500">
            <a href="/" className="inline-flex items-center gap-1 hover:text-sacred-red"><Home size={12} /> Home</a>
            <ChevronRight size={12} /><span className="text-sacred-red font-semibold">Sevas</span>
          </nav>
          <div className="mt-5 text-center md:text-left">
            <p className="font-serif text-xl text-sacred-red">సేవలు & అర్పణలు</p>
            <h1 className="mt-1 font-serif text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight">Sevas &amp; Offerings</h1>
            <p className="mt-3 max-w-2xl text-stone-600 leading-relaxed mx-auto md:mx-0">
              Pick a type or shrine, choose a plan (daily, monthly…) and tap <strong className="font-semibold text-ink">Book this seva</strong>. It fills straight into the booking form.
            </p>
          </div>

          <div className="mt-7 relative max-w-xl mx-auto md:mx-0">
            <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search a seva, e.g. Abhishekam" aria-label="Search sevas"
              className="w-full rounded-full bg-white border border-stone-300 pl-11 pr-10 py-3 text-sm shadow-sm focus:outline-none focus:border-sacred-red/60 focus:ring-4 focus:ring-sacred-red/10" />
            {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-sacred-red"><X size={16} /></button>}
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 pb-20 md:pb-24">
        {/* Category → Seva → God / Goddess: one level at a time, the next appears after each tap */}
        <div id="god-filter" className="scroll-mt-24">
          {(group || kindName || god) && (
            <div className="mt-2 mb-4 flex flex-wrap items-center gap-2">
              {([[group, 'Category', () => chooseGroup('')], [kindName, 'Seva', () => chooseKind('')], [god, gLabel, () => chooseGod('')]] as [string, string, () => void][])
                .filter(([v]) => v).map(([v, label, back], i) => (
                  <span key={label} className="inline-flex items-center gap-2">
                    {i > 0 && <ChevronRight size={14} className="text-stone-300" />}
                    <button type="button" onClick={back} title={`Change ${label.toLowerCase()}`}
                      className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-br from-[#b8342a] to-[#7a1f18] border border-spiritual-gold pl-3.5 pr-2.5 py-1.5 font-ui text-[12px] font-semibold text-white shadow-md shadow-sacred-red/20">
                      <Check size={13} className="text-[#f6dd8a]" /> {v}
                      <span className="rounded-full bg-white/15 px-2 py-0.5 text-[9.5px] tracking-[0.12em] uppercase text-white/80 group-hover:bg-white/25">Change</span>
                    </button>
                  </span>
                ))}
              <button type="button" onClick={() => chooseGroup('')}
                className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3.5 py-1.5 font-ui text-[11px] font-semibold tracking-[0.12em] uppercase text-stone-600 hover:text-sacred-red hover:border-sacred-red/40">
                <X size={13} /> Clear
              </button>
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div key={!group && !kindName ? 'cat' : !kindName ? 'kind' : !god && godCounts.length > 1 ? 'god' : 'done'}
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
              {!group && !kindName ? (
                <>
                  <p className="font-ui text-[10px] font-semibold tracking-[0.25em] uppercase text-[#8a6d12] mt-2 mb-3">Choose a category</p>
                  <div className="flex flex-wrap gap-2.5" role="tablist" aria-label="Seva categories">
                    {groupsIn(inShrine).map(g => (
                      <button key={g} type="button" role="tab" aria-selected={false} title={GROUP_TE[g] || undefined} onClick={() => chooseGroup(g)} className={pill}>
                        <GroupIconBadge group={g} />
                        {g}
                        <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] text-stone-500">{groupCounts[g] ?? 0}</span>
                      </button>
                    ))}
                  </div>
                </>
              ) : !kindName ? (
                <>
                  <p className="font-ui text-[10px] font-semibold tracking-[0.25em] uppercase text-[#8a6d12] mb-3">Choose the seva</p>
                  <div className="flex flex-wrap gap-2.5">
                    {kindCounts.map(([k, n]) => (
                      <button key={k} type="button" onClick={() => chooseKind(k)} className={`${pill} pl-4`}>
                        {k}<span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] text-stone-500">{n}</span>
                      </button>
                    ))}
                  </div>
                </>
              ) : !god && godCounts.length > 1 ? (
                <>
                  <div className="mb-3 flex flex-wrap items-center gap-3">
                    <p className="font-ui text-[10px] font-semibold tracking-[0.25em] uppercase text-[#8a6d12]">Choose the {gLabel.toLowerCase()}</p>
                    {godCounts.length > 12 && (
                      <span className="relative">
                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                        <input value={godQuery} onChange={e => setGodQuery(e.target.value)} placeholder={`Search ${godCounts.length}…`} aria-label={`Search ${gLabel}`}
                          className="w-48 rounded-full border border-stone-300 bg-white pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-sacred-red/60" />
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    {godCounts.filter(([g]) => g.toLowerCase().includes(godQuery.trim().toLowerCase())).map(([g, n]) => (
                      <button key={g} type="button" onClick={() => { chooseGod(g); setGodQuery(''); }} className={`${pill} pl-4`}>
                        {g}<span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] text-stone-500">{n}</span>
                      </button>
                    ))}
                  </div>
                </>
              ) : null}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex items-end justify-between gap-4 mt-10 mb-6">
          <div>
            <h2 className="font-serif text-3xl font-bold text-ink">{title}</h2>
            {subtitle && <p className="text-sm text-sacred-red/80 mt-0.5">{subtitle}</p>}
          </div>
          <p className="shrink-0 rounded-full bg-white border border-stone-200 px-3 py-1 font-ui text-[10px] font-semibold tracking-[0.15em] uppercase text-stone-500">
            {list.length} {list.length === 1 ? 'seva' : 'sevas'}
          </p>
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={listKey} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {list.map(s => <SevaCard key={sevaKey(s)} s={s} showCategory={showCategory} />)}
            {list.length === 0 && <p className="col-span-full text-center text-stone-500 py-16">No seva matches “{query}”. Try another word or pick a type.</p>}
          </motion.div>
        </AnimatePresence>

        {/* Reference lists */}
        <div className="grid gap-5 md:grid-cols-3 mt-16">
          {[
            { title: 'Poojas', items: POOJA_LIST, icon: <Flower2 size={20} />, item: <Flower2 size={13} />, red: true },
            { title: 'Homams', items: HOMAM_LIST, icon: <Flame size={20} />, item: <Flame size={13} />, red: false },
            { title: 'Puja Items Required', items: PUJA_ITEMS, icon: <Package size={20} />, item: <CheckCircle2 size={13} />, red: true },
          ].map(col => (
            <div key={col.title} className="rounded-3xl bg-white border border-stone-200/80 p-6 shadow-[0_8px_24px_-14px_rgba(120,53,15,0.2)]">
              <div className="flex items-center gap-3 mb-5">
                <span className={`w-11 h-11 grid place-items-center rounded-2xl ${col.red ? 'bg-sacred-red/10 text-sacred-red' : 'bg-spiritual-gold/15 text-[#8a6d12]'}`}>{col.icon}</span>
                <h3 className="font-serif text-xl font-bold">{col.title}</h3>
              </div>
              <ul className="grid gap-2">
                {col.items.map(i => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-stone-700">
                    <span className={`mt-0.5 shrink-0 ${col.red ? 'text-sacred-red/70' : 'text-[#8a6d12]'}`}>{col.item}</span>{i}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
