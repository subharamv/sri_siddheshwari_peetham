import { ChangeEvent, ReactNode, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2, Upload } from 'lucide-react';
import HeroCarousel from './HeroCarousel';
import { BUILTIN_IMAGES, HeroSlide, imageSrc, newSlide } from '../lib/heroSlides';

export const MAX_SLIDES = 8;
const input = 'mt-1 block w-full min-h-11 rounded-lg border border-warm-cream/30 bg-warm-cream/5 px-3 py-2 text-base font-normal text-warm-cream';
const small = 'inline-flex min-h-11 items-center gap-2 rounded-lg border border-warm-cream/30 px-3 font-semibold text-warm-cream hover:bg-warm-cream/10 disabled:opacity-40';

/** Shrinks a photo in the browser so uploads are quick and the homepage stays fast. */
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file).catch(() => { throw new Error('This file could not be read as a picture. Use a JPG, PNG or WebP.'); });
  for (const [size, quality] of [[1920, 0.82], [1600, 0.76], [1280, 0.7]] as const) {
    const scale = Math.min(1, size / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale); canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext('2d')!;
    const draw = (type: string) => new Promise<Blob | null>(done => {
      if (type === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height); canvas.toBlob(done, type, quality);
    });
    let blob = await draw('image/webp');
    if (blob?.type !== 'image/webp') blob = await draw('image/jpeg'); // browsers that cannot save WebP
    if (blob && blob.size <= 700_000) return blob;
  }
  throw new Error('This picture is too detailed to upload. Please try a smaller one.');
}

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => { const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

function Choice<T extends string>({ legend, name, value, options, onChange }: { legend: string; name: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="mb-1 font-semibold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(([v, label]) => (
          <label key={v} className={`inline-flex min-h-11 cursor-pointer items-center rounded-lg border px-3 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-spiritual-gold ${v === value ? 'border-[#A02D23] bg-[#A02D23] text-white' : 'border-warm-cream/30 bg-warm-cream/5'}`}>
            <input type="radio" className="sr-only" name={name} checked={v === value} onChange={() => onChange(v)} />{label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
const Color = ({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) => (
  <label className="flex items-center gap-3 font-semibold"><input type="color" value={value} onChange={e => onChange(e.target.value)} className="h-11 w-14 cursor-pointer rounded border border-warm-cream/30 bg-warm-cream/5 p-1" />{label}</label>
);
const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="space-y-4 border-t border-warm-cream/20 pt-5"><h4 className="text-lg font-bold">{title}</h4>{children}</section>
);

export default function HeroSlidesEditor({ slides, onChange }: { slides: HeroSlide[]; onChange: (s: HeroSlide[]) => void }) {
  const [selected, setSelected] = useState(0);
  const [phone, setPhone] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const at = Math.min(selected, slides.length - 1), s = slides[at];
  const set = (change: Partial<HeroSlide>) => onChange(slides.map((x, i) => i === at ? { ...x, ...change } : x));
  const move = (by: number) => { const next = [...slides]; [next[at], next[at + by]] = [next[at + by], next[at]]; onChange(next); setSelected(at + by); };

  const upload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    const id = s.id;
    setUploading(true); setError('');
    try {
      const blob = await shrink(file);
      const res = await fetch('/api/admin/media', { method: 'POST', credentials: 'same-origin', headers: { 'content-type': blob.type }, body: blob });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(out.error ?? 'The upload failed. Please try again.');
      onChange(slides.map(x => x.id === id ? { ...x, image: out.url } : x));
    } catch (err) { setError((err as Error).message); } finally { setUploading(false); }
  };

  const width = phone ? 390 : 1280, height = phone ? 844 : 720, scale = phone ? 0.6 : 0.55;
  const lowContrast = Math.min(contrast(s.textColor, s.color1), contrast(s.textColor, s.color2)) < 4.5;
  return (
    <div className="mt-6 space-y-5 rounded-xl border border-warm-cream/20 p-4 sm:p-6">
      <h3 className="font-serif text-2xl font-bold">Carousel slides</h3>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Choose a slide to edit">
        {slides.map((x, i) => (
          <button key={x.id} type="button" aria-pressed={i === at} onClick={() => setSelected(i)} aria-label={`Edit slide ${i + 1}${x.title ? `: ${x.title}` : ''}`}
            className={`relative h-16 w-24 overflow-hidden rounded-lg border-3 ${i === at ? 'border-[var(--at-accent)]' : 'border-transparent'}`}>
            <img src={imageSrc(x.image)} alt="" className="h-full w-full object-cover" />
            <span className="absolute left-1 top-1 rounded bg-black/75 px-1.5 text-sm font-bold text-white">{i + 1}</span>
          </button>
        ))}
        <button type="button" disabled={slides.length >= MAX_SLIDES} onClick={() => { onChange([...slides, newSlide()]); setSelected(slides.length); }} className={small}><Plus size={18} />Add slide</button>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={at === 0} onClick={() => move(-1)} className={small}><ArrowUp size={18} />Move earlier</button>
        <button type="button" disabled={at === slides.length - 1} onClick={() => move(1)} className={small}><ArrowDown size={18} />Move later</button>
        <button type="button" disabled={slides.length === 1} onClick={() => { onChange(slides.filter((_, i) => i !== at)); setSelected(Math.max(0, at - 1)); }} className={small}><Trash2 size={18} />Remove slide {at + 1}</button>
      </div>

      <div>
        <div className="mb-3"><Choice legend="Preview" name="preview" value={phone ? 'phone' : 'computer'} options={[['computer', 'Computer'], ['phone', 'Phone']]} onChange={v => setPhone(v === 'phone')} /></div>
        <div className="overflow-x-auto rounded-lg">
          <div inert style={{ width: width * scale, height: height * scale }} className="overflow-hidden rounded-lg">
            <div style={{ width, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
              <HeroCarousel preview slides={[s]} className={phone ? 'min-h-[844px]' : 'min-h-[720px]'} />
            </div>
          </div>
        </div>
      </div>

      <Group title="Picture">
        <div className="flex flex-wrap items-center gap-3">
          <label className={`${small} cursor-pointer bg-[#A02D23] !text-white hover:!bg-[#84231B] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-spiritual-gold`}>
            <Upload size={18} />{uploading ? 'Uploading…' : 'Upload a picture'}
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} disabled={uploading} className="sr-only" />
          </label>
          <span>or choose a ready picture:</span>
        </div>
        {error && <p role="alert" className="font-semibold text-[var(--at-bad)]">{error}</p>}
        <div className="flex flex-wrap gap-2">
          {Object.entries(BUILTIN_IMAGES).map(([key, img]) => (
            <button key={key} type="button" title={img.label} aria-label={img.label} aria-pressed={s.image === `builtin:${key}`} onClick={() => set({ image: `builtin:${key}` })}
              className={`h-20 w-20 overflow-hidden rounded-lg border-3 ${s.image === `builtin:${key}` ? 'border-[var(--at-accent)]' : 'border-transparent'}`}>
              <img src={img.src} alt="" className="h-full w-full object-cover object-top" />
            </button>
          ))}
        </div>
        <Choice legend="Picture position (computers)" name="side" value={s.side} options={[['left', 'Left'], ['right', 'Right'], ['full', 'Full background']]} onChange={side => set({ side })} />
        <Choice legend="Keep in view" name="focus" value={s.focus} options={[['top', 'Top'], ['center', 'Middle'], ['bottom', 'Bottom']]} onChange={focus => set({ focus })} />
        <label className="block font-semibold">Picture description, for screen readers and Google<input value={s.imageAlt} maxLength={160} onChange={e => set({ imageAlt: e.target.value })} className={input} /></label>
      </Group>

      <Group title="Colours and gradient">
        <Choice legend="Gradient over the picture" name="gradient" value={s.gradient} options={[['full', 'Full'], ['half', 'Half'], ['minimal', 'Minimal'], ['none', 'None']]} onChange={gradient => set({ gradient })} />
        <div className="flex flex-wrap gap-x-8 gap-y-3">
          <Color label="Colour 1" value={s.color1} onChange={color1 => set({ color1 })} />
          <Color label="Colour 2" value={s.color2} onChange={color2 => set({ color2 })} />
          <Color label="Text" value={s.textColor} onChange={textColor => set({ textColor })} />
        </div>
        {lowContrast && <p className="font-semibold text-[var(--at-bad)]">The text may be hard to read on these colours. Try a lighter or darker text colour.</p>}
      </Group>

      <Group title="Text (every field is optional)">
        <label className="block font-semibold">Tagline<input value={s.tagline} maxLength={80} onChange={e => set({ tagline: e.target.value })} className={input} /></label>
        <label className="block font-semibold">Title<input value={s.title} maxLength={100} onChange={e => set({ title: e.target.value })} className={input} /></label>
        <label className="block font-semibold">Description<textarea value={s.description} maxLength={400} rows={3} onChange={e => set({ description: e.target.value })} className={input} /></label>
        <TagsField key={s.id} tags={s.tags} onChange={tags => set({ tags })} />
      </Group>

      <Group title="Button">
        <label className="flex min-h-11 items-center gap-3 font-semibold"><input type="checkbox" checked={s.ctaOn} onChange={e => set({ ctaOn: e.target.checked })} className="h-5 w-5 accent-[#A02D23]" />Show a button</label>
        {s.ctaOn && <>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block font-semibold">Button text<input value={s.ctaLabel} maxLength={40} onChange={e => set({ ctaLabel: e.target.value })} className={input} /></label>
            <label className="block font-semibold">Link<input value={s.ctaHref} maxLength={300} placeholder="/donate or https://…" onChange={e => set({ ctaHref: e.target.value })} className={input} /></label>
          </div>
          <Choice legend="Button style" name="cta" value={s.ctaStyle} options={[['solid', 'Filled'], ['outline', 'Outline'], ['text', 'Text link']]} onChange={ctaStyle => set({ ctaStyle })} />
          <div className="flex flex-wrap gap-x-8 gap-y-3">
            <Color label="Button colour" value={s.ctaColor} onChange={ctaColor => set({ ctaColor })} />
            {s.ctaStyle === 'solid' && <Color label="Button text" value={s.ctaTextColor} onChange={ctaTextColor => set({ ctaTextColor })} />}
          </div>
        </>}
      </Group>
    </div>
  );
}

/** Keeps what is typed (including a trailing comma) while passing on clean tags. */
function TagsField({ tags, onChange }: { tags: string[]; onChange: (t: string[]) => void }) {
  const [raw, setRaw] = useState(tags.join(', '));
  return (
    <label className="block font-semibold">Tags, separated by commas (up to 6)
      <input value={raw} maxLength={200} className={input}
        onChange={e => { setRaw(e.target.value); onChange([...new Set(e.target.value.split(',').map(t => t.trim().slice(0, 30)).filter(Boolean))].slice(0, 6)); }} />
    </label>
  );
}
