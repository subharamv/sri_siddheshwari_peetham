// Printable booking slip / counter ticket in three layouts from one template:
//   a4        A4 portrait  - office laser / devotee's home printer
//   a5        A5 landscape - half sheet
//   thermal   2-inch (58 mm) or 3-inch (80 mm) roll - counter receipt printer (black only, height fitted)
// Printed through the browser (printDoc.ts), so Telugu renders correctly, unlike the jsPDF slip.
// The QR holds the plain booking reference, the same as the PDF slip (Admin → Scan QR reads it).
import QRCode from 'qrcode';
import { TEMPLE, formatINR, type LalithaBooking } from './data';
import { slipQrPayload, personsCount, ticketNoLabel, sevaTimeText, membersLine, type SlipData } from './slip';
import { PRINT_FONT_LINKS, escHtml as esc, printHtml } from './printDoc';
import { readPrintSettings, rollPageMm, rollPrintMm, type SlipFormat, type ThermalWidth } from './printSettings';
import logoUrl from './assets/lalitha-ammavaru.jpg';

export const bookingToSlip = (b: LalithaBooking): SlipData => ({
  booking_ref: b.booking_ref, status: b.status, devotee_name: b.devotee_name, mobile: b.mobile,
  gotram: b.gotram, nakshatram: b.nakshatram, family_members: b.family_members,
  seva_name: b.seva_name, category: b.seva_category, seva_type: b.seva_type, seva_dates: b.seva_dates,
  unit_price: b.unit_price, total_amount: b.total_amount, created_at: b.created_at, visit_count: b.visit_count,
  slot_label: b.slot_label, seva_mode: b.seva_mode, payment_mode: b.payment_mode, payment_status: b.payment_status,
  source: b.source, ticket_no: b.ticket_no, ticket_prefix: b.ticket_prefix,
  participants: b.participants, custom_amount: b.custom_amount,
});

const STATUS: Record<string, { text: string; cls: string }> = {
  pending: { text: 'Payment verification pending', cls: 'amber' },
  approved: { text: 'Confirmed', cls: 'green' },
  completed: { text: 'Completed · visited', cls: 'blue' },
  rejected: { text: 'Rejected', cls: 'red' },
};
const PAY_LABEL: Record<string, string> = { cash: 'Cash', card: 'Card', UPI: 'UPI', credit: 'Credit' };

const fmtDate = (iso: string, short = false) =>
  new Date(`${iso.slice(0, 10)}T00:00:00`).toLocaleDateString('en-IN', short
    ? { day: 'numeric', month: 'short' }
    : { day: 'numeric', month: 'short', year: 'numeric' });
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const shortCategory = (c: string) => c.replace(/\s*\(.*\)\s*$/, '');

/** How many dates each layout lists before "+N more" (A5 has to fit one half sheet). */
const MAX_DATES: Record<SlipFormat, number> = { a4: 60, a5: 14, thermal: 400 };

function datesText(dates: string[], f: SlipFormat) {
  const sorted = [...dates].sort();
  // Same year for every date: show the year once.
  const oneYear = sorted.length > 1 && sorted.every(d => d.slice(0, 4) === sorted[0].slice(0, 4));
  const list = sorted.map(d => fmtDate(d, oneYear));
  const max = MAX_DATES[f];
  const shown = list.slice(0, max).join(', ');
  const more = list.length > max ? ` … +${list.length - max} more` : '';
  return `${shown}${more}${oneYear ? ` ${sorted[0].slice(0, 4)}` : ''}`;
}

