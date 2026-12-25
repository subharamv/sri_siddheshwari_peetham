// Donation receipts (General, Anna Prasada seva, Goseva) and the priest's Anna Prasadam announcement slip.
// Same three paper sizes as the seva slip (A4, A5, thermal roll), printed through the browser so Telugu renders.
//   Receipt        → for the donor: names, gotram, address, amount (in words), payment.
//   Priest slip    → only when "announce names during Anna Prasadam" is ticked: the names to announce.
//   Announcements  → every ticked Anna Prasada donation for one day, as one list for the priest.
import { TEMPLE, donationPurposeLabel, formatINR, type Donation } from './data';
import { PRINT_FONT_LINKS, escHtml as esc, printHtml } from './printDoc';
import { readPrintSettings, rollPageMm, rollPrintMm, type SlipFormat, type ThermalWidth } from './printSettings';
import logoUrl from './assets/lalitha-ammavaru.jpg';

const PAY: Record<string, string> = { cash: 'Cash', card: 'Card', UPI: 'UPI' };
const fmtDate = (iso: string) =>
  new Date(`${iso.slice(0, 10)}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' });

// ── Amount in words (Indian numbering: thousand, lakh, crore) ────────────────
const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve',
  'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
const two = (n: number) => (n < 20 ? ONES[n] : `${TENS[Math.floor(n / 10)]}${n % 10 ? ` ${ONES[n % 10]}` : ''}`);
const three = (n: number) => [n >= 100 ? `${ONES[Math.floor(n / 100)]} Hundred` : '', two(n % 100)].filter(Boolean).join(' ');
export function amountInWords(amount: number): string {
  const rupees = Math.floor(amount);
  const paise = Math.round((amount - rupees) * 100);
  if (rupees === 0 && paise === 0) return 'Zero Rupees Only';
  const parts: string[] = [];
  const crore = Math.floor(rupees / 1e7);
  const lakh = Math.floor((rupees % 1e7) / 1e5);
  const thousand = Math.floor((rupees % 1e5) / 1e3);
  const rest = rupees % 1e3;
  if (crore) parts.push(`${crore >= 100 ? three(crore) : two(crore)} Crore`);
  if (lakh) parts.push(`${two(lakh)} Lakh`);
  if (thousand) parts.push(`${two(thousand)} Thousand`);
  if (rest) parts.push(three(rest));
  return `${parts.join(' ')} Rupees${paise ? ` and ${two(paise)} Paise` : ''} Only`;
}

const CSS_BASE = `
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: #fff; }
body { font-family: Inter, 'Noto Sans Telugu', system-ui, sans-serif; color: #2a1a14; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.te { font-family: 'Noto Sans Telugu', Inter, sans-serif; }
.mono { font-family: ui-monospace, Consolas, 'Courier New', monospace; }
.hd { display: flex; align-items: center; gap: 4mm; }
.logo { border-radius: 50%; object-fit: cover; object-position: top; border: 0.6mm solid #D4AF37; background: #fff; }
.hd h1 { font-family: Georgia, 'Times New Roman', serif; font-weight: 700; line-height: 1.15; }
.hd p { line-height: 1.35; }
.title { display: flex; justify-content: space-between; align-items: baseline; gap: 3mm; }
.title h2 { font-family: Georgia, 'Times New Roman', serif; }
.status { border: 0.35mm solid currentColor; border-radius: 99px; font-weight: 700; text-transform: uppercase; letter-spacing: .06em; white-space: nowrap; }
.status.ok { color: #047857; } .status.wait { color: #b45309; } .status.no { color: #b91c1c; }
dl.rows { display: grid; grid-template-columns: auto 1fr; column-gap: 4mm; row-gap: 1.4mm; }
dl.rows dt { color: #78716c; white-space: nowrap; }
dl.rows dd { font-weight: 600; overflow-wrap: anywhere; }
.amt { display: flex; justify-content: space-between; align-items: baseline; gap: 3mm; border-top: 0.3mm dashed #D4AF37; }
.amt .v { font-weight: 700; }
.words { font-style: italic; }
.thanks { color: #57534e; }
.sign { display: flex; justify-content: space-between; align-items: flex-end; gap: 6mm; }
.sign span { border-top: 0.3mm solid #a8a29e; padding-top: 1mm; color: #78716c; }
.announce { border: 0.5mm solid #A02D23; color: #A02D23; font-weight: 700; text-align: center; }
table.list { width: 100%; border-collapse: collapse; }
table.list th, table.list td { border: 0.3mm solid #d6d3d1; padding: 1.6mm 2mm; text-align: left; vertical-align: top; }
table.list th { background: #FBF6EE; font-size: 8.5pt; text-transform: uppercase; letter-spacing: .05em; }
`;

const PAGE_CSS: Record<Exclude<SlipFormat, 'thermal'>, string> = {
  a4: `
@page { size: A4 portrait; margin: 0; }
.slip { width: 210mm; min-height: 148mm; padding: 0 0 10mm; font-size: 10.5pt; display: flex; flex-direction: column; gap: 5mm; }
.hd { background: #A02D23; color: #fff; padding: 7mm 14mm; border-bottom: 1.4mm solid #D4AF37; }
.logo { width: 20mm; height: 20mm; } .hd h1 { font-size: 19pt; } .hd p { font-size: 9.5pt; opacity: .92; }
.inner { margin: 0 14mm; display: flex; flex-direction: column; gap: 5mm; }
.title h2 { font-size: 17pt; } .status { font-size: 8pt; padding: 1.2mm 3.5mm; }
.card { border: 0.3mm solid #e7e1d6; border-radius: 3mm; padding: 5mm; }
.amt { padding-top: 3mm; margin-top: 3mm; } .amt .v { font-size: 18pt; color: #A02D23; }
.words { font-size: 9.5pt; } .sign { margin-top: 10mm; font-size: 9pt; } .announce { font-size: 10pt; padding: 2mm; border-radius: 2mm; }
.list-page { padding: 12mm 14mm; font-size: 10.5pt; } .list-page h2 { font-family: Georgia, serif; font-size: 16pt; margin: 4mm 0 2mm; }
`,
  a5: `
@page { size: A5 landscape; margin: 0; }
.slip { width: 210mm; height: 147mm; overflow: hidden; font-size: 9pt; display: flex; flex-direction: column; gap: 3mm; }
.hd { background: #A02D23; color: #fff; padding: 4mm 9mm; border-bottom: 1mm solid #D4AF37; }
.logo { width: 14mm; height: 14mm; } .hd h1 { font-size: 14pt; } .hd p { font-size: 8pt; opacity: .92; }
.inner { margin: 0 9mm; display: flex; flex-direction: column; gap: 3mm; }
.title h2 { font-size: 13pt; } .status { font-size: 7pt; padding: 0.8mm 3mm; }
.card { border: 0.3mm solid #e7e1d6; border-radius: 2.5mm; padding: 3.5mm; }
dl.rows { row-gap: 0.8mm; }
.amt { padding-top: 2mm; margin-top: 2mm; } .amt .v { font-size: 14pt; color: #A02D23; }
.words { font-size: 8pt; } .sign { margin-top: 5mm; font-size: 8pt; } .announce { font-size: 9pt; padding: 1.5mm; border-radius: 2mm; }
.list-page { padding: 8mm 9mm; font-size: 9pt; } .list-page h2 { font-family: Georgia, serif; font-size: 13pt; margin: 3mm 0 2mm; }
`,
};

function thermalCss(w: ThermalWidth) {
  const k = w === 58 ? 0.86 : 1;
  const pt = (n: number) => `${(n * k).toFixed(1)}pt`;
  return `
@page { size: ${rollPageMm(w)}mm 200mm; margin: 0; }
html, body { width: ${rollPageMm(w)}mm; } body { color: #000; }
.slip, .list-page { width: ${rollPrintMm(w)}mm; margin: 0 auto; padding: 3mm 1mm 2mm; font-size: ${pt(10)}; line-height: 1.3; display: flex; flex-direction: column; gap: 2mm; }
.hd { flex-direction: column; text-align: center; gap: 1mm; padding-bottom: 2mm; border-bottom: 0.4mm dashed #000; }
.logo { width: 13mm; height: 13mm; filter: grayscale(1); border-color: #000; }
.hd h1 { font-size: ${pt(12.5)}; } .hd p { font-size: ${pt(8.5)}; }
.inner { display: flex; flex-direction: column; gap: 2mm; }
.title { flex-direction: column; align-items: center; text-align: center; gap: 1mm; }
.title h2 { font-size: ${pt(12)}; text-transform: uppercase; letter-spacing: .08em; }
.status, .status.ok, .status.wait, .status.no { color: #000; font-size: ${pt(8)}; padding: 0.5mm 2.5mm; }
.card { padding: 1.5mm 0; border-bottom: 0.4mm dashed #000; }
dl.rows { column-gap: 2.5mm; row-gap: 0.5mm; } dl.rows dt { color: #000; }
${w === 58 ? 'dl.rows { grid-template-columns: 1fr; } dl.rows dt { font-size: 7.5pt; margin-top: 0.8mm; }' : ''}
.amt { padding-top: 1.5mm; margin-top: 1.5mm; border-top: 0.3mm solid #000; } .amt .v { font-size: ${pt(14)}; }
.words, .thanks { font-size: ${pt(8.5)}; color: #000; text-align: center; }
.sign { margin-top: 6mm; font-size: ${pt(8)}; } .sign span { color: #000; border-color: #000; }
.announce { color: #000; border-color: #000; font-size: ${pt(9.5)}; padding: 1.2mm; }
table.list th, table.list td { border-color: #000; padding: 0.8mm 1mm; font-size: ${pt(8.5)}; } table.list th { background: none; }
.list-page h2 { font-size: ${pt(11.5)}; text-align: center; }
`;
}

const header = (f: SlipFormat) => {
  const logo = new URL(logoUrl, window.location.href).href;
  return `<header class="hd">
    <img class="logo" src="${esc(logo)}" alt="">
    <div>
      <h1>${esc(TEMPLE.fullName)}</h1>
      <p class="te">${esc(TEMPLE.teluguFullName)}</p>
      <p>Branch: ${esc(TEMPLE.branchName)} · <span class="te">${esc(TEMPLE.branchTeluguName)}</span></p>
      <p>${f === 'thermal' ? '' : `${esc(TEMPLE.addressLines.join(', '))} · `}Ph: ${esc(TEMPLE.phone)}</p>
    </div>
  </header>`;
};
const row = (k: string, v: string | null | undefined) => (v ? `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>` : '');
const maskId = (v: string | null) => (v ? `${'X'.repeat(Math.max(0, v.length - 4))}${v.slice(-4)}` : '');

function receiptBlock(d: Donation, f: SlipFormat) {
  const st = d.status === 'approved' ? { t: 'Received', c: 'ok' } : d.status === 'rejected' ? { t: 'Rejected', c: 'no' } : { t: 'Verification pending', c: 'wait' };
  const pay = [PAY[d.payment_mode] ?? d.payment_mode, d.upi_reference && `UTR ${d.upi_reference}`, d.payment_reference && `Ref ${d.payment_reference}`].filter(Boolean).join(' · ');
  return `<div class="slip">
  ${header(f)}
  <div class="inner">
    <div class="title"><h2>Donation Receipt</h2><span class="status ${st.c}">${esc(st.t)}</span></div>
    <section class="card"><dl class="rows">
      ${row('Receipt No.', `${d.receipt_no ?? ''}${d.receipt_no ? ' · ' : ''}${d.receipt_ref}`)}
      ${row('Date', fmtDateTime(d.created_at))}
      ${row('Received from', d.donor_name)}
      ${row('Gotram', d.gotram)}
      ${row('Nakshatram', d.nakshatram)}
      ${row('Also in the names of', d.family_members)}
      ${row('Mobile', d.mobile ? `+91 ${d.mobile}` : '')}
      ${row('Address', d.address)}
      ${row('PAN', d.pan_number)}
      ${row('Aadhaar', maskId(d.aadhaar_number))}
    </dl></section>
    <section class="card">
      <dl class="rows">
        ${row('Towards', donationPurposeLabel(d.purpose))}
        ${row('Payment', pay)}
      </dl>
      <div class="amt"><span>Amount</span><span class="v">${esc(formatINR(d.amount))}</span></div>
      <p class="words">${esc(amountInWords(d.amount))}</p>
    </section>
    ${d.announce && d.announce_date ? `<p class="announce">Names will be announced during Anna Prasadam on ${esc(fmtDate(d.announce_date))}</p>` : ''}
    <p class="thanks">Received with thanks. May Sri Lalitha Ammavaru bless you and your family. <span class="te">${esc(TEMPLE.quote)}</span></p>
    ${f === 'thermal' ? '' : `<div class="sign"><span>${d.created_by ? `Issued by ${esc(d.created_by)}` : 'Online donation'}</span><span>Authorised signatory</span></div>`}
  </div>
</div>`;
}

/** Slip for the priest: the names to announce while Anna Prasadam is served. */
function priestBlock(d: Donation, f: SlipFormat) {
  return `<div class="slip">
  ${header(f)}
  <div class="inner">
    <div class="title"><h2>Anna Prasadam · Announce</h2><span class="status ok">${esc(fmtDate(d.announce_date ?? d.created_at))}</span></div>
    <section class="card"><dl class="rows">
      ${row('Donor', d.donor_name)}
      ${row('Gotram', d.gotram)}
      ${row('Nakshatram', d.nakshatram)}
      ${row('Also announce', d.family_members)}
      ${row('Receipt', `${d.receipt_no ?? ''} · ${d.receipt_ref}`)}
    </dl></section>
    <p class="thanks">For the priest: please announce these names while the Anna Prasadam is served.</p>
  </div>
</div>`;
}

function docHtml(title: string, blocks: string[], f: SlipFormat, w: ThermalWidth) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title>${PRINT_FONT_LINKS}
<style>${CSS_BASE}${f === 'thermal' ? thermalCss(w) : PAGE_CSS[f]}.slip + .slip { break-before: page; }</style></head><body>
${blocks.join('\n')}
</body></html>`;
}

const rollOpts = (f: SlipFormat, w: ThermalWidth) => (f === 'thermal' ? { rollWidthMm: rollPageMm(w), pageSelector: '.slip' } : {});

/** Donor receipt, plus the priest's slip when the names are to be announced. */
export async function printDonationReceipt(d: Donation, f: SlipFormat, opts: { withPriestSlip?: boolean } = {}) {
  const w = readPrintSettings().thermalWidth;
  const blocks = [receiptBlock(d, f), ...(opts.withPriestSlip && d.announce ? [priestBlock(d, f)] : [])];
  await printHtml(docHtml(`Donation receipt ${d.receipt_ref}`, blocks, f, w), rollOpts(f, w));
}

export async function printPriestSlip(d: Donation, f: SlipFormat) {
  const w = readPrintSettings().thermalWidth;
  await printHtml(docHtml(`Anna Prasadam announcement ${d.receipt_ref}`, [priestBlock(d, f)], f, w), rollOpts(f, w));
}

/** One list of every name to announce on a day (ticked, approved Anna Prasada donations). */
export async function printAnnouncementList(list: Donation[], day: string, f: SlipFormat) {
  const w = readPrintSettings().thermalWidth;
  const rows = list.map((d, i) => `<tr><td>${i + 1}</td><td><b>${esc(d.donor_name)}</b>${d.family_members ? `<br>${esc(d.family_members)}` : ''}</td><td>${esc(d.gotram ?? '')}</td>${f === 'thermal' ? '' : `<td>${esc(d.nakshatram ?? '')}</td><td>${esc(formatINR(d.amount))}</td>`}<td></td></tr>`).join('');
  const body = `<div class="list-page">${header(f)}
  <h2>Anna Prasadam · names to announce · ${esc(fmtDate(day))}</h2>
  ${list.length ? `<table class="list"><thead><tr><th>#</th><th>Names</th><th>Gotram</th>${f === 'thermal' ? '' : '<th>Nakshatram</th><th>Amount</th>'}<th>✓</th></tr></thead><tbody>${rows}</tbody></table>`
    : '<p>No names to announce for this day.</p>'}
  </div>`;
  await printHtml(docHtml(`Anna Prasadam announcements ${day}`, [body], f, w), f === 'thermal' ? { rollWidthMm: rollPageMm(w) } : {});
}
