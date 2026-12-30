import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createWorker} from '../backend/worker.js';
import {D1_SCHEMA_STATEMENTS} from '../backend/d1-sync.js';
import {DAY_MODELS,FOCUS_CODES,DAY_FOCUS_CODES} from '../backend/day-models.js';
import {recordAttempts,focusAttempts,questionTags,taiwanDate} from '../backend/attempt-rows.js';
import {ATTEMPT_VERSION,recordNotes,errorTypes} from '../site/attempt-model.js';
import {TOPICS} from '../site/topics.js';
import {assess,validateState,emptyState} from '../site/core.js';
import {prepareStudio,prepareWork} from '../site/studio/state.js';
import {createPractice,selectQuestion,recordResponse} from '../site/graded-practice.js';
import {normalizeNotes,mergeNotes,setErrorType} from '../site/practice-notes.js';
import {dayStatus} from '../site/learning-flow.js';
import {byModel,classifications,topicStats} from '../site/studio/exam-statistics.js';
import {focusCases,dayCase} from '../site/studio/focus-bank.js';
import {fullPapers} from '../site/studio/past-papers.js';
import {snapshot as focusSnapshot} from '../site/studio/focus-records.js';
import {questions as structural} from '../site/graded-content/structural-analysis.js';
import {sqliteD1} from './helpers/sqlite-d1.js';

const topics=Object.keys(TOPICS),topic='structural-analysis',origin='https://oxsum324.github.io';
const env={GOOGLE_CLIENT_ID:'test.apps.googleusercontent.com',ALLOWED_EMAIL:'learner@example.test',ALLOWED_ORIGINS:origin};
const content=Object.fromEntries(topics.map(t=>[t,JSON.parse(readFileSync(new URL('../site/studio/content/'+t+'.json',import.meta.url),'utf8'))]));
const blank={activeMs:0,reasoning:'',explanation:'',mistake:'',values:{},hint:0,errorType:'未判定',startedAt:'',updatedAt:''};

function studioRecord(t,day,{index=0,wrong=false,hint=0,at='2026-12-20T04:00:00.000Z',id=crypto.randomUUID(),confidence}={}){
 const lesson=content[t].lessons[day-1],draft={...structuredClone(blank)},studio=prepareStudio(draft,lesson,t),c=lesson.cases[index];
 studio.selected=c.id;
 const w=prepareWork(studio,c);
 w.values=Object.fromEntries(c.fields.map((f,i)=>[f.id,String(wrong&&!i?f.value*3+7:f.value)]));
 w.hint=hint;w.activeMs=90000;w.reasoning='test';w.submittedId=id;
 return {id,day,activeMs:90000,reasoning:'test',explanation:'',mistake:'',values:structuredClone(w.values),hint,errorType:'未判定',startedAt:'',updatedAt:at,submittedAt:at,
  curriculumVersion:'studio-content-4',assessment:assess(c.fields,w.values),studio,...(confidence?{confidence}:{})};
}
function gradedRecord({at='2026-12-20T04:00:00.000Z',id='graded-record'}={}){
 const practice=createPractice('A',{topic,day:1}),[first,second]=structural.filter(q=>q.day===1&&q.type==='single');
 const now=t=>new Date(Date.parse('2026-12-20T03:00:00Z')+t);
 selectQuestion([first],practice,{now:now(0)});recordResponse(practice,first.answer,{now:now(30000),activeMs:30000});
 selectQuestion([second],practice,{now:now(40000)});recordResponse(practice,second.options.find(o=>o.id!==second.answer).id,{now:now(70000),activeMs:70000});
 return {first,second,record:{...structuredClone(blank),id,day:1,activeMs:70000,submittedAt:at,curriculumVersion:'structural-v1',assessment:assess([],{}),progressive:practice}};
}
function service(){
 const d1=sqliteD1();
 const net=async url=>new Response(JSON.stringify({aud:env.GOOGLE_CLIENT_ID,sub:'12345',email:env.ALLOWED_EMAIL,email_verified:true,expires_in:3600,scope:'openid email https://www.googleapis.com/auth/drive.file'}),{status:new URL(url).hostname==='oauth2.googleapis.com'?200:500});
 const worker=createWorker(net);
 const call=async(path,data,{headers={},DB=d1.DB}={})=>{
  const r=await worker.fetch(new Request('https://backend.example'+path,{method:data?'POST':'GET',headers:{Origin:origin,Authorization:'Bearer token-for-unit-tests',...(data?{'Content-Type':'application/json'}:{}),...headers},body:data&&JSON.stringify(data)}),{...env,DB});
  return {status:r.status,body:await r.json()};
 };
 const send=(t,data)=>call('/sync?topic='+t,{syncVersion:1,topicId:t,...data});
 return {...d1,call,send};
}