const CSS_BASE = `
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: #fff; }
body { font-family: Inter, 'Noto Sans Telugu', 'Noto Sans Devanagari', system-ui, sans-serif; color: #2a1a14; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.te { font-family: 'Noto Sans Telugu', Inter, sans-serif; }
.mono { font-family: ui-monospace, Consolas, 'Courier New', monospace; }
.hd { display: flex; align-items: center; gap: 4mm; }
.logo { border-radius: 50%; object-fit: cover; object-position: top; border: 0.6mm solid #D4AF37; background: #fff; }
.hd h1 { font-family: Georgia, 'Times New Roman', serif; font-weight: 700; line-height: 1.15; }
.hd p { line-height: 1.35; }
.hd .branch { font-weight: 600; }
.titlebar { display: flex; align-items: center; justify-content: space-between; gap: 3mm; }
.titlebar h2 { font-family: Georgia, 'Times New Roman', serif; }
.status { display: inline-block; border: 0.35mm solid currentColor; border-radius: 99px; font-weight: 700; text-transform: uppercase; letter-spacing: .06em; white-space: nowrap; }
.status.green { color: #047857; } .status.amber { color: #b45309; } .status.blue { color: #0369a1; } .status.red { color: #b91c1c; }
dl.rows { display: grid; grid-template-columns: auto 1fr; column-gap: 4mm; row-gap: 1.4mm; }
dl.rows dt { color: #78716c; white-space: nowrap; }
dl.rows dd { font-weight: 600; overflow-wrap: anywhere; }
.seva-name { font-family: Georgia, 'Times New Roman', serif; font-weight: 700; }
.sub { color: #78716c; }
.qr img { display: block; image-rendering: pixelated; }
.ref { font-weight: 700; letter-spacing: .04em; }
.serial { font-family: Georgia, 'Times New Roman', serif; font-weight: 700; font-size: 14pt; line-height: 1.25; overflow-wrap: anywhere; }
.amount .total { font-weight: 700; }
.notes { list-style: none; color: #57534e; }
.notes li { position: relative; padding-left: 3mm; }
.notes li::before { content: '•'; position: absolute; left: 0; }
.foot { display: flex; justify-content: space-between; gap: 3mm; color: #78716c; }
.foot .q { color: #A02D23; }
`;

const CSS: Record<Exclude<SlipFormat, 'thermal'>, string> = {
  a4: `
@page { size: A4 portrait; margin: 0; }
.slip { width: 210mm; min-height: 296mm; padding: 0 0 12mm; display: flex; flex-direction: column; font-size: 10.5pt; }
.hd { background: #A02D23; color: #fff; padding: 8mm 14mm; border-bottom: 1.4mm solid #D4AF37; }
.logo { width: 22mm; height: 22mm; }
.hd h1 { font-size: 21pt; } .hd p { font-size: 9.5pt; opacity: .92; }
.titlebar { margin: 9mm 14mm 0; }
.titlebar h2 { font-size: 17pt; } .status { font-size: 8pt; padding: 1.2mm 3.5mm; }
.body { display: grid; grid-template-columns: 1fr 64mm; gap: 8mm; margin: 6mm 14mm 0; }
.main { display: flex; flex-direction: column; gap: 6mm; }
.card { border: 0.3mm solid #e7e1d6; border-radius: 3mm; padding: 5mm; }
.seva.card { background: #FBF6EE; border-color: #D4AF37; }
.seva-name { font-size: 15pt; } .sub { font-size: 9.5pt; margin: 1mm 0 3.5mm; }
.qr { border: 0.3mm solid #e7e1d6; border-radius: 3mm; padding: 5mm; text-align: center; align-self: start; }
.qr img { width: 52mm; height: 52mm; margin: 0 auto; }
.qr .label { font-size: 8pt; color: #78716c; margin-top: 4mm; }
.qr .ref { font-size: 15pt; color: #A02D23; margin-top: 1mm; }
.qr .cap { font-size: 8pt; color: #78716c; margin-top: 3mm; }
.amount { display: flex; justify-content: space-between; align-items: baseline; border-top: 0.3mm dashed #D4AF37; margin-top: 4mm; padding-top: 3.5mm; }
.amount .total { font-size: 16pt; color: #A02D23; }
.notes { margin: 8mm 14mm 0; font-size: 9pt; display: grid; gap: 1.6mm; }
.foot { margin: auto 14mm 0; padding-top: 4mm; border-top: 0.3mm solid #e7e1d6; font-size: 8.5pt; }
.foot .q { font-size: 11pt; }
`,
  a5: `
@page { size: A5 landscape; margin: 0; }
.slip { width: 210mm; height: 147mm; overflow: hidden; display: flex; flex-direction: column; font-size: 9pt; }
.hd { background: #A02D23; color: #fff; padding: 4mm 9mm; border-bottom: 1mm solid #D4AF37; }
.logo { width: 15mm; height: 15mm; }
.hd h1 { font-size: 15pt; } .hd p { font-size: 8pt; opacity: .92; }
.titlebar { margin: 4mm 9mm 0; }
.titlebar h2 { font-size: 13pt; } .status { font-size: 7pt; padding: 0.8mm 3mm; }
.body { display: grid; grid-template-columns: 1fr 1fr 46mm; gap: 5mm; margin: 3mm 9mm 0; }
.main { display: contents; }
.card { border: 0.3mm solid #e7e1d6; border-radius: 2.5mm; padding: 3.5mm; }
.seva.card { background: #FBF6EE; border-color: #D4AF37; }
dl.rows { row-gap: 1mm; column-gap: 3mm; }
.seva-name { font-size: 11.5pt; } .sub { font-size: 8pt; margin: 0.6mm 0 2.5mm; }
.qr { border: 0.3mm solid #e7e1d6; border-radius: 2.5mm; padding: 3mm; text-align: center; align-self: start; }
.qr img { width: 38mm; height: 38mm; margin: 0 auto; }
.qr .label { font-size: 7pt; color: #78716c; margin-top: 2mm; }
.qr .ref { font-size: 11pt; color: #A02D23; }
.qr .cap { font-size: 7pt; color: #78716c; margin-top: 1.5mm; }
.amount { display: flex; justify-content: space-between; align-items: baseline; border-top: 0.3mm dashed #D4AF37; margin-top: 2.5mm; padding-top: 2mm; }
.amount .total { font-size: 12.5pt; color: #A02D23; }
.notes { margin: 3mm 9mm 0; font-size: 7.5pt; display: grid; gap: 0.8mm; }
.foot { margin: auto 9mm 0; padding: 2mm 0 4mm; border-top: 0.3mm solid #e7e1d6; font-size: 7.5pt; }
`,
};

