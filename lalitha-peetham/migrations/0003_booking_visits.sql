-- Temple check-ins: one row per booking per visit day (IST), recorded when the admin
-- scans the QR code on the devotee's booking slip.
CREATE TABLE IF NOT EXISTS booking_visits (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  booking_id    TEXT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  visit_date    TEXT NOT NULL,                 -- YYYY-MM-DD (IST)
  checked_in_by TEXT NOT NULL,                 -- admin username
  checked_in_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE (booking_id, visit_date)
);
CREATE INDEX IF NOT EXISTS booking_visits_booking_idx ON booking_visits (booking_id);