test('concept tags follow the published lessons, the focus bank and every past paper',()=>{
 for(const t of topics){
  assert.deepEqual(DAY_MODELS[t],content[t].lessons.map(l=>l.cases[0].model));
  assert.ok(content[t].lessons.every(l=>l.cases.every(c=>c.model===l.cases[0].model)));
  assert.ok(DAY_MODELS[t].every(m=>byModel[m]));
  for(const q of focusCases(t))assert.equal(FOCUS_CODES[t][q.id.at(-1)-1],q.code,q.id);
  for(let day=1;day<=30;day++)assert.equal(DAY_FOCUS_CODES[t][day-1],dayCase(t,day).code);
  for(const q of Object.values(fullPapers[t]).flat()){
   const codes=classifications[t].years[q.year].split(' ')[q.no-1].split('+');
   assert.deepEqual(questionTags(t,q.id),codes.map(code=>topicStats[t][code].name),q.id);
  }
 }
});

test('schema file and Worker statements stay the same',()=>{
 const flat=s=>s.replace(/--.*$/gm,'').replace(/\s+/g,' ').trim();
 assert.equal(flat(readFileSync(new URL('../backend/d1-schema.sql',import.meta.url),'utf8')),flat(D1_SCHEMA_STATEMENTS.map(s=>s+';').join('\n')));
});

test('sync writes records, drafts and structured attempts for all five subjects',async()=>{
 const s=service();
 for(const t of topics){
  const record=studioRecord(t,2,{wrong:true,hint:2,confidence:4}),draft={...structuredClone(blank),reasoning:'未完成',updatedAt:'2026-12-20T05:00:00.000Z'};
  validateState({schemaVersion:1,topicId:t,records:[record],drafts:{3:draft}},t);
  const r=await s.send(t,{records:[record],drafts:{3:draft},notes:recordNotes({records:[record]},null)});
  assert.equal(r.status,200,JSON.stringify(r.body));assert.equal(r.body.synced,true);
  assert.match(r.body.drafts[3],/^[0-9a-f]{64}$/);
  const [row]=s.rows('SELECT * FROM learning_attempts WHERE topic_id=?',t);
  assert.equal(row.question_id,t+'-d02-v0');assert.equal(row.day,2);
  assert.deepEqual(JSON.parse(row.concept_tags),[byModel[DAY_MODELS[t][1]].name,DAY_MODELS[t][1]]);
  assert.equal(row.hint_level,2);assert.equal(row.active_ms,90000);assert.equal(row.confidence,4);
  assert.equal(row.error_type,null,'an unset error type is unknown, not a category');
  assert.equal(row.submitted_at,'2026-12-20T04:00:00.000Z');assert.equal(row.retry_due_at,'2026-12-22');assert.equal(row.retry_source,'rule');
  assert.equal(row.question_version,'studio-content-4');assert.equal(row.curriculum_version,'studio-content-4');assert.equal(row.schema_version,ATTEMPT_VERSION);
  assert.ok(row.correct_count<row.total_count);
 }
 const status=(await s.call('/sync')).body;
 assert.deepEqual(Object.keys(status.topics),topics);
 for(const t of topics){
  const {syncedAt,...counts}=status.topics[t];
  assert.deepEqual(counts,{records:1,drafts:1,attempts:1});assert.ok(Date.now()-Date.parse(syncedAt)<60000);
 }
});

