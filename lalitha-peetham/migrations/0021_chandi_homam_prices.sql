-- Chandi Homam: Rs 7000 for the homam, Rs 1000 per participation member (the two were entered the other way round).
UPDATE sevas SET monthly_price = 7000, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
WHERE name = 'Chandi Homam';
UPDATE sevas SET daily_price = 1000, monthly_price = 1000 * 30, yearly_price = 1000 * 365,
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
WHERE name = 'Chandi Homam Participation';
