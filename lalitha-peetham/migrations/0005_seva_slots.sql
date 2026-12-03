-- Weekday availability per seva + bookable time slots with a daily capacity
-- (same idea as the main Siddheswari Peetham site's ref_slots.available_days).
-- Weekdays are stored as JSON arrays of 0-6 (0 = Sunday … 6 = Saturday).

CREATE TABLE IF NOT EXISTS seva_slots (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  time           TEXT NOT NULL,                       -- 'HH:MM' (24h)
  name           TEXT NOT NULL,
  capacity       INTEGER NOT NULL DEFAULT 50,         -- max bookings per slot per date
  available_days TEXT NOT NULL DEFAULT '[0,1,2,3,4,5,6]',
  is_active      INTEGER NOT NULL DEFAULT 1,
  sort_order     INTEGER NOT NULL DEFAULT 0,
  created_at     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

ALTER TABLE sevas ADD COLUMN available_days TEXT NOT NULL DEFAULT '[0,1,2,3,4,5,6]';
ALTER TABLE sevas ADD COLUMN slot_ids TEXT NOT NULL DEFAULT '[]';   -- slots this seva can be booked in

ALTER TABLE bookings ADD COLUMN slot_id INTEGER;     -- NULL = no slot (seva has no slots)
ALTER TABLE bookings ADD COLUMN slot_label TEXT;     -- copy of "07:00 · Morning" at booking time
CREATE INDEX IF NOT EXISTS bookings_slot_idx ON bookings (slot_id);

-- Weekday poojas: Tuesday and Thursday categories are only performed on those days.
UPDATE sevas SET available_days = '[2]' WHERE category LIKE 'TUESDAY POOJALU%';
UPDATE sevas SET available_days = '[4]' WHERE category LIKE 'THURSDAY POOJALU%';

-- Starter slots matching the temple timings; not attached to any seva until an admin does so.
INSERT INTO seva_slots (time, name, capacity, sort_order) VALUES
  ('07:00', 'Morning', 50, 1),
  ('18:00', 'Evening', 50, 2);
