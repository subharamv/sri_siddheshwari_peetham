-- KYC fields for payments above ₹2,000 (government compliance)
-- Aadhaar/PAN and residential address

ALTER TABLE bookings ADD COLUMN aadhaar_number TEXT;
ALTER TABLE bookings ADD COLUMN pan_number TEXT;
ALTER TABLE bookings ADD COLUMN address TEXT;

-- Credit clearance tracking (admin-only)
ALTER TABLE bookings ADD COLUMN credit_cleared_by TEXT;
ALTER TABLE bookings ADD COLUMN credit_cleared_at TEXT;
