// Mirror an authenticated Learning Lab snapshot into D1 for structured
// analysis. Google Drive remains the immutable snapshot history; D1 is an
// upserted, queryable copy and never replaces the local or Drive records.
import {ATTEMPT_VERSION} from '../site/attempt-model.js';
import {recordAttempts,focusAttempts} from './attempt-rows.js';
import {meaningfulDraft} from '../site/learning-flow.js';

const MAX_PAYLOAD_BYTES = 1_900_000;
const encoder = new TextEncoder();

const digest = async text => Array.from(
  new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(text))),
  byte => byte.toString(16).padStart(2, '0')
).join('');

function payloadForD1(value) {
  const original = JSON.stringify(value);
  if (encoder.encode(original).length <= MAX_PAYLOAD_BYTES) return original;

  // D1 limits a row/string to 2 MB. Keep every analysable field and replace
  // only the drawing, which remains complete in the Drive snapshot.
  const reduced = structuredClone(value);
  const drawingBytes = encoder.encode(JSON.stringify(reduced.drawing ?? null)).length;
  reduced.drawing = { omittedForD1: true, originalBytes: drawingBytes };
  reduced.d1PayloadTruncated = true;
  const text = JSON.stringify(reduced);
  if (encoder.encode(text).length <= MAX_PAYLOAD_BYTES) return text;

  // Extremely large progressive/studio payloads still need a bounded row.
  // Preserve identity and outcome fields; the Drive snapshot is authoritative.
  return JSON.stringify({
    id: value.id,
    day: value.day,
    activeMs: value.activeMs,
    hint: value.hint,
    errorType: value.errorType,
    submittedAt: value.submittedAt,
    updatedAt: value.updatedAt,
    curriculumVersion: value.curriculumVersion,
    assessment: value.assessment,
    d1PayloadTruncated: true,
    originalBytes: encoder.encode(original).length
  });
}

const finiteInteger = value => Number.isFinite(value) ? Math.round(value) : null;

