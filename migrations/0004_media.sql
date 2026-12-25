-- Pictures uploaded by an admin for the homepage carousel (resized in the browser first)
CREATE TABLE media (
  id TEXT PRIMARY KEY, type TEXT NOT NULL, data BLOB NOT NULL,
  created_by TEXT NOT NULL, created_at INTEGER NOT NULL
);
