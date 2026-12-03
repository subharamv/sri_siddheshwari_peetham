// Print preferences for this device (Admin → Account → Print settings).
// Stored per browser, not in the database: each counter PC has its own printer
// (a thermal roll at the counter, an A4 laser in the office), so each keeps its own setup.
import { useEffect, useState } from 'react';

export type SlipFormat = 'a4' | 'a5' | 'thermal';
export type PriestFormat = 'a4' | 'thermal';
/** Thermal roll width in mm: 58 = 2-inch, 80 = 3-inch. */
export type ThermalWidth = 58 | 80;
/** auto = one click prints in the default format; ask = choose the format every time. */
export type PrintMode = 'auto' | 'ask';

export type PrintSettings = {
  slipFormat: SlipFormat;
  slipMode: PrintMode;
  /** Counter: print the ticket as soon as it is generated. */
  autoPrintTicket: boolean;
  priestFormat: PriestFormat;
  priestMode: PrintMode;
  /** Languages for the one-click priest list. */
  priestLanguages: ('en' | 'te' | 'hi')[];
  /** Paper width of this computer's thermal printer. */
  thermalWidth: ThermalWidth;
  /** Free-text name of the printer this device should use, shown as a reminder. */
  printerName: string;
};

export const SLIP_FORMATS: { key: SlipFormat; label: string; hint: string }[] = [
  { key: 'a4', label: 'A4 portrait', hint: '210 × 297 mm · office laser / inkjet' },
  { key: 'a5', label: 'A5 landscape', hint: '210 × 148 mm · half sheet' },
  { key: 'thermal', label: 'Thermal receipt', hint: '2 or 3-inch roll · counter printer' },
];

/** Formats offered on admin / device screens: thermal only (A4 and A5 are disabled there). */
export const DEVICE_SLIP_FORMATS = SLIP_FORMATS.filter(f => f.key === 'thermal');
export const DEVICE_PRIEST_FORMATS_KEYS: PriestFormat[] = ['thermal'];

export const PRIEST_FORMATS: { key: PriestFormat; label: string; hint: string }[] = [
  { key: 'a4', label: 'A4 sheet', hint: 'Table per seva, one page per day' },
  { key: 'thermal', label: 'Thermal receipt', hint: 'Compact list on the receipt roll' },
];

export const DEFAULT_PRINT_SETTINGS: PrintSettings = {
  slipFormat: 'thermal', slipMode: 'auto', autoPrintTicket: false, priestFormat: 'thermal', priestMode: 'auto', priestLanguages: ['en'], thermalWidth: 80, printerName: '',
};

const KEY = 'lp-print-settings';
const EVENT = 'lp-print-settings';

export function readPrintSettings(): PrintSettings {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = { ...DEFAULT_PRINT_SETTINGS, ...(JSON.parse(raw) as Partial<PrintSettings>) };
      // Older saves used 'thermal80' before the 2 / 3-inch choice existed.
      if ((s.slipFormat as string) === 'thermal80') s.slipFormat = 'thermal';
      if ((s.priestFormat as string) === 'thermal80') s.priestFormat = 'thermal';
      // A4 / A5 are switched off in the admin settings: this device always prints thermal.
      s.slipFormat = 'thermal';
      s.priestFormat = 'thermal';
      if (s.thermalWidth !== 58 && s.thermalWidth !== 80) s.thermalWidth = 80;
      return s;
    }
  } catch { /* storage blocked or bad JSON */ }
  return DEFAULT_PRINT_SETTINGS;
}

export function savePrintSettings(s: PrintSettings) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage blocked */ }
  window.dispatchEvent(new Event(EVENT));
}

/** Current settings, kept in sync across components and browser tabs. */
export function usePrintSettings(): PrintSettings {
  const [s, setS] = useState<PrintSettings>(readPrintSettings);
  useEffect(() => {
    const sync = () => setS(readPrintSettings());
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => { window.removeEventListener(EVENT, sync); window.removeEventListener('storage', sync); };
  }, []);
  return s;
}

export const THERMAL_WIDTHS: { key: ThermalWidth; label: string; hint: string }[] = [
  { key: 80, label: '3 inch', hint: '80 mm roll · 72 mm print' },
  { key: 58, label: '2 inch', hint: '58 mm roll · 48 mm print' },
];

/** Paper width the printer driver reports (an "80 mm" roll is 79.5 mm) and the centred area that actually prints. */
export const rollPageMm = (w: ThermalWidth) => (w === 80 ? 79.5 : 58);
export const rollPrintMm = (w: ThermalWidth) => (w === 80 ? 72 : 48);

/** "Thermal 3 inch (80 mm)" label for buttons and menus. */
export const thermalLabel = (w: ThermalWidth) => `Thermal ${w === 58 ? '2' : '3'} inch (${w} mm)`;
