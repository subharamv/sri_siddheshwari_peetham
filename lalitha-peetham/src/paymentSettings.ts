// UPI ID + payee name used by every payment QR (booking form, Admin → Counter).
// Admins change them in Admin → Account → Payment QR; the site reads them from /api/settings.
// Until that answers (or if it fails), the built-in TEMPLE values are used.
import { useEffect, useState } from 'react';
import { api } from './api';
import { TEMPLE } from './data';

export type PaymentSettings = { upi_id: string; upi_payee_name: string };

const FALLBACK: PaymentSettings = { upi_id: TEMPLE.upiId, upi_payee_name: 'SRI LALITHA PEETHAM' };
let cached: Promise<PaymentSettings> | null = null;

export function loadPaymentSettings(force = false) {
  if (!cached || force) {
    cached = api.get<PaymentSettings>('/api/settings')
      .then(s => ({ upi_id: s.upi_id || FALLBACK.upi_id, upi_payee_name: s.upi_payee_name || FALLBACK.upi_payee_name }))
      .catch(() => { cached = null; return FALLBACK; });
  }
  return cached;
}

export function usePaymentSettings(): PaymentSettings {
  const [s, setS] = useState<PaymentSettings>(FALLBACK);
  useEffect(() => {
    let cancelled = false;
    loadPaymentSettings().then(v => { if (!cancelled) setS(v); });
    return () => { cancelled = true; };
  }, []);
  return s;
}

/** UPI deep link with the exact amount. The UPI ID stays literal: some apps reject an encoded '@'. */
export const upiPayLink = (s: PaymentSettings, amount: number, note: string) =>
  `upi://pay?pa=${s.upi_id}&pn=${encodeURIComponent(s.upi_payee_name)}&am=${amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(note.slice(0, 60))}`;
