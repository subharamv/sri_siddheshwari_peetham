-- Attendance, marked from the admin dashboard
ALTER TABLE bookings ADD COLUMN attendance_status TEXT NOT NULL DEFAULT 'pending' CHECK (attendance_status IN ('pending','attended','not_attended'));
ALTER TABLE bookings ADD COLUMN checked_in_at TEXT NOT NULL DEFAULT '';
