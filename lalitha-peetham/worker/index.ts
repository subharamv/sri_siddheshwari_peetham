// Sri Lalitha Peetam — Cloudflare Worker: JSON API on D1 + static site assets.
//
// Public:  GET  /api/sevas            active seva catalog
//          GET  /api/settings         UPI ID + payee name for the payment QR
//          GET  /api/devotees?mobile= fetch saved devotee profiles for quick booking
//          POST /api/devotees/hide    { mobile, devotee_name } devotee removes a saved profile
//          POST /api/devotees/update  { mobile, old_name, devotee_name, gotram, nakshatram, family_members } edit / rename
//          GET  /api/bookings?mobile= fetch bookings by mobile number
//          POST /api/bookings         create a pending seva booking (Homams: participants[] at the participation price)
//          POST /api/donations        General / Anna Prasada / Goseva donation (UPI, pending verification)
//          GET  /api/admin/devotees?mobile=  saved profiles incl. Aadhaar / PAN (counter, donations pages only)
//          GET/POST /api/admin/donations, PATCH/DELETE /api/admin/donations/:id  (counter page)
// Admin:   POST /api/admin/login      { username, password } -> session cookie
//          POST /api/admin/logout
//          GET  /api/admin/me
//          POST /api/admin/password   { current, next }
//          GET/PATCH /api/admin/settings  { upi_id, upi_payee_name } (admin / super admin)
//          GET  /api/admin/bookings
//          POST /api/admin/counter-bookings  counter ticket once card/cash/UPI is verified; 'credit' = ticket now, payment due (cleared by admins)
//          PATCH /api/admin/bookings/:id   { status?, admin_notes? }
//          GET  /api/admin/bookings/by-ref/:ref     (QR scan lookup)
//          POST /api/admin/bookings/:id/check-in    { approve? } record today's visit
//          DELETE /api/admin/bookings/:id          (admin / super admin)
//          GET  /api/admin/sevas
//          POST /api/admin/sevas
//          PATCH /api/admin/sevas/:id
//          DELETE /api/admin/sevas/:id             (admin / super admin)
//          GET/POST /api/admin/slots, PATCH/DELETE /api/admin/slots/:id ({ …, seva_ids } links sevas), GET /api/admin/slots/week?start=
// Public:  GET  /api/slots, GET /api/slots/availability?seva_id=&dates=a,b
//          GET/POST /api/admin/users, PATCH/DELETE /api/admin/users/:id
//
// Roles: super_admin (everything; manages admins + staff), admin (allowed pages; manages staff),
// staff (allowed pages only). Page access is enforced here, not just hidden in the UI.

interface D1Result<T> { results: T[] }
interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  run(): Promise<{ meta: { changes: number; last_row_id: number } }>;
}
interface D1Database {
  prepare(sql: string): D1PreparedStatement;
  batch(statements: D1PreparedStatement[]): Promise<unknown[]>;
}
interface Fetcher { fetch(req: Request): Promise<Response> }

export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
}

type SevaRow = {
  id: number; category: string; name: string;
  daily_price: number | null; weekly_price: number | null; monthly_price: number | null; yearly_price: number | null;
  is_active: number; sort_order: number; available_days: string; slot_ids: string;
  /** Explicit God / Goddess mapping (migration 0015); null = derived from the name. */
  god?: string | null;
  subcategory?: string | null;
  /** JSON weekday -> price overriding the daily price on that weekday (migration 0020). */
  day_prices?: string | null;
};
type SlotRow = {
  id: number; time: string; name: string; capacity: number; available_days: string; is_active: number; sort_order: number;
};
type BookingRow = Record<string, unknown> & { seva_dates: string };
const ROLES = ['super_admin', 'admin', 'staff'] as const;
type Role = (typeof ROLES)[number];
/** Admin-portal pages that can be granted to admins/staff. */
const PAGES = ['dashboard', 'scan', 'counter', 'donations', 'bookings', 'sevas', 'reports'] as const;
type Page = (typeof PAGES)[number];
type AdminUser = { id: number; username: string; name: string; role: Role; permissions: Page[] };
type UserRow = {
  id: number; username: string; name: string; role: Role; permissions: string | null; is_active: number;
  created_at?: string; created_by?: string | null;
};

const FREQUENCIES = ['daily', 'weekly', 'monthly', 'yearly'] as const;
const STATUSES = ['pending', 'approved', 'rejected', 'completed'] as const;
const SESSION_COOKIE = 'lp_session';
const SESSION_TTL_S = 60 * 60 * 24 * 7;
const PBKDF2_ITERATIONS = 100_000;
const LOGIN_WINDOW_MS = 10 * 1000;
const LOGIN_MAX_FAILURES = 10;

// ── helpers ──────────────────────────────────────────────────────────────────
const json = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });

const err = (message: string, status = 400) => json({ error: message }, status);

class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

async function readJson<T>(req: Request): Promise<T> {
  // Requiring a JSON content type blocks simple cross-site form posts (CSRF).
  if (!(req.headers.get('content-type') ?? '').includes('application/json')) {
    throw new HttpError(415, 'Expected application/json');
  }
  try { return (await req.json()) as T; } catch { throw new HttpError(400, 'Invalid JSON body'); }
}

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const optStr = (v: unknown, max: number) => { const s = str(v, max); return s === '' ? null : s; };

const toHex = (buf: ArrayBuffer | Uint8Array) =>
  [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
const fromHex = (hex: string) => new Uint8Array(hex.match(/../g)!.map(h => parseInt(h, 16)));

const randomHex = (bytes: number) => toHex(crypto.getRandomValues(new Uint8Array(bytes)));

const sha256Hex = async (s: string) => toHex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));

async function pbkdf2Hex(password: string, saltHex: string, iterations: number) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: fromHex(saltHex), iterations }, key, 256);
  return toHex(bits);
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

const getCookie = (req: Request, name: string) => {
  const m = (req.headers.get('cookie') ?? '').match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return m ? m[1] : null;
};

