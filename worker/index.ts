/**
 * API for srisiddheshwaripeetham.com. Everything outside /api/ is the static site.
 *
 * Public:  GET  /api/catalog                      deities, sevas, prices, timings
 *          GET  /api/availability?from=&to=       booked counts per slot (numbers only)
 *          POST /api/bookings                     booking request (always "unpaid")
 *          POST /api/bookings/lookup              one booking; needs its number AND phone
 *          GET  /api/settings                     site settings shown to visitors
 *          POST /api/clear-cache                  clears the visitor's saved copy of the site
 *          GET  /api/media/:id                    uploaded carousel picture
 *          POST /api/donations                    donation pledge (always "unpaid")
 *          POST /api/guide                        Spiritual Guide chat, answered by Amu AI
 * Admin:   POST /api/admin/login | logout | password, GET /api/admin/me
 *          GET  /api/admin/bookings | donations,  PATCH /api/admin/bookings/:id | donations/:id
 *          GET  /api/admin/catalog,  POST /api/admin/sevas | slots | media,  DELETE /api/admin/sevas/:id
 *          PATCH /api/admin/sevas/:id | slots/:id | deities/:id | settings
 *          GET/POST /api/admin/users, DELETE /api/admin/users/:id   (super_admin only)
 *
 * No card, UPI or bank details are accepted anywhere: payment needs a real gateway.
 */
import { GUIDE_PROMPT } from '../src/lib/guidePrompt';

interface Env { DB: D1Database; ASSETS: Fetcher; ONLINE_BOOKING?: string; AMU_URL?: string; AMU_MODEL?: string; AMU_API_KEY?: string }
interface Admin { id: number; email: string; name: string; role: 'super_admin' | 'admin'; has_pin: number; pages: string }
type Body = Record<string, unknown>;

const COOKIE = 'ssp_session', SESSION_MS = 12 * 60 * 60 * 1000, ITERATIONS = 100_000;
class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }
const bad = (m: string): never => { throw new HttpError(400, m); };
const json = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...headers } });

// ── Input helpers ───────────────────────────────────────────────────────────
const text = (v: unknown, max: number, label?: string): string => {
  const s = typeof v === 'string' ? v.trim() : '';
  if (label && !s) bad(`${label} is required.`);
  if (s.length > max) bad(`${label ?? 'A field'} is too long.`);
  return s;
};
const phone10 = (v: unknown): string => {
  const d = (typeof v === 'string' ? v : '').replace(/\D/g, '');
  const p = d.length === 12 && d.startsWith('91') ? d.slice(2) : d.length === 11 && d.startsWith('0') ? d.slice(1) : d;
  return /^[6-9]\d{9}$/.test(p) ? p : bad('Enter a valid 10-digit Indian mobile number.');
};
const emailOf = (v: unknown, required = false): string => {
  const s = text(v, 200, required ? 'Email' : undefined);
  return !s || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) ? s : bad('Enter a valid email address.');
};
const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s;
const indiaNow = () => { const d = new Date(Date.now() + 330 * 60_000); return { date: d.toISOString().slice(0, 10), minutes: d.getUTCHours() * 60 + d.getUTCMinutes() }; };
async function body(req: Request): Promise<Body> {
  if (!(req.headers.get('content-type') ?? '').includes('application/json')) throw new HttpError(415, 'Send JSON.');
  const raw = await req.text();
  if (raw.length > 20_000) throw new HttpError(413, 'Request is too large.');
  try { const v = JSON.parse(raw); if (v && typeof v === 'object' && !Array.isArray(v)) return v as Body; } catch { /* handled below */ }
  return bad('Invalid request.');
}
const oneOf = <T extends string>(v: unknown, list: readonly T[], label: string): T => list.includes(v as T) ? v as T : bad(`Invalid ${label}.`);

