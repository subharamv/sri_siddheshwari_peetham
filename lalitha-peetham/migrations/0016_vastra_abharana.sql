-- Vastra Samarpana Seva and Abharana Seva for every Goddess (Rs 20 per day; edit in Admin -> Sevas).
-- Sri Lalithambika already has "Vastra Samarpana Seva", so only her Abharana Seva is added.
-- INSERT OR IGNORE keeps this safe to re-run; god is set explicitly so the rows group under the right Goddess.
INSERT OR IGNORE INTO sevas (category, name, god, daily_price, weekly_price, monthly_price, yearly_price, sort_order) VALUES
  ('Poojas & Abhishekams', 'Sri Lalithambika Abharana Seva', 'Sri Lalithambika', 20, NULL, NULL, NULL, (SELECT COALESCE(MAX(sort_order), 0) + 1 FROM sevas)),
  ('Poojas & Abhishekams', 'Durga Devi Vastra Samarpana Seva', 'Durga Devi', 20, NULL, NULL, NULL, (SELECT COALESCE(MAX(sort_order), 0) + 2 FROM sevas)),
  ('Poojas & Abhishekams', 'Durga Devi Abharana Seva', 'Durga Devi', 20, NULL, NULL, NULL, (SELECT COALESCE(MAX(sort_order), 0) + 3 FROM sevas)),
  ('Poojas & Abhishekams', 'Raja Syamala Devi Vastra Samarpana Seva', 'Raja Syamala Devi', 20, NULL, NULL, NULL, (SELECT COALESCE(MAX(sort_order), 0) + 4 FROM sevas)),
  ('Poojas & Abhishekams', 'Raja Syamala Devi Abharana Seva', 'Raja Syamala Devi', 20, NULL, NULL, NULL, (SELECT COALESCE(MAX(sort_order), 0) + 5 FROM sevas)),
  ('Poojas & Abhishekams', 'Gayatri Devi Vastra Samarpana Seva', 'Gayatri Devi', 20, NULL, NULL, NULL, (SELECT COALESCE(MAX(sort_order), 0) + 6 FROM sevas)),
  ('Poojas & Abhishekams', 'Gayatri Devi Abharana Seva', 'Gayatri Devi', 20, NULL, NULL, NULL, (SELECT COALESCE(MAX(sort_order), 0) + 7 FROM sevas)),
  ('Poojas & Abhishekams', 'Vaarahi Devi Vastra Samarpana Seva', 'Vaarahi Devi', 20, NULL, NULL, NULL, (SELECT COALESCE(MAX(sort_order), 0) + 8 FROM sevas)),
  ('Poojas & Abhishekams', 'Vaarahi Devi Abharana Seva', 'Vaarahi Devi', 20, NULL, NULL, NULL, (SELECT COALESCE(MAX(sort_order), 0) + 9 FROM sevas)),
  ('Poojas & Abhishekams', 'Bala Tripura Sundari Devi Vastra Samarpana Seva', 'Bala Tripura Sundari Devi', 20, NULL, NULL, NULL, (SELECT COALESCE(MAX(sort_order), 0) + 10 FROM sevas)),
  ('Poojas & Abhishekams', 'Bala Tripura Sundari Devi Abharana Seva', 'Bala Tripura Sundari Devi', 20, NULL, NULL, NULL, (SELECT COALESCE(MAX(sort_order), 0) + 11 FROM sevas)),
  ('Poojas & Abhishekams', 'Katyayani Devi Vastra Samarpana Seva', 'Katyayani Devi', 20, NULL, NULL, NULL, (SELECT COALESCE(MAX(sort_order), 0) + 12 FROM sevas)),
  ('Poojas & Abhishekams', 'Katyayani Devi Abharana Seva', 'Katyayani Devi', 20, NULL, NULL, NULL, (SELECT COALESCE(MAX(sort_order), 0) + 13 FROM sevas)),
  ('Poojas & Abhishekams', 'Sri Lakshmi Devi Vastra Samarpana Seva', 'Sri Lakshmi Devi', 20, NULL, NULL, NULL, (SELECT COALESCE(MAX(sort_order), 0) + 14 FROM sevas)),
  ('Poojas & Abhishekams', 'Sri Lakshmi Devi Abharana Seva', 'Sri Lakshmi Devi', 20, NULL, NULL, NULL, (SELECT COALESCE(MAX(sort_order), 0) + 15 FROM sevas)),
  ('Poojas & Abhishekams', 'Annapurna Devi Vastra Samarpana Seva', 'Annapurna Devi', 20, NULL, NULL, NULL, (SELECT COALESCE(MAX(sort_order), 0) + 16 FROM sevas)),
  ('Poojas & Abhishekams', 'Annapurna Devi Abharana Seva', 'Annapurna Devi', 20, NULL, NULL, NULL, (SELECT COALESCE(MAX(sort_order), 0) + 17 FROM sevas)),
  ('Poojas & Abhishekams', 'Sri Padmavathi Devi Vastra Samarpana Seva', 'Sri Padmavathi Devi', 20, NULL, NULL, NULL, (SELECT COALESCE(MAX(sort_order), 0) + 18 FROM sevas)),
  ('Poojas & Abhishekams', 'Sri Padmavathi Devi Abharana Seva', 'Sri Padmavathi Devi', 20, NULL, NULL, NULL, (SELECT COALESCE(MAX(sort_order), 0) + 19 FROM sevas)),
  ('Poojas & Abhishekams', 'Sri Saraswathi Devi Vastra Samarpana Seva', 'Sri Saraswathi Devi', 20, NULL, NULL, NULL, (SELECT COALESCE(MAX(sort_order), 0) + 20 FROM sevas)),
  ('Poojas & Abhishekams', 'Sri Saraswathi Devi Abharana Seva', 'Sri Saraswathi Devi', 20, NULL, NULL, NULL, (SELECT COALESCE(MAX(sort_order), 0) + 21 FROM sevas)),
  ('Poojas & Abhishekams', 'Pratyangira Devi Vastra Samarpana Seva', 'Pratyangira Devi', 20, NULL, NULL, NULL, (SELECT COALESCE(MAX(sort_order), 0) + 22 FROM sevas)),
  ('Poojas & Abhishekams', 'Pratyangira Devi Abharana Seva', 'Pratyangira Devi', 20, NULL, NULL, NULL, (SELECT COALESCE(MAX(sort_order), 0) + 23 FROM sevas)),
  ('Poojas & Abhishekams', 'Sri Alavelu Manga Ammavari Vastra Samarpana Seva', 'Sri Alavelu Manga Ammavari', 20, NULL, NULL, NULL, (SELECT COALESCE(MAX(sort_order), 0) + 24 FROM sevas)),
  ('Poojas & Abhishekams', 'Sri Alavelu Manga Ammavari Abharana Seva', 'Sri Alavelu Manga Ammavari', 20, NULL, NULL, NULL, (SELECT COALESCE(MAX(sort_order), 0) + 25 FROM sevas));