/** Thermal roll: black only, no fills. Sizes scale down for the 2-inch (58 mm) roll. */
function thermalCss(w: ThermalWidth) {
  const k = w === 58 ? 0.86 : 1;
  const pt = (n: number) => `${(n * k).toFixed(1)}pt`;
  const mm = (n: number) => `${(n * k).toFixed(1)}mm`;
  const qr = w === 58 ? 32 : 40;
  return `
@page { size: ${rollPageMm(w)}mm 200mm; margin: 0; }
html, body { width: ${rollPageMm(w)}mm; margin: 0; padding: 0; }
body { color: #000; }
/* Print area is centred on the roll (72 mm on 80 mm paper, 48 mm on 58 mm) so nothing is clipped or shifted. */
.slip { width: ${rollPrintMm(w)}mm; margin: 0 auto; text-align: center; padding: 3mm 1mm 2mm; font-size: ${pt(10.5)}; line-height: 1.3; }
.hd { flex-direction: column; text-align: center; gap: 1mm; padding-bottom: 2.5mm; border-bottom: 0.4mm dashed #000; }
.logo { width: ${mm(14)}; height: ${mm(14)}; filter: grayscale(1) contrast(1.15); border-color: #000; }
.hd h1 { font-size: ${pt(13)}; } .hd p { font-size: ${pt(9)}; }
.titlebar { flex-direction: column; gap: 1mm; text-align: center; margin-top: 2.5mm; }
.titlebar h2 { font-size: ${pt(12.5)}; letter-spacing: .08em; text-transform: uppercase; }
.status, .status.green, .status.amber, .status.blue, .status.red { color: #000; font-size: ${pt(8.5)}; padding: 0.6mm 3mm; border-width: 0.4mm; }
.body { display: flex; flex-direction: column; }
.qr { order: -1; text-align: center; padding: 2.5mm 0; border-bottom: 0.4mm dashed #000; }
.qr img { width: ${qr}mm; height: ${qr}mm; margin: 0 auto; }
.qr .serial { font-size: ${pt(14)}; padding: 1mm 0; }
.qr .label { display: none; }
.qr .ref { font-size: ${pt(15)}; margin-top: 1mm; }
.qr .cap { font-size: ${pt(8.5)}; }
.card { padding: 2.5mm 0; border-bottom: 0.4mm dashed #000; }
dl.rows { column-gap: 2.5mm; row-gap: 0.6mm; text-align: left; }
dl.rows dd { min-width: 0; }
.notes li { text-align: left; }
dl.rows dt { color: #000; }
${w === 58 ? 'dl.rows { grid-template-columns: 1fr; row-gap: 0; } dl.rows dt { font-size: 7.5pt; margin-top: 1mm; }' : ''}
.seva-name { font-size: ${pt(12)}; } .sub { color: #000; font-size: ${pt(9)}; margin-bottom: 1.5mm; }
.amount { display: flex; justify-content: space-between; align-items: baseline; margin-top: 2mm; padding-top: 1.5mm; border-top: 0.3mm solid #000; }
.amount .total { font-size: ${pt(14)}; }
.notes { color: #000; font-size: ${pt(8.5)}; padding: 2.5mm 0; border-bottom: 0.4mm dashed #000; display: grid; gap: 0.8mm; }
.foot { flex-direction: column; align-items: center; text-align: center; color: #000; font-size: ${pt(8)}; padding-top: 2mm; gap: 0.5mm; }
.foot .q { color: #000; font-size: ${pt(10)}; }
`;
}

