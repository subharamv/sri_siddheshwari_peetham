// Booking slip PDF, generated in the browser. The QR code holds the booking reference,
// which the admin scanner (Admin → Scan QR) reads to check the devotee in at the temple.
// jsPDF's built-in fonts cover Latin only, so the slip avoids Telugu text and the ₹ sign.
import QRCode from 'qrcode';
import { TEMPLE } from './data';
import logoUrl from './assets/lalitha-ammavaru.jpg';

export interface SlipData {
  booking_ref: string;
  status: string;
  devotee_name: string;
  mobile: string;
  gotram?: string | null;
  nakshatram?: string | null;
  family_members?: string | null;
  seva_name: string;
  category: string;
  seva_type: string;
  seva_dates: string[];
  unit_price?: number | null;
  total_amount: number;
  created_at?: string | null;
  visit_count?: number;
  slot_label?: string | null;
  /** offline = temple visit, online = performed on the devotee's behalf. */
  seva_mode?: string | null;
  /** 'UPI' (default), 'cash', 'card' or 'credit'. */
  payment_mode?: string | null;
  payment_status?: string | null;
  /** 'counter' = issued at the temple counter (printed as "Seva Ticket"). */
  source?: string | null;
  /** Counter ticket serial, printed as "<Seva> - Ticket No. N" instead of a QR code. */
  ticket_no?: number | null;
  /** Prefix set in settings when the ticket was issued, e.g. "SLP-". */
  ticket_prefix?: string | null;
  /** Homam participation members (gotra namam chanted), each at the participation price. */
  participants?: { name: string; gotram: string | null }[] | null;
  /** true = amount set by an admin at the counter. */
  custom_amount?: boolean | null;
}

/** "Name (Gotram), Name" for the slip. */
export const membersLine = (b: Pick<SlipData, 'participants'>) =>
  (b.participants ?? []).map(p => (p.gotram ? `${p.name} (${p.gotram})` : p.name)).join(', ');

/** Persons attending: the devotee plus each name listed under family members. */
export const personsCount = (b: Pick<SlipData, 'family_members'>) =>
  1 + (b.family_members ?? '').split(/[,;\n]+/).map(x => x.trim()).filter(Boolean).length;

/** Ticket serial label, e.g. "Siva Abhishekam Ticket No. 1". */
export const ticketNoLabel = (b: Pick<SlipData, 'seva_name' | 'ticket_no' | 'ticket_prefix'>) =>
  b.ticket_no ? `${b.seva_name} Ticket No. ${b.ticket_prefix ?? ''}${b.ticket_no}` : '';

/** Seva time: the chosen pooja slot, else the time the counter ticket was issued (IST). */
export const sevaTimeText = (b: Pick<SlipData, 'slot_label' | 'created_at'>) => {
  if (b.slot_label) return b.slot_label;
  const d = b.created_at ? new Date(b.created_at) : new Date();
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });
};

/** What the QR code encodes. Kept as the plain reference so any scanner can read it. */
export const slipQrPayload = (ref: string) => ref;

const RED: [number, number, number] = [160, 45, 35];
const INK: [number, number, number] = [42, 26, 20];
const MUTED: [number, number, number] = [120, 113, 108];
const GOLD: [number, number, number] = [212, 175, 55];

const rs = (n: number) => `Rs. ${Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
const fmtDate = (iso: string) =>
  new Date(`${iso.slice(0, 10)}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
// Drop the "(Telugu)" suffix from category names; the PDF font can't draw it.
const latin = (s: string) => s.replace(/\s*\([^)]*\)\s*$/, '').replace(/[^\x20-\x7E]/g, '').trim();
/** User-entered text: keep printable Latin; anything else (e.g. Telugu) can't be drawn by the PDF font. */
const pdfText = (s: string | null | undefined) => (s ?? '').replace(/[^ -~]/g, '').replace(/\s+/g, ' ').trim() || '-';
const titleCase = (s: string) => (s === s.toUpperCase() ? s.toLowerCase().replace(/\b\w/g, m => m.toUpperCase()) : s);

const STATUS_LABEL: Record<string, { text: string; color: [number, number, number] }> = {
  pending: { text: 'PAYMENT VERIFICATION PENDING', color: [180, 83, 9] },
  approved: { text: 'CONFIRMED', color: [4, 120, 87] },
  completed: { text: 'COMPLETED - VISITED', color: [3, 105, 161] },
  rejected: { text: 'REJECTED', color: [185, 28, 28] },
};

/** Loads the logo as a small, circle-cropped PNG (transparent corners), so it sits round in the header. */
async function toDataUrl(url: string, size = 240) {
  const img = new Image();
  img.src = url;
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  ctx.clip();
  // Cover-crop the centre square, keeping the top of the image (the deity's face).
  const side = Math.min(img.width, img.height);
  ctx.drawImage(img, (img.width - side) / 2, 0, side, side, 0, 0, size, size);
  return canvas.toDataURL('image/png');
}

