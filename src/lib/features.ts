// Master switch for online seva booking, donations and the admin area.
// Keep this false until BOTH are in place: a working database with the privacy
// fix applied, and a real payment gateway. (The booking form takes card details
// but does not charge them.)
export const ONLINE_SERVICES: boolean = false;

export const OFFICE_PHONE = '+91 9443184738';
export const OFFICE_PHONE_HREF = 'tel:+919443184738';
export const OFFICE_EMAIL = 'feedback@srisiddheshwaripeetham.com';

export const officeMailto = (subject: string, body = '') =>
  `mailto:${OFFICE_EMAIL}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ''}`;

// Goshala (cow shelter) donation account, copied from the Peetham's own notice.
export const GOSHALA_ACCOUNT = {
  trust: 'Sri Trivikrama Ramananda Trust',
  bank: 'State Bank of India',
  branch: 'Tenkasi',
  accountNumber: '10955561614',
  ifsc: 'SBIN0000928',
};
