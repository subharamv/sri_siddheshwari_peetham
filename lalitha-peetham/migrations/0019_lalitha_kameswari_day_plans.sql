-- 1. Sri Lalithambika is now shown as Sri Lalitha Kameswari: every seva of hers moves to that name.
--    Names that say "Lalithambika" are rewritten; rows named after the ritual alone
--    ("Kumkuma Pooja", "Abhishekam"…) get the god column set so they group under her.
--    UPDATE OR IGNORE: a rename that would clash with an existing (category, name) is skipped.
UPDATE OR IGNORE sevas SET name = replace(replace(name, 'Lalithambika', 'Lalitha Kameswari'), 'LALITHAMBIKA', 'LALITHA KAMESWARI')
WHERE name LIKE '%lalithambika%';

UPDATE sevas SET god = 'Sri Lalitha Kameswari'
WHERE god = 'Sri Lalithambika'
   OR (god IS NULL AND (name LIKE '%lalithambika%' OR name LIKE '%lalitha kameswari%'
       OR name IN ('Kumkuma Pooja', 'Abhishekam', 'Navavarana Archana', 'Sreechakra Navavarana Archana',
                   'Vastra Alankarana', 'వస్త్రాలంకరణ', 'Vastra Samarpana Seva', 'Vastra Samarpana Seva (Mani Dweepam)')));

-- 2. Monthly and yearly plans of a seva with a daily price are charged per seva day
--    (daily price x each day chosen). The stored prices show the every-day amount.
UPDATE sevas SET yearly_price = daily_price * 365, monthly_price = daily_price * 30
WHERE daily_price IS NOT NULL AND daily_price > 0;
