-- How the devotee takes part (same idea as the main Siddheswari Peetham site):
--   offline = visits the temple in person (counts towards footfall; uses a time slot if the seva has slots)
--   online  = priests perform the seva on the devotee's behalf; no visit, no slot
-- Existing bookings were all temple visits.
ALTER TABLE bookings ADD COLUMN seva_mode TEXT NOT NULL DEFAULT 'offline' CHECK (seva_mode IN ('offline', 'online'));
CREATE INDEX IF NOT EXISTS bookings_mode_idx ON bookings (seva_mode);
