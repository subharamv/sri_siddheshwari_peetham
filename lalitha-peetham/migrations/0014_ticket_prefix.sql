-- Prefix printed before a counter ticket's number (e.g. "SLP-" -> "SLP-1"), frozen on the ticket when issued.
-- The prefix and the starting number are set in Admin -> Account -> Ticket numbering (site_settings keys ticket_prefix, ticket_start).
ALTER TABLE bookings ADD COLUMN ticket_prefix TEXT;
