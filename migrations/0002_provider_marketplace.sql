-- Academia Hub marketplace migration: provider profiles, ratings, student profile, urgency.
-- Apply once to Preview and Production D1 databases.
CREATE TABLE IF NOT EXISTS student_profiles (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  university TEXT NOT NULL DEFAULT '', faculty TEXT NOT NULL DEFAULT '', department TEXT NOT NULL DEFAULT '', specialty TEXT NOT NULL DEFAULT '', degree_level TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE IF NOT EXISTS provider_profiles (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  headline TEXT NOT NULL, bio TEXT NOT NULL,
  provider_type TEXT NOT NULL DEFAULT 'freelancer' CHECK (provider_type IN ('student','graduate','freelancer','other')),
  skills_json TEXT NOT NULL DEFAULT '[]',
  availability TEXT NOT NULL DEFAULT 'offline' CHECK (availability IN ('available','busy','offline')),
  max_active_orders INTEGER NOT NULL DEFAULT 2 CHECK (max_active_orders BETWEEN 1 AND 10),
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending','approved','rejected')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_provider_profiles_status_availability ON provider_profiles(verification_status, availability);
CREATE TABLE IF NOT EXISTS provider_reviews (
  id TEXT PRIMARY KEY, provider_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reviewer_id TEXT NOT NULL REFERENCES users(id), order_id TEXT NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5), review_text TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_provider_reviews_provider ON provider_reviews(provider_id, created_at DESC);
ALTER TABLE orders ADD COLUMN urgency TEXT NOT NULL DEFAULT 'normal' CHECK (urgency IN ('normal','urgent'));
