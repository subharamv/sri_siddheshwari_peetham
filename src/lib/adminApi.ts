// All admin dashboard requests. The server checks the sign-in and every value again.
export type AdminProfile = { id: string; user_id: string; name: string; email: string; user_role: string; has_pin: boolean; pages: string[] };
export type AttendanceStatus = 'pending' | 'attended' | 'not_attended';
type Row = Record<string, any>;

export class ApiError extends Error { constructor(public status: number, message: string) { super(message); } }

export async function call<T = Row>(path: string, method = 'GET', data?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method, credentials: 'same-origin',
      headers: data ? { 'content-type': 'application/json' } : undefined,
      body: data ? JSON.stringify(data) : undefined,
    });
  } catch { throw new ApiError(0, 'Could not reach the website. Please check your connection and try again.'); }
  const out = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, out.error ?? 'Something went wrong. Please try again.');
  return out as T;
}

/** Runs a request; a failure is shown at the top of the dashboard and gives null. */
async function attempt<T>(action: () => Promise<T>): Promise<T | null> {
  try { return await action(); }
  catch (e) {
    const signedOut = e instanceof ApiError && e.status === 401;
    window.dispatchEvent(new CustomEvent(signedOut ? 'admin-signed-out' : 'admin-error', { detail: (e as Error).message }));
    return null;
  }
}
const change = async (path: string, method: string, data?: unknown) => (await attempt(() => call(path, method, data))) !== null;

export const indiaToday = () => new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);
export const toProfile = (u: Row): AdminProfile => ({ id: String(u.id), user_id: String(u.id), name: u.name, email: u.email, user_role: u.role, has_pin: !!u.has_pin, pages: String(u.pages ?? '').split(',').filter(Boolean) });

