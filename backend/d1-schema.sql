CREATE TABLE IF NOT EXISTS learning_records (
  id TEXT PRIMARY KEY,
  topic_id TEXT NOT NULL,
  day INTEGER NOT NULL CHECK(day BETWEEN 1 AND 30),
  submitted_at TEXT NOT NULL,
  active_ms INTEGER NOT NULL DEFAULT 0,
  hint INTEGER NOT NULL DEFAULT 0,
  error_type TEXT,
  assessment_correct INTEGER,
  assessment_total INTEGER,
  curriculum_version TEXT,
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  payload_sha256 TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_learning_records_topic_day_time
  ON learning_records(topic_id, day, submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_learning_records_time
  ON learning_records(submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_learning_records_error
  ON learning_records(topic_id, error_type);

CREATE TABLE IF NOT EXISTS learning_drafts (
  topic_id TEXT NOT NULL,
  day INTEGER NOT NULL CHECK(day BETWEEN 1 AND 30),
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  payload_sha256 TEXT NOT NULL,
  source_updated_at TEXT,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY(topic_id, day)
);

CREATE TABLE IF NOT EXISTS learning_sync_events (
  id TEXT PRIMARY KEY,
  topic_id TEXT,
  event_type TEXT NOT NULL,
  record_count INTEGER NOT NULL DEFAULT 0,
  draft_count INTEGER NOT NULL DEFAULT 0,
  payload_sha256 TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_learning_sync_events_time
  ON learning_sync_events(created_at DESC);