// ── Security helpers ────────────────────────────────────────────────────────
const hex = (b: ArrayBuffer | Uint8Array) => [...new Uint8Array(b as ArrayBuffer)].map(x => x.toString(16).padStart(2, '0')).join('');
const randomHex = (n: number) => hex(crypto.getRandomValues(new Uint8Array(n)));
const sha256 = async (s: string) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
async function hashPassword(password: string, salt: string, iterations: number) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const saltBytes = Uint8Array.from(salt.match(/../g)!, h => parseInt(h, 16));
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: saltBytes, iterations }, key, 256));
}
const safeEqual = (a: string, b: string) => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i % (b.length || 1)); return d === 0; };
const newId = (prefix: string) => { const abc = 'ABCDEFGHJKMNPQRSTVWXYZ23456789'; return prefix + [...crypto.getRandomValues(new Uint8Array(10))].map(x => abc[x % abc.length]).join(''); };
async function limit(req: Request, env: Env, action: string, max: number, minutes: number, who = req.headers.get('cf-connecting-ip') ?? 'local') {
  const bucket = await sha256(`${action}:${who}`), now = Date.now();
  const [, , count] = await env.DB.batch<{ n: number }>([
    env.DB.prepare('DELETE FROM attempts WHERE at < ?').bind(now - 86_400_000),
    env.DB.prepare('INSERT INTO attempts (bucket, at) VALUES (?, ?)').bind(bucket, now),
    env.DB.prepare('SELECT COUNT(*) n FROM attempts WHERE bucket = ? AND at > ?').bind(bucket, now - minutes * 60_000),
  ]);
  if (count.results[0].n > max) throw new HttpError(429, 'Too many attempts. Please try again later or call the office.');
}
const tokenOf = (req: Request) => (req.headers.get('cookie') ?? '').match(new RegExp(`(?:^|; )${COOKIE}=([a-f0-9]{64})`))?.[1];
const cookie = (token: string, seconds: number) => ({ 'set-cookie': `${COOKIE}=${token}; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=${seconds}` });
async function requireAdmin(req: Request, env: Env): Promise<Admin> {
  const token = tokenOf(req);
  const user = token && await env.DB.prepare(`SELECT u.id, u.email, u.name, u.role, u.pin_hash IS NOT NULL AS has_pin, u.pages FROM admin_sessions s JOIN admin_users u ON u.id = s.user_id
    WHERE s.token_hash = ? AND s.expires_at > ? AND u.is_active = 1`).bind(await sha256(token), Date.now()).first<Admin>();
  if (!user) throw new HttpError(401, 'Please sign in.');
  return user;
}
const strongPassword = (v: unknown) => typeof v === 'string' && v.length >= 12 && v.length <= 200 ? v : bad('Use a password of at least 12 characters.');
const PAGES = ['overview', 'bookings', 'slots', 'sevas', 'deities', 'attendance', 'donations', 'devotees', 'theme'] as const;
type Page = (typeof PAGES)[number];
const can = (me: Admin, ...pages: Page[]) => me.role === 'super_admin' || pages.some(p => me.pages.split(',').includes(p));
const need = (me: Admin, ...pages: Page[]) => { if (!can(me, ...pages)) throw new HttpError(403, 'Your account does not have access to this page. Ask a super admin.'); };
const pagesOf = (v: unknown, role: string) => {
  const list = PAGES.filter(p => Array.isArray(v) && v.includes(p));
  if (role === 'admin' && !list.length) bad('Choose at least one page this person can open.');
  return role === 'admin' ? list.join(',') : '';
};
const PIN_TRIES = 5;
/** Six digits, but not one of the few that are always guessed first. */
const strongPin = (v: unknown): string => {
  if (typeof v !== 'string' || !/^\d{6}$/.test(v)) return bad('The PIN must be 6 digits.');
  if (/^(\d)\1{5}$|^(\d\d)\2\2$|^(\d{3})\3$/.test(v) || '01234567890'.includes(v) || '09876543210'.includes(v)) return bad('That PIN is too easy to guess. Please choose another.');
  return v;
};

