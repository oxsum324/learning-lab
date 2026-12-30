# 教練空間資料契約

教練空間讀取 D1 `muse-web-db` 的結構化作答紀錄，並以深連結把人帶回學習工作室作答。教練空間只讀，不複製題庫，不寫回這些資料表。

契約版本：`schema_version = 1`。欄位意義改變時才升版；查詢請加上 `WHERE schema_version = 1`，遇到新版本先停下來核對本文件。

## 資料怎麼進來

- 瀏覽器連接 Google 後，自動把五科尚未送出的作答與草稿寫入 D1，不必逐科備份。
- 提交後立即送出；草稿停筆約 20 秒後送出，連續書寫時最長約 2 分鐘送一次。失敗會保留在本機並自動重試。
- 沒有連接 Google、離線或直接關閉頁面時，資料留在該瀏覽器，下次連接後補送。
- `learning_sync_events` 中 `event_type = 'auto'` 的列，每科一筆，`created_at` 是該科最後成功寫入時間。教練空間應顯示這個時間，避免把「還沒同步」看成「沒有練習」。

## 資料表與檢視

| 名稱 | 用途 |
|---|---|
| `learning_attempts` | 每次作答一列，查詢錯因、提示依賴、把握度與重練 |
| `learning_retry_queue` | 每題最新一次作答中，仍有重練日期的項目，附深連結參數 |
| `learning_concept_stats` | 依觀念標籤彙總次數、錯誤、提示與用時 |
| `learning_records` | 完整提交原稿（`payload`），需要看推導時才讀 |
| `learning_drafts` | 各科各課最新草稿 |
| `learning_sync_events` | 同步時間 |

## `learning_attempts` 欄位

NULL 一律表示「平台沒有記錄」，不是 0，也不是「沒有錯」。

| 欄位 | 說明 |
|---|---|
| `id` | 作答識別碼。小題為 `提交識別碼/小題識別碼` |
| `record_id` | 對應 `learning_records.id`；特訓與歷屆題為 NULL |
| `topic_id` | 科目：`structural-analysis`、`reinforced-concrete`、`steel-structures`、`structural-dynamics`、`soil-foundations` |
| `day` | 課次 1～30；不屬於課次的特訓與歷屆題為 NULL |
| `exercise_id` | 重練的單位。同一課的各變式共用一個值 |
| `question_id` | 實際作答的題目，可直接用於深連結 |
| `question_version` | 題目版本；`curriculum_version` 為教材版本 |
| `source` | `studio` 工作室題組、`classic` 原版課次、`graded` 漸進小題、`focus` 特訓與加練、`past` 歷屆題 |
| `concept_tags` | JSON 陣列，由題目分類產生 |
| `hint_level` | 最高協助等級 0～3；特訓與歷屆題沒有記錄 |
| `error_type` | 作答者選的主要錯因；未歸類為 NULL |
| `active_ms` | 計時器開啟時的作答毫秒數；沒有計時為 NULL |
| `confidence` | 核對前自填的把握度 1～5；選填 |
| `correct_count`、`total_count` | 數值或選項核對結果。推導與圖解沒有自動評分，自評分數不列入 |
| `submitted_at` | 提交時間（UTC） |
| `retry_due_at` | 重練日期（台灣日期 `YYYY-MM-DD`）；不需重練為 NULL |
| `retry_source` | `scheduled` 為作答者自行排定，`rule` 為平台規則推定 |
| `error_updated_at`、`retry_updated_at` | 錯因與重練狀態最後更新時間；提交後補填錯因會更新 |
| `detail` | 題名、變式與各項核對值（JSON） |
| `schema_version` | 本契約版本 |

錯因的可能值：無明顯錯誤、受力模型、符號、方程、積分、單位、變形相容、方法選擇；結構學以外四科另有排水條件、規範版本、參數選擇、時間分配。

重練規則：課次與小題答錯、提示達 2 級以上，或留有訂正註記時，推定提交後第 2 天；特訓與歷屆題沿用平台的七日重測規則。

## 查詢範例

今天以前應重練的題目：

```sql
SELECT topic_id, day, question_id, error_type, retry_due_at, link_query
FROM learning_retry_queue
WHERE retry_due_at <= date('now', '+8 hours')
ORDER BY retry_due_at, topic_id;
```

近 30 天各科錯因：

```sql
SELECT topic_id, error_type, COUNT(*) AS times
FROM learning_attempts
WHERE schema_version = 1
  AND error_type IS NOT NULL AND error_type <> '無明顯錯誤'
  AND submitted_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-30 days')
GROUP BY topic_id, error_type
ORDER BY times DESC;
```

提示依賴較高的觀念（只計有提示紀錄的作答）：

```sql
SELECT topic_id, concept, hint_known, hinted, ROUND(1.0 * hinted / hint_known, 2) AS hinted_share
FROM learning_concept_stats
WHERE hint_known >= 3
ORDER BY hinted_share DESC, hint_known DESC;
```

有把握卻答錯：

```sql
SELECT topic_id, day, question_id, confidence, correct_count, total_count, submitted_at
FROM learning_attempts
WHERE confidence >= 4 AND correct_count < total_count
ORDER BY submitted_at DESC;
```

各科最後成功同步時間：

```sql
SELECT topic_id, created_at AS synced_at, record_count, draft_count
FROM learning_sync_events
WHERE event_type = 'auto'
ORDER BY topic_id;
```

## 深連結

單一入口，會自動轉到正確頁面：

```
https://oxsum324.github.io/learning-lab/?topic=<科目>&day=<課次>&view=<檢視>&question=<題目>
```

最簡單的做法是把 `learning_retry_queue.link_query` 接在 `https://oxsum324.github.io/learning-lab/` 後面。參數都可省略；有 `question` 時以題目為準。

| 題目 | `question` 格式 | 開啟位置 |
|---|---|---|
| 工作室題組 | `structural-analysis-d05-v3` | 該課該變式 |
| 原版課次 | `structural-analysis-c9` | 原版該課 |
| 漸進小題 | `sa-d02-l2-match` | 原版該課該小題 |
| 課次加練 | `focus-steel-structures-day-12-p2` | 該課加練第 2 小題 |
| 趨勢特訓 | `focus-reinforced-concrete-exam-4` | 特訓題 |
| 歷屆題 | `past-soil-foundations-109-3` | 109 年第 3 題 |

`view` 可用：`daily`、`practice`、`corrections`、`trends`、`formulas`（工作室）；`overview`、`today`、`settings`（原版）；`route`、`history`、`backup`（留在目前頁面）。

開啟時不會覆蓋未核對的作答，也不會解除閉卷或週測限制：閉卷時段先開課次，進入手算階段後再自動開啟小題；數值變式（`…-d02-numeric`）每次重新出題，只開啟課次。題目、課次或科目不一致時，頁面會說明改開了哪裡。

## 使用限制

- 本機刪除紀錄不會刪除 D1 既有資料。
- `graded` 小題的用時已包含在同一次提交的 `classic` 列內，兩者不可相加；`learning_concept_stats.active_ms` 適合比較，不適合當總時數。
- 特訓與加練未核對的草稿只同步到 Drive，不在 D1。
- 單筆原稿過大時，`learning_records.payload` 會省略圖解並標記 `d1PayloadTruncated`；完整圖解在 Drive 快照。
- 核對數值符合不代表推導正確。分析時請分開陳述「數值核對」與「推導待審閱」。
- 作答內容屬個人資料，只留在私人 D1 與 Drive。不得寫入公開儲存庫、公開頁面或截圖。