test('repeating a sync is harmless and stays within the free query allowance',async()=>{
 const s=service();
 await s.call('/sync');
 const records=Array.from({length:12},(_,i)=>studioRecord(topic,i+1,{id:'r'+i})),drafts=Object.fromEntries([20,21,22,23].map(d=>[d,{...structuredClone(blank),reasoning:'x'}]));
 s.stats.queries=0;
 assert.equal((await s.send(topic,{records,drafts})).status,200);
 assert.ok(s.stats.queries<=45,'queries '+s.stats.queries);
 const before=s.rows('SELECT * FROM learning_attempts ORDER BY id').map(r=>({...r,updated_at:0}));
 await s.send(topic,{records,drafts});
 assert.deepEqual(s.rows('SELECT * FROM learning_attempts ORDER BY id').map(r=>({...r,updated_at:0})),before);
 assert.equal(s.rows('SELECT * FROM learning_records').length,12);
 assert.equal(s.rows("SELECT * FROM learning_sync_events").length,1);
 assert.equal((await s.send(topic,{records:Array.from({length:17},(_,i)=>studioRecord(topic,1,{id:'n'+i}))})).status,400);
});

test('unknown values stay null and are never replaced by zero or a guess',()=>{
 const [row]=recordAttempts(topic,{...structuredClone(blank),id:'classic',day:9,submittedAt:'2026-12-20T18:00:00Z',curriculumVersion:'v1',assessment:assess([],{})});
 assert.equal(row.question_id,topic+'-c9');assert.equal(row.source,'classic');
 for(const key of ['active_ms','confidence','error_type','correct_count','total_count','retry_due_at','retry_source'])assert.equal(row[key],null,key);
 assert.equal(row.hint_level,0);
 assert.equal(taiwanDate(Date.parse('2026-12-20T18:00:00Z')),'2026-12-21');
});

test('each graded question is its own row with its own time, tags and version',()=>{
 const {first,second,record}=gradedRecord();
 validateState({schemaVersion:1,topicId:topic,records:[record],drafts:{}},topic);
 const rows=recordAttempts(topic,record);
 assert.deepEqual(rows.map(r=>r.question_id),[first.id,second.id]);
 assert.deepEqual(rows.map(r=>r.active_ms),[30000,40000]);
 assert.deepEqual(rows.map(r=>r.correct_count),[1,0]);
 assert.equal(rows[0].question_version,'v'+first.version);assert.ok(rows[0].concept_tags.includes(first.skill));
 assert.equal(rows[1].retry_due_at,'2026-12-22');assert.ok(rows.every(r=>r.record_id==='graded-record'));
 assert.equal(recordAttempts(topic,{...record,reasoning:'手寫推導'})[0].source,'classic');
});

test('a later error type and planned retry reach the log, and an older device cannot undo them',async()=>{
 const s=service(),record=studioRecord(topic,4,{wrong:true}),state={records:[record]},notes=normalizeNotes({});
 await s.send(topic,{records:[record],notes:recordNotes(state,notes)});
 setErrorType(notes,record.id,'單位','2026-12-20T06:00:00.000Z');
 notes.reviews[4]={due:'2026-12-25',scheduledAt:'2026-12-20T07:00:00.000Z'};
 const sent=recordNotes(state,notes);
 assert.deepEqual(sent[record.id],{knownAt:'2026-12-20T07:00:00.000Z',errorType:'單位',errorAt:'2026-12-20T06:00:00.000Z',due:'2026-12-25'});
 await s.send(topic,{records:[record],notes:sent});
 const read=()=>s.rows('SELECT error_type,retry_due_at,retry_source FROM learning_attempts')[0];
 assert.deepEqual(read(),{error_type:'單位',retry_due_at:'2026-12-25',retry_source:'scheduled'});
 await s.send(topic,{records:[record],notes:recordNotes(state,null)});
 assert.deepEqual(read(),{error_type:'單位',retry_due_at:'2026-12-25',retry_source:'scheduled'});
 assert.equal(JSON.parse(s.rows('SELECT payload FROM learning_records')[0].payload).errorType,'未判定','the original submission is unchanged');
});

test('free text notes are never part of the annotations',()=>{
 const record=studioRecord(topic,4),notes=normalizeNotes({feedback:'教練回饋全文',mistakes:{[record.id]:{mistake:'忘記換算',updatedAt:'2026-12-20T06:00:00.000Z'}}});
 const sent=recordNotes({records:[record]},notes);
 assert.deepEqual(sent,{[record.id]:{knownAt:'2026-12-20T06:00:00.000Z',marked:true}});
 const [row]=recordAttempts(topic,record,sent[record.id]);
 assert.equal(row.retry_due_at,'2026-12-22','same rule as the platform retry list');
 assert.equal(dayStatus({records:[record],drafts:{}},4,notes).review,true);
});

