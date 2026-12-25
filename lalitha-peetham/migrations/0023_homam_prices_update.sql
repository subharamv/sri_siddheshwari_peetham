-- Homam prices from the temple office (25 Dec 2026).
--   "<Homam>"               = ahutulu (offerings in the fire): monthly_price
--   "<Homam> Participation" = gotranamalu (gotra namam chanted), per member per day: daily_price
--   "<Homam> Individual"    = homam performed for one family alone: monthly_price
-- Except for Chandi (fixed in 0021), the first two had been entered the other way round.
-- Rudra and Purascharana Homam were not in the office's list and are left unchanged.

-- 1. Ahutulu
UPDATE sevas SET
  monthly_price = CASE name
    WHEN 'Chandi Homam' THEN 7000
    WHEN 'Vaarahi Devi Homam' THEN 7500
    WHEN 'Raja Syamala Homam' THEN 7500
    ELSE 6000 END,
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
WHERE name IN ('Ganapathi Homam', 'Lalitha Devi Homam', 'Sudarshana Homam', 'Chandi Homam',
  'Kali - Kaala Bhairava Homam', 'Pratyangira Bhadra Kali Homam', 'Vaarahi Devi Homam', 'Raja Syamala Homam');

-- 2. Gotranamalu
UPDATE sevas SET
  daily_price = CASE name
    WHEN 'Ganapathi Homam Participation' THEN 600
    WHEN 'Vaarahi Devi Homam Participation' THEN 1250
    WHEN 'Raja Syamala Homam Participation' THEN 1500
    ELSE 1000 END,
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
WHERE name IN ('Ganapathi Homam Participation', 'Lalitha Devi Homam Participation', 'Sudarshana Homam Participation',
  'Chandi Homam Participation', 'Kali - Kaala Bhairava Homam Participation', 'Pratyangira Bhadra Kali Homam Participation',
  'Vaarahi Devi Homam Participation', 'Raja Syamala Homam Participation');
-- Monthly / yearly plans are charged per day (30 / 365 days).
UPDATE sevas SET monthly_price = daily_price * 30, yearly_price = daily_price * 365
WHERE name IN ('Ganapathi Homam Participation', 'Lalitha Devi Homam Participation', 'Sudarshana Homam Participation',
  'Chandi Homam Participation', 'Kali - Kaala Bhairava Homam Participation', 'Pratyangira Bhadra Kali Homam Participation',
  'Vaarahi Devi Homam Participation', 'Raja Syamala Homam Participation');

-- 3. Individual homams (new). Weekdays, time slots and God mapping are copied from the homam.
INSERT OR IGNORE INTO sevas (category, name, god, subcategory, monthly_price, sort_order, available_days, slot_ids, is_active)
SELECT category, name || ' Individual', god, subcategory,
  CASE name
    WHEN 'Chandi Homam' THEN 25000
    WHEN 'Vaarahi Devi Homam' THEN 32000
    WHEN 'Raja Syamala Homam' THEN 30000
    ELSE 7000 END,
  sort_order, available_days, slot_ids, 1
FROM sevas
WHERE name IN ('Lalitha Devi Homam', 'Pratyangira Bhadra Kali Homam', 'Kali - Kaala Bhairava Homam',
  'Chandi Homam', 'Raja Syamala Homam', 'Vaarahi Devi Homam');
