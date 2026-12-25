-- 1. Weekday prices: JSON object weekday (0 = Sun … 6 = Sat) -> price for that day, overriding the
--    daily price (e.g. Anna Prasada Vitarana: Rs 4500 every day, Rs 6000 on Fridays = {"5":6000}).
ALTER TABLE sevas ADD COLUMN day_prices TEXT;

-- 2. Homam participation members added to a booking, and admin-set amounts on counter tickets.
--    participants:     JSON array of { name, gotram } (gotra namam chanted during the homam)
--    participant_rate: price per member per seva date at the time of booking
--    custom_amount:    1 = the total was set by an admin at the counter instead of the catalog price
ALTER TABLE bookings ADD COLUMN participants TEXT;
ALTER TABLE bookings ADD COLUMN participant_rate REAL;
ALTER TABLE bookings ADD COLUMN custom_amount INTEGER NOT NULL DEFAULT 0;

-- 3. Donations (General, Anna Prasada seva, Goseva): any amount, online (UPI, verified by the office)
--    or at the counter (cash / card / UPI). announce = 1: the names are announced during Anna Prasadam
--    on announce_date, and a slip is printed for the priest.
CREATE TABLE IF NOT EXISTS donations (
  id                TEXT PRIMARY KEY,
  receipt_ref       TEXT NOT NULL UNIQUE,
  receipt_no        INTEGER,
  purpose           TEXT NOT NULL CHECK (purpose IN ('general', 'anna_prasada', 'goseva')),
  donor_name        TEXT NOT NULL,
  mobile            TEXT,
  email             TEXT,
  gotram            TEXT,
  nakshatram        TEXT,
  family_members    TEXT,
  address           TEXT,
  pan_number        TEXT,
  aadhaar_number    TEXT,
  amount            REAL NOT NULL,
  payment_mode      TEXT NOT NULL DEFAULT 'UPI',
  upi_reference     TEXT,
  payment_reference TEXT,
  status            TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  source            TEXT NOT NULL DEFAULT 'online' CHECK (source IN ('online', 'counter')),
  announce          INTEGER NOT NULL DEFAULT 0,
  announce_date     TEXT,
  notes             TEXT,
  created_by        TEXT,
  approved_by       TEXT,
  approved_at       TEXT,
  created_at        TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at        TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS donations_created_idx ON donations (created_at DESC);
CREATE INDEX IF NOT EXISTS donations_mobile_idx ON donations (mobile);
CREATE INDEX IF NOT EXISTS donations_announce_idx ON donations (announce, announce_date);

-- 4. Catalog changes from the temple office.
-- Kalyanams: yearly plan only. Where the admins had set a per-day amount, that amount becomes the
-- yearly (once-a-year) price; the others keep their yearly price.
UPDATE sevas SET
  yearly_price = COALESCE(CASE WHEN daily_price > 0 THEN daily_price END, yearly_price, 1500),
  daily_price = NULL, weekly_price = NULL, monthly_price = NULL,
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
WHERE lower(name) LIKE '%kalyan%';

-- Navavarana Archana: once a month (monthly plan only).
UPDATE sevas SET
  monthly_price = COALESCE(monthly_price, daily_price * 30),
  daily_price = NULL, weekly_price = NULL, yearly_price = NULL,
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
WHERE lower(name) LIKE '%navavarana archana%' OR lower(name) LIKE '%navarana archana%';

-- Bala Bhogam: daily only.
UPDATE sevas SET weekly_price = NULL, monthly_price = NULL, yearly_price = NULL,
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
WHERE lower(name) LIKE '%bala bhogam%';

-- Anna Prasada Vitarana: Rs 4500 a day, Rs 6000 on Fridays. Monthly / yearly per-day plans stay.
UPDATE sevas SET daily_price = 4500, weekly_price = NULL, day_prices = '{"5":6000}',
  monthly_price = 4500 * 30, yearly_price = 4500 * 365,
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
WHERE name = 'Anna Prasada Vitarana';

-- The old Rs 100 "Anna Prasada Vitarana Seva" row duplicated it (small amounts now go to Donations).
UPDATE sevas SET is_active = 0, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
WHERE name = 'Anna Prasada Vitarana Seva'
  AND EXISTS (SELECT 1 FROM sevas s WHERE s.name = 'Anna Prasada Vitarana' AND s.is_active = 1);
