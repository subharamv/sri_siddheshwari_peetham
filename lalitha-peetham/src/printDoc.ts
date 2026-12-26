// Prints a complete HTML document from a hidden iframe (no popup window needed).
// Thermal receipts: the page height is measured after layout and set exactly, so the
// roll printer stops (and cuts) right after the content instead of feeding a blank A4 length.

const FONTS_HREF = 'https://fonts.googleapis.com/css2?family=Noto+Sans+Telugu:wght@400;600;700&family=Noto+Sans+Devanagari:wght@400;600&family=Inter:wght@400;600;700&display=swap';

/** <head> links shared by every printable page (Telugu / Hindi need these fonts). */
export const PRINT_FONT_LINKS = `<link rel="preconnect" href="https://fonts.googleapis.com"><link href="${FONTS_HREF}" rel="stylesheet">`;

export const escHtml = (s: string | number | null | undefined) =>
  String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

export type PrintOptions = {
  /** Thermal roll width in mm: page height is fitted to the content. */
  rollWidthMm?: number;
  /** Thermal: each element matching this selector becomes its own page, sized to that element,
   *  so a batch of slips prints (and cuts) one ticket at a time instead of one long strip
   *  that the printer driver shrinks to fit its paper. */
  pageSelector?: string;
};

const pxToMm = (px: number) => Math.ceil((px * 25.4) / 96);
const FEED_MM = 6; // a little feed before the cut

/** Android tablets / phones and iPads. Tablets often send a desktop user agent ("Linux x86_64",
 *  "Macintosh"), so touch support is checked as well. */
export function isTabletPrint(): boolean {
  const ua = navigator.userAgent;
  if (/Android|iPad|iPhone/i.test(ua)) return true;
  return navigator.maxTouchPoints > 1 && /Macintosh|X11; Linux/i.test(ua);
}

/** Sheets a tablet's print service may lay the receipt out on, in mm, narrowest first. */
const SHEETS = [[105, 148], [148, 210], [210, 297], [215.9, 279.4]];
const MIN_FIT = 0.8; // shrink to stay on one page only down to 80%; longer slips print full size on two

/** Tablet print services ignore a custom @page size: they lay out on their own paper (usually A4)
 *  and shrink that sheet onto the roll, which made the receipt a third of its size. So leave the
 *  paper to the service and enlarge the receipt to fill it; after the shrink it is full size again.
 *  When the service really uses roll paper no rule matches and the receipt prints 1:1.
 *  fitHeightMm: height of the tallest slip, kept on one page when that costs little width. */
export function tabletRollCss(rollMm: number, fitHeightMm = 0): string {
  const rules = SHEETS.map(([w, h]) => {
    const full = w / rollMm;
    const fit = fitHeightMm ? (h - 2) / fitHeightMm : full;
    const zoom = fit >= full * MIN_FIT ? Math.min(full, fit) : full;
    return `@media print and (min-width: ${w - 3}mm) { body { zoom: ${zoom.toFixed(3)}; } }`;
  });
  return `@page { size: auto; margin: 0; }
@media print { html { width: auto !important; } body { margin: 0 auto !important; }
  .hd, .titlebar, .card, .qr, .notes, .foot, .amt, .sign { break-inside: avoid; } h2, h3 { break-after: avoid; } }
${rules.join('\n')}`;
}

export function printHtml(html: string, opts: PrintOptions = {}): Promise<void> {
  return new Promise(resolve => {
    const frame = document.createElement('iframe');
    frame.setAttribute('aria-hidden', 'true');
    // Off-screen but with a real width, so the thermal layout measures correctly.
    frame.style.cssText = `position:fixed;left:-10000px;top:0;width:${opts.rollWidthMm ? `${opts.rollWidthMm}mm` : '210mm'};height:400px;border:0;`;
    document.body.appendChild(frame);
    const doc = frame.contentDocument!;
    doc.open();
    doc.write(html);
    doc.close();

    const go = () => {
      if (opts.rollWidthMm) {
        const w = opts.rollWidthMm;
        const items = opts.pageSelector ? [...doc.querySelectorAll<HTMLElement>(opts.pageSelector)] : [];
        const st = doc.createElement('style');
        if (isTabletPrint()) {
          const tallest = Math.max(0, ...items.map(el => el.getBoundingClientRect().height));
          st.textContent = tabletRollCss(w, pxToMm(tallest));
        } else if (items.length > 1) {
          // One named page per item, each exactly as tall as that item.
          const heights = items.map(el => pxToMm(el.getBoundingClientRect().height) + FEED_MM);
          items.forEach((el, i) => el.style.setProperty('page', `roll${i}`));
          st.textContent = `@page { size: ${w}mm ${Math.max(...heights)}mm; margin: 0; }\n`
            + heights.map((h, i) => `@page roll${i} { size: ${w}mm ${h}mm; margin: 0; }`).join('\n');
        } else {
          const px = Math.max(doc.documentElement.scrollHeight, doc.body?.scrollHeight ?? 0);
          st.textContent = `@page { size: ${w}mm ${pxToMm(px) + FEED_MM}mm; margin: 0; }`;
        }
        doc.head.appendChild(st);
      }
      frame.contentWindow!.focus();
      frame.contentWindow!.print();
      window.setTimeout(() => frame.remove(), 60_000);
      resolve();
    };
    // Wait for web fonts and images (logo, QR), but never block printing for long.
    const fonts = (doc as Document & { fonts?: FontFaceSet }).fonts;
    const images = [...doc.images].map(img => (img.complete ? Promise.resolve() : img.decode().catch(() => undefined)));
    Promise.race([
      Promise.all([fonts?.ready ?? Promise.resolve(), ...images]),
      new Promise(r => window.setTimeout(r, 2000)),
    ]).then(() => window.requestAnimationFrame(go));
  });
}
