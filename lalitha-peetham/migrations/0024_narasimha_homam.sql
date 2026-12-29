-- Ashtamukha Gandabherunda Lakshmi Narasimha Homam (అష్టముఖ గండభేరుండ లక్ష్మీనరసింహ హోమం), requested by the temple office on 26 Dec 2026.
--   homam (ahutulu) Rs 7000; participation (gotranamalu) Rs 1000 per member per day.
-- Category, weekdays and time slots are copied from Chandi Homam, which has the same prices.
INSERT OR IGNORE INTO sevas (category, name, monthly_price, sort_order, available_days, slot_ids, is_active)
SELECT category, 'Ashtamukha Gandabherunda Lakshmi Narasimha Homam', 7000, 72, available_days, slot_ids, 1
FROM sevas WHERE name = 'Chandi Homam';

INSERT OR IGNORE INTO sevas (category, name, daily_price, monthly_price, yearly_price, sort_order, available_days, slot_ids, is_active)
SELECT category, 'Ashtamukha Gandabherunda Lakshmi Narasimha Homam Participation', 1000, 1000 * 30, 1000 * 365, 72, available_days, slot_ids, 1
FROM sevas WHERE name = 'Chandi Homam';