// The dashboard says "confirmed" for a payment the office has received
const payment = (s: string) => s === 'paid' ? 'confirmed' : s;
const unique = (list: (string | null)[]) => [...new Set(list.filter(Boolean))].join(', ') || null;
const toBooking = (b: Row) => ({
  id: b.id as string, devotee_phone: b.phone as string,
  seva_date: new Date(`${b.seva_date}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
  seva_date_iso: b.seva_date as string, seva_type: b.seva_type as string,
  slot_id: (b.items[0]?.slot_id ?? null) as string | null,
  slot_time: unique(b.items.map((i: Row) => i.slot_time)), slot_name: unique(b.items.map((i: Row) => i.slot_name)),
  family_members: b.family_members as string[], total: b.total as number, status: b.status as string,
  payment_method: (b.payment_method || 'Not recorded') as string, payment_status: payment(b.payment_status),
  attendance_status: b.attendance_status as string, checked_in_at: (b.checked_in_at || null) as string | null,
  created_at: b.created_at as string, gotra: b.gotra as string,
  devotee: { name: b.name as string, email: b.email as string, city: b.city as string, state: b.state as string },
  booking_deity_sevas: b.items as { deity_name: string; seva_name: string; price: number }[],
});
export type Booking = ReturnType<typeof toBooking>;

export async function getBookings(): Promise<Booking[]> {
  return await attempt(async () => {
    const all: Row[] = [];
    for (let page = 1; page <= 100; page++) {
      const r = await call<{ total: number; bookings: Row[] }>(`/admin/bookings?page=${page}`);
      all.push(...r.bookings);
      if (!r.bookings.length || all.length >= r.total) break;
    }
    return all.map(toBooking);
  }) ?? [];
}
export async function findBooking(id: string): Promise<Booking | null> {
  const r = await attempt(() => call<{ bookings: Row[] }>(`/admin/bookings?q=${encodeURIComponent(id)}`));
  const b = r?.bookings.find(x => x.id === id.trim().toUpperCase());
  return b ? toBooking(b) : null;
}
export const setAttendance = (id: string, status: string) =>
  change(`/admin/bookings/${id}`, 'PATCH', { attendance_status: status, checked_in_at: status === 'attended' ? new Date().toISOString() : '' });
export const setBookingPaid = (id: string, paid: boolean) => change(`/admin/bookings/${id}`, 'PATCH', { payment_status: paid ? 'paid' : 'unpaid' });

export async function getDonations() {
  const r = await attempt(() => call<{ donations: Row[] }>('/admin/donations'));
  return (r?.donations ?? []).map(d => ({
    id: d.id, donor_name: d.name, donor_phone: d.phone, donor_email: d.email, donation_type: d.purpose,
    amount: d.amount, message: d.message, payment_status: payment(d.payment_status), created_at: d.created_at,
  }));
}
export const setDonationPaid = (id: string, paid: boolean) => change(`/admin/donations/${id}`, 'PATCH', { payment_status: paid ? 'paid' : 'unpaid' });

export type Seva = { id: number; name: string; price: number };
export type Slot = { id: string; time: string; name: string; max_bookings: number; is_active: boolean; available_days: number[] };
export type Deity = { id: string; name: string; grad: string; sevas: string[] };
export async function getCatalog(): Promise<{ sevas: Seva[]; slots: Slot[]; deities: Deity[] }> {
  const r = await attempt(() => call<{ sevas: Seva[]; slots: Row[]; deities: Row[] }>('/admin/catalog'));
  if (!r) return { sevas: [], slots: [], deities: [] };
  return {
    sevas: r.sevas,
    slots: r.slots.map(s => ({ ...s, is_active: !!s.is_active, available_days: [...s.available_days].map(Number) })) as Slot[],
    deities: r.deities.map(d => ({ id: d.id, name: d.name, grad: d.grad, sevas: r.sevas.filter(s => d.sevaIds.includes(s.id)).map(s => s.name) })),
  };
}
export const addSeva = (name: string, price: number) => change('/admin/sevas', 'POST', { name, price });
export const setSevaPrice = (id: number, price: number) => change(`/admin/sevas/${id}`, 'PATCH', { price });
export const deleteSeva = (id: number) => change(`/admin/sevas/${id}`, 'DELETE');
export const setDeitySevas = (id: string, sevaIds: number[]) => change(`/admin/deities/${id}`, 'PATCH', { sevaIds });
const slotData = (s: Partial<Slot>) => ({ ...s, ...(s.available_days && { available_days: [...s.available_days].sort().join('') }) });
export const addSlot = (s: Omit<Slot, 'id'>) => change('/admin/slots', 'POST', slotData(s));
export const updateSlot = (id: string, s: Partial<Slot>) => change(`/admin/slots/${id}`, 'PATCH', slotData(s));

export async function getUsers() {
  const r = await attempt(() => call<{ users: Row[] }>('/admin/users'));
  return (r?.users ?? []).map(u => ({ ...toProfile(u), created_at: u.created_at as string }));
}
export type AdminUser = Awaited<ReturnType<typeof getUsers>>[number];

/** Who signed in last on this device, so the PIN screen can open first. The PIN itself is never stored. */
export type Remembered = { email: string; name: string; pin: boolean };
const KEY = 'admin-last-signin';
export const remembered = (): Remembered | null => {
  try { const r = JSON.parse(localStorage.getItem(KEY) ?? 'null'); return r && typeof r.email === 'string' ? r : null; } catch { return null; }
};
export const remember = (p: AdminProfile | null) => {
  try { if (p) localStorage.setItem(KEY, JSON.stringify({ email: p.email, name: p.name, pin: p.has_pin })); else localStorage.removeItem(KEY); } catch { /* private browsing */ }
};

/** Pages that can be given to an admin one by one. The server checks the same list. */
export const PAGES = [
  { id: 'overview', label: 'Overview', note: 'Totals, income and recent bookings' },
  { id: 'bookings', label: 'Bookings', note: 'All bookings and payments' },
  { id: 'slots', label: 'Slots', note: 'Seva timings' },
  { id: 'sevas', label: 'Sevas', note: 'Seva names and prices' },
  { id: 'deities', label: 'Deities', note: 'Sevas offered for each deity' },
  { id: 'attendance', label: 'Attendance', note: 'Check in one booking at a time' },
  { id: 'donations', label: 'Donations', note: 'Donors and amounts' },
  { id: 'devotees', label: 'Devotees', note: 'Names, phone numbers and history' },
  { id: 'theme', label: 'Homepage theme', note: 'The top of the website homepage' },
];
export const can = (p: AdminProfile, page: string) => p.user_role === 'super_admin' || p.pages.includes(page);

/** Staff are stored as an admin with only some pages; an admin has all of them. */
export type Role = 'staff' | 'admin' | 'super_admin';
export const ROLE_NAMES: Record<Role, string> = { staff: 'Staff', admin: 'Admin', super_admin: 'Super admin' };
export const roleOf = (p: AdminProfile): Role => p.user_role === 'super_admin' ? 'super_admin' : PAGES.every(x => p.pages.includes(x.id)) ? 'admin' : 'staff';
