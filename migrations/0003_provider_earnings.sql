-- Academia Hub migration 0003: platform commission and provider earnings ledger.
CREATE TABLE IF NOT EXISTS platform_settings (
 setting_key TEXT PRIMARY KEY,
 setting_value TEXT NOT NULL,
 updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
INSERT OR IGNORE INTO platform_settings(setting_key,setting_value) VALUES('commission_percent','20');
CREATE TABLE IF NOT EXISTS provider_earnings (
 id TEXT PRIMARY KEY,
 payment_id TEXT NOT NULL UNIQUE REFERENCES payments(id) ON DELETE CASCADE,
 order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
 provider_id TEXT NOT NULL REFERENCES users(id),
 gross_amount INTEGER NOT NULL CHECK (gross_amount >= 0),
 commission_percent REAL NOT NULL CHECK (commission_percent >= 0 AND commission_percent <= 50),
 commission_amount INTEGER NOT NULL CHECK (commission_amount >= 0),
 provider_net_amount INTEGER NOT NULL CHECK (provider_net_amount >= 0),
 status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available','paid','held')),
 paid_by TEXT REFERENCES users(id),
 paid_at TEXT,
 payout_reference TEXT,
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_provider_earnings_provider ON provider_earnings(provider_id,status,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_provider_earnings_order ON provider_earnings(order_id);
