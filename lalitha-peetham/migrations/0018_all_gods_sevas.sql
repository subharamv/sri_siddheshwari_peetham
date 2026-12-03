-- Every God gets every pooja-style seva (Archana, Pooja, Abhishekam, Vastra Samarpana, Abharana,
-- Vastra Alankarana), the Kalyanam list from the temple office, Sri Chakram and Dhanurmasa Pooja.
--
-- Only MISSING rows are added: a God already has a seva when an active row (outside the Gurus
-- category) names that God (any common spelling, or its god column) and that seva type.
-- Prices are copied from an existing active row of the same seva type (fallback in brackets),
-- so they match what the admins already charge; edit any of them in Admin -> Sevas.
-- INSERT OR IGNORE + NOT EXISTS keeps this safe to re-run.

-- Kalyanams that still sit in the old GURUVULU shrine belong under Kalyanams & Vratams.
UPDATE OR IGNORE sevas SET category = 'Kalyanams & Vratams'
WHERE (category LIKE 'GURUVULU%' OR category = 'Gurus') AND lower(name) LIKE '%kalyan%';

-- Lalitha Kameswara Kalyanam is shown under the name the temple uses.
UPDATE sevas SET god = 'Sri Lalitha Kameswari'
WHERE lower(name) LIKE '%kameswar%kalyan%' AND (god IS NULL OR god = 'Sri Kameswara');

WITH
gods(god, gpat, gpat2) AS (VALUES
  ('Sri Lakshmi Narasimha Swamy',         '%narasimha%',   NULL),
  ('Sri Venkateswara Swamy',              '%venkateswara%', NULL),
  ('Sri Padmavathi Devi',                 '%padmavathi%',  NULL),
  ('Sri Rama Sameta Satyanarayana Swamy', '%satyanara%',   '%satyanarya%'),
  ('Sri Subramanya Swamy',                '%subr%',        NULL),
  ('Naga Devathalu',                      '%naga deva%',   NULL),
  ('Sri Anjaneya Swamy',                  '%anjaneya%',    NULL),
  ('Sri Sita Rama Swamy',                 '%sita rama%',   '%seetha rama%'),
  ('Sri Lalithambika',                    '%lalith%',      NULL),
  ('Vaarahi Devi',                        '%vaarahi%',     '%varahi%'),
  ('Katyayani Devi',                      '%katyayani%',   NULL),
  ('Kali Kaala Bhairava',                 '%bhairav%',     NULL),
  ('Pratyangira Devi',                    '%pratyangira%', NULL),
  ('Sri Chakram',                         '%chakram%',     NULL)
),
kinds(kind, suffix, kpat, fallback, rank) AS (VALUES
  ('Archana',           'Archana',                '%archana%',          50, 1),
  ('Pooja',             'Pooja',                  '%pooja%',            30, 2),
  ('Abhishekam',        'Abhishekam',             '%abhi%ekam%',        50, 3),
  ('Vastra Samarpana',  'Vastra Samarpana Seva',  '%vastra samarpana%', 20, 4),
  ('Abharana',          'Abharana Seva',          '%bharana%',          20, 5),
  ('Vastra Alankarana', 'Vastra Alankarana',      '%alankarana%',       20, 6)
),
-- Sri Lalithambika's rows are named after the ritual alone ("Kumkuma Pooja", "Abhishekam"…).
lalitha(kind, npat) AS (VALUES
  ('Archana', '%navavarana archana'), ('Pooja', 'kumkuma pooja'), ('Abhishekam', 'abhishekam'),
  ('Vastra Samarpana', 'vastra samarpana seva%'), ('Vastra Alankarana', 'vastra alankarana')
),
want AS (
  SELECT g.god, g.gpat, g.gpat2, k.kind, k.kpat, k.fallback, k.rank,
         'Poojas & Abhishekams' AS category, g.god || ' ' || k.suffix AS name,
         (SELECT l.npat FROM lalitha l WHERE g.god = 'Sri Lalithambika' AND l.kind = k.kind) AS npat
  FROM gods g CROSS JOIN kinds k
)
INSERT OR IGNORE INTO sevas (category, name, god, daily_price, weekly_price, monthly_price, yearly_price, sort_order)
SELECT w.category, w.name, w.god,
  COALESCE((SELECT s.daily_price FROM sevas s WHERE s.is_active = 1 AND lower(s.name) LIKE w.kpat AND s.daily_price IS NOT NULL
            AND lower(s.name) NOT LIKE '%deepalankarana%' GROUP BY s.daily_price ORDER BY COUNT(*) DESC LIMIT 1), w.fallback),
  NULL, NULL, NULL,
  (SELECT COALESCE(MAX(sort_order), 0) FROM sevas) + w.rank
