-- Saved devotee profiles edited by the devotee (booking form) or counter staff.
-- Saved profiles are otherwise derived from past bookings; a row here overrides them for the
-- quick-pick list (newest wins) without changing any booking record. Renaming hides the old
-- name (hidden_devotees) and stores the new one here.
CREATE TABLE IF NOT EXISTS devotee_profiles (
  mobile          TEXT NOT NULL,
  name_key        TEXT NOT NULL,            -- lower(trim(devotee_name))
  devotee_name    TEXT NOT NULL,
  gotram          TEXT,
  nakshatram      TEXT,
  family_members  TEXT,
  updated_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_by      TEXT,
  PRIMARY KEY (mobile, name_key)
);