const sessionCookie = (token: string, maxAge: number) =>
  `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;

const bookingRef = () => {
  const d = new Date(Date.now() + 5.5 * 3600 * 1000); // IST date
  const ymd = d.toISOString().slice(0, 10).replace(/-/g, '');
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const rand = [...crypto.getRandomValues(new Uint8Array(5))].map(b => alphabet[b % alphabet.length]).join('');
  return `SLP-${ymd}-${rand}`;
};

const todayIST = () => new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);

const parseParticipants = (raw: unknown): { name: string; gotram: string | null }[] => {
  try { const v = JSON.parse(typeof raw === 'string' ? raw : ''); return Array.isArray(v) ? v : []; } catch { return []; }
};
const shapeBooking = (r: BookingRow) => ({
  ...r, seva_dates: JSON.parse(r.seva_dates || '[]') as string[],
  participants: parseParticipants(r.participants), custom_amount: !!r.custom_amount,
});
/** Weekday price overrides, e.g. {"5": 6000} = Rs 6000 on Fridays. */
const parseDayPrices = (raw: string | null | undefined): Record<string, number> => {
  try {
    const v = JSON.parse(raw ?? '');
    if (!v || typeof v !== 'object' || Array.isArray(v)) return {};
    const out: Record<string, number> = {};
    for (const [k, n] of Object.entries(v)) if (/^[0-6]$/.test(k) && typeof n === 'number' && n > 0) out[k] = n;
    return out;
  } catch { return {}; }
};
const isHomamName = (name: string) => /homam(\s+participation)?\s*$/i.test(name.trim());
const isParticipationName = (name: string) => /homam\s+participation\s*$/i.test(name.trim());
const isKalyanamName = (name: string) => /kalyan/i.test(name);
/** JSON array of weekday numbers 0-6 (0 = Sunday). Bad/missing data means "every day". */
const parseDays = (raw: string | null | undefined): number[] => {
  try {
    const v = JSON.parse(raw ?? '');
    const days = Array.isArray(v) ? [...new Set(v.filter(d => Number.isInteger(d) && d >= 0 && d <= 6))].sort() : [];
    return days.length ? days : [0, 1, 2, 3, 4, 5, 6];
  } catch { return [0, 1, 2, 3, 4, 5, 6]; }
};
const parseIds = (raw: string | null | undefined): number[] => {
  try { const v = JSON.parse(raw ?? ''); return Array.isArray(v) ? v.filter(Number.isInteger) : []; } catch { return []; }
};
const weekdayOf = (iso: string) => new Date(`${iso}T00:00:00Z`).getUTCDay();
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const slotLabel = (s: SlotRow) => `${s.time} · ${s.name}`;
const fmtDay = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

const shapeSeva = (r: SevaRow) => ({
  ...r, is_active: !!r.is_active, available_days: parseDays(r.available_days), slot_ids: parseIds(r.slot_ids),
  day_prices: parseDayPrices(r.day_prices),
});
const shapeSlot = (r: SlotRow) => ({ ...r, is_active: !!r.is_active, available_days: parseDays(r.available_days) });

/** Validates a weekday list from the client: non-empty subset of 0-6. */
function daysFrom(v: unknown): number[] {
  if (!Array.isArray(v)) throw new HttpError(400, 'Weekdays must be a list.');
  const days = [...new Set(v.map(Number).filter(d => Number.isInteger(d) && d >= 0 && d <= 6))].sort();
  if (days.length === 0) throw new HttpError(400, 'Choose at least one weekday.');
  return days;
}

/** Bookings already holding a slot on each date (rejected bookings free their place). */
async function slotUsage(env: Env, slotIds: number[], from: string, to: string) {
  if (slotIds.length === 0) return new Map<string, number>();
  const { results } = await env.DB.prepare(
    `SELECT b.slot_id AS slot_id, d.value AS date, COUNT(*) AS n
     FROM bookings b, json_each(b.seva_dates) d
     WHERE b.slot_id IN (${slotIds.map(() => '?').join(',')}) AND b.status != 'rejected' AND d.value BETWEEN ? AND ?
     GROUP BY b.slot_id, d.value`,
  ).bind(...slotIds, from, to).all<{ slot_id: number; date: string; n: number }>();
  return new Map(results.map(r => [`${r.slot_id}|${r.date}`, r.n]));
}

// ── auth ─────────────────────────────────────────────────────────────────────
const parsePages = (raw: string | null): Page[] | null => {
  if (raw == null) return null;
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? PAGES.filter(p => v.includes(p)) : [];
  } catch { return []; }
};

/** Effective pages: super admin = all; admin = stored list or all; staff = stored list. */
const effectivePages = (role: Role, raw: string | null): Page[] =>
  role === 'super_admin' ? [...PAGES] : parsePages(raw) ?? (role === 'admin' ? [...PAGES] : []);

const toAdmin = (u: UserRow): AdminUser => ({
  id: u.id, username: u.username, name: u.name, role: u.role, permissions: effectivePages(u.role, u.permissions),
});

async function currentAdmin(req: Request, env: Env): Promise<AdminUser | null> {
  const token = getCookie(req, SESSION_COOKIE);
  if (!token || !/^[0-9a-f]{64}$/.test(token)) return null;
  const row = await env.DB.prepare(
    `SELECT u.id, u.username, u.name, u.role, u.permissions, u.is_active FROM admin_sessions s JOIN admin_users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > ? AND u.is_active = 1`,
  ).bind(await sha256Hex(token), Date.now()).first<UserRow>();
  return row ? toAdmin(row) : null;
}

async function requireAdmin(req: Request, env: Env) {
  const admin = await currentAdmin(req, env);
  if (!admin) throw new HttpError(401, 'Not signed in');
  return admin;
}

/** Throws 403 unless the user may open at least one of the given pages. */
function requirePage(admin: AdminUser, ...pages: Page[]) {
  if (!pages.some(p => admin.permissions.includes(p))) {
    throw new HttpError(403, 'You do not have access to this section.');
  }
}

function requireRole(admin: AdminUser, ...roles: Role[]) {
  if (!roles.includes(admin.role)) throw new HttpError(403, 'Your account is not allowed to do this.');
}

async function handleLogin(req: Request, env: Env) {
  const body = await readJson<{ username?: unknown; password?: unknown }>(req);
  const username = str(body.username, 64).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';
  const ip = req.headers.get('cf-connecting-ip') ?? 'unknown';
  const now = Date.now();

  const recent = await env.DB.prepare('SELECT COUNT(*) AS n FROM login_attempts WHERE ip = ? AND attempted_at > ?')
    .bind(ip, now - LOGIN_WINDOW_MS).first<{ n: number }>();
  if ((recent?.n ?? 0) >= LOGIN_MAX_FAILURES) return err('Too many failed attempts. Try again in 10 seconds.', 429);

  const user = await env.DB.prepare(
    'SELECT id, username, name, role, permissions, is_active, password_hash, password_salt, iterations FROM admin_users WHERE username = ?',
  ).bind(username).first<UserRow & { password_hash: string; password_salt: string; iterations: number }>();

  // Deactivated accounts are refused with the same message as a wrong password.
  const ok = user && user.is_active === 1 && password
    ? safeEqual(await pbkdf2Hex(password, user.password_salt, user.iterations), user.password_hash)
    : false;

  if (!ok || !user) {
    await env.DB.batch([
      env.DB.prepare('INSERT INTO login_attempts (ip, attempted_at) VALUES (?, ?)').bind(ip, now),
      env.DB.prepare('DELETE FROM login_attempts WHERE attempted_at < ?').bind(now - LOGIN_WINDOW_MS),
    ]);
    return err('Invalid username or password.', 401);
  }

  const token = randomHex(32);
  await env.DB.batch([
    env.DB.prepare('INSERT INTO admin_sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)')
      .bind(await sha256Hex(token), user.id, now + SESSION_TTL_S * 1000),
    env.DB.prepare('DELETE FROM admin_sessions WHERE expires_at < ?').bind(now),
    env.DB.prepare('DELETE FROM login_attempts WHERE ip = ?').bind(ip),
  ]);
  return json({ user: toAdmin(user) }, 200, { 'set-cookie': sessionCookie(token, SESSION_TTL_S) });
}

async function handleLogout(req: Request, env: Env) {
  const token = getCookie(req, SESSION_COOKIE);
  if (token && /^[0-9a-f]{64}$/.test(token)) {
    await env.DB.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').bind(await sha256Hex(token)).run();
  }
  return json({ ok: true }, 200, { 'set-cookie': sessionCookie('', 0) });
}

async function handleChangePassword(req: Request, env: Env, admin: AdminUser) {
  const body = await readJson<{ current?: unknown; next?: unknown }>(req);
  const current = typeof body.current === 'string' ? body.current : '';
  const next = typeof body.next === 'string' ? body.next : '';
  if (next.length < 10) return err('New password must be at least 10 characters.');
  const row = await env.DB.prepare('SELECT password_hash, password_salt, iterations FROM admin_users WHERE id = ?')
    .bind(admin.id).first<{ password_hash: string; password_salt: string; iterations: number }>();
  if (!row || !safeEqual(await pbkdf2Hex(current, row.password_salt, row.iterations), row.password_hash)) {
    return err('Current password is incorrect.', 403);
  }
  const salt = randomHex(16);
  const hash = await pbkdf2Hex(next, salt, PBKDF2_ITERATIONS);
  const token = getCookie(req, SESSION_COOKIE) ?? '';
  await env.DB.batch([
    env.DB.prepare('UPDATE admin_users SET password_hash = ?, password_salt = ?, iterations = ? WHERE id = ?')
      .bind(hash, salt, PBKDF2_ITERATIONS, admin.id),
    // Sign out every other session for this user.
    env.DB.prepare('DELETE FROM admin_sessions WHERE user_id = ? AND token_hash != ?').bind(admin.id, await sha256Hex(token)),
  ]);
  return json({ ok: true });
}

// ── public ───────────────────────────────────────────────────────────────────
async function listActiveSevas(env: Env) {
  const { results } = await env.DB.prepare('SELECT * FROM sevas WHERE is_active = 1 ORDER BY sort_order, id').all<SevaRow>();
  return json({ sevas: results.map(shapeSeva) }, 200, { 'cache-control': 'public, max-age=60' });
}

async function listActiveSlots(env: Env) {
  const { results } = await env.DB.prepare('SELECT * FROM seva_slots WHERE is_active = 1 ORDER BY sort_order, time').all<SlotRow>();
  return json({ slots: results.map(shapeSlot) }, 200, { 'cache-control': 'public, max-age=60' });
}

/** Public: for a seva and chosen dates, how many places are left in each of its slots. */
async function slotAvailability(url: URL, env: Env) {
  const sevaId = Number(url.searchParams.get('seva_id'));
  const dates = [...new Set((url.searchParams.get('dates') ?? '').split(',').filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)))].sort().slice(0, 400);
  if (!Number.isInteger(sevaId)) return err('seva_id is required.');
  const seva = await env.DB.prepare('SELECT * FROM sevas WHERE id = ? AND is_active = 1').bind(sevaId).first<SevaRow>();
  if (!seva) return err('Seva not found.', 404);
  const ids = parseIds(seva.slot_ids);
  if (ids.length === 0) return json({ slots: [] });
  const { results } = await env.DB.prepare(
    `SELECT * FROM seva_slots WHERE is_active = 1 AND id IN (${ids.map(() => '?').join(',')}) ORDER BY sort_order, time`,
  ).bind(...ids).all<SlotRow>();
  const usage = dates.length ? await slotUsage(env, results.map(r => r.id), dates[0], dates[dates.length - 1]) : new Map();
  const slots = results.map(r => {
    const days = parseDays(r.available_days);
    const perDate = dates.map(d => {
      const booked = usage.get(`${r.id}|${d}`) ?? 0;
      const open = days.includes(weekdayOf(d));
      return { date: d, booked, remaining: open ? Math.max(0, r.capacity - booked) : 0, open };
    });
    return {
      ...shapeSlot(r),
      remaining: perDate.length ? Math.min(...perDate.map(x => x.remaining)) : r.capacity,
      full_dates: perDate.filter(x => x.open && x.remaining === 0).map(x => x.date),
      closed_dates: perDate.filter(x => !x.open).map(x => x.date),
    };
  });
  return json({ slots });
}

// Fetch saved devotee profiles by mobile number (for quick booking).
// withKyc adds the Aadhaar / PAN given earlier: signed-in counter staff only, never the public endpoint.
async function getDevoteesByMobile(url: URL, env: Env, withKyc = false) {
  const mobile = url.searchParams.get('mobile')?.replace(/\D/g, '').slice(-10);
  if (!mobile || mobile.length !== 10) return err('A valid 10-digit mobile number is required.');

  // Saved profiles = past bookings + edited profiles (devotee_profiles), newest first.
  // Skips names an admin or the devotee removed (hidden_devotees), unless booked / edited again since.
  const { results } = await env.DB.prepare(`
    SELECT devotee_name, gotram, nakshatram, family_members, address, aadhaar_number, pan_number, at FROM (
      SELECT b.devotee_name, b.gotram, b.nakshatram, b.family_members, b.address, b.aadhaar_number, b.pan_number, b.created_at AS at
      FROM bookings b
      WHERE b.mobile = ?1
        AND NOT EXISTS (SELECT 1 FROM hidden_devotees h
          WHERE h.mobile = b.mobile AND h.name_key = lower(trim(b.devotee_name)) AND h.hidden_at >= b.created_at)
      UNION ALL
      -- Donors are saved too, so a donation or a booking fills in the next form.
      SELECT d.donor_name, d.gotram, d.nakshatram, d.family_members, d.address, d.aadhaar_number, d.pan_number, d.created_at AS at
      FROM donations d
      WHERE d.mobile = ?1 AND d.status <> 'rejected'
        AND NOT EXISTS (SELECT 1 FROM hidden_devotees h
          WHERE h.mobile = d.mobile AND h.name_key = lower(trim(d.donor_name)) AND h.hidden_at >= d.created_at)
      UNION ALL
      SELECT p.devotee_name, p.gotram, p.nakshatram, p.family_members, NULL AS address, NULL AS aadhaar_number, NULL AS pan_number, p.updated_at AS at
      FROM devotee_profiles p
      WHERE p.mobile = ?1
        AND NOT EXISTS (SELECT 1 FROM hidden_devotees h
          WHERE h.mobile = p.mobile AND h.name_key = p.name_key AND h.hidden_at >= p.updated_at)
    )
    ORDER BY at DESC
    LIMIT 60
  `).bind(mobile).all<{
    devotee_name: string;
    gotram: string | null;
    nakshatram: string | null;
    family_members: string | null;
    address: string | null;
    aadhaar_number: string | null;
    pan_number: string | null;
    at: string;
  }>();
  // Newest row wins, but an address / Aadhaar / PAN given on any earlier booking or donation is kept.
  const keyOf = (name: string) => name.toLowerCase().trim();
  const newest = (field: 'address' | 'aadhaar_number' | 'pan_number') => {
    const m = new Map<string, string>();
    for (const r of results) {
      const v = r[field];
      if (v && !m.has(keyOf(r.devotee_name))) m.set(keyOf(r.devotee_name), v);
    }
    return m;
  };
  const addressOf = newest('address'), aadhaarOf = newest('aadhaar_number'), panOf = newest('pan_number');

  // Deduplicate by devotee_name (keep first occurrence which is most recent)
  const seen = new Set<string>();
  const devotees = results.filter(d => {
    const key = d.devotee_name.toLowerCase().trim();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 10).map(d => {
    const k = keyOf(d.devotee_name);
    return {
      devotee_name: d.devotee_name, gotram: d.gotram, nakshatram: d.nakshatram, family_members: d.family_members,
      address: addressOf.get(k) ?? null,
      ...(withKyc ? { aadhaar_number: aadhaarOf.get(k) ?? null, pan_number: panOf.get(k) ?? null } : {}),
    };
  });

  return json({ devotees });
}

// Remove a saved devotee profile from the lookup. Bookings are kept (payment records).
// Admin → Counter (hiddenBy = staff username) or the devotee on the booking form (hiddenBy = 'devotee').
async function hideDevotee(req: Request, env: Env, hiddenBy: string, requireExisting = false) {
  const body = await readJson<{ mobile?: unknown; devotee_name?: unknown }>(req);
  const mobile = (typeof body.mobile === 'string' ? body.mobile : '').replace(/\D/g, '').slice(-10);
  const nameKey = (typeof body.devotee_name === 'string' ? body.devotee_name : '').trim().toLowerCase();
  if (mobile.length !== 10) return err('A valid 10-digit mobile number is required.');
  if (!nameKey) return err('Devotee name is required.');
  if (requireExisting) {
    // Public callers may only hide a profile that really exists on that mobile.
    if (!(await savedDevoteeExists(env, mobile, nameKey))) return err('Saved devotee not found.', 404);
  }
  await env.DB.prepare(
    `INSERT INTO hidden_devotees (mobile, name_key, hidden_at, hidden_by) VALUES (?, ?, strftime('%Y-%m-%dT%H:%M:%fZ','now'), ?)
     ON CONFLICT (mobile, name_key) DO UPDATE SET hidden_at = excluded.hidden_at, hidden_by = excluded.hidden_by`,
  ).bind(mobile, nameKey, hiddenBy).run();
  return json({ ok: true });
}

async function savedDevoteeExists(env: Env, mobile: string, nameKey: string) {
  const found = await env.DB.prepare(
    `SELECT 1 FROM bookings WHERE mobile = ?1 AND lower(trim(devotee_name)) = ?2
     UNION ALL SELECT 1 FROM donations WHERE mobile = ?1 AND lower(trim(donor_name)) = ?2
     UNION ALL SELECT 1 FROM devotee_profiles WHERE mobile = ?1 AND name_key = ?2 LIMIT 1`,
  ).bind(mobile, nameKey).first();
  return !!found;
}

// Edit or rename a saved devotee profile (quick-pick list only; booking records are not changed).
// Devotee on the booking form (updatedBy = 'devotee') or Admin → Counter (staff username).
async function updateDevoteeProfile(req: Request, env: Env, updatedBy: string, requireExisting = false) {
  const body = await readJson<{ mobile?: unknown; old_name?: unknown; devotee_name?: unknown; gotram?: unknown; nakshatram?: unknown; family_members?: unknown }>(req);
  const mobile = (typeof body.mobile === 'string' ? body.mobile : '').replace(/\D/g, '').slice(-10);
  const oldKey = str(body.old_name, 120).toLowerCase();
  const devotee_name = str(body.devotee_name, 120);
  const newKey = devotee_name.toLowerCase();
  if (mobile.length !== 10) return err('A valid 10-digit mobile number is required.');
  if (!oldKey) return err('Which saved devotee should be changed?');
  if (!devotee_name) return err('Please enter the devotee name.');
  const gotram = str(body.gotram, 80) || null;
  const nakshatram = str(body.nakshatram, 80) || null;
  const family_members = str(body.family_members, 500) || null;
  if (requireExisting && !(await savedDevoteeExists(env, mobile, oldKey))) return err('Saved devotee not found.', 404);

  const stmts = [];
  if (oldKey !== newKey) {
    // Rename: hide the old name, drop its edited row.
    stmts.push(env.DB.prepare(
      `INSERT INTO hidden_devotees (mobile, name_key, hidden_at, hidden_by) VALUES (?, ?, strftime('%Y-%m-%dT%H:%M:%fZ','now'), ?)
       ON CONFLICT (mobile, name_key) DO UPDATE SET hidden_at = excluded.hidden_at, hidden_by = excluded.hidden_by`,
    ).bind(mobile, oldKey, updatedBy));
    stmts.push(env.DB.prepare('DELETE FROM devotee_profiles WHERE mobile = ? AND name_key = ?').bind(mobile, oldKey));
  }
  // The new name must not stay hidden by an earlier removal (same-millisecond timestamps would tie).
  stmts.push(env.DB.prepare('DELETE FROM hidden_devotees WHERE mobile = ? AND name_key = ?').bind(mobile, newKey));
  stmts.push(env.DB.prepare(
    `INSERT INTO devotee_profiles (mobile, name_key, devotee_name, gotram, nakshatram, family_members, updated_at, updated_by)
     VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%fZ','now'), ?)
     ON CONFLICT (mobile, name_key) DO UPDATE SET devotee_name = excluded.devotee_name, gotram = excluded.gotram,
       nakshatram = excluded.nakshatram, family_members = excluded.family_members, updated_at = excluded.updated_at, updated_by = excluded.updated_by`,
  ).bind(mobile, newKey, devotee_name, gotram, nakshatram, family_members, updatedBy));
  await env.DB.batch(stmts);
  return json({ devotee: { devotee_name, gotram, nakshatram, family_members } });
}

// Public: fetch bookings by mobile number
async function getBookingsByMobile(url: URL, env: Env) {
  const mobile = url.searchParams.get('mobile')?.replace(/\D/g, '').slice(-10);
  if (!mobile || mobile.length !== 10) return err('A valid 10-digit mobile number is required.');

  const { results } = await env.DB.prepare(`
    SELECT b.booking_ref, b.devotee_name, b.mobile, b.gotram, b.nakshatram, b.family_members, b.seva_dates,
           b.seva_type, b.unit_price, b.total_amount, b.status, b.seva_name, b.seva_category AS category, b.created_at, b.slot_label, b.seva_mode,
           (SELECT COUNT(*) FROM booking_visits v WHERE v.booking_id = b.id) AS visit_count
    FROM bookings b
    WHERE b.mobile = ?
    ORDER BY b.created_at DESC
    LIMIT 20
  `).bind(mobile).all<{
    booking_ref: string; devotee_name: string; mobile: string; gotram: string | null; nakshatram: string | null;
    family_members: string | null; seva_dates: string; seva_type: string; unit_price: number; total_amount: number;
    status: string; seva_name: string; category: string; created_at: string; visit_count: number; slot_label: string | null; seva_mode: string;
  }>();

  const bookings = results.map(r => {
    const dates = JSON.parse(r.seva_dates || '[]') as string[];
    return { ...r, seva_dates: dates, seva_date: dates.join(', ') };
  });

  return json({ bookings });
}

/**
 * Validates the devotee + seva part of a booking and works out the price from the database.
 * Shared by online bookings and counter tickets so both follow the same seva, date and slot rules.
 * Throws HttpError (400/409) with a message the form can show.
 */
async function prepareBooking(b: Record<string, unknown>, env: Env, opts: { mobileRequired: boolean }) {
  const bad = (msg: string, status = 400): never => { throw new HttpError(status, msg); };
  const devotee_name = str(b.devotee_name, 120);
  const mobile = str(b.mobile, 20).replace(/\D/g, '').slice(-10);
  const email = optStr(b.email, 160);
  const seva_type = str(b.seva_type, 10) as (typeof FREQUENCIES)[number];
  const sevaId = Number(b.seva_id);
  const rawDates = Array.isArray(b.seva_dates) ? b.seva_dates : [];
  // offline = devotee visits the temple; online = priests perform it on their behalf (no visit, no slot).
  const seva_mode = b.seva_mode === 'online' ? 'online' : 'offline';

  if (!devotee_name) bad('Please enter the devotee name.');
  if ((opts.mobileRequired || mobile) && !/^[6-9]\d{9}$/.test(mobile)) bad('Please enter a valid 10-digit mobile number.');
  if (email && !/^\S+@\S+\.\S+$/.test(email)) bad('Please enter a valid email address.');
  if (!FREQUENCIES.includes(seva_type)) bad('Please choose a seva type.');
  if (!Number.isInteger(sevaId)) bad('Please choose a seva.');

  const today = todayIST();
  const dates = [...new Set(rawDates.filter((d): d is string => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)))].sort();
  if (dates.length === 0) bad('Please add at least one seva date.');
  if (dates.length > 1100) bad('Too many seva dates in one booking.');
  if (dates[0] < today) bad('Seva dates cannot be in the past.');

  const seva = await env.DB.prepare('SELECT * FROM sevas WHERE id = ? AND is_active = 1').bind(sevaId).first<SevaRow>();
  if (!seva) return bad('That seva is no longer available. Please refresh and choose again.');
  // Monthly / yearly plans of a seva with a daily price are charged per seva day: the devotee picks
  // weekdays and every matching date in the period is sent, each at the daily price.
  // A plan exists only when its own price is set (e.g. Bala Bhogam is daily only).
  const planPrice = seva[`${seva_type}_price`];
  if (planPrice == null || planPrice <= 0) return bad('This seva is not offered for the selected seva type.');
  const perDay = (seva_type === 'monthly' || seva_type === 'yearly') && seva.daily_price != null && seva.daily_price > 0;
  const unit = perDay ? seva.daily_price! : planPrice;

  // Weekday rule applies to daily, weekly and per-day plans (a weekly booking repeats its start weekday);
  // other monthly/yearly bookings are a start date + period.
  const dayPicked = seva_type === 'daily' || seva_type === 'weekly' || perDay;
  const sevaDays = parseDays(seva.available_days);
  if (dayPicked) {
    const wrong = dates.find(d => !sevaDays.includes(weekdayOf(d)));
    if (wrong) bad(`${seva.name} is only performed on ${sevaDays.map(d => DAY_NAMES[d]).join(', ')}.`);
  } else if (!sevaDays.includes(weekdayOf(dates[0]))) {
    // Fixed monthly / yearly plans must still start on a day the seva is performed.
    bad(`${seva.name} is only performed on ${sevaDays.map(d => DAY_NAMES[d]).join(', ')}. Please choose another start date.`);
  }

  // Slot: required when the seva has active slots; checked for weekday and capacity on every date.
  let slot: SlotRow | null = null;
  const sevaSlotIds = parseIds(seva.slot_ids);
  if (sevaSlotIds.length && seva_mode === 'offline') {
    const { results: activeSlots } = await env.DB.prepare(
      `SELECT * FROM seva_slots WHERE is_active = 1 AND id IN (${sevaSlotIds.map(() => '?').join(',')})`,
    ).bind(...sevaSlotIds).all<SlotRow>();
    if (activeSlots.length) {
      slot = activeSlots.find(x => x.id === Number(b.slot_id)) ?? null;
      if (!slot) return bad('Please choose a time slot.');
      const slotDays = parseDays(slot.available_days);
      const closed = dates.find(d => !slotDays.includes(weekdayOf(d)));
      if (closed) bad(`The ${slotLabel(slot)} slot is not available on ${DAY_NAMES[weekdayOf(closed)]}s.`);
      const usage = await slotUsage(env, [slot.id], dates[0], dates[dates.length - 1]);
      const full = dates.find(d => (usage.get(`${slot!.id}|${d}`) ?? 0) >= slot!.capacity);
      if (full) bad(`The ${slotLabel(slot)} slot is full on ${fmtDay(full)}. Please choose another slot or date.`, 409);
    }
  }

  const gotram = optStr(b.gotram, 80);
  // Kalyanam: the gotra namam of the participant is chanted, so the gotram is required.
  if (isKalyanamName(seva.name) && !gotram) bad("Please enter the participant's gotram for the Kalyanam.");

  // Price is always taken from the database, never from the client.
  // Per-date sevas (daily / per-day plans) can cost more on some weekdays (e.g. Fridays).
  const dayPrices = parseDayPrices(seva.day_prices);
  const rateOn = (d: string) => (dayPicked && seva_type !== 'weekly' ? dayPrices[String(weekdayOf(d))] ?? unit : unit);
  const base = dates.reduce((sum, d) => sum + rateOn(d), 0);

  // Homam participation members: each member's gotra namam is chanted, at the participation price
  // (per member, per seva date). For a "… Homam" seva the price comes from its "… Homam Participation" seva.
  const rawMembers = Array.isArray(b.participants) ? b.participants : [];
  const participants = rawMembers
    .map(m => (m && typeof m === 'object' ? m as Record<string, unknown> : {}))
    .map(m => ({ name: str(m.name, 120), gotram: optStr(m.gotram, 80) }))
    .filter(m => m.name);
  if (participants.length > 30) bad('At most 30 participation members can be added to one booking.');
  let participant_rate: number | null = null;
  if (participants.length) {
    if (!isHomamName(seva.name)) bad('Participation members can be added only to a Homam.');
    let part: SevaRow | null = seva;
    if (!isParticipationName(seva.name)) {
      part = await env.DB.prepare('SELECT * FROM sevas WHERE is_active = 1 AND lower(name) = lower(?) ORDER BY id LIMIT 1')
        .bind(`${seva.name.trim()} Participation`).first<SevaRow>();
    }
    const rate = part ? (part.daily_price ?? part[`${seva_type}_price`] ?? part.monthly_price ?? part.yearly_price ?? part.weekly_price) : null;
    if (rate == null || rate <= 0) return bad(`Participation is not available for ${seva.name}.`);
    participant_rate = rate;
  }
  const extra = (participant_rate ?? 0) * participants.length * dates.length;
  const total = Math.round((base + extra) * 100) / 100;
  return {
    devotee_name, mobile, email, seva_type, dates, seva, unit, total, slot, seva_mode,
    gotram, nakshatram: optStr(b.nakshatram, 60), family_members: optStr(b.family_members, 500),
    participants, participant_rate, custom_amount: false,
  };
}

type PreparedBooking = Awaited<ReturnType<typeof prepareBooking>>;

/** Inserts a booking with a fresh reference (retries on the rare reference collision). */
async function insertBooking(env: Env, p: PreparedBooking, extra: {
  payment_mode: string; upi_reference: string | null; status: 'pending' | 'approved';
  source: 'online' | 'counter'; payment_status: 'paid' | 'credit'; payment_reference: string | null;
  created_by: string | null; approved_by: string | null; admin_notes: string | null;
  aadhaar_number?: string | null; pan_number?: string | null; address?: string | null;
}) {
  const id = crypto.randomUUID();
  const ticket = await readTicketSettings(env);
  for (let attempt = 0; attempt < 3; attempt++) {
    const ref = bookingRef();
    try {
      await env.DB.prepare(
        `INSERT INTO bookings (id, booking_ref, devotee_name, mobile, email, gotram, nakshatram, family_members,
           seva_id, seva_category, seva_name, seva_type, seva_dates, unit_price, total_amount, payment_mode, upi_reference,
           slot_id, slot_label, seva_mode, status, source, payment_status, payment_reference, created_by, approved_by, approved_at, admin_notes,
           aadhaar_number, pan_number, address, participants, participant_rate, custom_amount, ticket_no, ticket_prefix)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
           CASE WHEN ? IS NULL THEN NULL ELSE strftime('%Y-%m-%dT%H:%M:%fZ','now') END, ?, ?, ?, ?, ?, ?, ?,
           CASE WHEN ? = 'counter' THEN (SELECT MAX(COALESCE(MAX(ticket_no), 0) + 1, ?) FROM bookings
             WHERE seva_id = ? AND source = 'counter') END,
           CASE WHEN ? = 'counter' THEN ? END)`,
      ).bind(
        id, ref, p.devotee_name, p.mobile, p.email, p.gotram, p.nakshatram, p.family_members,
        p.seva.id, p.seva.category, p.seva.name, p.seva_type, JSON.stringify(p.dates), p.unit, p.total,
        extra.payment_mode, extra.upi_reference, p.slot?.id ?? null, p.slot ? slotLabel(p.slot) : null, p.seva_mode,
        extra.status, extra.source, extra.payment_status, extra.payment_reference, extra.created_by,
        extra.approved_by, extra.approved_by, extra.admin_notes,
        extra.aadhaar_number ?? null, extra.pan_number ?? null, extra.address ?? null,
        p.participants.length ? JSON.stringify(p.participants) : null, p.participant_rate, p.custom_amount ? 1 : 0,
        extra.source, ticket.start, p.seva.id, extra.source, ticket.prefix,
      ).run();
      return { id, ref };
    } catch (e) {
      if (!String(e).includes('UNIQUE') || attempt === 2) throw e;
    }
  }
  throw new HttpError(500, 'Could not create booking.');
}

const KYC_THRESHOLD = 2000;
/** Aadhaar / PAN and address. The temple asks for them only on UPI payments above ₹2,000 (not cash, card or credit). */
function readKyc(b: Record<string, unknown>, amount: number, payment_mode: string, what: 'payments' | 'donations') {
  const aadhaar_number = optStr(typeof b.aadhaar_number === 'string' ? b.aadhaar_number.replace(/\s/g, '') : null, 12);
  const pan_number = optStr(b.pan_number, 10);
  const address = optStr(b.address, 500);
  if (payment_mode === 'UPI' && amount > KYC_THRESHOLD) {
    const hasAadhaar = !!aadhaar_number && /^\d{12}$/.test(aadhaar_number);
    const hasPan = !!pan_number && /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan_number);
    if (!hasAadhaar && !hasPan) throw new HttpError(400, `Aadhaar or PAN number is required for UPI ${what} above ₹2,000.`);
    if (!address || address.length < 10) throw new HttpError(400, `Residential address is required for UPI ${what} above ₹2,000.`);
  }
  return { aadhaar_number, pan_number, address };
}

async function createBooking(req: Request, env: Env) {
  const b = await readJson<Record<string, unknown>>(req);
  const upi_reference = str(b.upi_reference, 64);
  const p = await prepareBooking(b, env, { mobileRequired: true });
  if (upi_reference.length < 6) return err('Please enter the UPI transaction / UTR number.');

  const { aadhaar_number, pan_number, address } = readKyc(b, p.total, 'UPI', 'payments');

  const { ref } = await insertBooking(env, p, {
    payment_mode: 'UPI', upi_reference, status: 'pending', source: 'online', payment_status: 'paid',
    payment_reference: null, created_by: null, approved_by: null, admin_notes: null,
    aadhaar_number, pan_number, address,
  });
  return json({ booking_ref: ref, total_amount: p.total, seva_name: p.seva.name, slot_label: p.slot ? slotLabel(p.slot) : null, seva_mode: p.seva_mode }, 201);
}

const COUNTER_PAYMENTS = ['cash', 'card', 'UPI', 'credit'] as const;

/**
 * Counter ticket (Admin -> Counter tickets). Issued only after the payment is verified:
 *   cash -> staff confirms "cash received"        card   -> card slip / approval no.
 *   UPI  -> UTR no. of the payment                credit -> ticket now; an admin records the payment later
 * The ticket is confirmed straight away and is credited to the issuing staff member in the report.
 */
async function createCounterBooking(req: Request, env: Env, admin: AdminUser) {
  const b = await readJson<Record<string, unknown>>(req);
  const payment_mode = str(b.payment_mode, 10) as (typeof COUNTER_PAYMENTS)[number];
  if (!COUNTER_PAYMENTS.includes(payment_mode)) return err('Please choose how the devotee paid: card, cash or UPI.');
  const reference = str(b.payment_reference, 64);

  if (payment_mode === 'cash' && b.cash_received !== true) return err('Please confirm the cash has been received.');
  if (payment_mode === 'card' && reference.length < 4) return err('Please enter the card slip / approval number.');
  if (payment_mode === 'UPI' && reference.length < 6) return err('Please enter the UPI transaction / UTR number.');

  const p = await prepareBooking(b, env, { mobileRequired: false });

  // Custom amount (admins only): the ticket is issued for the amount the admin enters.
  if (b.custom_amount != null && b.custom_amount !== '') {
    requireRole(admin, 'super_admin', 'admin');
    const amt = Number(b.custom_amount);
    if (!Number.isFinite(amt) || amt <= 0 || amt > 10_000_000) return err('Enter a valid custom amount.');
    p.total = Math.round(amt * 100) / 100;
    p.custom_amount = true;
  }

  const { aadhaar_number, pan_number, address } = readKyc(b, p.total, payment_mode, 'payments');

  const { id, ref } = await insertBooking(env, p, {
    payment_mode,
    upi_reference: payment_mode === 'UPI' ? reference : null,
    payment_reference: payment_mode === 'card' ? reference : null,
    status: 'approved', source: 'counter', payment_status: payment_mode === 'credit' ? 'credit' : 'paid',
    created_by: admin.username, approved_by: admin.username,
    admin_notes: optStr(b.admin_notes, 1000),
    aadhaar_number, pan_number, address,
  });
  const row = await env.DB.prepare('SELECT * FROM bookings WHERE id = ?').bind(id).first<BookingRow>();
  return json({ booking: row && shapeBooking(row), booking_ref: ref }, 201);
}

// ── donations ────────────────────────────────────────────────────────────────
// General Donation, Anna Prasada seva and Goseva, for any amount. Online donations are paid by UPI and
// verified by the office (pending -> approved); counter donations are recorded once the payment is verified.
const DONATION_PURPOSES = ['general', 'anna_prasada', 'goseva'] as const;
type DonationPurpose = (typeof DONATION_PURPOSES)[number];
type DonationRow = Record<string, unknown> & { id: string; status: string; announce: number };
const shapeDonation = (r: DonationRow) => ({ ...r, announce: !!r.announce });

const donationRef = () => bookingRef().replace(/^SLP-/, 'SLPD-');
const isDay = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d);

/** Donor details + amount, shared by the website form and the counter. */
function readDonation(b: Record<string, unknown>, opts: { mobileRequired: boolean; payment_mode: string }) {
  const purpose = str(b.purpose, 20) as DonationPurpose;
  if (!DONATION_PURPOSES.includes(purpose)) throw new HttpError(400, 'Please choose what the donation is for.');
  const donor_name = str(b.donor_name, 120);
  if (!donor_name) throw new HttpError(400, 'Please enter the donor name.');
  const mobile = str(b.mobile, 20).replace(/\D/g, '').slice(-10);
  if ((opts.mobileRequired || mobile) && !/^[6-9]\d{9}$/.test(mobile)) throw new HttpError(400, 'Please enter a valid 10-digit mobile number.');
  const email = optStr(b.email, 160);
  if (email && !/^\S+@\S+\.\S+$/.test(email)) throw new HttpError(400, 'Please enter a valid email address.');
  const amount = Math.round(Number(b.amount) * 100) / 100;
  if (!Number.isFinite(amount) || amount < 1 || amount > 10_000_000) throw new HttpError(400, 'Please enter the donation amount.');
  const { aadhaar_number, pan_number, address } = readKyc(b, amount, opts.payment_mode, 'donations');
  return {
    purpose, donor_name, mobile: mobile || null, email, amount, aadhaar_number, pan_number, address,
    gotram: optStr(b.gotram, 80), nakshatram: optStr(b.nakshatram, 60), family_members: optStr(b.family_members, 500),
  };
}

async function insertDonation(env: Env, d: ReturnType<typeof readDonation>, extra: {
  payment_mode: string; upi_reference: string | null; payment_reference: string | null; status: 'pending' | 'approved';
  source: 'online' | 'counter'; announce: boolean; announce_date: string | null; notes: string | null; created_by: string | null;
}) {
  const id = crypto.randomUUID();
  for (let attempt = 0; attempt < 3; attempt++) {
    const ref = donationRef();
    try {
      await env.DB.prepare(
        `INSERT INTO donations (id, receipt_ref, receipt_no, purpose, donor_name, mobile, email, gotram, nakshatram, family_members,
           address, pan_number, aadhaar_number, amount, payment_mode, upi_reference, payment_reference, status, source,
           announce, announce_date, notes, created_by, approved_by, approved_at)
         VALUES (?, ?, (SELECT COALESCE(MAX(receipt_no), 0) + 1 FROM donations), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
           CASE WHEN ? = 'approved' THEN strftime('%Y-%m-%dT%H:%M:%fZ','now') END)`,
      ).bind(
        id, ref, d.purpose, d.donor_name, d.mobile, d.email, d.gotram, d.nakshatram, d.family_members,
        d.address, d.pan_number, d.aadhaar_number, d.amount, extra.payment_mode, extra.upi_reference, extra.payment_reference,
        extra.status, extra.source, extra.announce ? 1 : 0, extra.announce_date, extra.notes, extra.created_by,
        extra.status === 'approved' ? extra.created_by : null, extra.status,
      ).run();
      const row = await env.DB.prepare('SELECT * FROM donations WHERE id = ?').bind(id).first<DonationRow>();
      return row ? shapeDonation(row) : null;
    } catch (e) {
      if (!String(e).includes('UNIQUE') || attempt === 2) throw e;
    }
  }
  throw new HttpError(500, 'Could not record the donation.');
}

/** Public: a devotee donates on the website (UPI, verified by the temple office). */
async function createDonation(req: Request, env: Env) {
  const b = await readJson<Record<string, unknown>>(req);
  const d = readDonation(b, { mobileRequired: true, payment_mode: 'UPI' });
  const upi_reference = str(b.upi_reference, 64);
  if (upi_reference.length < 6) return err('Please enter the UPI transaction / UTR number.');
  const donation = await insertDonation(env, d, {
    payment_mode: 'UPI', upi_reference, payment_reference: null, status: 'pending', source: 'online',
    announce: false, announce_date: null, notes: null, created_by: null,
  });
  return json({ donation }, 201);
}

/** Admin → Donations: donation collected at the counter once the payment is verified. */
async function createCounterDonation(req: Request, env: Env, admin: AdminUser) {
  const b = await readJson<Record<string, unknown>>(req);
  const payment_mode = str(b.payment_mode, 10);
  if (!['cash', 'card', 'UPI'].includes(payment_mode)) return err('Please choose how the donor paid: card, cash or UPI.');
  const reference = str(b.payment_reference, 64);
  if (payment_mode === 'cash' && b.cash_received !== true) return err('Please confirm the cash has been received.');
  if (payment_mode === 'card' && reference.length < 4) return err('Please enter the card slip / approval number.');
  if (payment_mode === 'UPI' && reference.length < 6) return err('Please enter the UPI transaction / UTR number.');
  const d = readDonation(b, { mobileRequired: false, payment_mode });
  const announce = b.announce === true && d.purpose === 'anna_prasada';
  const announce_date = announce ? (isDay(str(b.announce_date, 10)) ? str(b.announce_date, 10) : todayIST()) : null;
  const donation = await insertDonation(env, d, {
    payment_mode, upi_reference: payment_mode === 'UPI' ? reference : null, payment_reference: payment_mode === 'card' ? reference : null,
    status: 'approved', source: 'counter', announce, announce_date, notes: optStr(b.notes, 1000), created_by: admin.username,
  });
  return json({ donation }, 201);
}

async function listDonations(url: URL, env: Env) {
  const from = url.searchParams.get('from') ?? '';
  const to = url.searchParams.get('to') ?? '';
  if ((from && !isDay(from)) || (to && !isDay(to))) return err('from and to must be YYYY-MM-DD.');
  const where: string[] = [];
  const vals: string[] = [];
  if (from) { where.push("date(created_at, '+330 minutes') >= ?"); vals.push(from); }
  if (to) { where.push("date(created_at, '+330 minutes') <= ?"); vals.push(to); }
  // Names to announce during Anna Prasadam on one day (any issue date).
  const announceDay = url.searchParams.get('announce_date') ?? '';
  if (announceDay) {
    if (!isDay(announceDay)) return err('announce_date must be YYYY-MM-DD.');
    where.push("announce = 1 AND announce_date = ? AND status = 'approved'"); vals.push(announceDay);
  }
  const { results } = await env.DB.prepare(
    `SELECT * FROM donations ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY created_at DESC LIMIT 3000`,
  ).bind(...vals).all<DonationRow>();
  return json({ donations: results.map(shapeDonation), today: todayIST() });
}

/** Approve / reject an online donation, or tick "announce names during Anna Prasadam". */
async function updateDonation(req: Request, env: Env, id: string, admin: AdminUser) {
  const b = await readJson<Record<string, unknown>>(req);
  const row = await env.DB.prepare('SELECT * FROM donations WHERE id = ?').bind(id).first<DonationRow>();
  if (!row) return err('Donation not found.', 404);
  const sets: string[] = [];
  const vals: unknown[] = [];
  if (b.status !== undefined) {
    if (!['pending', 'approved', 'rejected'].includes(String(b.status))) return err('Invalid status.');
    sets.push('status = ?'); vals.push(b.status);
    if (b.status === 'approved') { sets.push('approved_by = ?', "approved_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')"); vals.push(admin.username); }
  }
  if (b.announce !== undefined) {
    if (b.announce === true && row.purpose !== 'anna_prasada') return err('Names are announced only for Anna Prasada donations.');
    sets.push('announce = ?'); vals.push(b.announce === true ? 1 : 0);
    const day = str(b.announce_date, 10);
    sets.push('announce_date = ?'); vals.push(b.announce === true ? (isDay(day) ? day : (row.announce_date as string | null) ?? todayIST()) : null);
  } else if (b.announce_date !== undefined) {
    const day = str(b.announce_date, 10);
    if (!isDay(day)) return err('announce_date must be YYYY-MM-DD.');
    sets.push('announce_date = ?'); vals.push(day);
  }
  if (b.notes !== undefined) { sets.push('notes = ?'); vals.push(optStr(b.notes, 1000)); }
  if (sets.length === 0) return err('Nothing to update.');
  sets.push("updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')");
  await env.DB.prepare(`UPDATE donations SET ${sets.join(', ')} WHERE id = ?`).bind(...vals, id).run();
  const next = await env.DB.prepare('SELECT * FROM donations WHERE id = ?').bind(id).first<DonationRow>();
  return json({ donation: next && shapeDonation(next) });
}

async function deleteDonation(env: Env, id: string) {
  const res = await env.DB.prepare('DELETE FROM donations WHERE id = ?').bind(id).run();
  if (res.meta.changes === 0) return err('Donation not found.', 404);
  return json({ ok: true });
}

// ── payment settings (UPI ID for the QR codes) ───────────────────────────────
// Defaults are used if the settings table is missing or empty, so the site never loses its QR.
const DEFAULT_PAYMENT = { upi_id: 'Vyapar.170059507409@hdfcbank', upi_payee_name: 'SRI LALITHA PEETHAM' };
const UPI_ID_RE = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9]{1,63}$/;

async function readPaymentSettings(env: Env) {
  try {
    const { results } = await env.DB.prepare(
      "SELECT key, value, updated_at, updated_by FROM site_settings WHERE key IN ('upi_id', 'upi_payee_name')",
    ).all<{ key: string; value: string; updated_at: string; updated_by: string | null }>();
    const get = (k: string) => results.find(r => r.key === k);
    const id = get('upi_id');
    return {
      upi_id: id?.value || DEFAULT_PAYMENT.upi_id,
      upi_payee_name: get('upi_payee_name')?.value || DEFAULT_PAYMENT.upi_payee_name,
      updated_at: id?.updated_at ?? null,
      updated_by: id?.updated_by ?? null,
    };
  } catch {
    return { ...DEFAULT_PAYMENT, updated_at: null, updated_by: null };
  }
}

/** Public: what the booking form's UPI QR pays to. */
async function getPublicSettings(env: Env) {
  const { upi_id, upi_payee_name } = await readPaymentSettings(env);
  return json({ upi_id, upi_payee_name });
}

/** Admin / super admin: change the UPI ID and payee name used by every payment QR. */
async function updatePaymentSettings(req: Request, env: Env, admin: AdminUser) {
  const b = await readJson<{ upi_id?: unknown; upi_payee_name?: unknown }>(req);
  const upi_id = str(b.upi_id, 320);
  const payee = str(b.upi_payee_name, 60);
  if (!UPI_ID_RE.test(upi_id)) return err('Enter a valid UPI ID, for example name@hdfcbank.');
  if (payee.length < 2) return err('Enter the payee name shown in UPI apps.');
  const upsert = "INSERT INTO site_settings (key, value, updated_at, updated_by) VALUES (?, ?, strftime('%Y-%m-%dT%H:%M:%fZ','now'), ?) " +
    'ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at, updated_by = excluded.updated_by';
  await env.DB.batch([
    env.DB.prepare(upsert).bind('upi_id', upi_id, admin.username),
    env.DB.prepare(upsert).bind('upi_payee_name', payee, admin.username),
  ]);
  return json({ settings: await readPaymentSettings(env) });
}

// ── ticket numbering (prefix + starting number for counter tickets) ──────────
const TICKET_PREFIX_RE = /^[A-Za-z0-9 _./-]{0,12}$/;

async function readTicketSettings(env: Env) {
  try {
    const { results } = await env.DB.prepare("SELECT key, value FROM site_settings WHERE key IN ('ticket_prefix', 'ticket_start')")
      .all<{ key: string; value: string }>();
    const start = Number(results.find(r => r.key === 'ticket_start')?.value);
    return {
      prefix: results.find(r => r.key === 'ticket_prefix')?.value ?? '',
      start: Number.isInteger(start) && start >= 1 ? start : 1,
    };
  } catch {
    return { prefix: '', start: 1 };
  }
}

async function updateTicketSettings(req: Request, env: Env, admin: AdminUser) {
  const b = await readJson<{ ticket_prefix?: unknown; ticket_start?: unknown }>(req);
  const prefix = typeof b.ticket_prefix === 'string' ? b.ticket_prefix.trim() : '';
  const start = Number(b.ticket_start);
  if (!TICKET_PREFIX_RE.test(prefix)) return err('Prefix can have up to 12 letters, numbers, spaces or - _ . /');
  if (!Number.isInteger(start) || start < 1 || start > 999999) return err('Starting number must be a whole number from 1 to 999999.');
  const upsert = "INSERT INTO site_settings (key, value, updated_at, updated_by) VALUES (?, ?, strftime('%Y-%m-%dT%H:%M:%fZ','now'), ?) " +
    'ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at, updated_by = excluded.updated_by';
  await env.DB.batch([
    env.DB.prepare(upsert).bind('ticket_prefix', prefix, admin.username),
    env.DB.prepare(upsert).bind('ticket_start', String(start), admin.username),
  ]);
  return json({ settings: await readTicketSettings(env) });
}

// ── admin ────────────────────────────────────────────────────────────────────
async function listBookings(env: Env) {
  const { results } = await env.DB.prepare(`SELECT b.*, ${VISIT_COLS} FROM bookings b ORDER BY b.created_at DESC LIMIT 5000`).all<BookingRow>();
  return json({ bookings: results.map(shapeBooking) });
}

/** Admin → Counter: tickets issued at the counter, optionally for an issue-date range (IST days). */
async function listCounterBookings(url: URL, env: Env) {
  const from = url.searchParams.get('from') ?? '';
  const to = url.searchParams.get('to') ?? '';
  const isDay = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d);
  if ((from && !isDay(from)) || (to && !isDay(to))) return err('from and to must be YYYY-MM-DD.');
  const where = ["b.source = 'counter'"];
  const vals: string[] = [];
  // created_at is UTC; compare on the Indian calendar day the ticket was issued.
  if (from) { where.push("date(b.created_at, '+330 minutes') >= ?"); vals.push(from); }
  if (to) { where.push("date(b.created_at, '+330 minutes') <= ?"); vals.push(to); }
  const { results } = await env.DB.prepare(
    `SELECT b.*, ${VISIT_COLS} FROM bookings b WHERE ${where.join(' AND ')} ORDER BY b.created_at DESC LIMIT 3000`,
  ).bind(...vals).all<BookingRow>();
  return json({ bookings: results.map(shapeBooking), today: todayIST() });
}

const VISIT_COLS = `(SELECT COUNT(*) FROM booking_visits v WHERE v.booking_id = b.id) AS visit_count,
  (SELECT MAX(checked_in_at) FROM booking_visits v WHERE v.booking_id = b.id) AS last_visit_at,
  (SELECT GROUP_CONCAT(visit_date) FROM booking_visits v WHERE v.booking_id = b.id) AS visit_dates`;

async function bookingWithVisits(env: Env, where: string, value: string) {
  const row = await env.DB.prepare(`SELECT b.*, ${VISIT_COLS} FROM bookings b WHERE ${where} = ?`).bind(value).first<BookingRow>();
  if (!row) return null;
  const { results: visits } = await env.DB.prepare(
    'SELECT visit_date, checked_in_by, checked_in_at FROM booking_visits WHERE booking_id = ? ORDER BY visit_date',
  ).bind(row.id).all<{ visit_date: string; checked_in_by: string; checked_in_at: string }>();
  return { ...shapeBooking(row), visits };
}

/** Admin: look up a booking from the reference printed in the slip's QR code. */
async function getBookingByRef(env: Env, rawRef: string) {
  const ref = decodeURIComponent(rawRef).trim().toUpperCase();
  if (!/^SLP-\d{8}-[A-Z0-9]{5}$/.test(ref)) return err('That QR code is not a Sri Lalitha Peetam booking slip.');
  const booking = await bookingWithVisits(env, 'b.booking_ref', ref);
  if (!booking) return err(`No booking found for ${ref}.`, 404);
  return json({ booking, today: todayIST() });
}

/**
 * Admin: record today's temple visit for a booking (QR check-in). The booking becomes
 * "completed" once every booked seva date has a visit. Pending bookings need `approve: true`
 * (payment verified at the counter); rejected bookings are refused.
 */
async function checkInBooking(req: Request, env: Env, admin: AdminUser, id: string) {
  const b = await readJson<{ approve?: unknown }>(req);
  const row = await env.DB.prepare('SELECT * FROM bookings WHERE id = ?').bind(id).first<BookingRow>();
  if (!row) return err('Booking not found.', 404);
  if (row.status === 'rejected') return err('This booking was rejected and cannot be checked in.', 409);
  if (row.seva_mode === 'online') {
    return err('This is an online seva: the priests perform it on the devotee\'s behalf, so there is no temple visit to record.', 409);
  }
  if (row.status === 'pending' && b.approve !== true) return err('Payment for this booking is not yet approved.', 409);

  const today = todayIST();
  const inserted = await env.DB.prepare(
    'INSERT OR IGNORE INTO booking_visits (booking_id, visit_date, checked_in_by) VALUES (?, ?, ?)',
  ).bind(id, today, admin.username).run();
  if (inserted.meta.changes === 0) return err('Already checked in today.', 409);

  const dates = JSON.parse(row.seva_dates || '[]') as string[];
  const visited = await env.DB.prepare('SELECT COUNT(*) AS n FROM booking_visits WHERE booking_id = ?').bind(id).first<{ n: number }>();
  const done = (visited?.n ?? 0) >= Math.max(1, dates.length);
  const next = done ? 'completed' : 'approved';
  await env.DB.prepare("UPDATE bookings SET status = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?").bind(next, id).run();

  const booking = await bookingWithVisits(env, 'b.id', id);
  return json({ booking, today, completed: done });
}

async function updateBooking(req: Request, env: Env, id: string, admin: AdminUser) {
  const b = await readJson<{ status?: unknown; admin_notes?: unknown; payment_status?: unknown; payment_mode?: unknown; payment_reference?: unknown }>(req);
  const sets: string[] = [];
  const vals: unknown[] = [];
  if (b.status !== undefined) {
    if (!STATUSES.includes(b.status as (typeof STATUSES)[number])) return err('Invalid status.');
    sets.push('status = ?'); vals.push(b.status);
    // Track who approved the booking (for staff revenue reports)
    if (b.status === 'approved' || b.status === 'completed') {
      sets.push('approved_by = ?', "approved_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')");
      vals.push(admin.username);
    }
  }
  // Credit clearance: only admin/super_admin can mark credit as paid
  if (b.payment_status !== undefined) {
    if (b.payment_status !== 'paid' && b.payment_status !== 'credit') return err('Invalid payment status.');
    if (admin.role !== 'admin' && admin.role !== 'super_admin') {
      return err('Only admins can change payment status.', 403);
    }
    sets.push('payment_status = ?'); vals.push(b.payment_status);
    // If marking as paid, record the payment mode and reference
    if (b.payment_status === 'paid') {
      if (b.payment_mode !== undefined) {
        const mode = str(b.payment_mode, 10);
        if (!['cash', 'card', 'UPI'].includes(mode)) return err('Invalid payment mode.');
        sets.push('payment_mode = ?'); vals.push(mode);
      }
      if (b.payment_reference !== undefined) {
        sets.push('payment_reference = ?'); vals.push(optStr(b.payment_reference, 64));
      }
      sets.push('credit_cleared_by = ?', "credit_cleared_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')");
      vals.push(admin.username);
    }
  }
  if (b.admin_notes !== undefined) { sets.push('admin_notes = ?'); vals.push(optStr(b.admin_notes, 1000)); }
  sets.push("updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')");
  const res = await env.DB.prepare(`UPDATE bookings SET ${sets.join(', ')} WHERE id = ?`).bind(...vals, id).run();
  if (res.meta.changes === 0) return err('Booking not found.', 404);
  const row = await env.DB.prepare('SELECT * FROM bookings WHERE id = ?').bind(id).first<BookingRow>();
  return json({ booking: row && shapeBooking(row) });
}

/** Admin: get revenue collected by each staff member for a given date range. */
async function staffRevenueReport(url: URL, env: Env) {
  const from = url.searchParams.get('from') ?? todayIST();
  const to = url.searchParams.get('to') ?? todayIST();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to)) {
    return err('from and to must be YYYY-MM-DD.');
  }

  const { results } = await env.DB.prepare(`
    SELECT
      COALESCE(approved_by, 'Unknown') AS staff,
      COUNT(*) AS booking_count,
      SUM(CASE WHEN payment_status = 'credit' THEN 0 ELSE total_amount END) AS total_amount,
      SUM(CASE WHEN payment_mode = 'UPI' THEN total_amount ELSE 0 END) AS upi_amount,
      SUM(CASE WHEN payment_mode = 'cash' THEN total_amount ELSE 0 END) AS cash_amount,
      SUM(CASE WHEN payment_mode = 'card' THEN total_amount ELSE 0 END) AS card_amount,
      SUM(CASE WHEN payment_status = 'credit' THEN total_amount ELSE 0 END) AS credit_amount
    FROM bookings
    WHERE status IN ('approved', 'completed')
      AND DATE(approved_at) BETWEEN ? AND ?
    GROUP BY approved_by
    ORDER BY total_amount DESC
  `).bind(from, to).all<{
    staff: string;
    booking_count: number;
    total_amount: number;
    upi_amount: number;
    cash_amount: number;
    card_amount: number;
    credit_amount: number;
  }>();

  const totals = results.reduce((acc, r) => ({
    booking_count: acc.booking_count + r.booking_count,
    total_amount: acc.total_amount + r.total_amount,
    upi_amount: acc.upi_amount + r.upi_amount,
    cash_amount: acc.cash_amount + r.cash_amount,
    card_amount: acc.card_amount + r.card_amount,
    credit_amount: acc.credit_amount + r.credit_amount,
  }), { booking_count: 0, total_amount: 0, upi_amount: 0, cash_amount: 0, card_amount: 0, credit_amount: 0 });

  return json({ report: results, totals, from, to });
}

const priceOrNull = (v: unknown) => {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0 || n > 10_000_000) throw new HttpError(400, 'Prices must be positive numbers.');
  return Math.round(n * 100) / 100;
};

/** Validates weekday prices from the admin: { "5": 6000 } -> JSON text, or null when empty. */
function dayPricesFrom(v: unknown): string | null {
  if (v == null || typeof v !== 'object' || Array.isArray(v)) return null;
  const out: Record<string, number> = {};
  for (const [k, raw] of Object.entries(v as Record<string, unknown>)) {
    if (!/^[0-6]$/.test(k)) continue;
    const n = priceOrNull(raw);
    if (n != null && n > 0) out[k] = n;
  }
  return Object.keys(out).length ? JSON.stringify(out) : null;
}

async function listAllSevas(env: Env) {
  const { results } = await env.DB.prepare('SELECT * FROM sevas ORDER BY sort_order, id').all<SevaRow>();
  return json({ sevas: results.map(shapeSeva) });
}

/** Writes the God mapping. Needs migration 0015; says so clearly if it has not been applied yet. */
async function setSevaCol(env: Env, ids: number[], col: 'god' | 'subcategory', value: string | null) {
  try {
    await env.DB.batch(ids.map(id => env.DB.prepare(`UPDATE sevas SET ${col} = ? WHERE id = ?`).bind(value, id)));
  } catch (e) {
    if (String(e).includes('no such column')) throw new HttpError(409, 'God / sub-category mapping is not enabled on the database yet (apply migration 0015_seva_god.sql).');
    throw e;
  }
}
const setSevaGod = (env: Env, ids: number[], god: string | null) => setSevaCol(env, ids, 'god', god);

async function createSeva(req: Request, env: Env) {
  const b = await readJson<Record<string, unknown>>(req);
  const category = str(b.category, 120);
  const name = str(b.name, 160);
  if (!category || !name) return err('Category and seva name are required.');
  const prices = FREQUENCIES.map(f => priceOrNull(b[`${f}_price`]));
  if (prices.every(p => p == null)) return err('Enter at least one price.');
  const days = 'available_days' in b ? daysFrom(b.available_days) : [0, 1, 2, 3, 4, 5, 6];
  const slotIds = Array.isArray(b.slot_ids) ? b.slot_ids.map(Number).filter(Number.isInteger) : [];
  const max = await env.DB.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM sevas').first<{ m: number }>();
  try {
    const res = await env.DB.prepare(
      'INSERT INTO sevas (category, name, daily_price, weekly_price, monthly_price, yearly_price, sort_order, available_days, slot_ids) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    ).bind(category, name, ...prices, (max?.m ?? 0) + 1, JSON.stringify(days), JSON.stringify(slotIds)).run();
    const god = str(b.god, 120);
    if (god) await setSevaGod(env, [Number(res.meta.last_row_id)], god);
    const sub = str(b.subcategory, 120);
    if (sub) await setSevaCol(env, [Number(res.meta.last_row_id)], 'subcategory', sub);
    if ('day_prices' in b) {
      await env.DB.prepare('UPDATE sevas SET day_prices = ? WHERE id = ?').bind(dayPricesFrom(b.day_prices), res.meta.last_row_id).run();
    }
    const row = await env.DB.prepare('SELECT * FROM sevas WHERE id = ?').bind(res.meta.last_row_id).first<SevaRow>();
    return json({ seva: row && shapeSeva(row) }, 201);
  } catch (e) {
    if (String(e).includes('UNIQUE')) return err('A seva with this name already exists in that category.', 409);
    throw e;
  }
}

async function updateSeva(req: Request, env: Env, id: number) {
  const b = await readJson<Record<string, unknown>>(req);
  const sets: string[] = [];
  const vals: unknown[] = [];
  for (const f of FREQUENCIES) {
    const k = `${f}_price`;
    if (k in b) { sets.push(`${k} = ?`); vals.push(priceOrNull(b[k])); }
  }
  if ('is_active' in b) { sets.push('is_active = ?'); vals.push(b.is_active ? 1 : 0); }
  if ('name' in b) { const n = str(b.name, 160); if (!n) return err('Name cannot be empty.'); sets.push('name = ?'); vals.push(n); }
  if ('available_days' in b) { sets.push('available_days = ?'); vals.push(JSON.stringify(daysFrom(b.available_days))); }
  if ('slot_ids' in b) {
    const ids = Array.isArray(b.slot_ids) ? [...new Set(b.slot_ids.map(Number).filter(Number.isInteger))] : [];
    sets.push('slot_ids = ?'); vals.push(JSON.stringify(ids));
  }
  if ('category' in b) { const c = str(b.category, 120); if (!c) return err('Category cannot be empty.'); sets.push('category = ?'); vals.push(c); }
  if ('day_prices' in b) { sets.push('day_prices = ?'); vals.push(dayPricesFrom(b.day_prices)); }
  const godPatch = 'god' in b ? (str(b.god, 120) || null) : undefined;
  const subPatch = 'subcategory' in b ? (str(b.subcategory, 120) || null) : undefined;
  if (sets.length === 0 && godPatch === undefined && subPatch === undefined) return err('Nothing to update.');
  if (sets.length === 0) {
    if (godPatch !== undefined) await setSevaGod(env, [id], godPatch);
    if (subPatch !== undefined) await setSevaCol(env, [id], 'subcategory', subPatch);
    const only = await env.DB.prepare('SELECT * FROM sevas WHERE id = ?').bind(id).first<SevaRow>();
    return only ? json({ seva: shapeSeva(only) }) : err('Seva not found.', 404);
  }
  sets.push("updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')");
  let res;
  try {
    res = await env.DB.prepare(`UPDATE sevas SET ${sets.join(', ')} WHERE id = ?`).bind(...vals, id).run();
  } catch (e) {
    if (String(e).includes('UNIQUE')) return err('A seva with this name already exists in that category.', 409);
    throw e;
  }
  if (res.meta.changes === 0) return err('Seva not found.', 404);
  if (godPatch !== undefined) await setSevaGod(env, [id], godPatch);
  if (subPatch !== undefined) await setSevaCol(env, [id], 'subcategory', subPatch);
  const row = await env.DB.prepare('SELECT * FROM sevas WHERE id = ?').bind(id).first<SevaRow>();
  return json({ seva: row && shapeSeva(row) });
}

// ── slots (admin) ─────────────────────────────────────────────────────────────
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

/** slot id → ids of the sevas linked to it (the link lives in sevas.slot_ids). */
async function slotSevaMap(env: Env) {
  const { results: sevas } = await env.DB.prepare('SELECT id, slot_ids FROM sevas ORDER BY sort_order, id').all<{ id: number; slot_ids: string }>();
  const map = new Map<number, number[]>();
  for (const sv of sevas) for (const id of parseIds(sv.slot_ids)) map.set(id, [...(map.get(id) ?? []), sv.id]);
  return map;
}

const withSevas = (r: SlotRow, map: Map<number, number[]>) => {
  const seva_ids = map.get(r.id) ?? [];
  return { ...shapeSlot(r), seva_ids, seva_count: seva_ids.length };
};

async function listAllSlots(env: Env) {
  const { results } = await env.DB.prepare('SELECT * FROM seva_slots ORDER BY sort_order, time').all<SlotRow>();
  const map = await slotSevaMap(env);
  return json({ slots: results.map(r => withSevas(r, map)) });
}

/** Makes exactly `sevaIds` offer this slot: adds it to those sevas, removes it from all others. */
async function linkSlotToSevas(env: Env, slotId: number, sevaIds: number[]) {
  const want = new Set(sevaIds);
  const { results: sevas } = await env.DB.prepare('SELECT id, slot_ids FROM sevas').all<{ id: number; slot_ids: string }>();
  const stmts = [];
  for (const sv of sevas) {
    const ids = parseIds(sv.slot_ids);
    const has = ids.includes(slotId);
    if (want.has(sv.id) && !has) stmts.push(env.DB.prepare('UPDATE sevas SET slot_ids = ? WHERE id = ?').bind(JSON.stringify([...ids, slotId]), sv.id));
    if (!want.has(sv.id) && has) stmts.push(env.DB.prepare('UPDATE sevas SET slot_ids = ? WHERE id = ?').bind(JSON.stringify(ids.filter(x => x !== slotId)), sv.id));
  }
  if (stmts.length) await env.DB.batch(stmts);
}

const sevaIdsFrom = (v: unknown): number[] | null =>
  Array.isArray(v) ? [...new Set(v.map(Number).filter(Number.isInteger))] : null;

function slotFields(b: Record<string, unknown>, partial: boolean) {
  const sets: string[] = [];
  const vals: unknown[] = [];
  if (!partial || 'time' in b) {
    const t = str(b.time, 5);
    if (!TIME_RE.test(t)) throw new HttpError(400, 'Enter the slot time as HH:MM (24-hour), e.g. 07:00 or 18:30.');
    sets.push('time'); vals.push(t);
  }
  if (!partial || 'name' in b) {
    const n = str(b.name, 60);
    if (!n) throw new HttpError(400, 'Slot name is required.');
    sets.push('name'); vals.push(n);
  }
  if (!partial || 'capacity' in b) {
    const c = Number(b.capacity);
    if (!Number.isInteger(c) || c < 1 || c > 10000) throw new HttpError(400, 'Capacity must be a whole number from 1 to 10000.');
    sets.push('capacity'); vals.push(c);
  }
  if ('available_days' in b) { sets.push('available_days'); vals.push(JSON.stringify(daysFrom(b.available_days))); }
  if ('is_active' in b) { sets.push('is_active'); vals.push(b.is_active ? 1 : 0); }
  return { sets, vals };
}

async function createSlot(req: Request, env: Env) {
  const b = await readJson<Record<string, unknown>>(req);
  const { sets, vals } = slotFields(b, false);
  const max = await env.DB.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM seva_slots').first<{ m: number }>();
  const res = await env.DB.prepare(
    `INSERT INTO seva_slots (${[...sets, 'sort_order'].join(', ')}) VALUES (${[...sets, 'x'].map(() => '?').join(', ')})`,
  ).bind(...vals, (max?.m ?? 0) + 1).run();
  const slotId = res.meta.last_row_id;
  const sevaIds = sevaIdsFrom(b.seva_ids);
  if (sevaIds) await linkSlotToSevas(env, slotId, sevaIds);
  const row = await env.DB.prepare('SELECT * FROM seva_slots WHERE id = ?').bind(slotId).first<SlotRow>();
  return json({ slot: row && withSevas(row, await slotSevaMap(env)) }, 201);
}

async function updateSlot(req: Request, env: Env, id: number) {
  const b = await readJson<Record<string, unknown>>(req);
  const { sets, vals } = slotFields(b, true);
  const sevaIds = sevaIdsFrom(b.seva_ids);
  if (sets.length === 0 && !sevaIds) return err('Nothing to update.');
  const exists = await env.DB.prepare('SELECT id FROM seva_slots WHERE id = ?').bind(id).first();
  if (!exists) return err('Slot not found.', 404);
  if (sets.length) {
    await env.DB.prepare(
      `UPDATE seva_slots SET ${sets.map(c => `${c} = ?`).join(', ')}, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?`,
    ).bind(...vals, id).run();
  }
  if (sevaIds) await linkSlotToSevas(env, id, sevaIds);
  const row = await env.DB.prepare('SELECT * FROM seva_slots WHERE id = ?').bind(id).first<SlotRow>();
  return json({ slot: row && withSevas(row, await slotSevaMap(env)) });
}

/** Deletes a slot and unlinks it from every seva. Existing bookings keep their slot label. */
async function deleteSlot(env: Env, id: number) {
  const row = await env.DB.prepare('SELECT id FROM seva_slots WHERE id = ?').bind(id).first();
  if (!row) return err('Slot not found.', 404);
  const { results: sevas } = await env.DB.prepare('SELECT id, slot_ids FROM sevas').all<{ id: number; slot_ids: string }>();
  const stmts = sevas
    .filter(sv => parseIds(sv.slot_ids).includes(id))
    .map(sv => env.DB.prepare('UPDATE sevas SET slot_ids = ? WHERE id = ?').bind(JSON.stringify(parseIds(sv.slot_ids).filter(x => x !== id)), sv.id));
  stmts.push(env.DB.prepare('DELETE FROM seva_slots WHERE id = ?').bind(id));
  await env.DB.batch(stmts);
  return json({ ok: true });
}

/** Admin week view: bookings per slot per day for 7 days from `start`, plus bookings without a slot. */
async function slotWeek(url: URL, env: Env) {
  const start = url.searchParams.get('start') ?? todayIST();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start)) return err('start must be YYYY-MM-DD.');
  // Optional: only count bookings of one seva.
  const sevaParam = Number(url.searchParams.get('seva_id'));
  const sevaFilter = Number.isInteger(sevaParam) && sevaParam > 0 ? sevaParam : null;
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(`${start}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + i);
    return d.toISOString().slice(0, 10);
  });
  const { results } = await env.DB.prepare(
    `SELECT b.slot_id AS slot_id, b.seva_mode AS mode, d.value AS date, b.status AS status, COUNT(*) AS n
     FROM bookings b, json_each(b.seva_dates) d
     WHERE b.status != 'rejected' AND d.value BETWEEN ? AND ? AND (? IS NULL OR b.seva_id = ?)
     GROUP BY b.slot_id, b.seva_mode, d.value, b.status`,
  ).bind(days[0], days[6], sevaFilter, sevaFilter).all<{ slot_id: number | null; mode: string; date: string; status: string; n: number }>();
  const counts: Record<string, { total: number; pending: number }> = {};
  for (const r of results) {
    const key = `${r.mode === 'online' ? 'online' : r.slot_id ?? 'none'}|${r.date}`;
    const c = counts[key] ?? { total: 0, pending: 0 };
    c.total += r.n;
    if (r.status === 'pending') c.pending += r.n;
    counts[key] = c;
  }
  return json({ days, counts });
}

