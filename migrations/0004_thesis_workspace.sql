-- Academia Hub migration 0004: thesis workspace, supervisor workflow, documents, references and notifications.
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
