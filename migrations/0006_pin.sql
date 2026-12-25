-- Optional 6-digit PIN sign-in. pin_fails counts wrong tries: at 5 the PIN stops working until a password sign-in.
ALTER TABLE admin_users ADD COLUMN pin_hash TEXT;
ALTER TABLE admin_users ADD COLUMN pin_salt TEXT;
ALTER TABLE admin_users ADD COLUMN pin_fails INTEGER NOT NULL DEFAULT 0;
