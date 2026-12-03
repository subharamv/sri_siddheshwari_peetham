-- Saved devotee profiles removed by an admin (Admin → Counter → saved devotees → delete).
-- Profiles are derived from past bookings, so the bookings themselves are kept (they are
-- payment records); a row here hides every booking for that mobile + name made on or before
-- hidden_at from the saved-devotee lookup. A later booking with the same name shows again.
CREATE TABLE IF NOT EXISTS hidden_devotees (
  mobile     TEXT NOT NULL,
  name_key   TEXT NOT NULL,            -- lower(trim(devotee_name))
  hidden_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  hidden_by  TEXT,
  PRIMARY KEY (mobile, name_key)
);
