-- Track which staff member approved each booking (for revenue reports)
ALTER TABLE bookings ADD COLUMN approved_by TEXT;
ALTER TABLE bookings ADD COLUMN approved_at TEXT;

CREATE INDEX IF NOT EXISTS bookings_approved_by_idx ON bookings (approved_by, approved_at);
