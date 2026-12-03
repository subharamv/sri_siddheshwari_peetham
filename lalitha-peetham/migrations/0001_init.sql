-- Sri Lalitha Peetham — D1 schema

CREATE TABLE IF NOT EXISTS sevas (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  category      TEXT NOT NULL,
  name          TEXT NOT NULL,
  daily_price   REAL,
  weekly_price  REAL,
  monthly_price REAL,
  yearly_price  REAL,
  is_active     INTEGER NOT NULL DEFAULT 1,
  sort_order    INTEGER NOT NULL DEFAULT 0,
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE (category, name)
);

CREATE TABLE IF NOT EXISTS bookings (
  id             TEXT PRIMARY KEY,
  booking_ref    TEXT NOT NULL UNIQUE,
  devotee_name   TEXT NOT NULL,
  mobile         TEXT NOT NULL,
  email          TEXT,
  gotram         TEXT,
  nakshatram     TEXT,
  family_members TEXT,
  seva_id        INTEGER REFERENCES sevas(id) ON DELETE SET NULL,
  seva_category  TEXT NOT NULL,
  seva_name      TEXT NOT NULL,
  seva_type      TEXT NOT NULL CHECK (seva_type IN ('daily','weekly','monthly','yearly')),
  seva_dates     TEXT NOT NULL DEFAULT '[]',   -- JSON array of YYYY-MM-DD
  unit_price     REAL NOT NULL DEFAULT 0,
  total_amount   REAL NOT NULL DEFAULT 0,
  payment_mode   TEXT NOT NULL DEFAULT 'UPI',
  upi_reference  TEXT,
  status         TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','completed')),
  admin_notes    TEXT,
  created_at     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS bookings_created_idx ON bookings (created_at DESC);
CREATE INDEX IF NOT EXISTS bookings_status_idx  ON bookings (status);
CREATE INDEX IF NOT EXISTS bookings_mobile_idx  ON bookings (mobile);

CREATE TABLE IF NOT EXISTS admin_users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  username      TEXT NOT NULL UNIQUE,
  name          TEXT NOT NULL DEFAULT '',
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  iterations    INTEGER NOT NULL DEFAULT 100000,
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS admin_sessions (
  token_hash TEXT PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS admin_sessions_user_idx ON admin_sessions (user_id);

CREATE TABLE IF NOT EXISTS login_attempts (
  ip           TEXT NOT NULL,
  attempted_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS login_attempts_ip_idx ON login_attempts (ip, attempted_at);