export const D1_SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS learning_records (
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
  )`,
  `CREATE INDEX IF NOT EXISTS idx_learning_records_topic_day_time
    ON learning_records(topic_id, day, submitted_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_learning_records_time
    ON learning_records(submitted_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_learning_records_error
    ON learning_records(topic_id, error_type)`,
  `CREATE TABLE IF NOT EXISTS learning_drafts (
    topic_id TEXT NOT NULL,
    day INTEGER NOT NULL CHECK(day BETWEEN 1 AND 30),
    payload TEXT NOT NULL CHECK(json_valid(payload)),
    payload_sha256 TEXT NOT NULL,
    source_updated_at TEXT,
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    PRIMARY KEY(topic_id, day)
  )`,
  `CREATE TABLE IF NOT EXISTS learning_sync_events (
    id TEXT PRIMARY KEY,
    topic_id TEXT,
    event_type TEXT NOT NULL,
    record_count INTEGER NOT NULL DEFAULT 0,
    draft_count INTEGER NOT NULL DEFAULT 0,
    payload_sha256 TEXT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  )`,
  `CREATE INDEX IF NOT EXISTS idx_learning_sync_events_time
    ON learning_sync_events(created_at DESC)`,
  // One row per answered question. NULL means the platform did not record it.
  `CREATE TABLE IF NOT EXISTS learning_attempts (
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
  )`,
  `CREATE INDEX IF NOT EXISTS idx_learning_attempts_exercise
    ON learning_attempts(topic_id, exercise_id, submitted_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_learning_attempts_time
    ON learning_attempts(submitted_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_learning_attempts_record
    ON learning_attempts(record_id)`,
  // Only the latest answer to an exercise can still be waiting for a retry.
  `CREATE VIEW IF NOT EXISTS learning_retry_queue AS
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
    WHERE recency = 1 AND retry_due_at IS NOT NULL`,
  // An attempt with several tags counts once under each of them.
  `CREATE VIEW IF NOT EXISTS learning_concept_stats AS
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
    GROUP BY a.topic_id, t.value`
];

async function runBatches(db, statements) {
  let results;
  for (let index = 0; index < statements.length; index += 50) {
    results = await db.batch(statements.slice(index, index + 50));
  }
  return results;
}

// Tables are created on first use, so a deployment needs no separate migration.
async function withSchema(db, work) {
  try {
    return await work();
  } catch (error) {
    if (!/no such table/i.test(String(error?.message || error))) throw error;
    await runBatches(db, D1_SCHEMA_STATEMENTS.map(sql => db.prepare(sql)));
    return work();
  }
}

async function recordStatement(db, topicId, record) {
  const payload = payloadForD1(record);
  return db.prepare(`
    INSERT INTO learning_records (
      id, topic_id, day, submitted_at, active_ms, hint, error_type,
      assessment_correct, assessment_total, curriculum_version,
      payload, payload_sha256, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%fZ','now'))
    ON CONFLICT(id) DO UPDATE SET
      day = excluded.day,
      submitted_at = excluded.submitted_at,
      active_ms = excluded.active_ms,
      hint = excluded.hint,
      error_type = excluded.error_type,
      assessment_correct = excluded.assessment_correct,
      assessment_total = excluded.assessment_total,
      curriculum_version = excluded.curriculum_version,
      payload = excluded.payload,
      payload_sha256 = excluded.payload_sha256,
      updated_at = excluded.updated_at
    WHERE learning_records.topic_id = excluded.topic_id
      AND learning_records.payload_sha256 != excluded.payload_sha256
  `).bind(
    record.id,
    topicId,
    record.day,
    record.submittedAt,
    finiteInteger(record.activeMs) ?? 0,
    finiteInteger(record.hint) ?? 0,
    typeof record.errorType === 'string' ? record.errorType : null,
    finiteInteger(record.assessment?.correct),
    finiteInteger(record.assessment?.total),
    typeof record.curriculumVersion === 'string' ? record.curriculumVersion : null,
    payload,
    await digest(JSON.stringify(record))
  );
}

const draftHash = draft => digest(JSON.stringify(draft));

// A stale copy on another device never replaces a later draft.
function draftStatement(db, topicId, day, draft, hash) {
  const payload = payloadForD1(draft);
  return db.prepare(`
    INSERT INTO learning_drafts (
      topic_id, day, payload, payload_sha256, source_updated_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%fZ','now'))
    ON CONFLICT(topic_id, day) DO UPDATE SET
      payload = excluded.payload,
      payload_sha256 = excluded.payload_sha256,
      source_updated_at = excluded.source_updated_at,
      updated_at = excluded.updated_at
    WHERE learning_drafts.payload_sha256 != excluded.payload_sha256
      AND (learning_drafts.source_updated_at IS NULL OR excluded.source_updated_at IS NULL
        OR excluded.source_updated_at >= learning_drafts.source_updated_at)
  `).bind(
    topicId,
    Number(day),
    payload,
    hash,
    typeof draft.updatedAt === 'string' && draft.updatedAt ? draft.updatedAt : null
  );
}

// A blank page is not work. Never let one hide the draft of another device.
const realDrafts = drafts => Object.entries(drafts).filter(([, draft]) => meaningfulDraft(draft));

async function buildStatements(db, topicId, state, snapshotHash) {
  const statements = [];
  for (const record of state.records) statements.push(await recordStatement(db, topicId, record));
  for (const [day, draft] of realDrafts(state.drafts)) {
    statements.push(draftStatement(db, topicId, day, draft, await draftHash(draft)));
  }

  statements.push(db.prepare(`
    INSERT INTO learning_sync_events (
      id, topic_id, event_type, record_count, draft_count, payload_sha256
    ) VALUES (?, ?, 'snapshot', ?, ?, ?)
    ON CONFLICT(id) DO NOTHING
  `).bind(
    `${topicId}:${snapshotHash}`,
    topicId,
    state.records.length,
    Object.keys(state.drafts).length,
    snapshotHash
  ));

  return statements;
}

export async function mirrorLearningState(db, topicId, state, snapshotHash) {
  if (!db) return { synced: false, reason: 'not_configured' };

  const statements = await buildStatements(db, topicId, state, snapshotHash);
  await withSchema(db, () => runBatches(db, statements));

  return {
    synced: true,
    recordCount: state.records.length,
    draftCount: Object.keys(state.drafts).length
  };
}

// D1 accepts at most 2 MB per bound value. Rows travel as one JSON parameter, so
// a lesson with many small questions still costs a single statement.
const ATTEMPT_CHUNK = 1_500_000;
// A record can arrive from several devices. Its answers never differ, but the error
// type and the retry date can be annotated later, so the newer annotation wins.
const INSERT_ATTEMPTS = `
  INSERT INTO learning_attempts (
    id, record_id, topic_id, day, exercise_id, question_id,
    question_version, curriculum_version, source, concept_tags, hint_level, error_type,
    active_ms, confidence, correct_count, total_count, submitted_at, retry_due_at,
    retry_source, error_updated_at, retry_updated_at, detail, schema_version, updated_at
  )
  SELECT
    json_extract(value, '$.id'),
    json_extract(value, '$.record_id'),
    json_extract(value, '$.topic_id'),
    json_extract(value, '$.day'),
    json_extract(value, '$.exercise_id'),
    json_extract(value, '$.question_id'),
    json_extract(value, '$.question_version'),
    json_extract(value, '$.curriculum_version'),
    json_extract(value, '$.source'),
    json_extract(value, '$.concept_tags'),
    json_extract(value, '$.hint_level'),
    json_extract(value, '$.error_type'),
    json_extract(value, '$.active_ms'),
    json_extract(value, '$.confidence'),
    json_extract(value, '$.correct_count'),
    json_extract(value, '$.total_count'),
    json_extract(value, '$.submitted_at'),
    json_extract(value, '$.retry_due_at'),
    json_extract(value, '$.retry_source'),
    json_extract(value, '$.error_updated_at'),
    json_extract(value, '$.retry_updated_at'),
    json_extract(value, '$.detail'),
    json_extract(value, '$.schema_version'),
    strftime('%Y-%m-%dT%H:%M:%fZ','now')
  FROM json_each(?) WHERE true
  ON CONFLICT(id) DO UPDATE SET
    record_id = excluded.record_id,
    day = excluded.day,
    exercise_id = excluded.exercise_id,
    question_id = excluded.question_id,
    question_version = excluded.question_version,
    curriculum_version = excluded.curriculum_version,
    source = excluded.source,
    concept_tags = excluded.concept_tags,
    hint_level = excluded.hint_level,
    error_type = CASE WHEN excluded.error_updated_at >= learning_attempts.error_updated_at THEN excluded.error_type ELSE learning_attempts.error_type END,
    active_ms = excluded.active_ms,
    confidence = excluded.confidence,
    correct_count = excluded.correct_count,
    total_count = excluded.total_count,
    submitted_at = excluded.submitted_at,
    retry_due_at = CASE WHEN excluded.retry_updated_at >= learning_attempts.retry_updated_at THEN excluded.retry_due_at ELSE learning_attempts.retry_due_at END,
    retry_source = CASE WHEN excluded.retry_updated_at >= learning_attempts.retry_updated_at THEN excluded.retry_source ELSE learning_attempts.retry_source END,
    error_updated_at = CASE WHEN excluded.error_updated_at >= learning_attempts.error_updated_at THEN excluded.error_updated_at ELSE learning_attempts.error_updated_at END,
    retry_updated_at = CASE WHEN excluded.retry_updated_at >= learning_attempts.retry_updated_at THEN excluded.retry_updated_at ELSE learning_attempts.retry_updated_at END,
    detail = excluded.detail,
    schema_version = excluded.schema_version,
    updated_at = excluded.updated_at
  WHERE learning_attempts.topic_id = excluded.topic_id
    AND learning_attempts.schema_version <= excluded.schema_version`;

function attemptStatements(db, rows) {
  const statements = [];
  let chunk = [], size = 2;
  const flush = () => {
    if (chunk.length) statements.push(db.prepare(INSERT_ATTEMPTS).bind('[' + chunk.join(',') + ']'));
    chunk = [];
    size = 2;
  };
  for (const row of rows) {
    const text = JSON.stringify(row), bytes = encoder.encode(text).length + 1;
    if (size + bytes > ATTEMPT_CHUNK) flush();
    chunk.push(text);
    size += bytes;
  }
  flush();
  return statements;
}

// The free D1 plan allows 50 queries per request. Schema creation may add its own.
export const MAX_SYNC_ITEMS = 16;

// Increment from one browser: only what changed since its last confirmed upload.
// Drive versions are not created here. Rows are never deleted, except a draft
// that this same browser uploaded and has since submitted or cleared.
export async function syncLearning(db, topicId, { records = [], drafts = {}, notes = {}, closed = {}, focus, retests }) {
  const statements = [], hashes = {}, attempts = [];
  for (const record of records) {
    statements.push(await recordStatement(db, topicId, record));
    attempts.push(...recordAttempts(topicId, record, notes[record.id]));
  }
  if (focus) attempts.push(...focusAttempts(focus, retests));
  statements.push(...attemptStatements(db, attempts));
  for (const [day, draft] of realDrafts(drafts)) {
    hashes[day] = await draftHash(draft);
    statements.push(draftStatement(db, topicId, day, draft, hashes[day]));
  }
  if (Object.keys(closed).length) {
    statements.push(db.prepare(`
      DELETE FROM learning_drafts WHERE topic_id = ?1 AND EXISTS (
        SELECT 1 FROM json_each(?2)
        WHERE CAST(key AS INTEGER) = learning_drafts.day AND value = learning_drafts.payload_sha256
      )
    `).bind(topicId, JSON.stringify(closed)));
  }
  // One row per subject: the time of its latest confirmed automatic sync.
  statements.push(db.prepare(`
    INSERT INTO learning_sync_events (id, topic_id, event_type, record_count, draft_count, created_at)
    SELECT 'auto:' || ?1, ?1, 'auto',
      (SELECT COUNT(*) FROM learning_records WHERE topic_id = ?1),
      (SELECT COUNT(*) FROM learning_drafts WHERE topic_id = ?1),
      strftime('%Y-%m-%dT%H:%M:%fZ','now')
    WHERE true
    ON CONFLICT(id) DO UPDATE SET
      record_count = excluded.record_count,
      draft_count = excluded.draft_count,
      created_at = excluded.created_at
    RETURNING record_count, draft_count, created_at
  `).bind(topicId));
  const results = await withSchema(db, () => runBatches(db, statements));
  const [event] = results.at(-1).results;
  return {
    drafts: hashes, attemptCount: attempts.length, syncedAt: event.created_at,
    totals: { records: event.record_count, drafts: event.draft_count }
  };
}

// Row counts let a browser notice that the database was replaced or emptied.
export async function syncStatus(db, topicIds) {
  const { results } = await withSchema(db, () => db.prepare(`
    SELECT value AS topic_id,
      (SELECT COUNT(*) FROM learning_records WHERE topic_id = value) AS records,
      (SELECT COUNT(*) FROM learning_drafts WHERE topic_id = value) AS drafts,
      (SELECT COUNT(*) FROM learning_attempts WHERE topic_id = value) AS attempts,
      (SELECT created_at FROM learning_sync_events WHERE id = 'auto:' || value) AS synced_at
    FROM json_each(?)
  `).bind(JSON.stringify(topicIds)).all());
  return {
    attemptVersion: ATTEMPT_VERSION,
    topics: Object.fromEntries(results.map(({ topic_id, records, drafts, attempts, synced_at }) =>
      [topic_id, { records, drafts, attempts, syncedAt: synced_at }]))
  };
}
