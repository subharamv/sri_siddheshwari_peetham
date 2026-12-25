-- Sri Siddheswari Peetham: Cloudflare D1 schema

CREATE TABLE deities (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, grad TEXT NOT NULL DEFAULT '',
  is_active INTEGER NOT NULL DEFAULT 1, sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE sevas (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL UNIQUE,
  price INTEGER NOT NULL CHECK (price > 0), is_active INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE deity_sevas (
  deity_id TEXT NOT NULL REFERENCES deities(id) ON DELETE CASCADE,
  seva_id INTEGER NOT NULL REFERENCES sevas(id) ON DELETE CASCADE,
  PRIMARY KEY (deity_id, seva_id)
);
CREATE TABLE slots (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, time TEXT NOT NULL,
  start_minutes INTEGER NOT NULL CHECK (start_minutes BETWEEN 0 AND 1439), -- minutes after midnight, India time
  max_bookings INTEGER NOT NULL DEFAULT 50 CHECK (max_bookings >= 0),
  available_days TEXT NOT NULL DEFAULT '0123456',                          -- 0=Sunday ... 6=Saturday
  is_active INTEGER NOT NULL DEFAULT 1, sort_order INTEGER NOT NULL DEFAULT 0
);
-- Timings a seva may be booked in. A seva with no rows here can use any slot.
CREATE TABLE seva_slots (
  seva_id INTEGER NOT NULL REFERENCES sevas(id) ON DELETE CASCADE,
  slot_id TEXT NOT NULL REFERENCES slots(id) ON DELETE CASCADE,
  PRIMARY KEY (seva_id, slot_id)
);

-- Devotee details are kept on each booking, so a visitor can never change
-- (or discover) what is stored for a phone number.
CREATE TABLE bookings (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '', state TEXT NOT NULL DEFAULT '',
  gotra TEXT NOT NULL DEFAULT '', nakshatra TEXT NOT NULL DEFAULT '',
  family_members TEXT NOT NULL DEFAULT '[]',
  seva_type TEXT NOT NULL CHECK (seva_type IN ('online','offline')),
  seva_date TEXT NOT NULL,
  total INTEGER NOT NULL CHECK (total > 0),
  status TEXT NOT NULL DEFAULT 'requested' CHECK (status IN ('requested','confirmed','completed','cancelled')),
  payment_status TEXT NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid','paid','refunded')),
  payment_method TEXT, payment_reference TEXT, admin_notes TEXT, updated_by TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX bookings_created_idx ON bookings (created_at DESC);
CREATE INDEX bookings_phone_idx ON bookings (phone);
CREATE INDEX bookings_date_idx ON bookings (seva_date);

CREATE TABLE booking_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  deity_id TEXT NOT NULL, deity_name TEXT NOT NULL,
  seva_name TEXT NOT NULL, price INTEGER NOT NULL,
  slot_id TEXT, slot_name TEXT, slot_time TEXT
);
CREATE INDEX booking_items_booking_idx ON booking_items (booking_id);
CREATE INDEX booking_items_slot_idx ON booking_items (slot_id);

-- Enforced inside the database, so simultaneous bookings cannot overfill a slot
CREATE TRIGGER booking_items_capacity BEFORE INSERT ON booking_items WHEN NEW.slot_id IS NOT NULL
BEGIN
  SELECT RAISE(ABORT, 'SLOT_FULL') WHERE
    (SELECT COUNT(*) FROM booking_items i JOIN bookings b ON b.id = i.booking_id
      WHERE i.slot_id = NEW.slot_id AND b.status <> 'cancelled'
        AND b.seva_date = (SELECT seva_date FROM bookings WHERE id = NEW.booking_id))
    >= COALESCE((SELECT max_bookings FROM slots WHERE id = NEW.slot_id), 0);
END;

CREATE TABLE donations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT NOT NULL DEFAULT '',
  purpose TEXT NOT NULL, amount INTEGER NOT NULL CHECK (amount > 0),
  message TEXT NOT NULL DEFAULT '', want_receipt INTEGER NOT NULL DEFAULT 0,
  payment_status TEXT NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid','paid','refunded')),
  payment_method TEXT, payment_reference TEXT, updated_by TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX donations_created_idx ON donations (created_at DESC);

CREATE TABLE admin_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE, name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin','admin')),
  password_hash TEXT NOT NULL, password_salt TEXT NOT NULL, iterations INTEGER NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE admin_sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);
CREATE INDEX admin_sessions_user_idx ON admin_sessions (user_id);

-- Limits repeated attempts (login, booking, lookup) per visitor
CREATE TABLE attempts (bucket TEXT NOT NULL, at INTEGER NOT NULL);
CREATE INDEX attempts_idx ON attempts (bucket, at);