/** One slip's markup (<div class="slip">…</div>); the page CSS comes from docHtml(). */
async function slipBlock(b: SlipData, f: SlipFormat): Promise<string> {
  const counter = b.source === 'counter';
  // Counter tickets carry a serial number instead of a QR code (online slips keep the QR for check-in).
  const qr = counter ? '' : await QRCode.toDataURL(slipQrPayload(b.booking_ref), { margin: 1, width: 480, errorCorrectionLevel: 'M' });
  const logo = new URL(logoUrl, window.location.href).href;
  const online = b.seva_mode === 'online';
  const credit = b.payment_status === 'credit';
  const st = STATUS[b.status] ?? { text: b.status, cls: '' };
  const pay = credit ? 'On credit · payment due' : `Paid by ${PAY_LABEL[b.payment_mode ?? 'UPI'] ?? b.payment_mode}`;
  const adds = !!b.unit_price && Math.abs(b.unit_price * b.seva_dates.length - b.total_amount) < 0.01;
  const unit = b.custom_amount ? 'Custom amount' : adds && b.seva_dates.length > 1 ? `${formatINR(b.unit_price!)} × ${b.seva_dates.length}` : '';

  const row = (k: string, v: string | null | undefined, cls = '') => (v ? `<dt>${esc(k)}</dt><dd class="${cls}">${esc(v)}</dd>` : '');
  const notes = [
    b.status === 'pending'
      ? (online ? 'Your payment is being verified by the temple office.' : 'Payment is being verified. Carry this slip; it will be confirmed at the counter.')
      : online
        ? 'The priests will perform this seva and sankalpam in your name on the dates above. No temple visit is needed.'
        : 'Please arrive 15 minutes before the seva and show this slip at the temple counter.',
    `Temple timings: ${TEMPLE.timings.map(t => `${t.label} ${t.value}`).join(', ')}.`,
    ...(b.visit_count ? [`Visits recorded: ${b.visit_count} of ${b.seva_dates.length}.`] : []),
  ];
  // Thermal receipts stay short: drop the timings line.
  const shownNotes = f === 'thermal' ? notes.filter((_, i) => i !== 1) : notes;
  const printed = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

  return `<div class="slip">
  <header class="hd">
    <img class="logo" src="${esc(logo)}" alt="">
    <div>
      <h1>${esc(TEMPLE.fullName)}</h1>
      <p class="te">${esc(TEMPLE.teluguFullName)}</p>
      <p class="branch">Branch: ${esc(TEMPLE.branchName)} · <span class="te">${esc(TEMPLE.branchTeluguName)}</span></p>
      <p>${f === 'thermal' ? '' : `${esc(TEMPLE.addressLines[0])}, ${esc(TEMPLE.addressLines[1]?.split(',')[0] || '')} · `}Ph: ${esc(TEMPLE.phone)}</p>
    </div>
  </header>
  <div class="titlebar">
    <h2>${counter ? 'Seva Ticket' : 'Seva Booking Slip'}</h2>
    <span class="status ${st.cls}">${esc(st.text)}</span>
  </div>
  <div class="body">
    <div class="main">
      <section class="who card"><dl class="rows">
        ${row('Devotee', b.devotee_name)}
        ${row('Mobile', b.mobile ? `+91 ${b.mobile}` : '')}
        ${row('Gotram', b.gotram)}
        ${row('Nakshatram', b.nakshatram)}
        ${row('Family', b.family_members)}
        ${row(`Participation (${b.participants?.length ?? 0})`, membersLine(b))}
      </dl></section>
      <section class="seva card">
        <p class="seva-name">${esc(b.seva_name)}</p>
        <p class="sub">${esc(shortCategory(b.category))} · ${esc(cap(b.seva_type))} seva</p>
        <dl class="rows">
          ${row(b.seva_dates.length > 1 ? `Dates (${b.seva_dates.length})` : 'Date', datesText(b.seva_dates, f))}
          ${row('Mode', online ? 'Online seva (no visit needed)' : 'Temple visit')}
          ${online ? '' : row('Seva time', counter ? sevaTimeText(b) : b.slot_label)}
          ${row('Persons attending', String(personsCount(b)))}
          ${counter ? row('Issued on', fmtDate(b.created_at ?? new Date().toISOString())) : ''}
        </dl>
        <div class="amount"><span>${esc(unit ? `${unit} · ${pay}` : pay)}</span><span class="total">${esc(formatINR(b.total_amount))}</span></div>
      </section>
    </div>
    <aside class="qr">
      ${counter
        ? `<p class="serial">${esc(ticketNoLabel(b) || b.seva_name)}</p>`
        : `<img src="${qr}" alt="QR ${esc(b.booking_ref)}">
      <p class="label">Booking reference</p>
      <p class="ref mono">${esc(b.booking_ref)}</p>
      <p class="cap">${online ? 'Booking reference QR' : 'Show this QR at the temple counter'}</p>`}
    </aside>
  </div>
  <ul class="notes">${shownNotes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>
  <footer class="foot">
    <span>${b.created_at ? `Booked ${esc(fmtDate(b.created_at))} · ` : ''}Printed ${esc(printed)}</span>
    <span class="q te">${esc(TEMPLE.quote)}</span>
  </footer>
</div>`;
}