FROM want w
WHERE NOT EXISTS (
  SELECT 1 FROM sevas s
  WHERE s.is_active = 1 AND s.category NOT LIKE 'GURUVULU%' AND s.category <> 'Gurus'
    AND (
      (lower(s.name) LIKE w.kpat AND (
         lower(COALESCE(s.god, '')) LIKE w.gpat
         OR (s.god IS NULL AND (lower(s.name) LIKE w.gpat OR lower(s.name) LIKE COALESCE(w.gpat2, '-')))))
      OR (s.god IS NULL AND lower(s.name) LIKE COALESCE(w.npat, '-'))
    )
);

-- Kalyanams (temple office list).
WITH want(god, name, gpat, gpat2, rank) AS (VALUES
  ('Sri Goda Ranganatha Swamy', 'Sri Goda Ranganatha Swamy Kalyanam', '%ranganatha%',   NULL,            1),
  ('Sri Lalitha Kameswari',     'Sri Lalitha Kameswari Kalyanam',     '%kameswar%',     NULL,            2),
  ('Sri Sita Rama Swamy',       'Sri Sita Rama Swamy Kalyanam',       '%sita rama%',    '%seetha rama%', 3),
  ('Sri Venkateswara Swamy',    'Sri Venkateswara Swamy Kalyanam',    '%venkateswara%', NULL,            4),
  ('Kali Kaala Bhairava',       'Sri Kali Kaala Bhairava Kalyanam',   '%bhairav%',      NULL,            5),
  ('Sri Subramanya Swamy',      'Sri Subramanya Swamy Kalyanam',      '%subr%',         NULL,            6)
)
INSERT OR IGNORE INTO sevas (category, name, god, daily_price, weekly_price, monthly_price, yearly_price, sort_order)
SELECT 'Kalyanams & Vratams', w.name, w.god,
  (SELECT s.daily_price  FROM sevas s WHERE s.is_active = 1 AND lower(s.name) LIKE '%kalyan%' ORDER BY s.id LIMIT 1),
  (SELECT s.weekly_price FROM sevas s WHERE s.is_active = 1 AND lower(s.name) LIKE '%kalyan%' ORDER BY s.id LIMIT 1),
  (SELECT s.monthly_price FROM sevas s WHERE s.is_active = 1 AND lower(s.name) LIKE '%kalyan%' ORDER BY s.id LIMIT 1),
  COALESCE((SELECT s.yearly_price FROM sevas s WHERE s.is_active = 1 AND lower(s.name) LIKE '%kalyan%' ORDER BY s.id LIMIT 1),
           CASE WHEN (SELECT COUNT(*) FROM sevas s WHERE s.is_active = 1 AND lower(s.name) LIKE '%kalyan%') = 0 THEN 1500 END),
  (SELECT COALESCE(MAX(sort_order), 0) FROM sevas) + w.rank
FROM want w
WHERE NOT EXISTS (
  SELECT 1 FROM sevas s
  WHERE s.is_active = 1 AND lower(s.name) LIKE '%kalyan%'
    AND (lower(COALESCE(s.god, '')) LIKE w.gpat
         OR (s.god IS NULL AND (lower(s.name) LIKE w.gpat OR lower(s.name) LIKE COALESCE(w.gpat2, '-'))))
);

-- Dhanurmasa Pooja (a seasonal special seva, no God to choose).
INSERT OR IGNORE INTO sevas (category, name, god, daily_price, weekly_price, monthly_price, yearly_price, sort_order)
SELECT 'Special Sevas', 'Dhanurmasa Pooja', NULL,
  COALESCE((SELECT s.daily_price FROM sevas s WHERE s.is_active = 1 AND lower(s.name) LIKE '%pooja%' AND s.daily_price IS NOT NULL
            GROUP BY s.daily_price ORDER BY COUNT(*) DESC LIMIT 1), 30),
  NULL, NULL, NULL, (SELECT COALESCE(MAX(sort_order), 0) FROM sevas) + 1
WHERE NOT EXISTS (SELECT 1 FROM sevas s WHERE s.is_active = 1 AND lower(s.name) LIKE '%dhanurma%');
