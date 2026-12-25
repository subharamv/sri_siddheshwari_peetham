-- Site settings that an admin can change without a new release
CREATE TABLE settings (
  key TEXT PRIMARY KEY, value TEXT NOT NULL,
  updated_by TEXT, updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
INSERT INTO settings (key, value) VALUES ('hero_style', 'v1');