test('retry queue keeps only the latest answer of an exercise and links back to it',async()=>{
 const s=service(),wrong=studioRecord(topic,5,{index:1,wrong:true,at:'2026-12-20T04:00:00.000Z'}),other=studioRecord(topic,6,{wrong:true,at:'2026-12-20T04:00:00.000Z'});
 await s.send(topic,{records:[wrong,other]});
 const queue=()=>s.rows('SELECT question_id,link_query FROM learning_retry_queue ORDER BY question_id');
 assert.deepEqual(queue().map(r=>r.link_query),[5,6].map((d,i)=>`?topic=${topic}&day=${d}&question=${topic}-d0${d}-v${i?0:1}`));
 await s.send(topic,{records:[studioRecord(topic,5,{index:3,at:'2026-12-22T04:00:00.000Z'})]});
 assert.deepEqual(queue().map(r=>r.question_id),[topic+'-d06-v0'],'a correct variant settles the lesson, as on the platform');
 const [stats]=s.rows('SELECT * FROM learning_concept_stats WHERE concept=?',DAY_MODELS[topic][5]);
 assert.equal(stats.attempts,1);assert.equal(stats.missed,1);assert.equal(stats.hinted,0);assert.equal(stats.average_confidence,null);
});

test('focus and past-paper checks are logged, and self-marks are not counted as correct answers',async()=>{
 const s=service(),question=focusSnapshot(dayCase(topic,3),0),past='past-'+topic+'-113-2',at=Date.parse('2026-12-20T04:00:00Z');
 const book={version:1,topicId:topic,items:[{question,draft:null,attempts:[{id:'f1',at,values:question.fields.map(()=>'0'),ok:question.fields.map(()=>false)}]}],
  reviews:[{id:'00000000-0000-4000-8000-000000000001',source:past,at,kind:'score',marks:[5,5,5,3]}]};
 const r=await s.send(topic,{focus:book,retests:{[question.id]:'2026-12-27',[past]:'2026-12-27'}});
 assert.equal(r.status,200,JSON.stringify(r.body));
 const rows=s.rows('SELECT * FROM learning_attempts ORDER BY source');
 assert.deepEqual(rows.map(r=>[r.source,r.question_id,r.day,r.retry_due_at]),[['focus','focus-'+topic+'-day-3-p1',3,'2026-12-27'],['past',past,null,'2026-12-27']]);
 assert.equal(rows[0].correct_count,0);assert.equal(rows[0].hint_level,null);assert.equal(rows[0].active_ms,null);
 assert.equal(rows[1].total_count,null);assert.deepEqual(JSON.parse(rows[1].detail).marks,[5,5,5,3]);
 const settled=focusAttempts({...book,reviews:[...book.reviews,{id:'00000000-0000-4000-8000-000000000002',source:past,at:at+9e8,kind:'score',marks:[5,8,9,3]}]},{});
 assert.ok(settled.filter(r=>r.source==='past').every(r=>r.retry_due_at===null&&r.retry_updated_at===new Date(at+9e8).toISOString()));
 assert.equal((await s.send(topic,{focus:book,retests:{'past-unknown':'2026-12-27'}})).status,400);
});

test('drafts: later work wins, blank pages are ignored, and only the uploaded copy can be closed',async()=>{
 const s=service(),make=(text,updatedAt)=>({...structuredClone(blank),reasoning:text,updatedAt}),read=()=>s.rows('SELECT day,payload FROM learning_drafts').map(r=>[r.day,JSON.parse(r.payload).reasoning]);
 const old=await s.send(topic,{drafts:{1:make('舊','2026-12-20T01:00:00.000Z')}}),fresh=await s.send(topic,{drafts:{1:make('新','2026-12-20T02:00:00.000Z')}});
 await s.send(topic,{drafts:{1:make('舊','2026-12-20T01:00:00.000Z'),2:structuredClone(blank)}});
 assert.deepEqual(read(),[[1,'新']]);
 await s.send(topic,{closed:{1:old.body.drafts[1]}});assert.deepEqual(read(),[[1,'新']],'another device has moved on');
 await s.send(topic,{closed:{1:fresh.body.drafts[1]}});assert.deepEqual(read(),[]);
});

