-- Explicit God / Goddess mapping and an optional sub-category for each seva
-- (Admin -> Sevas -> New seva / bulk actions). NULL means "work it out from the seva name",
-- which is how every existing seva behaves today.
ALTER TABLE sevas ADD COLUMN god TEXT;
ALTER TABLE sevas ADD COLUMN subcategory TEXT;
