-- Academia Hub initial Cloudflare D1 schema.
-- Apply with: wrangler d1 execute academia-hub-db --remote --file=./schema.sql
-- This schema creates storage structures only; it does not create accounts or enable auth.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL COLLATE NOCASE UNIQUE,
  display_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student'
    CHECK (role IN ('student', 'researcher', 'staff', 'admin')),
  account_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (account_status IN ('pending', 'active', 'suspended')),
  email_verified_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  last_seen_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  public_code TEXT NOT NULL UNIQUE,
  student_id TEXT NOT NULL REFERENCES users(id),
  researcher_id TEXT REFERENCES users(id),
  service_type TEXT NOT NULL,
  title TEXT NOT NULL,
  specialty TEXT,
  methodology TEXT,
  language TEXT,
  brief TEXT NOT NULL,
  budget_amount INTEGER CHECK (budget_amount IS NULL OR budget_amount >= 0),
  currency TEXT NOT NULL DEFAULT 'DZD' CHECK (currency = 'DZD'),
  requested_deadline TEXT,
  details_json TEXT,
  status TEXT NOT NULL DEFAULT 'submitted'
    CHECK (status IN ('submitted','awaiting_payment','assigned','in_progress','review','completed','cancelled','rejected')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_orders_student_created ON orders(student_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_researcher_status ON orders(researcher_id, status);
CREATE INDEX IF NOT EXISTS idx_orders_status_created ON orders(status, created_at DESC);

CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  sender_id TEXT NOT NULL REFERENCES users(id),
  body TEXT NOT NULL CHECK (length(body) BETWEEN 1 AND 10000),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  read_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_messages_order_created ON messages(order_id, created_at);

CREATE TABLE IF NOT EXISTS attachments (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  uploader_id TEXT NOT NULL REFERENCES users(id),
  object_key TEXT NOT NULL UNIQUE,
  original_name TEXT NOT NULL,
  content_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL CHECK (size_bytes > 0),
  scan_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (scan_status IN ('pending','clean','blocked')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_attachments_order ON attachments(order_id);

CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id),
  payer_id TEXT NOT NULL REFERENCES users(id),
  amount INTEGER NOT NULL CHECK (amount > 0),
  currency TEXT NOT NULL DEFAULT 'DZD' CHECK (currency = 'DZD'),
  method TEXT NOT NULL CHECK (method IN ('manual_transfer','cash','gateway')),
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','proof_submitted','under_review','confirmed','rejected','refunded')),
  provider_reference TEXT,
  confirmed_by TEXT REFERENCES users(id),
  confirmed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_payments_order ON payments(order_id, created_at DESC);

CREATE TABLE IF NOT EXISTS payment_proofs (
  id TEXT PRIMARY KEY,
  payment_id TEXT NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
  uploader_id TEXT NOT NULL REFERENCES users(id),
  object_key TEXT NOT NULL UNIQUE,
  original_name TEXT NOT NULL,
  content_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL CHECK (size_bytes > 0),
  review_note TEXT,
  reviewed_by TEXT REFERENCES users(id),
  reviewed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_payment_proofs_payment ON payment_proofs(payment_id);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  actor_id TEXT REFERENCES users(id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  metadata_json TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON audit_logs(actor_id, created_at DESC);


CREATE TABLE IF NOT EXISTS api_rate_limits (
  bucket_key TEXT PRIMARY KEY,
  window_start INTEGER NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_api_rate_limits_window ON api_rate_limits(window_start);

-- Provider marketplace and student academic profile.
CREATE TABLE IF NOT EXISTS student_profiles (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  university TEXT NOT NULL DEFAULT '',
  faculty TEXT NOT NULL DEFAULT '',
  department TEXT NOT NULL DEFAULT '',
  specialty TEXT NOT NULL DEFAULT '',
  degree_level TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS provider_profiles (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  headline TEXT NOT NULL,
  bio TEXT NOT NULL,
  provider_type TEXT NOT NULL DEFAULT 'freelancer'
    CHECK (provider_type IN ('student','graduate','freelancer','other')),
  skills_json TEXT NOT NULL DEFAULT '[]',
  availability TEXT NOT NULL DEFAULT 'offline'
    CHECK (availability IN ('available','busy','offline')),
  max_active_orders INTEGER NOT NULL DEFAULT 2 CHECK (max_active_orders BETWEEN 1 AND 10),
  verification_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (verification_status IN ('pending','approved','rejected')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_provider_profiles_status_availability
  ON provider_profiles(verification_status, availability);

CREATE TABLE IF NOT EXISTS provider_reviews (
  id TEXT PRIMARY KEY,
  provider_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reviewer_id TEXT NOT NULL REFERENCES users(id),
  order_id TEXT NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  review_text TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_provider_reviews_provider
  ON provider_reviews(provider_id, created_at DESC);

ALTER TABLE orders ADD COLUMN urgency TEXT NOT NULL DEFAULT 'normal'
  CHECK (urgency IN ('normal','urgent'));

-- Provider earnings and platform commission ledger.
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

-- Thesis workspace, supervisor, documents and notifications.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS thesis_chapters (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  chapter_key TEXT NOT NULL,
  title TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'not_started'
    CHECK(status IN ('not_started','in_progress','submitted','revision_requested','approved')),
  assigned_provider_id TEXT REFERENCES users(id),
  target_date TEXT,
  student_brief TEXT NOT NULL DEFAULT '',
  created_by TEXT REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(order_id, chapter_key)
);
CREATE INDEX IF NOT EXISTS idx_thesis_chapters_order ON thesis_chapters(order_id, sort_order);

CREATE TABLE IF NOT EXISTS order_milestones (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  chapter_id TEXT REFERENCES thesis_chapters(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  sequence_no INTEGER NOT NULL DEFAULT 0,
  due_at TEXT,
  status TEXT NOT NULL DEFAULT 'planned'
    CHECK(status IN ('planned','in_progress','submitted','approved','delayed','cancelled')),
  completed_at TEXT,
  created_by TEXT REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_order_milestones_order ON order_milestones(order_id, sequence_no);

CREATE TABLE IF NOT EXISTS thesis_documents (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  chapter_id TEXT REFERENCES thesis_chapters(id) ON DELETE SET NULL,
  uploaded_by TEXT NOT NULL REFERENCES users(id),
  document_kind TEXT NOT NULL
    CHECK(document_kind IN ('notebook_photo','handwritten_scan','source_pdf','draft_doc','final_doc','dataset','presentation','reference','other')),
  original_name TEXT NOT NULL,
  object_key TEXT NOT NULL UNIQUE,
  content_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL CHECK(size_bytes > 0),
  checksum_sha256 TEXT,
  scan_status TEXT NOT NULL DEFAULT 'pending'
    CHECK(scan_status IN ('pending','clean','blocked','failed')),
  visibility TEXT NOT NULL DEFAULT 'participants'
    CHECK(visibility IN ('student_only','participants','staff_only')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_thesis_documents_order ON thesis_documents(order_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_thesis_documents_chapter ON thesis_documents(chapter_id);

CREATE TABLE IF NOT EXISTS document_versions (
  id TEXT PRIMARY KEY,
  document_id TEXT NOT NULL REFERENCES thesis_documents(id) ON DELETE CASCADE,
  version_no INTEGER NOT NULL CHECK(version_no > 0),
  uploaded_by TEXT NOT NULL REFERENCES users(id),
  object_key TEXT NOT NULL UNIQUE,
  change_note TEXT NOT NULL DEFAULT '',
  review_status TEXT NOT NULL DEFAULT 'pending'
    CHECK(review_status IN ('pending','approved','revision_requested','rejected')),
  reviewed_by TEXT REFERENCES users(id),
  review_note TEXT,
  reviewed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(document_id, version_no)
);
CREATE INDEX IF NOT EXISTS idx_document_versions_document ON document_versions(document_id, version_no DESC);

CREATE TABLE IF NOT EXISTS order_supervisors (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL COLLATE NOCASE,
  university TEXT NOT NULL DEFAULT '',
  faculty TEXT NOT NULL DEFAULT '',
  department TEXT NOT NULL DEFAULT '',
  academic_rank TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending_invitation'
    CHECK(status IN ('pending_invitation','invited','active','declined','revoked')),
  invited_by TEXT NOT NULL REFERENCES users(id),
  invited_at TEXT,
  accepted_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(order_id,email)
);
CREATE INDEX IF NOT EXISTS idx_order_supervisors_order ON order_supervisors(order_id,status);

CREATE TABLE IF NOT EXISTS supervisor_comments (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  supervisor_id TEXT NOT NULL REFERENCES order_supervisors(id) ON DELETE CASCADE,
  chapter_id TEXT REFERENCES thesis_chapters(id) ON DELETE SET NULL,
  document_version_id TEXT REFERENCES document_versions(id) ON DELETE SET NULL,
  comment TEXT NOT NULL CHECK(length(comment) BETWEEN 1 AND 10000),
  status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','addressed','closed')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  addressed_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_supervisor_comments_order ON supervisor_comments(order_id,created_at DESC);

CREATE TABLE IF NOT EXISTS reference_sources (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  chapter_id TEXT REFERENCES thesis_chapters(id) ON DELETE SET NULL,
  source_type TEXT NOT NULL DEFAULT 'book'
    CHECK(source_type IN ('book','journal','thesis','website','report','conference','other')),
  authors TEXT NOT NULL DEFAULT '',
  title TEXT NOT NULL,
  publication TEXT NOT NULL DEFAULT '',
  publication_year INTEGER,
  volume TEXT,
  issue TEXT,
  pages TEXT,
  doi TEXT,
  url TEXT,
  accessed_at TEXT,
  citation_style TEXT NOT NULL DEFAULT 'apa7',
  notes TEXT NOT NULL DEFAULT '',
  created_by TEXT NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_reference_sources_order ON reference_sources(order_id,created_at DESC);

CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  order_id TEXT REFERENCES orders(id) ON DELETE CASCADE,
  notification_type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  read_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON notifications(user_id,read_at,created_at DESC);

CREATE TABLE IF NOT EXISTS provider_credentials (
  id TEXT PRIMARY KEY,
  provider_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  credential_type TEXT NOT NULL
    CHECK(credential_type IN ('degree','certificate','experience','identity','other')),
  title TEXT NOT NULL,
  issuer TEXT NOT NULL DEFAULT '',
  issued_at TEXT,
  evidence_object_key TEXT,
  verification_status TEXT NOT NULL DEFAULT 'pending'
    CHECK(verification_status IN ('pending','verified','rejected')),
  reviewed_by TEXT REFERENCES users(id),
  review_note TEXT,
  reviewed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_provider_credentials_status ON provider_credentials(provider_id,verification_status);

CREATE TABLE IF NOT EXISTS provider_portfolio (
  id TEXT PRIMARY KEY,
  provider_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  sample_object_key TEXT,
  sample_type TEXT NOT NULL DEFAULT 'document'
    CHECK(sample_type IN ('document','image','video','link')),
  external_url TEXT,
  visibility TEXT NOT NULL DEFAULT 'private'
    CHECK(visibility IN ('private','public')),
  moderation_status TEXT NOT NULL DEFAULT 'pending'
    CHECK(moderation_status IN ('pending','approved','rejected')),
  reviewed_by TEXT REFERENCES users(id),
  reviewed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_provider_portfolio_public ON provider_portfolio(provider_id,visibility,moderation_status);

CREATE TABLE IF NOT EXISTS order_activity (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  actor_id TEXT REFERENCES users(id),
  event_type TEXT NOT NULL,
  summary TEXT NOT NULL,
  metadata_json TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_order_activity_order ON order_activity(order_id,created_at DESC);

CREATE TABLE IF NOT EXISTS privacy_consents (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  consent_type TEXT NOT NULL,
  policy_version TEXT NOT NULL,
  accepted_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  withdrawn_at TEXT,
  ip_hash TEXT,
  UNIQUE(user_id,consent_type,policy_version)
);
CREATE INDEX IF NOT EXISTS idx_privacy_consents_user ON privacy_consents(user_id,consent_type);