test('sync rejects bad input, foreign spaces and missing sign-in without writing',async()=>{
 const s=service(),record=studioRecord(topic,1);
 assert.equal((await s.call('/sync',undefined,{headers:{Authorization:''}})).status,401);
 assert.equal((await s.call('/sync?space=verification')).status,404);
 assert.equal((await s.call('/sync',undefined,{DB:null})).status,404);
 assert.equal((await s.call('/sync?topic=material-mechanics',{syncVersion:1})).status,400);
 for(const data of [{syncVersion:2},{topicId:'steel-structures'},{records:[{...record,day:31}]},{records:[record],notes:{other:{knownAt:'2026-12-20T07:00:00.000Z'}}},
  {records:[record],notes:{[record.id]:{knownAt:'2026-12-20T07:00:00.000Z',errorType:'自由文字',errorAt:'2026-12-20T07:00:00.000Z'}}},{records:[record],notes:{[record.id]:{knownAt:'2026-12-20T07:00:00.000Z',text:'私人筆記'}}},
  {closed:{1:'nope'}},{closed:{40:'0'.repeat(64)}},{records:[{...record,confidence:9}]}])assert.equal((await s.send(topic,data)).status,400,JSON.stringify(data).slice(0,80));
 await s.call('/sync');
 assert.equal(s.rows('SELECT COUNT(*) n FROM learning_records')[0].n,0);
 s.stats.failNext=true;
 const failed=await s.send(topic,{records:[record]});
 assert.equal(failed.status,503);assert.match(failed.body.error,/本機紀錄仍保留/);assert.doesNotMatch(failed.body.error,/D1_ERROR/);
});

test('an existing three-table database gains the new table without losing rows',async()=>{
 const s=service();
 for(const sql of D1_SCHEMA_STATEMENTS.slice(0,7))await s.DB.batch([s.DB.prepare(sql)]);
 s.rows("INSERT INTO learning_drafts(topic_id,day,payload,payload_sha256) VALUES(?,1,'{}','x')",topic);
 const {body}=await s.call('/sync');
 assert.equal(body.topics[topic].drafts,1);assert.equal(body.topics[topic].syncedAt,null);assert.equal(body.attemptVersion,ATTEMPT_VERSION);
});

test('error types added after submission change the retry status but not the record',()=>{
 const record=studioRecord(topic,7),state={...emptyState(topic),records:[record]},notes=normalizeNotes({});
 assert.equal(dayStatus(state,7,notes).review,false);
 setErrorType(notes,record.id,'單位','2026-12-20T06:00:00.000Z');
 assert.equal(dayStatus(state,7,notes).review,true);
 const newer=normalizeNotes({errors:{[record.id]:{type:'符號',updatedAt:'2026-12-21T06:00:00.000Z'},'bad id!':{type:'x',updatedAt:'2026-12-21T06:00:00.000Z'}}});
 assert.equal(mergeNotes(notes,newer).errors[record.id].type,'符號');
 assert.equal(mergeNotes(newer,notes).errors[record.id].type,'符號');
 assert.deepEqual(Object.keys(newer.errors),[record.id]);
 assert.ok(!Object.hasOwn(normalizeNotes({}),'errors'),'older notes keep their exact shape');
 assert.ok(errorTypes('steel-structures').includes('排水條件'));assert.ok(!errorTypes(topic).includes('排水條件'));
});

test('the coaching contract lists every column and its queries run',async()=>{
 const doc=readFileSync(new URL('../docs/coach-data-contract.md',import.meta.url),'utf8'),db=sqliteD1();
 for(const sql of D1_SCHEMA_STATEMENTS)await db.DB.prepare(sql).all();
 for(const {name} of db.rows('SELECT name FROM pragma_table_info(?)','learning_attempts'))if(!['created_at','updated_at'].includes(name))assert.ok(doc.includes('`'+name+'`'),name);
 for(const type of errorTypes('soil-foundations').slice(1))assert.ok(doc.includes(type),type);
 const queries=[...doc.matchAll(/```sql\r?\n([\s\S]+?)```/g)].map(m=>m[1]);
 assert.equal(queries.length,5);
 for(const sql of queries)assert.deepEqual(db.rows(sql),[]);
 assert.ok(doc.includes('schema_version = '+ATTEMPT_VERSION));
});
