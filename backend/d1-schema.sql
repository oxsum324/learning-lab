-- Generated from D1_SCHEMA_STATEMENTS in d1-sync.js. The Worker creates missing tables itself.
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

CREATE TABLE IF NOT EXISTS learning_attempts (
  id TEXT PRIMARY KEY,
  record_id TEXT,
  topic_id TEXT NOT NULL,
  day INTEGER CHECK(day IS NULL OR day BETWEEN 1 AND 30),
  exercise_id TEXT NOT NULL,
  question_id TEXT NOT NULL,
  question_version TEXT,
  curriculum_version TEXT,
  source TEXT NOT NULL CHECK(source IN ('studio','classic','graded','focus','past')),
  concept_tags TEXT NOT NULL CHECK(json_valid(concept_tags)),
  hint_level INTEGER CHECK(hint_level IS NULL OR hint_level BETWEEN 0 AND 3),
  error_type TEXT,
  active_ms INTEGER,
  confidence INTEGER CHECK(confidence IS NULL OR confidence BETWEEN 1 AND 5),
  correct_count INTEGER,
  total_count INTEGER,
  submitted_at TEXT NOT NULL,
  retry_due_at TEXT,
  retry_source TEXT CHECK(retry_source IS NULL OR retry_source IN ('scheduled','rule')),
  error_updated_at TEXT NOT NULL,
  retry_updated_at TEXT NOT NULL,
  detail TEXT CHECK(detail IS NULL OR json_valid(detail)),
  schema_version INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS idx_learning_attempts_exercise
  ON learning_attempts(topic_id, exercise_id, submitted_at DESC);

CREATE INDEX IF NOT EXISTS idx_learning_attempts_time
  ON learning_attempts(submitted_at DESC);

CREATE INDEX IF NOT EXISTS idx_learning_attempts_record
  ON learning_attempts(record_id);

CREATE VIEW IF NOT EXISTS learning_retry_queue AS
  SELECT id, record_id, topic_id, day, exercise_id, question_id, question_version, source, concept_tags,
    hint_level, error_type, confidence, correct_count, total_count, submitted_at,
    retry_due_at, retry_source,
    '?topic=' || topic_id || COALESCE('&day=' || day, '') || '&question=' || question_id AS link_query
  FROM (
    SELECT *, ROW_NUMBER() OVER (
      PARTITION BY topic_id, exercise_id ORDER BY submitted_at DESC, id DESC
    ) AS recency
    FROM learning_attempts
  )
  WHERE recency = 1 AND retry_due_at IS NOT NULL;

CREATE VIEW IF NOT EXISTS learning_concept_stats AS
  SELECT a.topic_id, t.value AS concept,
    COUNT(*) AS attempts,
    SUM(a.total_count IS NOT NULL) AS checked,
    SUM(a.correct_count < a.total_count) AS missed,
    SUM(a.hint_level >= 2) AS hinted,
    SUM(a.hint_level IS NOT NULL) AS hint_known,
    AVG(a.confidence) AS average_confidence,
    SUM(a.active_ms) AS active_ms,
    MAX(a.submitted_at) AS last_submitted_at
  FROM learning_attempts a, json_each(a.concept_tags) t
  GROUP BY a.topic_id, t.value;