// ── Public ──────────────────────────────────────────────────────────────────
async function catalog(env: Env) {
  const [d, s, ds, sl, ss] = await env.DB.batch<any>([
    env.DB.prepare('SELECT id, name, grad FROM deities WHERE is_active = 1 ORDER BY sort_order'),
    env.DB.prepare('SELECT id, name, price FROM sevas WHERE is_active = 1 ORDER BY name'),
    env.DB.prepare('SELECT deity_id, seva_id FROM deity_sevas'),
    env.DB.prepare('SELECT id, name, time, start_minutes, max_bookings, available_days FROM slots WHERE is_active = 1 ORDER BY start_minutes'),
    env.DB.prepare('SELECT seva_id, slot_id FROM seva_slots'),
  ]);
  return json({
    bookingOpen: env.ONLINE_BOOKING === 'on',
    deities: d.results.map(x => ({ ...x, sevaIds: ds.results.filter(r => r.deity_id === x.id).map(r => r.seva_id) })),
    sevas: s.results.map(x => ({ ...x, slotIds: ss.results.filter(r => r.seva_id === x.id).map(r => r.slot_id) })),
    slots: sl.results,
  });
}
const HERO_STYLES = ['v1', 'v2', 'v3'] as const;
async function settings(env: Env) {
  const { results } = await env.DB.prepare("SELECT key, value FROM settings WHERE key IN ('hero_style', 'hero_slides')").all<{ key: string; value: string }>();
  const get = (k: string) => results.find(r => r.key === k)?.value;
  const style = get('hero_style'), slides = get('hero_slides');
  return json({ heroStyle: HERO_STYLES.includes(style as 'v1') ? style : 'v1', heroSlides: slides ? JSON.parse(slides) : null });
}
const matching = (v: unknown, re: RegExp, label: string) => typeof v === 'string' && re.test(v) ? v : bad(`Check the ${label}.`);
function cleanSlide(x: Body, n: number) {
  const where = `on slide ${n + 1}`;
  const color = (v: unknown) => matching(v, /^#[0-9a-f]{6}$/i, `colours ${where}`);
  const ctaOn = x.ctaOn === true;
  return {
    id: matching(x.id, /^[\w-]{1,40}$/, `slide ${n + 1}`),
    image: matching(x.image, /^(builtin:[a-z-]{1,40}|\/api\/media\/[a-f0-9]{32})$/, `picture ${where}`), imageAlt: text(x.imageAlt, 160),
    side: oneOf(x.side, ['left', 'right', 'full'] as const, 'picture position'), focus: oneOf(x.focus, ['top', 'center', 'bottom'] as const, 'picture focus'),
    gradient: oneOf(x.gradient, ['full', 'half', 'minimal', 'none'] as const, 'gradient'),
    color1: color(x.color1), color2: color(x.color2), textColor: color(x.textColor),
    tagline: text(x.tagline, 80), title: text(x.title, 100), description: text(x.description, 400),
    tags: (Array.isArray(x.tags) ? x.tags : []).slice(0, 6).map(t => text(t, 30)).filter(Boolean),
    ctaOn, ctaLabel: ctaOn ? text(x.ctaLabel, 40, `Button text ${where}`) : text(x.ctaLabel, 40),
    // Only safe kinds of link: this site, https, phone or email
    ctaHref: ctaOn ? matching(text(x.ctaHref, 300), /^(\/(?![\/\\])\S*|#\S+|https:\/\/\S+|tel:[+\d]+|mailto:\S+)$/, `button link ${where}. Use /page, https://, tel: or mailto`) : '/contact',
    ctaStyle: oneOf(x.ctaStyle, ['solid', 'outline', 'text'] as const, 'button style'), ctaColor: color(x.ctaColor), ctaTextColor: color(x.ctaTextColor),
  };
}
async function saveSettings(req: Request, env: Env, me: Admin) {
  const b = await body(req), values: Record<string, string> = {};
  if ('heroStyle' in b) values.hero_style = oneOf(b.heroStyle, HERO_STYLES, 'homepage style');
  if ('heroSlides' in b) {
    const list = Array.isArray(b.heroSlides) ? b.heroSlides as Body[] : [];
    if (list.length < 1 || list.length > 8) bad('Use between 1 and 8 slides.');
    values.hero_slides = JSON.stringify(list.map((x, n) => cleanSlide(x && typeof x === 'object' ? x : {}, n)));
  }
  if (!Object.keys(values).length) bad('Nothing to update.');
  const now = new Date();
  await env.DB.batch([
    ...Object.entries(values).map(([k, v]) => env.DB.prepare(`INSERT INTO settings (key, value, updated_by, updated_at) VALUES (?, ?, ?, ?)
      ON CONFLICT (key) DO UPDATE SET value = excluded.value, updated_by = excluded.updated_by, updated_at = excluded.updated_at`).bind(k, v, me.email, now.toISOString())),
    // Uploads that no saved slide uses are removed after a day
    env.DB.prepare("DELETE FROM media WHERE created_at < ? AND instr(COALESCE((SELECT value FROM settings WHERE key = 'hero_slides'), ''), id) = 0").bind(now.getTime() - 86_400_000),
  ]);
  return settings(env);
}
async function uploadMedia(req: Request, env: Env, me: Admin) {
  await limit(req, env, 'upload', 60, 60);
  if (Number(req.headers.get('content-length')) > 750_000) throw new HttpError(413, 'This picture is too large.');
  const data = new Uint8Array(await req.arrayBuffer());
  if (data.length > 750_000) throw new HttpError(413, 'This picture is too large.');
  // Decide the type from the file itself, not from what the browser claims
  const ascii = (from: number, to: number) => String.fromCharCode(...data.slice(from, to));
  const type = ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP' ? 'image/webp' : data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff ? 'image/jpeg' : bad('Upload a JPG, PNG or WebP picture.');
  const id = randomHex(16);
  await env.DB.prepare('INSERT INTO media (id, type, data, created_by, created_at) VALUES (?, ?, ?, ?, ?)').bind(id, type, data.buffer, me.email, Date.now()).run();
  return json({ url: `/api/media/${id}` }, 201);
}
async function media(req: Request, env: Env, ctx: ExecutionContext, id: string) {
  const cached = await caches.default.match(req.url);
  if (cached) return cached;
  const row = await env.DB.prepare('SELECT type, data FROM media WHERE id = ?').bind(id).first<{ type: string; data: number[] }>();
  if (!row) throw new HttpError(404, 'Not found.');
  const res = new Response(new Uint8Array(row.data), { headers: { 'content-type': row.type, 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' } });
  ctx.waitUntil(caches.default.put(req.url, res.clone()));
  return res;
}
async function availability(url: URL, env: Env) {
  const from = url.searchParams.get('from') ?? '', to = url.searchParams.get('to') ?? '';
  if (!isDate(from) || !isDate(to) || to < from || Date.parse(to) - Date.parse(from) > 45 * 86_400_000) bad('Choose a date range of up to 45 days.');
  const { results } = await env.DB.prepare(`SELECT b.seva_date AS date, i.slot_id, COUNT(*) AS booked FROM booking_items i JOIN bookings b ON b.id = i.booking_id
    WHERE b.seva_date BETWEEN ? AND ? AND b.status <> 'cancelled' AND i.slot_id IS NOT NULL GROUP BY 1, 2`).bind(from, to).all();
  return json({ counts: results });
}
const requireOpen = (env: Env) => { if (env.ONLINE_BOOKING !== 'on') throw new HttpError(503, 'Online booking is not open. Please call the temple office.'); };

async function createBooking(req: Request, env: Env) {
  requireOpen(env);
  await limit(req, env, 'booking', 10, 60);
  const b = await body(req);
  const name = text(b.name, 120, 'Name'), phone = phone10(b.phone), email = emailOf(b.email);
  const type = oneOf(b.sevaType, ['online', 'offline'] as const, 'seva type');
  const date = text(b.date, 10, 'Date'), now = indiaNow();
  if (!isDate(date) || date < now.date) bad('Choose a valid date from today onwards.');
  if (Date.parse(date) - Date.parse(now.date) > 366 * 86_400_000) bad('Bookings open up to one year ahead.');
  const family = Array.isArray(b.familyMembers) ? b.familyMembers.slice(0, 21).map(f => text(f, 120)).filter(Boolean) : [];
  if (family.length > 20) bad('Up to 20 family members can be added.');
  const items = Array.isArray(b.items) ? b.items as Body[] : [];
  if (items.length < 1 || items.length > 20) bad('Choose between 1 and 20 sevas.');

  const weekday = String(new Date(date).getUTCDay());
  const id = newId('SSP-'), rows: unknown[][] = [];
  let total = 0;
  for (const it of items) {
    // Names and prices always come from the database, never from the browser
    const seva = await env.DB.prepare(`SELECT s.id, s.name, s.price, d.id AS deity_id, d.name AS deity_name FROM deity_sevas ds
      JOIN sevas s ON s.id = ds.seva_id AND s.is_active = 1 JOIN deities d ON d.id = ds.deity_id AND d.is_active = 1
      WHERE ds.deity_id = ? AND ds.seva_id = ?`).bind(String(it?.deityId ?? ''), Number(it?.sevaId) || 0)
      .first<{ id: number; name: string; price: number; deity_id: string; deity_name: string }>();
    if (!seva) return bad('One of the chosen sevas is not available.');
    let slot: { id: string; name: string; time: string; start_minutes: number } | null = null;
    if (type === 'offline') {
      slot = await env.DB.prepare(`SELECT id, name, time, start_minutes FROM slots WHERE id = ?1 AND is_active = 1 AND instr(available_days, ?2) > 0
        AND (EXISTS (SELECT 1 FROM seva_slots WHERE seva_id = ?3 AND slot_id = ?1) OR NOT EXISTS (SELECT 1 FROM seva_slots WHERE seva_id = ?3))`)
        .bind(String(it?.slotId ?? ''), weekday, seva.id).first();
      if (!slot) return bad(`Choose an available timing for ${seva.name}.`);
      if (date === now.date && slot.start_minutes <= now.minutes) bad(`The ${slot.time} timing has already passed today.`);
    }
    total += seva.price;
    rows.push([id, seva.deity_id, seva.deity_name, seva.name, seva.price, slot?.id ?? null, slot?.name ?? null, slot?.time ?? null]);
  }
  try {
    // One transaction: if any slot is full, nothing is saved
    await env.DB.batch([
      env.DB.prepare(`INSERT INTO bookings (id, name, phone, email, city, state, gotra, nakshatra, family_members, seva_type, seva_date, total)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`).bind(id, name, phone, email, text(b.city, 100), text(b.state, 100), text(b.gotra, 100), text(b.nakshatra, 100), JSON.stringify(family), type, date, total),
      ...rows.map(r => env.DB.prepare('INSERT INTO booking_items (booking_id, deity_id, deity_name, seva_name, price, slot_id, slot_name, slot_time) VALUES (?,?,?,?,?,?,?,?)').bind(...r)),
    ]);
  } catch (e) {
    if (String(e).includes('SLOT_FULL')) throw new HttpError(409, 'That timing is now full. Please choose another.');
    throw e;
  }
  return json({ id, total, status: 'requested', paymentStatus: 'unpaid' }, 201);
}
async function lookupBooking(req: Request, env: Env) {
  await limit(req, env, 'lookup', 15, 15);
  const b = await body(req);
  const id = text(b.id, 20, 'Booking number').toUpperCase(), phone = phone10(b.phone);
  const row = await env.DB.prepare('SELECT id, name, seva_type, seva_date, total, status, payment_status, created_at FROM bookings WHERE id = ? AND phone = ?').bind(id, phone).first();
  if (!row) throw new HttpError(404, 'No booking matches that number and phone.');
  const items = await env.DB.prepare('SELECT deity_name, seva_name, price, slot_name, slot_time FROM booking_items WHERE booking_id = ?').bind(id).all();
  return json({ booking: { ...row, items: items.results } });
}
async function createDonation(req: Request, env: Env) {
  requireOpen(env);
  await limit(req, env, 'donation', 10, 60);
  const b = await body(req), amount = Number(b.amount);
  if (!Number.isInteger(amount) || amount < 1 || amount > 10_000_000) bad('Enter a valid amount in whole rupees.');
  const id = newId('DON-');
  await env.DB.prepare('INSERT INTO donations (id, name, phone, email, purpose, amount, message, want_receipt) VALUES (?,?,?,?,?,?,?,?)')
    .bind(id, text(b.name, 120, 'Name'), phone10(b.phone), emailOf(b.email), text(b.purpose, 100, 'Purpose'), amount, text(b.message, 1000), b.wantReceipt === true ? 1 : 0).run();
  return json({ id, amount, paymentStatus: 'unpaid' }, 201);
}

/** Spiritual Guide. The key and the instructions stay on the server; questions are not stored here. */
async function guide(req: Request, env: Env) {
  const away = 'The guide is not available right now. Please try again in a little while, or call the office.';
  if (!env.AMU_API_KEY || !env.AMU_URL || !env.AMU_MODEL) throw new HttpError(503, away);
  const b = await body(req);
  const messages = (Array.isArray(b.messages) ? b.messages as Body[] : []).slice(-10)
    .map(m => ({ role: oneOf(m?.role, ['user', 'assistant'] as const, 'message'), content: text(m?.content, 1500, 'Your question') }));
  if (messages.at(-1)?.role !== 'user') bad('Please type a question.');
  await limit(req, env, 'guide', 20, 10);
  await limit(req, env, 'guide-all', 2000, 1440, 'everyone');
  let reply = '';
  try {
    const res = await fetch(env.AMU_URL, {
      method: 'POST', signal: AbortSignal.timeout(30_000),
      headers: { 'content-type': 'application/json', authorization: `Bearer ${env.AMU_API_KEY}` },
      body: JSON.stringify({ model: env.AMU_MODEL, messages: [{ role: 'system', content: GUIDE_PROMPT }, ...messages], temperature: 0.4, max_tokens: 512 }),
    });
    if (!res.ok) throw new Error(`Amu answered ${res.status}`);
    const out = await res.json<{ choices?: { message?: { content?: string } }[] }>();
    reply = (out.choices?.[0]?.message?.content ?? '').replace(/<think>[\s\S]*?<\/think>/g, '').trim();
  } catch (e) { console.error('Guide error', String(e)); }
  if (!reply) throw new HttpError(502, away);
  return json({ reply: reply.slice(0, 6000) });
}

// ── Admin ───────────────────────────────────────────────────────────────────
async function login(req: Request, env: Env) {
  await limit(req, env, 'login', 8, 15);
  const b = await body(req), email = text(b.email, 200), byPin = b.pin !== undefined;
  // A PIN try is counted before it is checked, so many tries at once cannot get past the limit
  const u = byPin
    ? await env.DB.prepare('UPDATE admin_users SET pin_fails = pin_fails + 1 WHERE email = ? AND is_active = 1 AND pin_hash IS NOT NULL AND pin_fails < ? RETURNING *').bind(email, PIN_TRIES).first<any>()
    : await env.DB.prepare('SELECT * FROM admin_users WHERE email = ? AND is_active = 1').bind(email).first<any>();
  const given = byPin ? b.pin : b.password, secret = typeof given === 'string' ? given.slice(0, 200) : '';
  // Same work and same message for unknown accounts, so nobody can find out which emails exist or have a PIN
  const hash = await hashPassword(secret, (byPin ? u?.pin_salt : u?.password_salt) ?? '00'.repeat(16), (byPin ? undefined : u?.iterations) ?? ITERATIONS);
  if (!u || !safeEqual(hash, byPin ? u.pin_hash : u.password_hash)) throw new HttpError(401, byPin
    ? `Incorrect PIN. After ${PIN_TRIES} wrong tries the PIN stops working until you sign in with your password.` : 'Incorrect email or password.');
  const token = randomHex(32), now = Date.now();
  await env.DB.batch([
    env.DB.prepare('UPDATE admin_users SET pin_fails = 0 WHERE id = ?').bind(u.id),
    env.DB.prepare('DELETE FROM admin_sessions WHERE expires_at < ?').bind(now),
    env.DB.prepare('INSERT INTO admin_sessions (token_hash, user_id, expires_at) VALUES (?,?,?)').bind(await sha256(token), u.id, now + SESSION_MS),
  ]);
  return json({ user: { id: u.id, email: u.email, name: u.name, role: u.role, has_pin: u.pin_hash ? 1 : 0, pages: u.pages } }, 200, cookie(token, SESSION_MS / 1000));
}
async function checkPassword(req: Request, env: Env, me: Admin, given: unknown) {
  await limit(req, env, 'password', 8, 15);
  const u = await env.DB.prepare('SELECT password_hash, password_salt, iterations FROM admin_users WHERE id = ?').bind(me.id).first<any>();
  if (!safeEqual(await hashPassword(String(given ?? '').slice(0, 200), u.password_salt, u.iterations), u.password_hash)) throw new HttpError(400, 'Current password is incorrect.');
}
const passwordUpdate = async (env: Env, id: number, password: string, salt = randomHex(16)) =>
  env.DB.prepare('UPDATE admin_users SET password_hash = ?, password_salt = ?, iterations = ?, pin_hash = NULL, pin_salt = NULL, pin_fails = 0 WHERE id = ?').bind(await hashPassword(password, salt, ITERATIONS), salt, ITERATIONS, id);
const pinUpdate = async (env: Env, id: number, pin: string, salt = randomHex(16)) =>
  env.DB.prepare('UPDATE admin_users SET pin_hash = ?, pin_salt = ?, pin_fails = 0 WHERE id = ?').bind(await hashPassword(pin, salt, ITERATIONS), salt, id);
const pinRemoval = (env: Env, id: number) => env.DB.prepare('UPDATE admin_users SET pin_hash = NULL, pin_salt = NULL, pin_fails = 0 WHERE id = ?').bind(id);
/** A new password also signs out other devices and removes the PIN, in case someone else had set it. */
async function changePassword(req: Request, env: Env, me: Admin) {
  const b = await body(req), next = strongPassword(b.next);
  await checkPassword(req, env, me, b.current);
  await env.DB.batch([
    await passwordUpdate(env, me.id, next),
    env.DB.prepare('DELETE FROM admin_sessions WHERE user_id = ? AND token_hash <> ?').bind(me.id, await sha256(tokenOf(req)!)),
  ]);
  return json({ ok: true });
}
async function setPin(req: Request, env: Env, me: Admin) {
  const b = await body(req), pin = strongPin(b.pin);
  await checkPassword(req, env, me, b.current);
  await (await pinUpdate(env, me.id, pin)).run();
  return json({ ok: true });
}
/** onlyById: attendance staff can open one booking by its full ID, not browse everyone's details. */
async function listBookings(url: URL, env: Env, onlyById: boolean) {
  const page = Math.max(1, Math.min(10_000, Number(url.searchParams.get('page')) || 1)), size = 100; // D1 allows 100 values in one query
  const q = (url.searchParams.get('q') ?? '').trim().slice(0, 60), date = url.searchParams.get('date') ?? '';
  const where = `WHERE (?1 = '' OR id = upper(?1) OR phone = ?1 OR instr(lower(name), lower(?1)) > 0) AND (?2 = '' OR seva_date = ?2)${onlyById ? ' AND id = upper(?1)' : ''}`;
  const [rows, count] = await env.DB.batch<any>([
    env.DB.prepare(`SELECT * FROM bookings ${where} ORDER BY created_at DESC LIMIT ${size} OFFSET ?3`).bind(q, date, (page - 1) * size),
    env.DB.prepare(`SELECT COUNT(*) n FROM bookings ${where}`).bind(q, date),
  ]);
  const ids = rows.results.map(r => r.id);
  const items = ids.length ? (await env.DB.prepare(`SELECT * FROM booking_items WHERE booking_id IN (${ids.map(() => '?').join(',')})`).bind(...ids).all<any>()).results : [];
  return json({ total: count.results[0].n, page, bookings: rows.results.map(r => ({ ...r, family_members: JSON.parse(r.family_members), items: items.filter(i => i.booking_id === r.id) })) });
}
/** Update only the listed columns; every value is checked by its own rule. */
async function patch(req: Request, env: Env, table: string, id: string | number, rules: Record<string, (v: unknown) => string | number>, extra: Record<string, string | number> = {}) {
  const b = await body(req), set: Record<string, string | number> = {};
  for (const [k, rule] of Object.entries(rules)) if (k in b) set[k] = rule(b[k]);
  if (!Object.keys(set).length) bad('Nothing to update.');
  Object.assign(set, extra);
  const r = await env.DB.prepare(`UPDATE ${table} SET ${Object.keys(set).map(k => `${k} = ?`).join(', ')} WHERE id = ?`).bind(...Object.values(set), id).run();
  if (!r.meta.changes) throw new HttpError(404, 'Not found.');
  return json({ ok: true });
}
const flag = (v: unknown) => typeof v === 'boolean' ? Number(v) : bad('Expected true or false.');
const whole = (min: number, max: number) => (v: unknown) => Number.isInteger(v) && (v as number) >= min && (v as number) <= max ? v as number : bad(`Enter a whole number from ${min} to ${max}.`);
/** "6:00 AM" to minutes after midnight. */
const minutesOf = (t: string): number => {
  const m = t.match(/^(1[0-2]|0?[1-9]):([0-5]\d) ?([AP])M$/i);
  return m ? (Number(m[1]) % 12 + (m[3].toUpperCase() === 'P' ? 12 : 0)) * 60 + Number(m[2]) : bad('Enter the time like 6:00 AM.');
};
const days = (v: unknown) => typeof v === 'string' && /^0?1?2?3?4?5?6?$/.test(v) ? v : bad('Invalid days.');

/** Everything the dashboard edits, including items switched off for visitors. */
async function adminCatalog(env: Env) {
  const [d, s, ds, sl] = await env.DB.batch<any>([
    env.DB.prepare('SELECT id, name, grad FROM deities ORDER BY name'),
    env.DB.prepare('SELECT id, name, price, is_active FROM sevas ORDER BY name'),
    env.DB.prepare('SELECT deity_id, seva_id FROM deity_sevas'),
    env.DB.prepare('SELECT id, name, time, max_bookings, available_days, is_active FROM slots ORDER BY start_minutes'),
  ]);
  return json({ deities: d.results.map(x => ({ ...x, sevaIds: ds.results.filter(r => r.deity_id === x.id).map(r => r.seva_id) })), sevas: s.results, slots: sl.results });
}
async function addSeva(req: Request, env: Env) {
  const b = await body(req);
  try { await env.DB.prepare('INSERT INTO sevas (name, price) VALUES (?, ?)').bind(text(b.name, 120, 'Name'), whole(1, 1_000_000)(b.price)).run(); }
  catch (e) { if (String(e).includes('UNIQUE')) throw new HttpError(409, 'A seva with that name already exists.'); throw e; }
  return json({ ok: true }, 201);
}
async function addSlot(req: Request, env: Env) {
  const b = await body(req), time = text(b.time, 10, 'Time'), start = minutesOf(time);
  await env.DB.prepare('INSERT INTO slots (id, name, time, start_minutes, max_bookings, available_days, is_active, sort_order) VALUES (?,?,?,?,?,?,?,?)')
    .bind(newId('slot-'), text(b.name, 120, 'Name'), time, start, whole(0, 10_000)(b.max_bookings), days(b.available_days), flag(b.is_active), start).run();
  return json({ ok: true }, 201);
}
async function setDeitySevas(req: Request, env: Env, id: string) {
  const b = await body(req), list = Array.isArray(b.sevaIds) ? [...new Set(b.sevaIds)] : bad('Choose the sevas.');
  if (list.length > 200) bad('Too many sevas.');
  const ids = list.map(whole(1, 1_000_000_000));
  if (!await env.DB.prepare('SELECT 1 FROM deities WHERE id = ?').bind(id).first()) throw new HttpError(404, 'Not found.');
  await env.DB.batch([
    env.DB.prepare('DELETE FROM deity_sevas WHERE deity_id = ?').bind(id),
    ...ids.map(x => env.DB.prepare('INSERT INTO deity_sevas (deity_id, seva_id) SELECT ?, id FROM sevas WHERE id = ?').bind(id, x)),
  ]);
  return json({ ok: true });
}
const PAYMENT = {
  payment_status: (v: unknown) => oneOf(v, ['unpaid', 'paid', 'refunded'] as const, 'payment status'),
  payment_method: (v: unknown) => text(v, 40), payment_reference: (v: unknown) => text(v, 100),
};

async function users(req: Request, env: Env, me: Admin, id?: number) {
  if (me.role !== 'super_admin') throw new HttpError(403, 'Only a super admin can manage users.');
  if (req.method === 'GET' && !id) return json({ users: (await env.DB.prepare('SELECT id, email, name, role, is_active, created_at, pin_hash IS NOT NULL AS has_pin, pages FROM admin_users ORDER BY id').all()).results });
  if (req.method === 'POST' && !id) {
    const b = await body(req), salt = randomHex(16), email = emailOf(b.email, true), password = strongPassword(b.password);
    const role = oneOf(b.role, ['super_admin', 'admin'] as const, 'role'), pages = pagesOf(b.pages, role);
    const pin = b.pin ? strongPin(b.pin) : '', pinSalt = randomHex(16);
    try {
      await env.DB.prepare('INSERT INTO admin_users (email, name, role, password_hash, password_salt, iterations, pin_hash, pin_salt, pages) VALUES (?,?,?,?,?,?,?,?,?)')
        .bind(email, text(b.name, 120, 'Name'), role, await hashPassword(password, salt, ITERATIONS), salt, ITERATIONS,
          pin ? await hashPassword(pin, pinSalt, ITERATIONS) : null, pin ? pinSalt : null, pages).run();
    } catch (e) { if (String(e).includes('UNIQUE')) throw new HttpError(409, 'That email already has an account.'); throw e; }
    return json({ ok: true }, 201);
  }
  if (req.method === 'PATCH' && id) {
    const b = await body(req), name = text(b.name, 120, 'Name'), role = oneOf(b.role, ['super_admin', 'admin'] as const, 'role');
    if (id === me.id && role !== me.role) bad('You cannot change your own role.');
    if (id === me.id && (b.password || b.pin || b.removePin)) bad('Change your own password and PIN under My sign-in.');
    const password = b.password ? strongPassword(b.password) : '', pin = b.pin ? strongPin(b.pin) : '';
    const steps = [env.DB.prepare('UPDATE admin_users SET name = ?, role = ?, pages = ? WHERE id = ?').bind(name, role, pagesOf(b.pages, role), id)];
    if (password) steps.push(await passwordUpdate(env, id, password), env.DB.prepare('DELETE FROM admin_sessions WHERE user_id = ?').bind(id));
    if (b.removePin === true) steps.push(pinRemoval(env, id));
    if (pin) steps.push(await pinUpdate(env, id, pin));
    const [first] = await env.DB.batch(steps);
    if (!first.meta.changes) throw new HttpError(404, 'Not found.');
    return json({ ok: true });
  }
  if (req.method === 'DELETE' && id) {
    if (id === me.id) bad('You cannot delete your own account.');
    const r = await env.DB.prepare('DELETE FROM admin_users WHERE id = ?').bind(id).run();
    if (!r.meta.changes) throw new HttpError(404, 'Not found.');
    return json({ ok: true });
  }
  throw new HttpError(405, 'Method not allowed.');
}

async function api(req: Request, env: Env, url: URL, ctx: ExecutionContext): Promise<Response> {
  const route = `${req.method} ${url.pathname.slice(4).replace(/\/$/, '')}`;
  // Other websites may not send changes using a signed-in admin's browser
  const origin = req.headers.get('origin');
  if (req.method !== 'GET' && origin && origin !== url.origin) throw new HttpError(403, 'Request blocked.');
  switch (route) {
    case 'GET /catalog': return catalog(env);
    case 'GET /settings': return settings(env);
    // Tells the visitor's browser to forget its saved copies of this site (sign-ins are kept)
    case 'POST /clear-cache': return json({ ok: true }, 200, { 'clear-site-data': '"cache"' });
    case 'GET /availability': return availability(url, env);
    case 'POST /bookings': return createBooking(req, env);
    case 'POST /bookings/lookup': return lookupBooking(req, env);
    case 'POST /donations': return createDonation(req, env);
    case 'POST /guide': return guide(req, env);
    case 'POST /admin/login': return login(req, env);
    case 'POST /admin/logout': {
      const t = tokenOf(req);
      if (t) await env.DB.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').bind(await sha256(t)).run();
      return json({ ok: true }, 200, cookie('', 0));
    }
  }
  const picture = route.match(/^GET \/media\/([a-f0-9]{32})$/);
  if (picture) return media(req, env, ctx, picture[1]);
  if (!url.pathname.startsWith('/api/admin/')) throw new HttpError(404, 'Not found.');
  const me = await requireAdmin(req, env);
  switch (route) {
    case 'GET /admin/me': return json({ user: me });
    case 'PATCH /admin/settings': need(me, 'theme'); return saveSettings(req, env, me);
    case 'POST /admin/media': need(me, 'theme'); return uploadMedia(req, env, me);
    case 'POST /admin/password': return changePassword(req, env, me);
    case 'POST /admin/pin': return setPin(req, env, me);
    case 'DELETE /admin/pin': await pinRemoval(env, me.id).run(); return json({ ok: true });
    case 'GET /admin/catalog': return adminCatalog(env);
    case 'POST /admin/sevas': need(me, 'sevas'); return addSeva(req, env);
    case 'POST /admin/slots': need(me, 'slots'); return addSlot(req, env);
    case 'GET /admin/bookings':
      need(me, 'overview', 'bookings', 'devotees', 'attendance');
      return listBookings(url, env, !can(me, 'overview', 'bookings', 'devotees'));
    case 'GET /admin/donations': need(me, 'donations'); return json({ donations: (await env.DB.prepare('SELECT * FROM donations ORDER BY created_at DESC LIMIT 500').all()).results });
  }
  const m = route.match(/^(\w+) \/admin\/(bookings|donations|sevas|slots|deities|users)(?:\/([\w-]+))?$/);
  if (!m) throw new HttpError(404, 'Not found.');
  const [, method, what, id] = m;
  if (what === 'users') return users(req, env, me, id ? Number(id) || -1 : undefined);
  if (what === 'bookings') need(me, 'bookings', 'attendance'); else need(me, what as Page);
  if (what === 'sevas' && method === 'DELETE' && id) {
    const r = await env.DB.prepare('DELETE FROM sevas WHERE id = ?').bind(Number(id) || -1).run();
    if (!r.meta.changes) throw new HttpError(404, 'Not found.');
    return json({ ok: true });
  }
  if (method !== 'PATCH' || !id) throw new HttpError(405, 'Method not allowed.');
  if (what === 'bookings') return patch(req, env, 'bookings', id, {
    ...(can(me, 'bookings') && { ...PAYMENT, status: (v: unknown) => oneOf(v, ['requested', 'confirmed', 'completed', 'cancelled'] as const, 'status'), admin_notes: (v: unknown) => text(v, 1000) }),
    attendance_status: v => oneOf(v, ['pending', 'attended', 'not_attended'] as const, 'attendance'),
    checked_in_at: v => v === '' || (typeof v === 'string' && v.length <= 30 && !Number.isNaN(Date.parse(v))) ? v : bad('Invalid check-in time.'),
  }, { updated_by: me.email, updated_at: new Date().toISOString() });
  if (what === 'donations') return patch(req, env, 'donations', id, PAYMENT, { updated_by: me.email });
  if (what === 'sevas') return patch(req, env, 'sevas', Number(id), { price: whole(1, 1_000_000), is_active: flag });
  if (what === 'deities') return setDeitySevas(req, env, id);
  const time = (await req.clone().json<Body>().catch(() => ({}) as Body)).time;
  return patch(req, env, 'slots', id, { name: v => text(v, 120, 'Name'), time: v => text(v, 10, 'Time'), max_bookings: whole(0, 10_000), is_active: flag, available_days: days },
    time === undefined ? {} : { start_minutes: minutesOf(text(time, 10, 'Time')) });
}

export default {
  async fetch(req, env, ctx): Promise<Response> {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    try { return await api(req, env, url, ctx); }
    catch (e) {
      if (e instanceof HttpError) return json({ error: e.message }, e.status);
      console.error('API error', req.method, url.pathname, String(e));
      return json({ error: 'Something went wrong. Please try again or call the office.' }, 500);
    }
  },
} satisfies ExportedHandler<Env>;
