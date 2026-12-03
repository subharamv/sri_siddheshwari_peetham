-- Running serial number for counter tickets: per seva, restarting each (IST) day.
-- Printed on the ticket as "<Seva> - Ticket No. N" in place of the old QR code.
ALTER TABLE bookings ADD COLUMN ticket_no INTEGER;
