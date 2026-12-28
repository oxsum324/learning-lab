// Mirror an authenticated Learning Lab snapshot into D1 for structured
// analysis. Google Drive remains the immutable snapshot history; D1 is an
// upserted, queryable copy and never replaces the local or Drive records.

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
    ON learning_sync_events(created_at DESC)`
];

async function runBatches(db, statements) {
  for (let index = 0; index < statements.length; index += 50) {
    await db.batch(statements.slice(index, index + 50));
  }
}

async function buildStatements(db, topicId, state, snapshotHash) {
  const statements = [];

  for (const record of state.records) {
    const payload = payloadForD1(record);
    statements.push(db.prepare(`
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
    ));
  }

  for (const [day, draft] of Object.entries(state.drafts)) {
    const payload = payloadForD1(draft);
    statements.push(db.prepare(`
      INSERT INTO learning_drafts (
        topic_id, day, payload, payload_sha256, source_updated_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%fZ','now'))
      ON CONFLICT(topic_id, day) DO UPDATE SET
        payload = excluded.payload,
        payload_sha256 = excluded.payload_sha256,
        source_updated_at = excluded.source_updated_at,
        updated_at = excluded.updated_at
      WHERE learning_drafts.payload_sha256 != excluded.payload_sha256
    `).bind(
      topicId,
      Number(day),
      payload,
      await digest(JSON.stringify(draft)),
      typeof draft.updatedAt === 'string' && draft.updatedAt ? draft.updatedAt : null
    ));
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
  try {
    await runBatches(db, statements);
  } catch (error) {
    if (!/no such table/i.test(String(error?.message || error))) throw error;
    await runBatches(db, D1_SCHEMA_STATEMENTS.map(sql => db.prepare(sql)));
    await runBatches(db, statements);
  }

  return {
    synced: true,
    recordCount: state.records.length,
    draftCount: Object.keys(state.drafts).length
  };
}
