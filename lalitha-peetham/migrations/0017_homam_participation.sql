-- "Homam Participation" for every homam (Lalitha Devi Homam already has one).
-- Per-day price = that homam's current monthly price; edit later in Admin -> Sevas.
-- Weekdays, time slots and God mapping are copied from the homam. INSERT OR IGNORE keeps it safe to re-run.
INSERT OR IGNORE INTO sevas (category, name, god, subcategory, daily_price, weekly_price, monthly_price, yearly_price, sort_order, available_days, slot_ids, is_active)
SELECT category, name || ' Participation', god, subcategory,
       COALESCE(monthly_price, yearly_price, daily_price, weekly_price), NULL, NULL, NULL,
       sort_order, available_days, slot_ids, 1
FROM sevas
WHERE category = 'Homams' AND is_active = 1 AND name LIKE '% Homam'
  AND (category || '::' || name || ' Participation') NOT IN (SELECT category || '::' || name FROM sevas);