async function deleteBooking(env: Env, id: string) {
  const row = await env.DB.prepare('SELECT booking_ref FROM bookings WHERE id = ?').bind(id).first<{ booking_ref: string }>();
  if (!row) return err('Booking not found.', 404);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM booking_visits WHERE booking_id = ?').bind(id),
    env.DB.prepare('DELETE FROM bookings WHERE id = ?').bind(id),
  ]);
  return json({ ok: true, booking_ref: row.booking_ref });
}

/** Past bookings keep their own copy of the seva name/category, so they are unaffected. */
async function deleteSeva(env: Env, id: number) {
  const res = await env.DB.prepare('DELETE FROM sevas WHERE id = ?').bind(id).run();
  if (res.meta.changes === 0) return err('Seva not found.', 404);
  return json({ ok: true });
}

// ── users (admin-portal accounts) ────────────────────────────────────────────
const USERNAME_RE = /^[a-z0-9._@+-]{3,64}$/;

/** Roles the acting user may create / edit / delete. Nobody manages super admins from the UI. */
const manageableRoles = (actor: AdminUser): Role[] =>
  actor.role === 'super_admin' ? ['admin', 'staff'] : actor.role === 'admin' ? ['staff'] : [];

const shapeUser = (u: UserRow) => ({
  id: u.id, username: u.username, name: u.name, role: u.role, is_active: u.is_active === 1,
  permissions: effectivePages(u.role, u.permissions), created_at: u.created_at, created_by: u.created_by ?? null,
});

