-- Chandi Parayanam (చండి పారాయణం): Rs 100 daily, requested by the temple office on 29 Dec 2026.
-- Monthly / yearly plans are charged per day (30 / 365 days), like the other daily sevas.
INSERT OR IGNORE INTO sevas (category, name, daily_price, monthly_price, yearly_price, sort_order, available_days, slot_ids, is_active)
VALUES ('Special Sevas', 'Chandi Parayanam', 100, 100 * 30, 100 * 365, 143, '[0,1,2,3,4,5,6]', '[]', 1);