/** Wraps slips in a printable document: A4 / A5 one slip per sheet, thermal one after another. */
function docHtml(title: string, blocks: string[], f: SlipFormat, thermalWidth: ThermalWidth) {
  // Every format: one slip per page (thermal pages are sized per slip in printHtml).
  const multi = '.slip + .slip { break-before: page; }';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>${esc(title)}</title>
${PRINT_FONT_LINKS}
<style>${CSS_BASE}${f === 'thermal' ? thermalCss(thermalWidth) : CSS[f]}${multi}</style></head><body>
${blocks.join('\n')}
</body></html>`;
}

/** The slip as a complete printable HTML document. */
export async function slipHtml(b: SlipData, f: SlipFormat, thermalWidth: ThermalWidth = readPrintSettings().thermalWidth): Promise<string> {
  const title = `${b.source === 'counter' ? 'Seva ticket' : 'Seva booking slip'} ${b.booking_ref}`;
  return docHtml(title, [await slipBlock(b, f)], f, thermalWidth);
}

export async function printSlip(b: SlipData, f: SlipFormat) {
  await printSlips([b], f);
}

/** Several slips in one print job (Admin → Bookings bulk "Print slips"). */
export async function printSlips(list: SlipData[], f: SlipFormat) {
  if (list.length === 0) return;
  const w = readPrintSettings().thermalWidth;
  const blocks = await Promise.all(list.map(b => slipBlock(b, f)));
  const title = list.length === 1 ? `${list[0].source === 'counter' ? 'Seva ticket' : 'Seva booking slip'} ${list[0].booking_ref}` : `${list.length} seva slips`;
  await printHtml(docHtml(title, blocks, f, w), f === 'thermal' ? { rollWidthMm: rollPageMm(w), pageSelector: '.slip' } : {});
}
