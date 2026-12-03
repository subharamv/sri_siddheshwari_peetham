-- Site settings that admins can change without a redeploy (Admin → Account → Payment QR).
--   upi_id          UPI ID the payment QR codes pay to (booking form + Admin → Counter)
--   upi_payee_name  name shown in bold above the QR's UPI ID, and in the devotee's UPI app
CREATE TABLE IF NOT EXISTS site_settings (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_by TEXT
);

INSERT OR IGNORE INTO site_settings (key, value) VALUES
  ('upi_id', 'Vyapar.170059507409@hdfcbank'),
  ('upi_payee_name', 'SRI LALITHA PEETHAM');