const pagesFrom = (v: unknown): Page[] => (Array.isArray(v) ? PAGES.filter(p => v.includes(p)) : []);

async function listUsers(env: Env, actor: AdminUser) {
  const roles = manageableRoles(actor);
  const { results } = await env.DB.prepare(
    'SELECT id, username, name, role, permissions, is_active, created_at, created_by FROM admin_users ORDER BY id',
  ).all<UserRow>();
  // Super admin sees everyone; an admin sees staff plus their own row.
  const visible = results.filter(u => actor.role === 'super_admin' || roles.includes(u.role) || u.id === actor.id);
  return json({ users: visible.map(shapeUser), manageable_roles: roles, pages: PAGES });
}

async function createUser(req: Request, env: Env, actor: AdminUser) {
  const b = await readJson<Record<string, unknown>>(req);
  const username = str(b.username, 64).toLowerCase();
  const name = str(b.name, 80);
  const password = typeof b.password === 'string' ? b.password : '';
  const role = str(b.role, 20) as Role;
  if (!USERNAME_RE.test(username)) return err('Username must be 3-64 characters: letters, numbers, . _ @ + -');
  if (!manageableRoles(actor).includes(role)) return err('You cannot create an account with that role.', 403);
  if (password.length < 10) return err('Password must be at least 10 characters.');
  const pages = pagesFrom(b.permissions);
  if (pages.length === 0) return err('Choose at least one page this account can open.');
  const salt = randomHex(16);
  const hash = await pbkdf2Hex(password, salt, PBKDF2_ITERATIONS);
  try {
    const res = await env.DB.prepare(
      `INSERT INTO admin_users (username, name, password_hash, password_salt, iterations, role, permissions, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    ).bind(username, name || username, hash, salt, PBKDF2_ITERATIONS, role, JSON.stringify(pages), actor.username).run();
    const row = await env.DB.prepare('SELECT * FROM admin_users WHERE id = ?').bind(res.meta.last_row_id).first<UserRow>();
    return json({ user: row && shapeUser(row) }, 201);
  } catch (e) {
    if (String(e).includes('UNIQUE')) return err('That username is already taken.', 409);
    throw e;
  }
}

async function loadManageable(env: Env, actor: AdminUser, id: number) {
  if (id === actor.id) throw new HttpError(403, 'Use the Account page to change your own account.');
  const row = await env.DB.prepare('SELECT * FROM admin_users WHERE id = ?').bind(id).first<UserRow>();
  if (!row) throw new HttpError(404, 'User not found.');
  if (!manageableRoles(actor).includes(row.role)) throw new HttpError(403, 'You cannot manage this account.');
  return row;
}

async function updateUser(req: Request, env: Env, actor: AdminUser, id: number) {
  const target = await loadManageable(env, actor, id);
  const b = await readJson<Record<string, unknown>>(req);
  const sets: string[] = [];
  const vals: unknown[] = [];
  let signOut = false;
  // Rename the login. Bookings, visits and settings record the staff username, so those
  // references move with it (same batch) and reports keep counting under the new name.
  let renameFrom = '';
  let newUsername = target.username;
  if ('username' in b) {
    const u = str(b.username, 64).toLowerCase();
    if (!USERNAME_RE.test(u)) return err('Username must be 3-64 characters: letters, numbers, . _ @ + -');
    if (u !== target.username) {
      const taken = await env.DB.prepare('SELECT 1 FROM admin_users WHERE username = ? AND id <> ?').bind(u, id).first();
      if (taken) return err('That username is already taken.', 409);
      sets.push('username = ?'); vals.push(u);
      renameFrom = target.username;
      newUsername = u;
    }
  }
  if ('name' in b) { sets.push('name = ?'); vals.push(str(b.name, 80) || newUsername); }
  if ('role' in b) {
    const role = str(b.role, 20) as Role;
    if (!manageableRoles(actor).includes(role)) return err('You cannot assign that role.', 403);
    sets.push('role = ?'); vals.push(role);
  }
  if ('permissions' in b) {
    const pages = pagesFrom(b.permissions);
    if (pages.length === 0) return err('Choose at least one page this account can open.');
    sets.push('permissions = ?'); vals.push(JSON.stringify(pages));
  }
  if ('is_active' in b) { sets.push('is_active = ?'); vals.push(b.is_active ? 1 : 0); if (!b.is_active) signOut = true; }
  if ('password' in b) {
    const pw = typeof b.password === 'string' ? b.password : '';
    if (pw.length < 10) return err('Password must be at least 10 characters.');
    const salt = randomHex(16);
    sets.push('password_hash = ?', 'password_salt = ?', 'iterations = ?');
    vals.push(await pbkdf2Hex(pw, salt, PBKDF2_ITERATIONS), salt, PBKDF2_ITERATIONS);
    signOut = true;
  }
  if (sets.length === 0) return err('Nothing to update.');
  const stmts = [env.DB.prepare(`UPDATE admin_users SET ${sets.join(', ')} WHERE id = ?`).bind(...vals, id)];
  if (renameFrom) {
    for (const [table, col] of [
      ['bookings', 'approved_by'], ['bookings', 'created_by'], ['booking_visits', 'checked_in_by'],
      ['admin_users', 'created_by'], ['site_settings', 'updated_by'], ['hidden_devotees', 'hidden_by'], ['devotee_profiles', 'updated_by'],
    ] as const) {
      stmts.push(env.DB.prepare(`UPDATE ${table} SET ${col} = ? WHERE ${col} = ?`).bind(newUsername, renameFrom));
    }
  }
  // Deactivating or resetting a password signs the account out everywhere.
  if (signOut) stmts.push(env.DB.prepare('DELETE FROM admin_sessions WHERE user_id = ?').bind(id));
  await env.DB.batch(stmts);
  const row = await env.DB.prepare('SELECT * FROM admin_users WHERE id = ?').bind(id).first<UserRow>();
  return json({ user: row && shapeUser(row) });
}

async function deleteUser(env: Env, actor: AdminUser, id: number) {
  await loadManageable(env, actor, id);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM admin_sessions WHERE user_id = ?').bind(id),
    env.DB.prepare('DELETE FROM admin_users WHERE id = ?').bind(id),
  ]);
  return json({ ok: true });
}

// ── router ───────────────────────────────────────────────────────────────────
async function handleApi(req: Request, env: Env, url: URL): Promise<Response> {
  const { pathname: p } = url;
  const m = req.method;

  if (p === '/api/sevas' && m === 'GET') return listActiveSevas(env);
  if (p === '/api/settings' && m === 'GET') return getPublicSettings(env);
  if (p === '/api/slots' && m === 'GET') return listActiveSlots(env);
  if (p === '/api/slots/availability' && m === 'GET') return slotAvailability(url, env);
  if (p === '/api/devotees' && m === 'GET') return getDevoteesByMobile(url, env);
  if (p === '/api/devotees/hide' && m === 'POST') return hideDevotee(req, env, 'devotee', true);
  if (p === '/api/devotees/update' && m === 'POST') return updateDevoteeProfile(req, env, 'devotee', true);
  if (p === '/api/bookings' && m === 'GET') return getBookingsByMobile(url, env);
  if (p === '/api/bookings' && m === 'POST') return createBooking(req, env);
  if (p === '/api/donations' && m === 'POST') return createDonation(req, env);
  if (p === '/api/admin/login' && m === 'POST') return handleLogin(req, env);
  if (p === '/api/admin/logout' && m === 'POST') return handleLogout(req, env);

  if (p.startsWith('/api/admin/')) {
    const admin = await requireAdmin(req, env);
    if (p === '/api/admin/me' && m === 'GET') return json({ user: admin });
    if (p === '/api/admin/settings' && m === 'GET') { requireRole(admin, 'super_admin', 'admin'); return json({ settings: await readPaymentSettings(env) }); }
    if (p === '/api/admin/ticket-settings' && m === 'GET') { requireRole(admin, 'super_admin', 'admin'); return json({ settings: await readTicketSettings(env) }); }
    if (p === '/api/admin/ticket-settings' && m === 'PATCH') { requireRole(admin, 'super_admin', 'admin'); return updateTicketSettings(req, env, admin); }
    if (p === '/api/admin/settings' && m === 'PATCH') { requireRole(admin, 'super_admin', 'admin'); return updatePaymentSettings(req, env, admin); }
    if (p === '/api/admin/password' && m === 'POST') return handleChangePassword(req, env, admin);
    if (p === '/api/admin/bookings' && m === 'GET') { requirePage(admin, 'dashboard', 'bookings'); return listBookings(env); }
    if (p === '/api/admin/counter-bookings' && m === 'POST') { requirePage(admin, 'counter'); return createCounterBooking(req, env, admin); }
    if (p === '/api/admin/counter-bookings' && m === 'GET') { requirePage(admin, 'counter'); return listCounterBookings(url, env); }
    if (p === '/api/admin/donations' && m === 'GET') { requirePage(admin, 'donations'); return listDonations(url, env); }
    if (p === '/api/admin/donations' && m === 'POST') { requirePage(admin, 'donations'); return createCounterDonation(req, env, admin); }
    const dm = p.match(/^\/api\/admin\/donations\/([0-9a-f-]{36})$/);
    if (dm && m === 'PATCH') { requirePage(admin, 'donations'); return updateDonation(req, env, dm[1], admin); }
    if (dm && m === 'DELETE') { requirePage(admin, 'donations'); requireRole(admin, 'super_admin', 'admin'); return deleteDonation(env, dm[1]); }
    if (p === '/api/admin/devotees' && m === 'GET') { requirePage(admin, 'counter', 'donations'); return getDevoteesByMobile(url, env, true); }
    if (p === '/api/admin/devotees/hide' && m === 'POST') { requirePage(admin, 'counter', 'donations'); requireRole(admin, 'super_admin', 'admin'); return hideDevotee(req, env, admin.username); }
    if (p === '/api/admin/devotees/update' && m === 'POST') { requirePage(admin, 'counter', 'donations'); return updateDevoteeProfile(req, env, admin.username); }
    if (p === '/api/admin/reports/staff-revenue' && m === 'GET') { requirePage(admin, 'reports'); return staffRevenueReport(url, env); }
    const bm = p.match(/^\/api\/admin\/bookings\/([0-9a-f-]{36})$/);
    if (bm && m === 'PATCH') { requirePage(admin, 'dashboard', 'bookings'); return updateBooking(req, env, bm[1], admin); }
    if (bm && m === 'DELETE') { requireRole(admin, 'super_admin', 'admin'); return deleteBooking(env, bm[1]); }
    const rm = p.match(/^\/api\/admin\/bookings\/by-ref\/([^/]+)$/);
    if (rm && m === 'GET') { requirePage(admin, 'scan'); return getBookingByRef(env, rm[1]); }
    const cm = p.match(/^\/api\/admin\/bookings\/([0-9a-f-]{36})\/check-in$/);
    if (cm && m === 'POST') { requirePage(admin, 'scan'); return checkInBooking(req, env, admin, cm[1]); }
    if (p === '/api/admin/sevas' && m === 'GET') { requirePage(admin, 'sevas'); return listAllSevas(env); }
    if (p === '/api/admin/sevas' && m === 'POST') { requirePage(admin, 'sevas'); return createSeva(req, env); }
    const sm = p.match(/^\/api\/admin\/sevas\/(\d+)$/);
    if (sm && m === 'PATCH') { requirePage(admin, 'sevas'); return updateSeva(req, env, Number(sm[1])); }
    if (sm && m === 'DELETE') { requirePage(admin, 'sevas'); requireRole(admin, 'super_admin', 'admin'); return deleteSeva(env, Number(sm[1])); }
    if (p === '/api/admin/slots' && m === 'GET') { requirePage(admin, 'sevas'); return listAllSlots(env); }
    if (p === '/api/admin/slots' && m === 'POST') { requirePage(admin, 'sevas'); return createSlot(req, env); }
    if (p === '/api/admin/slots/week' && m === 'GET') { requirePage(admin, 'sevas', 'dashboard', 'bookings'); return slotWeek(url, env); }
    const slm = p.match(/^\/api\/admin\/slots\/(\d+)$/);
    if (slm && m === 'PATCH') { requirePage(admin, 'sevas'); return updateSlot(req, env, Number(slm[1])); }
    if (slm && m === 'DELETE') { requirePage(admin, 'sevas'); requireRole(admin, 'super_admin', 'admin'); return deleteSlot(env, Number(slm[1])); }
    if (p === '/api/admin/users' && m === 'GET') { requireRole(admin, 'super_admin', 'admin'); return listUsers(env, admin); }
    if (p === '/api/admin/users' && m === 'POST') { requireRole(admin, 'super_admin', 'admin'); return createUser(req, env, admin); }
    const um = p.match(/^\/api\/admin\/users\/(\d+)$/);
    if (um && m === 'PATCH') { requireRole(admin, 'super_admin', 'admin'); return updateUser(req, env, admin, Number(um[1])); }
    if (um && m === 'DELETE') { requireRole(admin, 'super_admin', 'admin'); return deleteUser(env, admin, Number(um[1])); }
  }
  return err('Not found', 404);
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    // Force HTTPS, and send www.srilalithapeetam.com to the main domain.
    const local = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
    if (!local && (url.protocol === 'http:' || url.hostname === 'www.srilalithapeetam.com')) {
      url.protocol = 'https:';
      if (url.hostname === 'www.srilalithapeetam.com') url.hostname = 'srilalithapeetam.com';
      return Response.redirect(url.toString(), 301);
    }
    // Old GoDaddy parking page sent browsers to /lander; send them home.
    if (/^\/lander\/?$/i.test(url.pathname)) return Response.redirect(new URL('/', url.origin).toString(), 301);
    if (!url.pathname.startsWith('/api/')) {
      // Serve static assets; for SPA routes (no file extension), fall back to index.html
      const res = await env.ASSETS.fetch(req);
      if (res.status === 404 && !url.pathname.includes('.')) {
        // SPA fallback: serve index.html for client-side routing
        return env.ASSETS.fetch(new Request(new URL('/', url.origin), req));
      }
      return res;
    }
    try {
      return await handleApi(req, env, url);
    } catch (e) {
      if (e instanceof HttpError) return err(e.message, e.status);
      console.error('API error', e);
      return err('Something went wrong. Please try again.', 500);
    }
  },
};
