-- Counter (offline) tickets issued by temple staff, and admin-only credit tickets.
--   source:            online  = booked by the devotee on the website
--                      counter = issued at the temple counter from Admin → Counter tickets
--   payment_status:    paid    = money collected (or, for online bookings, awaiting UPI verification as before)
--                      credit  = admin issued the ticket now; payment to be recorded later
--   payment_mode:      existing column; counter tickets use 'cash', 'card', 'UPI' or 'credit'
--   payment_reference: card slip / approval number (UPI UTR stays in upi_reference)
--   created_by:        username of the staff member who issued a counter ticket
ALTER TABLE bookings ADD COLUMN source TEXT NOT NULL DEFAULT 'online' CHECK (source IN ('online', 'counter'));
ALTER TABLE bookings ADD COLUMN payment_status TEXT NOT NULL DEFAULT 'paid' CHECK (payment_status IN ('paid', 'credit'));
ALTER TABLE bookings ADD COLUMN payment_reference TEXT;
ALTER TABLE bookings ADD COLUMN created_by TEXT;

CREATE INDEX IF NOT EXISTS bookings_payment_status_idx ON bookings (payment_status);
