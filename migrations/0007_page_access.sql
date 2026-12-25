-- Dashboard pages an "admin" may open, separated by commas. Super admins can always open everything.
ALTER TABLE admin_users ADD COLUMN pages TEXT NOT NULL DEFAULT '';
UPDATE admin_users SET pages = 'overview,bookings,slots,sevas,deities,attendance,donations,devotees,theme' WHERE role = 'admin';