export async function downloadBookingSlip(b: SlipData) {
  const [{ jsPDF }, qr, logo] = await Promise.all([
    import('jspdf'),
    b.source === 'counter' ? Promise.resolve('') : QRCode.toDataURL(slipQrPayload(b.booking_ref), { margin: 1, width: 480, errorCorrectionLevel: 'M' }),
    toDataUrl(logoUrl).catch(() => null),
  ]);

  const doc = new jsPDF({ unit: 'mm', format: 'a5', compress: true }); // 148 x 210
  const W = 148;
  const M = 12;

  // ── Header band
  doc.setFillColor(...RED);
  doc.rect(0, 0, W, 34, 'F');
  doc.setFillColor(...GOLD);
  doc.rect(0, 34, W, 1.2, 'F');
  if (logo) {
    // Gold ring, white gap, then the round logo.
    doc.setFillColor(...GOLD);
    doc.circle(M + 10, 17, 11, 'F');
    doc.setFillColor(255, 255, 255);
    doc.circle(M + 10, 17, 10.2, 'F');
    doc.addImage(logo, 'PNG', M + 0.8, 7.8, 18.4, 18.4);
  }
  doc.setTextColor(255, 255, 255);
  doc.setFont('times', 'bold');
  doc.setFontSize(17);
  doc.text(TEMPLE.fullName, M + 25, 15);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(`Presiding deity: ${TEMPLE.presidingDeity}  |  ${TEMPLE.state}`, M + 25, 21);
  doc.text(`Phone: ${TEMPLE.phonePe}`, M + 25, 26);

  // ── Title + status
  let y = 46;
  doc.setTextColor(...INK);
  doc.setFont('times', 'bold');
  doc.setFontSize(15);
  doc.text('Seva Booking Slip', M, y);
  const st = STATUS_LABEL[b.status] ?? { text: b.status.toUpperCase(), color: MUTED };
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  const stW = doc.getTextWidth(st.text) + 6;
  doc.setDrawColor(...st.color);
  doc.setTextColor(...st.color);
  doc.roundedRect(W - M - stW, y - 4.6, stW, 6.4, 3, 3, 'S');
  doc.text(st.text, W - M - stW + 3, y);

  y += 7;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...MUTED);
  if (b.source === 'counter' && b.ticket_no) {
    doc.text('Ticket', M, y);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(...RED);
    doc.text(pdfText(ticketNoLabel(b)), M, y + 6);
  } else {
    doc.text('Booking reference', M, y);
    doc.setFont('courier', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(...RED);
    doc.text(b.booking_ref, M, y + 6);
  }

  // ── QR (right column)
  const qrSize = 40;
  const qrX = W - M - qrSize;
  const qrY = y - 2;
  const online = b.seva_mode === 'online';
  doc.setDrawColor(230, 225, 215);
  doc.roundedRect(qrX - 2, qrY - 2, qrSize + 4, qrSize + 4, 2, 2, 'S');
  if (qr) {
    doc.addImage(qr, 'PNG', qrX, qrY, qrSize, qrSize);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(...MUTED);
    doc.text(online ? 'Booking reference QR' : 'Show this QR at the temple counter', qrX + qrSize / 2, qrY + qrSize + 6, { align: 'center' });
  } else {
    // Counter ticket: serial number instead of a QR code.
    doc.setFont('times', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(...INK);
    const lines = doc.splitTextToSize(pdfText(b.seva_name), qrSize - 4) as string[];
    doc.text(lines, qrX + qrSize / 2, qrY + 12, { align: 'center' });
    doc.setFontSize(15);
    doc.setTextColor(...RED);
    doc.text(`Ticket No. ${b.ticket_no ? `${b.ticket_prefix ?? ''}${b.ticket_no}` : '-'}`, qrX + qrSize / 2, qrY + 12 + 7 * lines.length + 6, { align: 'center' });
  }

  // ── Details (left column)
  const rows: [string, string][] = [
    ['Devotee', pdfText(b.devotee_name)],
    ['Mobile', `+91 ${b.mobile}`],
    ...(b.gotram ? [['Gotram', pdfText(b.gotram)] as [string, string]] : []),
    ...(b.nakshatram ? [['Nakshatram', latin(b.nakshatram)] as [string, string]] : []),
    ...(b.family_members ? [['Family members', pdfText(b.family_members)] as [string, string]] : []),
    ...(b.participants?.length ? [['Participation', pdfText(membersLine(b))] as [string, string]] : []),
  ];
  const labelW = 28;
  const colW = qrX - M - 6 - labelW;
  y += 16;
  const drawRows = (list: [string, string][], width: number) => {
    for (const [k, v] of list) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(...MUTED);
      doc.text(k, M, y);
      doc.setTextColor(...INK);
      doc.setFont('helvetica', 'bold');
      const lines = doc.splitTextToSize(v || '-', width) as string[];
      doc.text(lines, M + labelW, y);
      y += 5.2 * lines.length + 1.2;
    }
  };
  drawRows(rows, colW);

  // ── Seva box (full width)
  y = Math.max(y, qrY + qrSize + 12) + 2;
  doc.setDrawColor(...GOLD);
  doc.setFillColor(251, 246, 238);
  const dates = b.seva_dates.map(fmtDate);
  const dateLines = doc.splitTextToSize(dates.join(',  '), W - 2 * M - labelW - 8) as string[];
  const boxH = 30 + 5.2 * Math.min(dateLines.length, 6) + ((b.source === 'counter' || b.slot_label) && !online ? 6.2 : 0) + 6.2 * (1 + (b.source === 'counter' ? 1 : 0)) + 6.2;
  doc.roundedRect(M, y, W - 2 * M, boxH, 3, 3, 'FD');
  y += 8;
  doc.setFont('times', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(...INK);
  doc.text(doc.splitTextToSize(pdfText(b.seva_name), W - 2 * M - 8)[0], M + 4, y);
  y += 5.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED);
  doc.text(`${titleCase(latin(b.category))}  |  ${b.seva_type.charAt(0).toUpperCase()}${b.seva_type.slice(1)} seva`, M + 4, y);
  y += 7;
  const inner = M + 4;
  doc.text(`Seva date${dates.length > 1 ? 's' : ''}`, inner, y);
  doc.setTextColor(...INK);
  doc.setFont('helvetica', 'bold');
  const shown = dateLines.slice(0, 6);
  if (dateLines.length > 6) shown[5] = `${shown[5]} ...`;
  doc.text(shown, inner + labelW, y);
  y += 5.2 * shown.length + 2;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED);
  doc.text('Seva mode', inner, y);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...(online ? [3, 105, 161] as [number, number, number] : INK));
  doc.text(online ? 'Online seva - no temple visit needed' : 'Temple visit (in person)', inner + labelW, y);
  y += 6.2;
  const timeText = b.source === 'counter' ? sevaTimeText(b) : b.slot_label;
  if (timeText && !online) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...MUTED);
    doc.text('Seva time', inner, y);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...INK);
    doc.text(pdfText(timeText.replace('·', '-')), inner + labelW, y);
    y += 6.2;
  }
  for (const [k, v] of [
    ['Persons', String(personsCount(b))],
    ...(b.source === 'counter' ? [['Issued on', fmtDate(b.created_at ?? new Date().toISOString())]] : []),
  ] as [string, string][]) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...MUTED);
    doc.text(k, inner, y);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...INK);
    doc.text(v, inner + labelW, y);
    y += 6.2;
  }
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...MUTED);
  const credit = b.payment_status === 'credit';
  doc.text(credit ? 'Amount due' : 'Amount paid', inner, y);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...RED);
  doc.setFontSize(11);
  // "rate x dates =" only when it adds up (weekday prices, participation members or a custom amount change the total).
  const unit = b.unit_price && Math.abs(b.unit_price * b.seva_dates.length - b.total_amount) < 0.01 ? `${rs(b.unit_price)} x ${b.seva_dates.length} = ` : '';
  const payLabel = credit ? 'ON CREDIT' : ({ cash: 'Cash', card: 'Card', UPI: 'UPI' } as Record<string, string>)[b.payment_mode ?? 'UPI'] ?? 'UPI';
  doc.text(`${unit}${rs(b.total_amount)} (${payLabel})`, inner + labelW, y);

  // ── Notes
  y += 14;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  const notes = [
    b.status === 'pending'
      ? (online ? 'Your payment is being verified by the temple office. You will see the status in My Bookings.'
        : 'Your payment is being verified by the temple office. Carry this slip; it will be confirmed at the counter.')
      : online
        ? 'The priests will perform this seva and sankalpam in your name on the dates above. You do not need to visit the temple.'
        : 'Please arrive 15 minutes before the seva and present this slip at the temple counter.',
    `Temple timings: ${TEMPLE.timings.map(t => `${t.label} ${t.value}`).join(', ')}.`.replace(/[–—]/g, '-'),
    ...(b.visit_count ? [`Visits recorded: ${b.visit_count} of ${b.seva_dates.length}.`] : []),
  ];
  for (const n of notes) {
    const lines = doc.splitTextToSize(`-  ${n}`, W - 2 * M) as string[];
    doc.text(lines, M, y);
    y += 4.2 * lines.length + 1;
  }

  // ── Footer
  doc.setDrawColor(230, 225, 215);
  doc.line(M, 196, W - M, 196);
  doc.setFontSize(7.5);
  doc.setTextColor(...MUTED);
  const booked = b.created_at ? `Booked on ${fmtDate(b.created_at)}  |  ` : '';
  doc.text(`${booked}Generated ${new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}`, M, 201);
  doc.setFont('times', 'italic');
  doc.setTextColor(...RED);
  doc.text('Sri Matha Saranam Mama', W - M, 201, { align: 'right' });

  doc.save(`Lalitha-Peetam-Slip-${b.booking_ref}.pdf`);
}
