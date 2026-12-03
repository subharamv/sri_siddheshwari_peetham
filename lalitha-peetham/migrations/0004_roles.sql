-- Roles and per-page access for admin-portal users.
--   super_admin: everything, manages admins and staff, can delete bookings
--   admin:       pages listed in `permissions` (NULL = all), manages staff only
--   staff:       only the pages listed in `permissions`
-- Existing users keep full admin access.
ALTER TABLE admin_users ADD COLUMN role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin', 'staff'));
ALTER TABLE admin_users ADD COLUMN permissions TEXT;            -- JSON array of page keys; NULL = all pages
ALTER TABLE admin_users ADD COLUMN is_active INTEGER NOT NULL DEFAULT 1;
ALTER TABLE admin_users ADD COLUMN created_by TEXT;             -- username of the creator
