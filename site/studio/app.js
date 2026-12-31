import {practiceCourse} from './applied-practice.js?v=0.73.0';
import {barReference,relatedFormulas,formulaReview} from './formula-review.js?v=0.73.0';
import {hasWorkContent} from './state.js?v=0.73.0';
import {columnReference} from './column-reference.js?v=0.73.0';
import {resolveInitialStudioView,STUDIO_VIEWS} from './studio-views.js?v=0.73.0';
import {loadPapers,loadExamCases,loadPastPanel,loadCardParts,loadDesignSets,loadGuides,loadFormulaDiagrams,loadDailyDeck,loadMechanicsLab,loadCloudHistory} from './page-files.js?v=0.73.0';
import {correctionCatalog,correctionSet,submittedKeys,revisedQuestion,protectedWork,classicVersions} from './corrections.js?v=0.73.0';
import {mountCorrections} from './correction-view.js?v=0.73.0';
import {previousSteelDay} from '../steel-previous.js?v=0.73.0';
import {rcGradeDay,rcBarDay,rcDepthDay,rcStrengthDay,rcShearDay,rcCurrentDay,rcPreviousDay} from '../rc-units.js?v=0.73.0';
import {TOPICS,storageKey} from '../topics.js?v=0.73.0';
import {TOPIC_ID,SANDBOX,emptyState,validateState,safeSave,assess} from '../core.js?v=0.73.0';
import {DrawingEditor,renderAnswerDrawing} from '../drawing.js?v=0.73.0';
import {emptyWorkspace} from '../drawing-model.js?v=0.73.0';
import {lessonLayout} from '../drawing-layouts.js?v=0.73.0';
import {normalizeNotes,mergeNotes,notesMarkdown,reviewDate,pendingReview,setErrorType,errorTypeOf} from '../practice-notes.js?v=0.73.0';
import {errorTypes,UNSET_ERROR} from '../attempt-model.js?v=0.73.0';
import {readDeepLink,consumeLink,showLinkNotice,missingQuestion} from '../deep-link.js?v=0.73.0';
import {normalizePrefs,practiceBudget,PHASES,RANGES,dayStatus,nextLesson,needsReview,coachSummary} from '../learning-flow.js?v=0.73.0';
import {sessionKind} from '../session-phases.js?v=0.73.0';
import {prepareStudio,prepareWork,recordWarmup,reveal,freezeInitial,resumeCase,revealDiagnostic,staleExercise,useCurrentExercise} from './state.js?v=0.73.0';
import {formatValues,caseOptionLabel,dayVariantStats,filterLesson,filterRecord,warmupProgress,timerBudgetStatus,todayRotation,reviewDueState,initialStageForLesson} from './helpers.js?v=0.73.0';
import {lessonInsight,caseDifficulty,sortLessons} from './insights.js?v=0.73.0';
import {stepRow} from './step-row.js?v=0.73.0';
import {exampleSteps,workedSteps} from './worked-steps.js?v=0.73.0';
import {paperKey,latestYear} from './paper-format.js?v=0.73.0';
import {examIndex} from './exam-index.js?v=0.73.0';
import {examCoach} from './exam-coach.js?v=0.73.0';
import {mountSyncCard} from './sync-card.js?v=0.73.0';
import {noteSync} from './sync-record.js?v=0.73.0';
import {seismicTables} from './seismic-table.js?v=0.73.0';
import {focusStore,pendingParts,focusDays,snapshot,identity} from './focus-records.js?v=0.73.0';
import {bindPart,renderFocusHistory,renderFocusQueue} from './focus-progress.js?v=0.73.0';
import {focusCases,dayCase,studyAdvice} from './focus-bank.js?v=0.73.0';
import {rateText,summaryText} from './exam-statistics.js?v=0.73.0';
import {buildRadar} from './focus-radar.js?v=0.73.0';
import {mountPrimer,stepList,retryList,openLab} from './coach.js?v=0.73.0';
import {readDiagram} from './read-diagram.js?v=0.73.0';
import {examLink} from './advanced-trends.js?v=0.73.0';
import {TREND_CASES,trendNumber} from './trends.js?v=0.73.0';
import {formulaNode,plainFormulaNotation,setFormulaText} from './formula-notation.js?v=0.73.0';
import {allFormulaCards,RC_CODE_DIFFS} from './formulas.js?v=0.73.0';
import {cardId,localDay,cardStatus,statusLabel,matchesMemoryFilter,memoryMarkdown,normalizeMemory,hasMemory} from './formula-memory.js?v=0.73.0';
import {mergeLocalBackup} from './local-backup.js?v=0.73.0';
import {mountFormulaDrill} from './formula-drill.js?v=0.73.0';
import {problemDiagram} from './diagram.js?v=0.73.0';
import {rcLegacyDay} from '../rc-units.js?v=0.73.0';
import {steelLegacyDay} from '../steel-units.js?v=0.73.0';
// Subjects whose current cases use Taiwan gravity units also display the preserved SI source lesson in those units.
const legacyDay={'reinforced-concrete':rcLegacyDay,'steel-structures':steelLegacyDay}[TOPIC_ID];
const $=id=>document.getElementById(id),node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
const key=storageKey(TOPIC_ID,SANDBOX),notesKey='learning-lab:'+(SANDBOX?'sandbox:':'')+TOPIC_ID+':practice-notes:v1';
const now=()=>new Date().toISOString(),clone=structuredClone;
// Filled in once their files arrive. See page-files.js.
let examCases=[],parts=null,designs=null;
let state=emptyState(TOPIC_ID),expected=null,writable=true,raw=null,day=1,course,editor,cloud,dailyDeck=null,mechanicsLab=null,mechanicsLabLoading=null,tick=null,delay=null,currentView='daily',routeFilter='all',routeSort='day',historyFilter='all',formulaFilter='all',formulaMemoryFilter='all',formulaMasked=false;
const prefsKey='learning-lab:'+(SANDBOX?'sandbox:':'')+'preferences:v1';let prefs=normalizePrefs();try{prefs=normalizePrefs(JSON.parse(localStorage.getItem(prefsKey)||'null'));}catch{}
function loadNotes(){try{return normalizeNotes(JSON.parse(localStorage.getItem(notesKey)||'null'));}catch{return normalizeNotes();}}
function saveNotes(n){try{localStorage.setItem(notesKey,JSON.stringify(normalizeNotes(n)));cloud?.changed();return true;}catch{status('重練排程尚未存入瀏覽器，請稍後再試或先匯出備份。',true);return false;}}
function updateReviewButton(){const btn=$('schedule-review');if(!btn)return;const p=pendingReview(loadNotes(),state,day);btn.textContent=p?`已排重練（${p.due}）`:'排入 +2 日重練';btn.disabled=!!p;}
function renderRotationBar(){const rot=todayRotation(),pName=TOPICS[rot.primary].name,sName=TOPICS[rot.secondary].name;$('rotation-text').textContent=`${rot.weekday}建議輪讀（模式 B）：${pName} 30 分 ＋ ${sName} 30 分（忙碌日最低保底 15 分）`;const other=TOPIC_ID===rot.primary?rot.secondary:rot.primary;$('rotation-switch').textContent=`切換至 ${TOPICS[other].name} →`;$('rotation-switch').onclick=()=>{if(!pauseForChange())return;location.href='?topic='+other+'&view=practice'+(SANDBOX?'&sandbox=1':'');};}
const readingButtons=document.querySelectorAll('#font-size, #formula-font-size');
function applyPrefs(){document.body.classList.toggle('large-reading',prefs.largeText);for(const button of readingButtons)button.setAttribute('aria-pressed',String(prefs.largeText));const closed=prefs.reviewMode==='advanced';$('start-closed-book').setAttribute('aria-pressed',String(closed));$('start-closed-book').textContent=closed?'預設閉卷起手（已開啟）':'預設暖身起手（點擊改閉卷）';$('duration').value=String(prefs.minutes);const b={30:[5,20,5],45:[5,30,10],60:[10,40,10]}[prefs.minutes];$('budget-note').textContent=course&&sessionKind(day,TOPIC_ID)!=='ordinary'?'本課保留原週測／整合演練節奏：'+practiceBudget(prefs.minutes,day,TOPIC_ID).text+'。暖身可於核對後補練。':`本次建議：暖身 ${b[0]} 分鐘 → 完整作答 ${b[1]} 分鐘 → 錯因或變式 ${b[2]} 分鐘。${closed?'目前採閉卷優先，暖身可按需切換。':'可隨時切換直接閉卷。'}`;}
function storePrefs(){try{const latest=normalizePrefs(JSON.parse(localStorage.getItem(prefsKey)||'null'));localStorage.setItem(prefsKey,JSON.stringify({...latest,minutes:prefs.minutes,largeText:prefs.largeText,reviewMode:prefs.reviewMode}));}catch{status('閱讀設定本次仍適用，尚未存入瀏覽器。',true);}}
const blank=()=>({activeMs:0,reasoning:'',explanation:'',mistake:'',values:{},hint:0,errorType:'未判定',startedAt:'',updatedAt:now()});
function status(text,bad=false){$('save-status').textContent=text;$('save-status').classList.toggle('warning',bad);}
try{expected=localStorage.getItem(key);if(expected)state=validateState(JSON.parse(expected),TOPIC_ID);}catch(e){writable=false;raw=expected;$('export-raw').hidden=!raw;status('原有資料未能讀取，已停止覆寫；請先在備份頁下載原檔。',true);}
const lesson=()=>course.lessons[day-1];
// Revision 4 steel cases sit beside the exam-unit lesson; older snapshots keep the wording they were written against.
function originalLesson(){
 const c=exercise(),l=lesson();
 if(l.examOriginal&&c.contentRevision>=4)return c.revisedOriginal?l.examOriginal:previousSteelDay(l.examOriginal);
 if(c.revisedOriginal&&TOPIC_ID==='reinforced-concrete')return c.torsionReview?rcCurrentDay(l.original):c.shearReview?rcShearDay(l.original):c.strengthReview?rcStrengthDay(l.original):c.beamLayout?rcDepthDay(l.original):c.barSchedule?rcBarDay(l.original):c.barGradeSet?rcGradeDay(l.original):rcPreviousDay(l.original);
 return legacyDay&&c.unitSystem==='taiwan-gravity'?legacyDay(l.original):l.original;
}
const draft=()=>state.drafts[day]??=blank();
function exercise(){const s=prepareStudio(draft(),lesson(),TOPIC_ID);return s.workspaces[s.selected]?.snapshot??lesson().cases.find(c=>c.id===s.selected)??lesson().cases[0];}
function work(){const c=exercise(),s=draft().studio;return prepareWork(s,c,emptyWorkspace(TOPIC_ID==='structural-analysis'&&c.drawing.kind==='beam'?'beam-full':lessonLayout(TOPIC_ID,day)));}
function persist(){if(!writable){status('未覆寫原有資料；請匯出目前作答及原始未讀取資料。',true);return false;}try{expected=safeSave(localStorage,state,expected);cloud?.changed();status('草稿已存於本瀏覽器 · '+new Date().toLocaleTimeString('zh-TW'));return true;}catch(e){writable=false;status(e.message+' 請立即匯出目前資料。',true);return false;}}
function bankTime(){if(tick!==null){const time=performance.now(),spent=Math.max(0,time-tick);work().activeMs+=spent;draft().activeMs+=spent;tick=time;}}
function capture(){if(!course||!editor)return;bankTime();const w=work();for(const id of ['reasoning','explanation','diagnostic'])w[id]=$(id).value;w.values=Object.fromEntries([...document.querySelectorAll('[data-field]')].map(e=>[e.dataset.field,e.value]));w.drawing=editor.get();const confidence=Number($('confidence').value);if(confidence)w.confidence=confidence;else delete w.confidence;draft().updatedAt=now();}
// Confidence is stated before the check, so both controls close together.
function lockSubmit(locked){$('submit-answer').disabled=$('confidence').disabled=locked;}
function flush(){if(delay){clearTimeout(delay);delay=null;}capture();return persist();}
function queue(){capture();delete work().submittedId;if(delay)clearTimeout(delay);delay=setTimeout(()=>{delay=null;persist();},350);lockSubmit(false);$('new-attempt').hidden=true;$('goto-reflect').hidden=true;$('after-check').hidden=true;for(const badge of document.querySelectorAll('#answer-fields .field-check'))badge.remove();refreshCaseOptions();}
function clock(){const ms=work().activeMs+(tick===null?0:Math.max(0,performance.now()-tick)),sec=Math.floor(ms/1000);$('timer').textContent=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');const budget=timerBudgetStatus(ms,prefs.minutes);document.querySelector('.timer-box')?.classList.toggle('is-over',budget.over);$('timer-note').textContent=tick!==null||ms>0?budget.text:'離開分頁自動暫停';if(tick===null)$('timer-toggle').textContent=ms>0?'繼續計時':'開始計時';}
function refreshCaseOptions(){if(!course)return;const selected=draft().studio?.selected;for(const option of $('case').options){const item=lesson().cases.find(c=>c.id===option.value);if(item)option.textContent=caseOptionLabel(item,draft(),state.records);}if(selected)$('case').value=selected;}
function startLab(l,condition=false){
 pause();
 openLab($('practice-lab'),l,trendForm,condition);
}
$('open-lab').onclick=()=>startLab(lesson(),!!exercise().condition);
function retryButton(l,condition,label){
 const button=node('button',label,'secondary');
 button.type='button';button.onclick=()=>startLab(l,condition);return button;
}
function renderRetryQueue(){
 const root=$('retry-queue'),items=retryList(state.records).slice(0,3);
 root.hidden=!items.length;
 root.replaceChildren();
 if(items.length)root.append(node('h3','依各課最近一次作答，換題再練'));
 for(const item of items){
  const l=course.lessons[item.day-1],row=node('div');
  const reason=item.wrong.length?'再核對'+item.wrong.join('、'):'上次看過列式或解答，試著閉卷做';
  row.append(retryButton(l,item.condition,'D'+String(l.day).padStart(2,'0')+' · '+l.focus),node('span',reason));
  root.append(row);
 }
 renderFocusQueue(root,focusLog.book(),node,resumeFocus,showFocusHistory);
}
function recordHint(level){
 const w=work();if(w.submittedId||level<=w.hint)return;
 capture();
 if(Object.values(w.values).some(v=>v.trim()))freezeInitial(w);
 w.hint=level;if(level===3)w.answerViewed=true;
 $('assistance-note').textContent='已使用分步協助 '+level+'，正式作答需另行提交。';
 persist();refreshCaseOptions();
}
function showFieldChecks(checks){if(!Array.isArray(checks))return;
 const wrong=checks.filter(c=>!c.ok),box=$('after-check');
 box.hidden=!wrong.length;
 box.replaceChildren(node('p','下一題先檢查'+wrong.map(f=>f.label).join('、')+'。'),retryButton(lesson(),!!exercise().condition,'保留原稿，練同型變題'));
 const inputs=[...document.querySelectorAll('#answer-fields input[data-field]')];for(const [i,input]of inputs.entries()){const label=input.closest('label');if(!label)continue;label.querySelector('.field-check')?.remove();const chk=checks[i];if(!chk)continue;label.append(node('span',chk.ok?'符合':'需訂正','field-check '+(chk.ok?'is-ok':'is-bad')));}}
function pause(){if(!course||!editor)return;if(tick!==null){const spent=Math.max(0,performance.now()-tick);work().activeMs+=spent;draft().activeMs+=spent;tick=null;$('timer-toggle').textContent='繼續計時';flush();}clock();}
function pauseForChange(){pause();return flush();}
function stage(name,save=true){if(!course||!editor||!['warmup','solve','reflect'].includes(name))return;if(save)capture();draft().studio.stage=name;for(const s of ['warmup','solve','reflect'])$(s+'-panel').hidden=s!==name;for(const b of document.querySelectorAll('[data-stage]')){if(b.dataset.stage===name)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');}$('assistance-note').textContent=work().hint?'本組最高協助：'+work().hint+'；首次作答與草稿保留。':'本次尚未開啟參考；可先閉卷完成。';if(name==='solve')editor?.paint();if(save)persist();}
let correctionGroups=[],renderCorrections;
function readTopicState(id){
 if(id===TOPIC_ID)return raw?null:state;
 try{
  const saved=localStorage.getItem(storageKey(id,SANDBOX));
  return saved?validateState(JSON.parse(saved),id):emptyState(id);
 }catch{return null;}
}
function readTopicNotes(id){
 if(id===TOPIC_ID)return loadNotes();
 try{
  const k='learning-lab:'+(SANDBOX?'sandbox:':'')+id+':practice-notes:v1';
  return normalizeNotes(JSON.parse(localStorage.getItem(k)||'null'));
 }catch{return normalizeNotes();}
}
async function topicChange(target,extra={}){
 if(!pauseForChange())return;
 const nextView=extra.view??(currentView==='daily'?'practice':currentView);
 if(target===TOPIC_ID){
  if(extra.day)switchDay(Number(extra.day),{resume:!!extra.resume});
  if(nextView==='history'&&extra.filter==='review')return showFocusHistory('review');
  if(nextView==='trends'&&extra.set==='focus')return showFocusSet();
  view(nextView);
  if(nextView==='formulas'&&extra.card){
   const answer=$('formula-answer-'+extra.card);
   if(answer){
    const det=answer.querySelector('details');
    if(det)det.open=true;
    requestAnimationFrame(()=>answer.closest('article')?.scrollIntoView({block:'start'}));
   }
  }
  return;
 }
 const q=new URLSearchParams({topic:target});
 if(SANDBOX)q.set('sandbox','1');
 if(nextView&&nextView!=='daily')q.set('view',nextView);
 if(extra.day)q.set('day',String(extra.day));
 if(extra.resume)q.set('resume','1');
 if(extra.retry)q.set('retry',extra.retry);
 if(extra.card)q.set('card',String(extra.card));
 if(nextView==='trends'&&(extra.set||$('trend-mode').value))q.set('set',extra.set||$('trend-mode').value);
 const filter=extra.filter??historyFilter;
 if(nextView==='history'&&['focus','review'].includes(filter))q.set('filter',filter);
 if(nextView==='corrections'){
  for(const filter of $('revision-board').querySelectorAll('[data-filter][aria-pressed=true]')){
   if(filter.dataset.filter!=='all')q.append('filter',filter.dataset.filter);
  }
 }
 await cloud?.flushFocus?.();
 location.href='?'+q;
}
function correctionLink(root,id,recordId,label='查看修正'){
 if(!correctionGroups.some(g=>g.keys.includes(id)))return;
 const b=node('button',label,'secondary rev-link');
 b.type='button';
 b.onclick=()=>view('corrections',{id,recordId});
 root.append(b);
}
async function retryCorrection(group,item,record){
 if(!pauseForChange())return;
 if(group.kind==='check')return retryCheck(group,item,record);
 if(!group.day){
  $('retry-content').replaceChildren();
  if(!await openSet(group.kind))return;
  const card=$(item.id);
  if(!card)return;
  if([...card.querySelectorAll('input')].some(input=>input.value.trim())){
   // A separate copy leaves unsaved trend calculations in the current tab intact.
   const modal=$('revision-retry');
   const bank=group.kind==='warmup'?TREND_CASES[TOPIC_ID]:examCases;
   const copy=trendCard(item,bank.indexOf(item),bank.length);
   copy.removeAttribute('id');
   copy.querySelector('.rev-link')?.remove();
   for(const b of copy.querySelectorAll('button'))if(b.textContent.startsWith('前往關聯課次'))b.remove();
   $('retry-content').replaceChildren(node('p','原頁試算已保留。這份練習只供核對，關閉後不留紀錄。','rev-note'),copy);
   modal.showModal();modal.scrollTop=0;
   return;
  }
  for(const d of card.querySelectorAll('details'))d.open=false;
  card.querySelector('h2').focus({preventScroll:true});
  card.scrollIntoView({block:'start'});
  return;
 }
 const studio=state.drafts[group.day]?.studio;
 const previous=studio?.workspaces[item.id];
 if(group.kind==='classic'||protectedWork(previous,state.records)){
  openSeparateRetry(group,item);
  return;
 }
 // Only clear an empty workspace or a previously archived and unchanged submission.
 if(previous)delete studio.workspaces[item.id];
 loadDay(group.day,{caseId:item.id});
 try{sessionStorage.setItem('studio-day:'+TOPIC_ID,String(group.day));}catch{}
 view('practice');stage('solve');
 $('case-title').scrollIntoView({block:'start'});
}

// Load the original practice engine only when a supplementary question is requested.
async function retryCheck(group,item,record){
 const modal=$('revision-retry'),box=$('retry-content'),loading=node('p','載入原版小題…');
 box.replaceChildren(loading);modal.showModal();
 try{
  const [{createPractice,selectQuestion},{renderGradedPractice}]=await Promise.all([
   import('../graded-practice.js?v=0.73.0'),import('../graded-ui.js?v=0.73.0')
  ]);
  const question=await revisedQuestion(group,item,record);
  if(!modal.open||!loading.isConnected)return;
  const practice=createPractice('A',{topic:TOPIC_ID,day:group.day});
  if(!selectQuestion([question],practice,{level:question.level}))throw Error('無法選取指定小題');
  const content=node('div'),note=node('p','核對後另存一筆新作答，未提交的原稿會保留。','rev-note');
  box.replaceChildren(node('h2',item.type),note,content);
  function draw(){
   renderGradedPractice(content,{practice,questions:[question],singleRetry:true,day:group.day,allowed:true,activeMs:()=>0,onChange:()=>{},onRender:draw});
   if(!practice.checked)return;
   const result=practice.attempts.at(-1).result;
   const assessment={text:item.type+(result.correct?' · 核對正確':' · 需訂正'),checks:[],total:1,correct:Number(result.correct),status:'submitted'};
   const copy={...blank(),id:crypto.randomUUID(),day:group.day,startedAt:practice.createdAt,submittedAt:now(),progressive:clone(practice),hint:practice.assistance,assessment,correctionSet};
   note.textContent=saveSeparateRetry(copy,item,modal);
  }
  draw();modal.scrollTop=0;
 }catch(e){if(loading.isConnected)box.replaceChildren(node('p','原版小題無法載入，請重新整理。'+e.message));else throw e;}
}
function saveSeparateRetry(record,item,modal){
 if(!record.studio){
  record.curriculumVersion=classicVersions[TOPIC_ID];
  if(TOPIC_ID==='reinforced-concrete')record.rcUnitSystem='kgf-tf-v8';
  if(TOPIC_ID==='steel-structures')record.steelUnitSystem='exam-cm-v3';
 }
 state.records.push(record);
 if(!persist()){
  state.records.pop();
  return '未儲存。請保留輸入內容，檢查儲存空間或其他分頁。';
 }
 refreshCaseOptions();cloud?.submitted();
 $('course-count').textContent=new Set(state.records.map(r=>r.day)).size+' / 30 課有演練紀錄';
 modal.onclose=()=>{
  modal.onclose=null;
  if(currentView==='history')renderHistory();
  else renderCorrections({id:item.id,recordId:record.id});
 };
 return '已另存重練紀錄，原稿已保留。';
}

// Short exercises and copies made alongside unfinished drafts use the same field grader.
// No draft, earlier submission, elapsed time or cloud state is changed on opening.
function openSeparateRetry(group,item){
 const modal=$('revision-retry'),content=$('retry-content');
 const classic=group.kind==='classic';
 const note=classic?'另存一筆原版短題紀錄，保留原有草稿。':'這一組有未提交的內容。以下是獨立的新題，原草稿會保留。';
 content.replaceChildren(node('p',group.label,'eyebrow'),node('h2',group.title),node('p',note+' 未計時，關閉前請先提交。','rev-note'),node('p',classic?item.problem:item.prompt,'preserve-lines'));
 if(!classic)content.append(readDiagram(problemDiagram(item),item));
 const reasoning=node('textarea');
 reasoning.maxLength=12000;reasoning.rows=3;
 const label=node('label','我的推導（選填）');
 label.append(reasoning);content.append(label);
 const form=trendForm(item,(values,assessment)=>{
  const at=now(),record={...blank(),id:crypto.randomUUID(),day:group.day,values,reasoning:reasoning.value,startedAt:at,updatedAt:at,submittedAt:at,assessment,correctionSet};
  if(!classic){
   const s={version:1,selected:item.id,stage:'reflect',workspaces:{}};
   const w=prepareWork(s,item,emptyWorkspace(lessonLayout(TOPIC_ID,group.day)));
   Object.assign(w,{values,reasoning:reasoning.value});freezeInitial(w);
   record.studio=s;record.drawing=w.drawing;
   record.curriculumVersion='studio-content-'+(item.contentRevision??1);
  }
  const message=saveSeparateRetry(record,item,modal);
  if(!writable)return message;
  reasoning.readOnly=true;
  for(const input of form.querySelectorAll('input'))input.readOnly=true;
  for(const b of form.querySelectorAll('button'))b.disabled=true;
  const feedback=node('div',undefined,'rev-feedback');
  for(const f of item.fields)feedback.append(node('p',f.label+'　'+Number(f.value.toPrecision(8))+' '+(f.unit==='ratio'?'':f.unit)));
  for(const step of item.steps??item.guide?.worked??[])feedback.append(node('p',step));
  content.append(feedback);
  return message;
 });
 content.append(form);
 modal.showModal();
 modal.scrollTop=0;
}
function renderLab(){
 if(mechanicsLab)return;
 if(!mechanicsLabLoading){
  $('mechanics-lab-root').replaceChildren(node('p','正在載入結構力學互動參數實驗室…','muted'));
  mechanicsLabLoading=loadMechanicsLab().then(({mountMechanicsLab})=>{
   mechanicsLab=mountMechanicsLab($('mechanics-lab-root'),{
    topicId:TOPIC_ID,
    onNavigate:({topic,...target})=>target.question?openOriginal({topic,id:target.question,year:target.year}):topicChange(topic,target)
   });
  }).catch(err=>{
   mechanicsLabLoading=null;
   console.error(err);
   $('mechanics-lab-root').replaceChildren(node('p','互動參數實驗室暫時無法載入，請確認網路後重新整理。','muted'));
  });
 }
 return mechanicsLabLoading;
}
function view(name,focus){if(!STUDIO_VIEWS.includes(name))return;if(course&&editor&&!pauseForChange()&&name!=='backup'&&name!=='corrections'&&name!=='daily'&&name!=='lab')return;
 currentView=name;for(const e of document.querySelectorAll('.view'))e.hidden=e.id!==name;for(const b of document.querySelectorAll('[data-view]')){if(b.dataset.view===name)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}if(name==='daily'){dailyDeck?.refresh();refreshDaily();}if(name==='lab')renderLab();if(name==='practice'&&draft().studio?.stage==='solve')editor?.paint();if(name==='corrections')renderCorrections(focus);if(name==='route')renderRoute();const ready=name==='trends'?renderTrends(focus):undefined;if(name==='formulas')renderFormulas();if(name==='history')renderHistory();window.scrollTo({top:0,behavior:'instant'});return ready;}
// Resolves to false when the reader has moved to another page or set while the questions were loading.
async function openSet(key){
 await view('trends',key);
 return currentView==='trends'&&$('trend-mode').value===key;
}
function shuffled(options,seed){let n=[...seed].reduce((v,c)=>(Math.imul(v,31)+c.charCodeAt(0))>>>0,7);const a=[...options];for(let i=a.length-1;i>0;i--){n=(Math.imul(n,1664525)+1013904223)>>>0;const j=n%(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
function updateWarmupProgress(){const p=warmupProgress(lesson().warmups,work().warmups);$('warmup-progress').textContent=`已完成 ${p.done} / ${p.total} 題`;}
function signedField(label,input,name){
 const pair=node('div',undefined,'signed-value'),sign=node('button','±','secondary');
 sign.type='button';sign.setAttribute('aria-label','切換'+name+'正負號');
 sign.onclick=()=>{
  const raw=input.value.trim();
  input.value=/^[-−－]/.test(raw)?raw.slice(1):'-'+raw.replace(/^\+/,'');
  input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();
 };
 pair.append(label,sign);
 return pair;
}
function warmups(){const root=$('warmups');root.replaceChildren();updateWarmupProgress();for(const [i,q]of lesson().warmups.entries()){
 const group=node('fieldset',undefined,'warm-question');group.append(node('legend',(i+1)+'. '+q.prompt));const choices=node('div',undefined,'warm-options');
 const input=node('input');
 if(q.numeric){
  input.type='text';input.inputMode='decimal';input.maxLength=60;
  input.setAttribute('aria-label',q.numeric.label);
  input.placeholder=q.numeric.integer?'輸入整數':'輸入數值，容許誤差 1%';
  choices.append(signedField(input,input,q.numeric.label));
 }else for(const choice of shuffled(q.options,TOPIC_ID+day+q.id)){const label=node('label'),radio=node('input');radio.type='radio';radio.name='warm-'+q.id;radio.value=choice;label.append(radio,node('span',choice));choices.append(label);}group.append(choices);
 const feedback=node('div',undefined,'warm-feedback'),button=node('button','提交暖身並核對');button.type='button';
 const renderAttempt=()=>{const a=[...work().warmups].reverse().find(a=>a.id===q.id);if(a){
  feedback.textContent=(a.correct?'本次核對符合。':'本次需訂正。')+(q.numeric?' 你的作答為 '+a.choice+'。\n':'')+' '+q.explanation+' 首答與後續紀錄均保留。';
  for(const [idx,c] of (q.examples??[]).entries()){
   const details=node('details',undefined,'worked-example'),list=node('ol');
   list.append(...exampleSteps(c).map(s=>stepRow(s,node)));
   details.append(node('summary',(idx?'變更':'原況')+' · 逐步推導'),list);
   feedback.append(details);
   stepList(list);
  }
  if(q.example){
   const list=node('ol');
   list.append(...workedSteps(q.example).map(line=>stepRow(line,node)));
   feedback.append(list);
   stepList(list);
  }
  const item=q.figure??(q.id==='condition'?lesson().cases.find(c=>c.condition):null);
  if(item)feedback.append(readDiagram(problemDiagram(item),item));
 }};renderAttempt();
 button.onclick=()=>{const choice=q.numeric?trendNumber(input.value):group.querySelector('input:checked')?.value;if(!q.numeric&&!choice){feedback.textContent='請先選擇答案；沒有預選項。';return;}try{capture();recordWarmup(work(),q,choice,now());delete work().submittedId;lockSubmit(false);$('new-attempt').hidden=true;$('goto-reflect').hidden=true;persist();renderAttempt();updateWarmupProgress();refreshCaseOptions();$('assistance-note').textContent='本組已使用暖身協助；完整作答仍保留原始推導。';}catch(e){feedback.textContent=e.message;}};
 group.append(button,feedback);root.append(group);
}}
function sourceLinks(){
 const root=$('original-sources');root.replaceChildren();
 root.append(node('p','本科歷屆原卷可對照推導與作圖要求。練習題為自編，數值及計算條件以本題為準。'));
 for(const year of [114,113,112]){
  const a=node('a',year+' 年原卷 ↗');
  a.href=examLink(TOPIC_ID,year);a.target='_blank';a.rel='noopener noreferrer';
  root.append(a,'　');
 }
 root.append(node('br'));
 const original=lesson().original;for(const item of original.sources??course.references??[]){const url=typeof item==='string'?item:item.url;if(!url||!/^https:\/\//.test(url))continue;const a=node('a',item.label||item.title||'原教材來源');a.href=url;a.target='_blank';a.rel='noopener';root.append(a,node('br'));}}
function renderCase(){const c=exercise(),w=work();$('confidence').value=String(w.confidence??'');renderRecordError();$('case-title').textContent=c.title;$('case-kind').textContent=c.type;$('case-prompt').textContent=c.prompt;const ins=lessonInsight(lesson()),cd=caseDifficulty(lesson(),c.index??0),bar=$('insight-bar');bar.replaceChildren();const tags=node('div',undefined,'insight-tags');tags.append(node('span',`${ins.category} · 105～115 年 ${ins.freq}/11 年`,'tier-pill is-'+ins.tier),node('span',`本組難度 ${cd.label}`,'diff-pill'));correctionLink(tags,c.id);bar.append(tags,node('p','請在紙上完成各步推導，輸入欄只核對獨立算出的關鍵量。','muted'));const current=lesson().cases.find(q=>q.id===c.id);$('old-case-notice').hidden=!staleExercise(w,current);$('use-latest-case').hidden=!staleExercise(w,current);$('problem-diagram').replaceChildren(readDiagram(problemDiagram(c),c));
 $('after-check').hidden=true;
 mountPrimer($('primer'),staleExercise(w,current)?null:c,recordHint);
 for(const target of ['practice-formulas','warmup-formulas']){
  const rows=staleExercise(w,current)?[c.steps[1+(c.condition?1:0)+(c.params.barCount?1:0)+(c.params.mainSize?1:0)]]:relatedFormulas(c);
  $(target).replaceChildren(formulaReview(c.title,rows,()=>recordHint(2),'複習相關公式（列式提示）'));
 }
 $('original-task').textContent=lesson().focus;$('original-problem').textContent=originalLesson().problem;$('scope-note').textContent=lesson().scope;sourceLinks();
 document.querySelector('.problem-paper').classList.remove('is-collapsed');$('question-toggle').textContent='收合題目';$('question-toggle').setAttribute('aria-expanded','true');
 $('answer-fields').replaceChildren();const fieldInputs=[];for(const f of c.fields){const label=node('label',f.label),input=node('input');input.type='text';input.inputMode='decimal';input.maxLength=100;input.dataset.field=f.id;input.setAttribute('aria-label',f.label+'（'+(f.unit||'無因次')+'）');input.value=w.values[f.id]??'';input.oninput=queue;label.append(node('small',f.unit||'無因次'),input);$('answer-fields').append(signedField(label,input,f.label));fieldInputs.push(input);}
 for(const [i,input]of fieldInputs.entries()){input.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();const nextEl=fieldInputs[i+1]??$('reasoning');nextEl.focus();}});}
 for(const id of ['reasoning','explanation','diagnostic'])$(id).value=w[id];editor.set(w.drawing,TOPIC_ID,day);$('solution').open=false;$('solution-steps').replaceChildren();$('plain-answer').textContent='';$('drawing-check').textContent='';$('deep-guide').replaceChildren();$('deep-guide').hidden=true;$('diagnostic-answer').open=false;$('diagnostic-explanation').textContent='';$('diagnostic-claim').textContent=lesson().diagnostic.claim;
 $('assistance-note').textContent=w.hint?'本組最高協助：'+w.hint+'；首次作答與草稿保留。':'目前未開參考；可先閉卷完成圖解及推導。';lockSubmit(!!w.submittedId);$('new-attempt').hidden=!w.submittedId;$('goto-reflect').hidden=!w.submittedId;$('schedule-review').hidden=!w.submittedId;if(w.submittedId)updateReviewButton();const submittedRec=w.submittedId?state.records.find(r=>r.id===w.submittedId):null;if(submittedRec?.assessment?.checks)showFieldChecks(submittedRec.assessment.checks);$('answer-result').textContent=w.submittedId?(submittedRec?submittedRec.assessment.text+'\n':'')+'本次原稿已提交並保留。修改後可另存訂正紀錄。':'';clock();refreshCaseOptions();
}
const focusLog=focusStore(TOPIC_ID,SANDBOX),focusForms=new Set();
const coach=examCoach({root:$('exam-plan'),log:focusLog,topic:TOPIC_ID,sandbox:SANDBOX,node,trendForm,openOriginal,
 navigate:(target,retry)=>topicChange(target,{view:'daily',retry})});
// The practice space never leaves this browser, so it has nothing to report.
const syncCard=SANDBOX?null:mountSyncCard($('sync-record'),{topics:TOPICS,node,readState:readTopicState,
 readBook:id=>(id===TOPIC_ID?focusLog:focusStore(id,false)).book(),
 openBackup:id=>topicChange(id,{view:'backup'})});
$('sync-record').hidden=SANDBOX;
function refreshDaily(){coach.refresh();syncCard?.refresh();}
$('show-plan').onclick=()=>{view('daily');coach.show();};
function resumeCard(){
 const drafts=focusLog.book().items.filter(row=>row.draft);
 const item=drafts.sort((a,b)=>b.draft.at-a.draft.at)[0];
 $('drive-continue').hidden=!item;
 if(!item)return;
 const q=item.question;
 const button=$('drive-resume');
 button.textContent='接續'+(q.day?' D'+String(q.day).padStart(2,'0')+' 加練':'趨勢特訓')+' · 第 '+q.part+' 小題';
 button.title=q.title;
 button.onclick=()=>resumeFocus(item);
}
focusLog.subscribe(resumeCard);
resumeCard();
function restoreFocus(){
 coach.restore();
 for(const part of focusForms)part.restore();
}
function refreshFocusViews(){
 resumeCard();
 restoreFocus();
 if(currentView==='history')renderHistory();
 if(currentView==='route')renderRoute();
 if(currentView==='daily'){dailyDeck?.refresh();refreshDaily();}
}
function showFocusHistory(filter){
 view('history');
 if(currentView==='history')document.querySelector('[data-history-filter="'+filter+'"]').click();
}
async function resumeFocus(item){
 const q=item.question;
 const current=q.day?dayCase(TOPIC_ID,q.day):focusCases(TOPIC_ID).find(t=>t.id===q.id);
 if(!current||identity(snapshot(current,q.part-1))!==identity(q)){
  status('本題已改版，舊題與作答保留在紀錄中，請另開新版練習。',true);
  return;
 }
 if(q.day){
  if(!await openDayFocus(q.day))return;
 }else if(!await openSet('focus'))return;
 const card=$(q.id);
 if(!card)return;
 const section=card.querySelectorAll('.exam-part')[q.part-1];
 for(const detail of card.querySelectorAll('details'))detail.open=false;
 const again=section.querySelector('.focus-again');
 if(!again.hidden)again.click();
 else{
  section.querySelector('[data-tfield]').focus({preventScroll:true});
  section.scrollIntoView({block:'start'});
 }
}
$('focus-mistakes').onclick=()=>showFocusHistory('review');
for(const b of document.querySelectorAll('[data-focus-open]'))b.onclick=()=>{
 view('backup');
 $('focus-sync-now').closest('article').scrollIntoView({block:'center'});
};
const notLoaded='題目尚未載入，請確認網路後再試一次。作答紀錄未受影響。';
const dayCards=new Map();
function showDayFocus(n){
 const panel=$('focus-day'),q=dayCase(TOPIC_ID,n);
 panel.open=false;
 $('focus-caption').textContent='D'+String(n).padStart(2,'0')+' 趨勢加練 · '+q.title;
 $('focus-question').replaceChildren();
 const waiting=()=>day===n&&panel.open&&!$('focus-question').childElementCount;
 panel.ontoggle=async()=>{
  if(!waiting())return;
  try{parts??=await loadCardParts();}catch{status(notLoaded,true);panel.open=false;return;}
  if(!waiting())return;
  if(!dayCards.has(n))dayCards.set(n,trendCard(q,n-1,30));
  $('focus-question').append(dayCards.get(n));
 };
}

const statSubject=$('stat-subject');
for(const [id,t] of Object.entries(TOPICS))statSubject.add(new Option(t.name,id));
statSubject.value=TOPIC_ID;
function renderStatistics(){
 const topic=statSubject.value;
 buildRadar($('exam-radar-list'),topic,examIndex[topic],openOriginal,node);
}
statSubject.onchange=renderStatistics;
async function openOriginal(q){
 if(q.topic!==TOPIC_ID){
  const url=new URL(location.href);
  url.search=new URLSearchParams({topic:q.topic,view:'trends',set:paperKey(q.year),question:q.id});
  if(SANDBOX)url.searchParams.set('sandbox','1');
  window.open(url.href,'_blank','noopener');
  return;
 }
 if(!await openSet(paperKey(q.year)))return;
 const picker=$('trend-jump');
 picker.value=q.id;
 picker.onchange();
}
$('show-radar').onclick=()=>{
 view('route');
 if(currentView!=='route')return;
 statSubject.value=TOPIC_ID;
 renderStatistics();
 const radar=$('exam-radar');
 radar.open=true;
 radar.querySelector('summary').focus({preventScroll:true});
 radar.scrollIntoView({block:'start'});
};
async function showFocusSet(){
 if(!await openSet('focus'))return;
 $('trend-mode').focus({preventScroll:true});
 $('trends').scrollIntoView({block:'start'});
}
$('show-focus').onclick=showFocusSet;

function loadDay(n,{resume=false,caseId}={}){day=n;
 showDayFocus(n);
 $('combined-link').hidden=TOPIC_ID!=='reinforced-concrete'||![1,2,6,7,8,14,18,22,26].includes(n);
 $('interaction-link').hidden=TOPIC_ID!=='reinforced-concrete'||![6,8,14,18,22,26].includes(n);
 const hadStudio=!!draft().studio,s=prepareStudio(draft(),lesson(),TOPIC_ID);if(caseId&&lesson().cases.some(c=>c.id===caseId))s.selected=caseId;
 else if(resume)s.selected=resumeCase(s);
 if(!hadStudio)s.stage=initialStageForLesson(sessionKind(day,TOPIC_ID)!=='ordinary',prefs.reviewMode);$('lesson').value=String(day);$('lesson-focus').textContent='D'+String(day).padStart(2,'0')+' · '+lesson().focus;$('case').replaceChildren();for(const c of lesson().cases){const o=node('option',caseOptionLabel(c,draft(),state.records));o.value=c.id;$('case').append(o);}$('case').value=s.selected;$('previous').disabled=day===1;$('next').disabled=day===30;work();warmups();renderCase();stage(s.stage,false);applyPrefs();$('course-count').textContent=new Set(state.records.map(r=>r.day)).size+' / 30 課有演練紀錄';persist();}
function switchDay(n,options){
 if(n<1||n>30||!pauseForChange()){$('lesson').value=String(day);return false;}
 loadDay(n,options);
 try{sessionStorage.setItem('studio-day:'+TOPIC_ID,String(n));}catch{}
 return true;
}
const stripNum=s=>String(s??'').replace(/^\s*\d+\.\s+/,'');
function renderDeepGuideBlock(container,{visualForModel,renderVisualSvg},guide,model,item){
 container.replaceChildren();
 const specific=item.model?problemDiagram(item,true):parts.trendDiagram(item);
 container.hidden=!guide&&!specific;
 if(specific){
  const figure=node('figure',undefined,'case-figure');
  figure.append(readDiagram(specific,item),node('figcaption','本題條件與解題示意圖（非按比例）'));
  container.append(figure);
 }
 if(item.columnEnd)container.append(columnReference(item));
 if(!guide)return;
 container.append(node('h3','本題深度教學'));
 // Only the last two trend questions per subject have their own authored visual.
 const vis=visualForModel(model);
 if(!specific&&vis){const fig=node('figure',undefined,'guide-figure');fig.append(readDiagram(renderVisualSvg(vis),item));if(vis.notes){const notes=node('div',undefined,'trend-hints'),list=node('ul');for(const note of vis.notes)list.append(node('li',note));notes.append(node('strong','讀圖重點'),list);fig.append(notes);fig.classList.add('trend-figure');}fig.append(node('figcaption',vis.title));container.append(fig);}
 if(vis?.coeffs?.length&& !['truss','truss-displacement','joint','steel-capacity','rc-shear','torsion','stability','newmark','capacity','bridge','phase','compaction'].includes(model)){container.append(node('h4','白話係數與名詞速查'));const wrap=node('div',undefined,'coeff-wrap'),tbl=node('table',undefined,'coeff-table'),thead=node('thead'),hr=node('tr');for(const h of ['符號／係數','最白話意思','考場常見值／提醒'])hr.append(node('th',h));thead.append(hr);const tbody=node('tbody');for(const [sym,mean,tip]of vis.coeffs){const tr=node('tr');tr.append(node('td',sym,'coeff-sym'),node('td',mean),node('td',tip));tbody.append(tr);}tbl.append(thead,tbody);wrap.append(tbl);container.append(wrap);}
 container.append(node('h4','物理機制與觀念核心'),node('p',guide.concept),node('h4','考場標準拆題 SOP'));const sop=node('ol');for(const s of guide.workflow)sop.append(node('li',stripNum(s)));container.append(sop,node('h4','考場自檢核對點'));const chk=node('ul');for(const c of guide.checkpoints)chk.append(node('li',stripNum(c)));container.append(chk,node('h4','常見變題延伸與破題關鍵'),node('p',guide.extensions));}
function statusClass(label){return label==='有草稿'?'is-draft':label==='待重練'?'is-review':label==='已提交'?'is-done':'is-todo';}
async function openDayFocus(d){
 if(!switchDay(d))return false;
 view('practice');
 if(currentView!=='practice')return false;
 $('focus-day').open=true;
 await $('focus-day').ontoggle();
 if(day!==d||currentView!=='practice'||!$('focus-question').childElementCount)return false;
 $('focus-caption').focus({preventScroll:true});
 $('focus-day').scrollIntoView({block:'start'});
 return true;
}
function focusButton(d){
 const button=node('button','趨勢加練 · '+dayCase(TOPIC_ID,d).title,'secondary route-focus');
 button.type='button';
 button.onclick=()=>openDayFocus(d);
 return button;
}
function renderRouteItem(l,notes,focus={}){const info=dayStatus(state,l.day,notes),vs=dayVariantStats(state,l.day),pend=info.planned,due=reviewDueState(pend),ins=lessonInsight(l);const row=node('article',undefined,'route-item paper'),body=node('div'),title=node('h3',l.focus);title.append(node('span',info.label,'status-pill '+statusClass(info.label)),node('span',`${ins.category} · ${ins.freq}/11 年`,'tier-pill is-'+ins.tier),node('span',ins.diffLabel,'diff-pill'));if(focus.review)title.append(node('span','加練待重練','status-pill is-review'));if(focus.draft)title.append(node('span','加練草稿','status-pill is-draft'));if(due==='due')title.append(node('span',`到期重練（${pend.due}）`,'status-pill is-due'));else if(due==='scheduled')title.append(node('span',`排定重練（${pend.due}）`,'status-pill is-draft'));const meta=`5 組完整題 · 已提交 ${vs.submittedCases}/5 組${vs.draftCases?' · '+vs.draftCases+' 組草稿':''} · 3 題暖身`;body.append(title,node('p',meta),focusButton(l.day));for(const g of correctionGroups.filter(g=>g.day===l.day))correctionLink(body,g.keys[0],undefined,g.kind==='studio'?'題組修正':g.kind==='check'?'小題修正':'短題修正');const b=node('button',info.draft?'接續草稿':due==='due'||info.review?'重練弱項':info.count?'再練一次':'開始練習','secondary');b.onclick=()=>{if(switchDay(l.day,{resume:true,caseId:!info.draft&&info.review?info.latest?.studio?.selected:undefined}))view('practice');};row.append(node('span','D'+String(l.day).padStart(2,'0'),'day-index'),body,b);return row;}
function renderRoute(){renderRetryQueue();const progress=focusDays(focusLog.book());const q=$('route-search').value;const root=$('route-list'),notes=loadNotes();root.replaceChildren();renderStatistics();const suggestion=nextLesson(state);$('route-next').textContent=`接續建議：D${String(suggestion.day).padStart(2,'0')}（${suggestion.reason}）→`;let count=0;if(routeSort==='day'){const phaseNames=PHASES[TOPIC_ID]??[];for(const [pi,[start,end]]of RANGES.entries()){const matched=course.lessons.filter(l=>l.day>=start&&l.day<=end&&filterLesson(state,l,q,routeFilter,notes,progress.get(l.day)));if(!matched.length)continue;root.append(node('h2',`階段 ${pi+1}｜${phaseNames[pi]??''}（D${String(start).padStart(2,'0')}～D${String(end).padStart(2,'0')}）`,'route-phase-heading'));for(const l of matched){count++;root.append(renderRouteItem(l,notes,progress.get(l.day)));}}}else{const ranked=sortLessons(course.lessons.filter(l=>filterLesson(state,l,q,routeFilter,notes,progress.get(l.day))),routeSort);const label=routeSort==='freq-desc'?'常考熱度排行（105～115 年出現年度由高至低）':routeSort==='diff-desc'?'難易度排行（由高至低·魔王榜）':'難易度排行（由低至高·打底榜）';if(ranked.length)root.append(node('h2',label,'route-phase-heading'));for(const l of ranked){count++;root.append(renderRouteItem(l,notes,progress.get(l.day)));}}if(!count)root.append(node('p','目前篩選條件下無符合課次；可切換篩選或清空搜尋。','muted'));$('route-summary').textContent=`顯示 ${count} / 30 課 · 已提交 ${new Set(state.records.map(r=>r.day)).size} 課 · 本科 150 組完整題。課次依實際練習推進。`;}
for(const set of ['past','interaction','combined'])$(set+'-link').onclick=async()=>{
 if(await openSet(set==='past'?paperKey(latestYear):set))$('trend-mode').focus({preventScroll:true});
};
function renderTrends(first){
 const root=$('trends-list'),picker=$('trend-jump'),mode=$('trend-mode');
 if(mode.onchange){
  if(first&&mode.value!==first){mode.value=first;return mode.onchange();}
  return root.dataset.set===mode.value?undefined:mode.onchange();
 }
 // Each set is fetched when it is first chosen, so opening one paper does not load the other subjects or the design sets.
 const card=async bank=>{parts??=await loadCardParts();return bank();};
 const design=name=>async()=>{designs??=await loadDesignSets();return card(()=>designs[name]);};
 const banks={focus:()=>card(()=>focusCases(TOPIC_ID)),exam:()=>card(()=>examCases),warmup:()=>card(()=>TREND_CASES[TOPIC_ID]),challenge:()=>card(()=>parts.EXTRA_CASES[TOPIC_ID])};
 if(TOPIC_ID==='structural-analysis'){
  banks.settlement=()=>loadPapers(TOPIC_ID).then(m=>m.extraPaper);
  mode.add(new Option('108 年第三題｜三跨梁沉陷','settlement'),0);
 }
 for(const year of Object.keys(examIndex[TOPIC_ID])){
  const key=paperKey(year);
  banks[key]=()=>loadPapers(TOPIC_ID).then(m=>m.years[year]);
  mode.add(new Option(year+' 年歷屆試題｜全卷詳解',key),0);
 }
 if(TOPIC_ID==='reinforced-concrete')for(const [key,name,label] of [
  ['interaction','interactionCases','剪扭交互檢核'],
  ['combined','combinedCases','彎剪扭聯合設計'],
  ['continuous','continuousCases','彎剪扭聯合設計｜連續梁包絡'],
  ['loads','loadCases','彎剪扭聯合設計｜自重與內力'],
  ['resize','resizeCases','彎剪扭聯合設計｜斷面重設']
 ]){
  banks[key]=design(name);
  mode.add(new Option('工程選修｜'+label,key));
 }
 // 保留各類已作答的節點，切換練習時不重建輸入欄位。
 const opened={};
 const requested=new URLSearchParams(location.search).get('set');
 mode.value=first??(Object.hasOwn(banks,requested)?requested:paperKey(latestYear));
 const disclaimer=document.querySelector('.trend-disclosure'),mock=disclaimer.textContent;
 const isPaper=key=>key.startsWith('past')||key==='settlement';
 async function choose(key){mode.value=key;await display();mode.focus({preventScroll:true});}
 async function open(key){
  if(isPaper(key)){
   const [items,{pastSet}]=await Promise.all([banks[key](),loadPastPanel()]);
   return {items,cards:pastSet(items,node,trendForm,choose,coach)};
  }
  const items=await banks[key]();
  return {items,cards:items.map((tc,i)=>trendCard(tc.interaction||tc.focus?tc:parts.appliedTrend(tc),i,items.length))};
 }
 async function display(){
  const key=mode.value,historical=isPaper(key);
  if(!opened[key]){
   root.dataset.set='';
   const wait=node('p','正在載入題目…','muted');
   wait.setAttribute('role','status');
   root.replaceChildren(wait);
  }
  let set;
  try{set=await(opened[key]??=open(key));}
  catch{
   delete opened[key];
   if(mode.value!==key)return;
   const again=node('button','重新載入','secondary');
   again.type='button';again.onclick=display;
   root.replaceChildren(node('p',notLoaded),again);
   return;
  }
  // The reader may have picked another set in the meantime.
  if(mode.value!==key)return;
  const {items,cards}=set;
  root.dataset.set=key;
  root.replaceChildren(...cards);
  picker.replaceChildren(new Option('選擇題目（共 '+items.length+' 題）',''));
  items.forEach((tc,i)=>picker.append(new Option((tc.no??(i+1))+' · '+tc.title,tc.id)));
  $('exam-intro').hidden=false;
  document.querySelector('#trends h1').textContent=historical?'歷屆試題與詳解':mode.selectedOptions[0].textContent;
  disclaimer.textContent=historical?'點原題可放大、翻頁。下方文字重述題意與作答約定。詳解為非官方參考解，核對結果及分步自評會保存，未提交試算與紙筆筆記不保存。':key==='focus'?'按小題自動儲存草稿與核對紀錄，換科、重整後仍保留。答錯會列入待重練，該小題全對後移出。到「備份與還原」連接 Google，即可跨裝置同步。':mock;
  $('focus-mistakes').hidden=key!=='focus';
  $('trend-sync').hidden=key!=='focus';
  $('show-focus').hidden=key==='focus';
  if(historical){
   const year=items[0].year;
   const info=key==='settlement'?'108 年第三題 · 25 分 · 限時建議 30 分鐘。':
    year+' 年整卷 · '+items.length+' 題 100 分 · 限時建議 120 分鐘。';
   const code=year>=113?'112':year===112?'110':'100';
   const rule=TOPIC_ID==='reinforced-concrete'?'依原卷採土木 401-'+code+'。未另註時斷面尺寸用 cm、應力用 kgf/cm²。':'';
   $('exam-intro').textContent=info+rule+'先閉卷列式，再展開詳解自評。數值填至少四位有效數字，容許誤差 1%，讀圖或自選係數的欄位另有標示。';
   return;
  }
  if(key==='focus'){
   $('exam-intro').textContent=studyAdvice(TOPIC_ID)+' 自編 5 題，依近三年出現年數優先排序，同頻再看十一年。每題 25 分，建議 30 分鐘。數值填至少四位有效數字，容許誤差 1%。';
   return;
  }
  if(key==='continuous'){
   $('exam-intro').textContent='連續梁包絡 · 5 題原創延伸。逐組找最大正彎矩、反曲點，驗支承剪扭，依包絡線重選配筋及截點，再整合全梁續通、分批錯開搭接、逐支機械續接及端錨。各頁可往返，切換題型保留本次輸入。所有數值請用未捨入值計算，答案取小數 3 位。';
   const past=node('a','回到考題 · 108 年結構學第三題，三跨連續梁沉陷 ↗');
   past.href='?topic=structural-analysis&view=trends&set=settlement'+(SANDBOX?'&sandbox=1':'');
   past.target='_blank';past.rel='noopener noreferrer';
   $('exam-intro').append(' ',past);
   return;
  }
  function offerContinuous(){
   const jump=node('button','練習兩跨與三跨連續梁 →','secondary');
   jump.type='button';
   jump.onclick=()=>{mode.value='continuous';mode.dispatchEvent(new Event('change'));mode.focus({preventScroll:true});};
   $('exam-intro').append(' ',jump);
  }
  if(key==='loads'){
   $('exam-intro').textContent='自重與內力 · 5 題。從使用載重計算兩組內力，判斷原梁尺寸，再於第 3 小題選配。改梁寬或梁深後須重新計入自重，每題 25 分。';
   offerContinuous();
   return;
  }
  function offerLoads(){
   const jump=node('button','改由載重起算 5 題 →','secondary');
   jump.type='button';
   jump.onclick=()=>{mode.value='loads';mode.dispatchEvent(new Event('change'));mode.focus({preventScroll:true});};
   $('exam-intro').append(' ',jump);
  }
  if(key==='resize'){
   $('exam-intro').textContent='斷面重設 · 固定內力 5 題，每題 25 分。先判斷原梁尺寸，再展開第 2 小題調整斷面及配筋。可有多組可行解。';
   offerLoads();
   return;
  }
  if(key==='interaction'||key==='combined'){
   const intro=key==='combined'?'彎剪扭聯合設計 · 5 題。完成原配筋判斷後，展開延伸練習自訂新斷面及配筋。':'剪扭交互檢核 · 5 題。先判斷斷面，再算需筋量與間距。';
   $('exam-intro').textContent=intro+'每題 25 分。數值容許誤差 1%，選項及採用間距須完全相符。';
   if(key==='combined'){
    const jump=node('button','挑戰斷面重設 5 題 →','secondary');
    jump.type='button';
    jump.onclick=()=>{mode.value='resize';mode.dispatchEvent(new Event('change'));mode.focus({preventScroll:true});};
    $('exam-intro').append(' ',jump);
    offerLoads();offerContinuous();
   }
   return;
  }
  $('exam-intro').textContent=key==='warmup'?'每科 5 題。先完成原題，再做延伸驗算。全部小題須在紙上推導，僅核對獨立計算值。':(key==='challenge'?'每科 1 題，分三小題，共 25 分。':'每科 5 題，每題 25 分。')+'建議每題限時 30 分鐘。紙上完成全部推導，僅核對獨立計算值。數值容許誤差 1%，指定整數須相符，推導與配分請對照詳解自評。';
 }
 mode.onchange=display;
 picker.onchange=()=>{
  if(!picker.value)return;
  const target=$(picker.value);
  target.scrollIntoView({block:'start'});
  target.querySelector('h2').focus({preventScroll:true});
  picker.value='';
 };
 const requestedQuestion=new URLSearchParams(location.search).get('question');
 return display().then(()=>{
  if(!requestedQuestion||first||![...picker.options].some(o=>o.value===requestedQuestion))return;
  picker.value=requestedQuestion;
  requestAnimationFrame(()=>picker.onchange());
 });
}
function addLessons(actions,days){
  for(const d of days){
   const jump=node('button',`前往關聯課次 D${String(d).padStart(2,'0')} →`,'secondary');
   jump.type='button';jump.onclick=()=>{if(switchDay(d))view('practice');};actions.append(jump);
  }
}
function trendForm(tc,onSubmit){
  const form=node('form'),grid=node('div',undefined,'trend-fields'),inputs=[];
  for(const f of tc.fields){
   const label=node('label',f.label);
   if(f.choices){
    const select=node('select');
    select.setAttribute('aria-label',f.label);select.dataset.tfield=f.id;
    select.append(new Option('請選擇',''),...f.choices.map((s,i)=>new Option(s,String(i+1))));
    label.append(node('small','判斷'),select);inputs.push(select);grid.append(label);
    continue;
   }
   const input=node('input');
   input.type='text';input.inputMode='decimal';input.maxLength=100;input.dataset.tfield=f.id;
   input.setAttribute('aria-label',f.label+'（'+(f.unit||'無因次')+'）');
   label.append(node('small',(f.unit||'無因次')+(f.relative?' · 容許 ±'+Number((f.relative*100).toPrecision(3))+'%':'')),input);inputs.push(input);
   grid.append(signedField(label,input,f.label));
  }
  for(const [i,inp] of inputs.entries())if(inp.tagName!=='SELECT')inp.addEventListener('keydown',ev=>{
   if(ev.key==='Enter'&&!ev.isComposing){ev.preventDefault();if(inputs[i+1])inputs[i+1].focus();else form.requestSubmit();}
  });
  const actions=node('div',undefined,'trend-actions'),submitBtn=node('button',onSubmit&&!tc.practice?'提交並核對新版答案':tc.fields.some(f=>f.choices)?'核對計算與判斷':'核對數值');
  submitBtn.type='submit';actions.append(submitBtn);
  if(tc.relatedDays)addLessons(actions,tc.relatedDays);
  const result=node('p',undefined,'trend-result');
  result.setAttribute('role','status');
  let partRecord;
  function showChecks(flags){
   for(const badge of grid.querySelectorAll('.field-check'))badge.remove();
   if(!flags)return;
   for(const [i,inp] of inputs.entries()){
    const ok=flags[i];
    inp.closest('label').querySelector('small').append(node('span',ok?'符合':'需訂正','field-check '+(ok?'is-ok':'is-bad')));
   }
  }
  form.oninput=()=>{
   result.textContent='';
   showChecks(null);
   partRecord?.save();
  };
  form.onsubmit=ev=>{
   ev.preventDefault();
   if(submitBtn.disabled)return;
   const vals=Object.fromEntries(inputs.map(i=>[i.dataset.tfield,trendNumber(i.value)]));
   const invalid=inputs.find(i=>!Number.isFinite(vals[i.dataset.tfield]));
   if(invalid){
    result.textContent=invalid.tagName==='SELECT'?'請先選擇判斷結果。':invalid.value.trim()?'請檢查數字格式和千分位，單位不用輸入。':'請先填齊本題數值，零請明確輸入 0。';
    invalid.focus();return;
   }
   const res=assess(tc.fields,vals,0);
   showChecks(res.checks.map(c=>c.ok));
   partRecord?.save(res.checks);
   const plan=tc.year&&tc.id?.startsWith('past-')?coach.numeric(tc,res):'';
   const text=tc.fields.some(f=>f.choices)?res.text.replace('項關鍵數值符合','項答案符合'):res.text;
   result.textContent=text+(plan?'　'+plan:'')+(onSubmit?'　'+onSubmit(Object.fromEntries(inputs.map(i=>[i.dataset.tfield,i.value.trim()])),res):'');
  };
  form.append(grid,actions,result);
  if(tc.focusPart){
   partRecord=bindPart({book:focusLog,question:tc.focusPart,form,inputs,actions,result,showChecks,node,showHistory:showFocusHistory});
   focusForms.add(partRecord);
  }
  return form;
}
function challengeSketch(c,i){
 const item={...c};
 if(c.model==='two-loads'&&i===2)item.params={...c.params,x2:3.74};
 if((c.model==='pile'&&i>=1)||(c.model==='eccentric'&&i===2))item.condition=true;
 if(c.model==='rc-flexure'&&i===2)return null;
 return item;
}
function trendCard(tc,idx,total){
  if(tc.continuous)return designs.continuousCard(tc,idx,total,node,trendForm);
  const card=node('article',undefined,'paper trend-card'),head=node('div',undefined,'section-title'),tags=node('div',undefined,'badge-group');
  card.id=tc.id;
  const title=node('h2',tc.title),heading=node('div');
  title.tabIndex=-1;
  heading.append(node('p',(tc.focus?(tc.day?'課程趨勢加練':'趨勢複合特訓'):tc.loading?'彎剪扭自重與內力':tc.resize?'彎剪扭斷面重設':tc.combined?'彎剪扭聯合設計':tc.interaction?'剪扭交互檢核':tc.sketch?'跨章整合挑戰':tc.parts?'技師模擬大題':'暖身例題')+' '+(idx+1)+' / '+total,'eyebrow'),title);
  tags.append(node('span',tc.trendTag,'tier-pill is-core'),node('span',tc.parts?'25 分':tc.diff,'diff-pill'));
  correctionLink(tags,tc.id);head.append(heading,tags);
  const stem=node('div',undefined,'trend-stem');
  stem.append(node('p',tc.prompt,'preserve-lines'));
  if(tc.parts)stem.append(readDiagram(tc.focus?parts.examSketch('focus:'+TOPIC_ID+':'+tc.index):tc.interaction?designs.interactionFigure(tc):tc.sketch?problemDiagram(tc.sketch):parts.examSketch(tc.id),tc.sketch??tc));
  const rcRules=TOPIC_ID==='reinforced-concrete'?barReference([tc.prompt,...(tc.parts??[]).map(p=>p.ask)].join(' ')):[];
  card.append(head,stem,formulaReview(tc.trendTag,tc.loading?[...designs.loadingRules(tc.params),...designs.combinedRules]:tc.combined?designs.combinedRules:tc.interaction?designs.interactionRules:[tc.focus?tc.rule:parts.trendReference(tc.id),...rcRules]));
  if(tc.focus)card.append(node('p',summaryText(tc.stat)+'　'+rateText(tc.stat),'focus-evidence'));
  if(tc.exams){
   const sources=node('div',undefined,'trend-sources');
   sources.append(node('span','相關原卷'));
   for(const [year,q] of tc.exams){
    if(tc.focus){
     const original=node('button',year+' 年第 '+q+' 題','secondary');
     original.type='button';
     original.onclick=()=>openOriginal(examIndex[TOPIC_ID][year][q-1]);
     sources.append(original);
     continue;
    }
    const link=node('a',year+' 年第 '+q+' 題 ↗');
    link.href=examLink(TOPIC_ID,year);link.target='_blank';link.rel='noopener noreferrer';
    sources.append(link);
   }
   card.append(sources);
  }
  if(tc.parts){
   const solutions=[];
   for(const [i,p] of tc.parts.entries()){
    const section=node('section',undefined,'exam-part');
    const label='第 '+(i+1)+' 小題';
    const h=node('h3',label+'　'+p.points+' 分');
    const form=trendForm({fields:tc.fields.filter(f=>f.part===i),focusPart:tc.focus?snapshot(tc,i):null});
    form.setAttribute('aria-label',tc.title+' '+label);
    const sketch=tc.sketch&&challengeSketch(tc.sketch,i);
    const plot=tc.interaction||tc.focus?null:tc.sketch?(sketch&&problemDiagram(sketch,true)):parts.examSketch(tc.id+'-'+(i+1));
    const solution=parts.examSolution({...p,steps:tc.interaction||tc.focus?p.steps:parts.trendSteps(tc,i)},i===tc.parts.length-1?tc.check:null,node,plot,sketch??tc);
    solutions.push(solution);
    section.append(h,node('p',p.ask),form,solution.det);
    card.append(section);
   }
   const actions=node('div',undefined,'trend-actions'),all=node('button','展開整題詳解','secondary');
   all.type='button';
   if(tc.resize)all.hidden=true;
   all.onclick=()=>{
    const open=!solutions.every(s=>s.complete());
    for(const {det,expand} of solutions){
     if(open)expand();

     det.open=open;
    }
    if(open)solutions[0].det.scrollIntoView({block:'start'});
   };
   actions.append(all);
   if(tc.focus){
    for(const d of tc.relatedDays){
     const jump=node('button','加練 D'+String(d).padStart(2,'0'),'secondary');
     jump.type='button';
     jump.onclick=()=>openDayFocus(d);
     actions.append(jump);
    }
   }else addLessons(actions,tc.relatedDays);
   if(tc.focus){
    const scores=node('details',undefined,'focus-score');
    scores.append(node('summary','整題分步自評與七日重測'),coach.markBox(tc));
    card.append(scores);
   }
   if(tc.combined)card.append(designs.redesignPanel(tc,node,trendForm));
   card.append(actions);
   const update=()=>{
    const expanded=solutions.every(s=>s.complete());
    all.textContent=expanded?'收合整題詳解':'展開整題詳解';
   };
   for(const {det} of solutions)det.addEventListener('toggle',update);
   card.addEventListener('click',update);
   return card;
  }
  const pit=node('div',undefined,'insight-bar');
  pit.append(node('p','常見失分提醒：'+tc.pitfall,'insight-pitfall'));
  card.append(trendForm(tc));
  const det=node('details');
  det.append(node('summary','逐步詳解與深度教學補強（建議先閉卷作答）'));
  const ol=node('ol');
  for(const s of parts.trendSteps(tc))ol.append(stepRow(stripNum(s),node));
  const rest=node('div');rest.append(node('p','白話核心：'+tc.plain));
  det.append(pit,ol,rest);stepList(ol,rest);
  let guided=false;
  det.addEventListener('toggle',async()=>{
   if(!det.open||guided)return;
   guided=true;
   let guides;
   try{guides=await loadGuides();}catch{guided=false;return;}
   const dg=guides.deepGuideForTrend(tc.id);
   if(!dg)return;
   const box=node('div',undefined,'deep-guide');
   renderDeepGuideBlock(box,guides,dg,guides.TREND_GUIDE_MAP[tc.id],tc);rest.append(box);
  });
  card.append(det);
  return card;
}
function renderCodeDiff(){const sec=$('code-diff-section'),wrap=$('code-diff-table');if(!sec||!wrap)return;if(TOPIC_ID!=='reinforced-concrete'){sec.hidden=true;return;}sec.hidden=false;wrap.replaceChildren();const tbl=node('table',undefined,'coeff-table'),thead=node('thead'),hr=node('tr');for(const h of ['關鍵項目','舊規範（100 年）','新規範（112 年 / ACI 318-19）','考場影響與提醒'])hr.append(node('th',h));thead.append(hr);const tbody=node('tbody');for(const row of RC_CODE_DIFFS){const tr=node('tr');tr.append(formulaNode('td',row.item,'coeff-sym'),formulaNode('td',row.oldVal),formulaNode('td',row.newVal),formulaNode('td',row.tip));tbody.append(tr);}tbl.append(thead,tbody);wrap.append(tbl);}
function renderSeismicForces(){const show=TOPIC_ID==='structural-dynamics';$('seismic-force-section').hidden=!show;if(show&&!$('seismic-force-table').childElementCount)$('seismic-force-table').append(...seismicTables(node));}
function filteredFormulaCards(){const q=plainFormulaNotation($('formula-search').value.trim()).toLowerCase(),mem=drill.memory(),today=localDay();return allFormulaCards(TOPIC_ID).filter(c=>(formulaFilter==='all'||c.cat===formulaFilter)&&matchesMemoryFilter(mem.cards[cardId(c)],formulaMemoryFilter,today)&&(!q||plainFormulaNotation(c.name+' '+c.formula+' '+c.note+' '+c.plain+' '+c.mnemonic).toLowerCase().includes(q)));}
const diagramDialog=$('formula-diagram-dialog');
const diagramViewport=$('formula-diagram-viewport');
const wideDiagram=matchMedia('(min-width:56rem)');
const diagramCards=new WeakMap();
let diagramTrigger=null;

async function showFormulaDiagram(container,card,topic=container.dataset.cardTopic||TOPIC_ID){
 container.dataset.cardTopic=topic;
 const inlineColumns=card.diag==='st-lengths'&&container!==diagramViewport;
 const layout=wideDiagram.matches&&!inlineColumns?'wide':'compact';
 if(diagramCards.get(container)===card&&container.dataset.diagramLayout===layout)return;
 diagramCards.set(container,card);
 container.dataset.diagramLayout=layout;
 const current=()=>diagramCards.get(container)===card&&container.dataset.diagramLayout===layout;
 let diagrams;
 try{diagrams=await loadFormulaDiagrams();}
 catch{
  if(!current())return;
  delete container.dataset.diagramLayout;
  container.replaceChildren(node('p','圖解尚未載入，請確認網路後收合再展開一次。','muted'));
  return;
 }
 if(!current())return;
 if(layout==='compact')diagrams.mountCompactFormulaDiagram(container,topic,card);
 else container.replaceChildren(diagrams.renderFormulaDiagramSvg(topic,card));
}

function refreshFormulaDiagrams(){
 for(const container of document.querySelectorAll('.formula-artwork')){
  const card=diagramCards.get(container);
  if(card&&container.getClientRects().length)showFormulaDiagram(container,card);
 }
}

wideDiagram.addEventListener('change',refreshFormulaDiagrams);
diagramDialog.addEventListener('close',()=>{
 diagramCards.delete(diagramViewport);
 diagramViewport.replaceChildren();
 diagramTrigger?.focus({preventScroll:true});
 diagramTrigger=null;
});

function formulaDetails(card,topic=TOPIC_ID){
 const details=node('details',undefined,'formula-detail');
 details.append(node('summary','圖解與記憶口訣'));
 let artwork;
 details.addEventListener('toggle',()=>{
  if(!details.open)return;
  if(!artwork){
   const figure=node('div',undefined,'formula-figure'),open=node('button','開啟圖解','secondary');
   artwork=node('div',undefined,'formula-artwork');
   artwork.dataset.cardTopic=topic;
   diagramCards.set(artwork,card);
   open.type='button';
   open.setAttribute('aria-haspopup','dialog');
   open.onclick=()=>{
    setFormulaText($('formula-diagram-title'),card.name);
    diagramTrigger=open;
    diagramDialog.showModal();
    showFormulaDiagram(diagramViewport,card,topic);
    diagramViewport.scrollTop=0;
   };
   figure.append(open,artwork);
   const body=node('div',undefined,'formula-detail-body');
   body.append(figure,formulaNode('p','白話理解：'+card.plain,'formula-plain'),formulaNode('p','記憶口訣：'+card.mnemonic,'mnemonic-box'));
   if(['st-lengths','euler-column'].includes(card.diag))body.append(columnReference());
   details.append(body);
  }
  if(artwork.getClientRects().length)showFormulaDiagram(artwork,card);
 });
 return details;
}

function renderFormulas(){
 renderCodeDiff();renderSeismicForces();
 refreshFormulaDiagrams();
 drill.refresh();
 const root=$('formula-list'),all=allFormulaCards(TOPIC_ID),mem=drill.memory(),today=localDay(),shown=filteredFormulaCards();
 root.replaceChildren();
 $('formula-summary').textContent=`本科共 ${all.length} 張記憶卡，目前顯示 ${shown.length} 張。`;
 if(!shown.length){
  root.append(node('p','目前篩選條件下無對應公式卡。','muted'));
  return;
 }
 for(const c of shown){
  const entry=mem.cards[cardId(c)],card=node('article',undefined,'paper formula-card'),tags=node('div',undefined,'badge-group');
  tags.append(node('span',c.cat,'soft-badge'),node('span',statusLabel(entry,today),'soft-badge memory-badge is-'+cardStatus(entry,today)));
  const answer=node('div',undefined,'formula-answer');
  answer.id='formula-answer-'+cardId(c);
  answer.append(formulaNode('div',c.formula,'formula-box'),formulaNode('p',c.note,'formula-note'),formulaDetails(c));
  card.append(formulaNode('h3',c.name),tags);
  if(formulaMasked){
   const toggle=node('button','翻牌核對公式','secondary formula-reveal');
   toggle.type='button';
   toggle.setAttribute('aria-controls',answer.id);
   toggle.setAttribute('aria-expanded','false');
   answer.hidden=true;
   toggle.onclick=()=>{
    answer.hidden=!answer.hidden;
    toggle.setAttribute('aria-expanded',String(!answer.hidden));
    toggle.textContent=answer.hidden?'翻牌核對公式':'再遮住公式';
   };
   card.append(toggle);
  }
  card.append(answer);
  root.append(card);
 }
}

// Classified after the check. The submission itself keeps what was recorded then.
function errorPicker(record){
 const select=node('select');
 for(const type of errorTypes(TOPIC_ID))select.add(new Option(type===UNSET_ERROR?'尚未歸類':type,type));
 select.value=errorTypeOf(record,loadNotes())||UNSET_ERROR;
 select.onchange=()=>{
  const notes=loadNotes();
  setErrorType(notes,record.id,select.value);
  if(saveNotes(notes))status('已記錄錯因「'+select.selectedOptions[0].textContent+'」，原始作答不變。');
 };
 return select;
}
function renderRecordError(){
 const id=exercise().id,record=state.records.filter(r=>r.studio?.selected===id).sort((a,b)=>b.submittedAt.localeCompare(a.submittedAt))[0],label=$('record-error');
 label.hidden=!record;
 if(record)label.replaceChildren('主要錯因（選填，'+new Date(record.submittedAt).toLocaleString('zh-TW',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})+' 提交）',errorPicker(record));
}
function renderHistory(){const root=$('history-list');root.replaceChildren();const all=[...state.records].sort((a,b)=>b.submittedAt.localeCompare(a.submittedAt));
 const notes=loadNotes(),flagged=new Set();
 for(const n of new Set(all.map(r=>r.day))){
  const info=dayStatus(state,n,notes);
  if(info.review)flagged.add(info.latest.id);
 }
 const shown=historyFilter==='focus'?[]:all.filter(r=>filterRecord(r,historyFilter,day,flagged));
 const focusShown=renderFocusHistory(root,focusLog.book(),historyFilter,day,node,resumeFocus);
 const focusCount=focusLog.book().items.reduce((n,row)=>n+row.attempts.length,0);
 $('history-summary').textContent=`課程作答 ${all.length} 筆，特訓與加練核對 ${focusCount} 筆。目前顯示 ${shown.length+focusShown} 筆（本課為 D${String(day).padStart(2,'0')}）。`;
 if(!shown.length){
  if(!focusShown)root.append(node('p',historyFilter==='review'?'目前沒有待重練的題目。':'目前篩選條件下無作答紀錄。'));
  return;
 }
 for(const r of shown){const d=node('details',undefined,'paper history-card'),c=r.studio?.workspaces[r.studio.selected]?.snapshot,sum=node('summary','D'+String(r.day).padStart(2,'0')+' · '+(c?c.type+'｜'+c.title:'原版作答')+' · '+new Date(r.submittedAt).toLocaleString('zh-TW'));const corrected=submittedKeys(TOPIC_ID,r).filter(id=>correctionGroups.some(g=>g.keys.includes(id)));if(corrected.length)sum.append(node('span','題目有修正','rev-tag numeric'));if(needsReview({...r,errorType:errorTypeOf(r,notes)})||flagged.has(r.id))sum.append(node('span','待重練','status-pill is-review'));d.append(sum);for(const id of corrected){
 const group=correctionGroups.find(g=>g.keys.includes(id)),item=group.items.find(q=>q.id===id);
 correctionLink(d,id,r.id,'修正前後 · '+(group.kind==='check'?item.type:group.label));
 const retry=node('button','重練修正版','secondary rev-link');
 retry.type='button';retry.onclick=()=>retryCorrection(group,item,r);d.append(retry);
}d.append(node('p',r.assessment.text));if(c)d.append(node('p',c.prompt));const cause=node('label','主要錯因（選填）');cause.append(errorPicker(r));d.append(cause);if(r.confidence)d.append(node('p','提交前把握度：'+r.confidence+' / 5'));const w=r.studio?.workspaces[r.studio.selected];d.append(node('p','首次數值：'+formatValues(c?.fields,w?.firstValues??r.values)),node('p','本次提交數值：'+formatValues(c?.fields,r.values)),node('p','方程與推導：\n'+(r.reasoning||'未填')),node('p','白話說明：\n'+(r.explanation||'未填')));if(w)d.append(node('p','暖身歷程：\n'+(w.warmups.length?w.warmups.map(a=>a.prompt+' → '+a.choice+'（'+(a.correct?'符合':'需訂正')+'）').join('\n'):'未使用暖身')),node('p','錯因與訂正：\n'+(w.diagnostic||'未填')));if(r.drawing){const figure=node('div',undefined,'history-drawing');figure.append(renderAnswerDrawing(r.drawing));d.append(figure);}const button=node('button','保留原稿，回到這一課重練','secondary');button.onclick=()=>{if(!switchDay(r.day,{caseId:r.studio?.selected}))return;view('practice');stage('solve');};if(!corrected.length)d.append(button);root.append(d);}}
function download(text,name,type='application/json'){const url=URL.createObjectURL(new Blob([text],{type})),a=node('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function exportMarkdown(){try{pause();capture();let md=coachSummary(state,TOPICS[TOPIC_ID].name);md+=notesMarkdown(loadNotes(),state.records);md+=memoryMarkdown(allFormulaCards(TOPIC_ID),drill.memory());download(md,'learning-lab-'+TOPIC_ID+'-summary-'+now().slice(0,10)+'.md','text/markdown;charset=utf-8');status('教練回顧摘要 (.md) 已交給瀏覽器下載；完整圖解請另附 JSON。');if($('backup-status'))$('backup-status').textContent='教練回顧摘要 (.md) 已交給瀏覽器下載；完整圖解與可還原資料請另附 JSON。';}catch(e){status(e.message,true);}}
function exported(warnings){
 capture();
 let notes;
 try{
  const n=localStorage.getItem(notesKey);
  if(n)notes=normalizeNotes(JSON.parse(n));
 }catch{warnings.push('補充註記無法讀取，本次未包含註記。');}
 const formulaMemory=drill.memory();
 if(!drill.readable())warnings.push('無法讀取原抽背紀錄，僅匯出本頁可用的進度。');
 if(raw)warnings.push('另請下載未能讀取的原檔。');
 const focusData=focusLog.backup();
 if(!focusLog.readable())warnings.push('特訓與加練僅匯出本頁可讀取的紀錄。');
 return {...clone(state),...focusData,...(notes?{localPracticeNotes:notes}:{}),...(hasMemory(formulaMemory)?{localFormulaMemory:clone(formulaMemory)}:{}),exportedAt:now()};
}
$('export').onclick=()=>{
 try{
  pause();
  const warnings=[],data=exported(warnings);
  const prefix=warnings.length?'learning-lab-partial-':'learning-lab-';
  download(JSON.stringify(data,null,2),prefix+TOPIC_ID+'-'+now().replaceAll(':','-')+'.json');
  if(!warnings.length&&!SANDBOX)noteSync(TOPIC_ID,'file',Date.now());
  $('backup-status').textContent=warnings.length?'已匯出可讀取的資料。'+warnings.join(''):'完整 JSON 已交給瀏覽器下載，請確認檔案已保存。';
 }catch(e){$('backup-status').textContent=e.message;}
};
$('export-md').onclick=exportMarkdown;
$('export-md-history').onclick=exportMarkdown;
$('export-raw').onclick=()=>{if(raw)download(raw,'learning-lab-original-unread.json');};
$('import').onchange=async e=>{try{const f=e.target.files[0];if(!f||f.size>20*1024*1024)throw Error('請選擇最多 20 MB 的完整 JSON。');if(!writable||!course||!editor)throw Error('本頁暫停合併，請先匯出目前資料並重新整理。');pause();capture();const incoming=JSON.parse(await f.text());const merged=mergeLocalBackup(state,incoming),oldNotes=localStorage.getItem(notesKey),oldState=localStorage.getItem(key);if(oldState!==expected)throw Error('另一分頁有新紀錄，未匯入。');const mergedNotes=(incoming.localPracticeNotes||incoming.practiceNotes)?mergeNotes(normalizeNotes(JSON.parse(oldNotes||'null')),mergeNotes(incoming.localPracticeNotes,incoming.practiceNotes)):null;if(mergedNotes&&localStorage.getItem(notesKey)!==oldNotes)throw Error('補充註記已變更，未匯入。');
 const next=focusLog.withImport(incoming.localFocusWork,()=>{
  const next=safeSave(localStorage,merged,expected);try{if(mergedNotes)localStorage.setItem(notesKey,JSON.stringify(mergedNotes));}catch(err){if(localStorage.getItem(key)===next){if(oldState===null)localStorage.removeItem(key);else localStorage.setItem(key,oldState);}throw err;}
  return next;
 });
 state=merged;expected=next;restoreFocus();loadDay(day);const importedMemory=normalizeMemory(incoming.localFormulaMemory),memoryNote=hasMemory(importedMemory)?(drill.merge(importedMemory)?'公式抽背進度已併入（同一張卡保留較晚的結果）。':'公式抽背進度尚未存入瀏覽器，請保留備份檔。'):'';$('backup-status').textContent='完整作答、各組草稿、圖解與註記已合併；原稿保留。'+(incoming.localFocusWork?'特訓與加練紀錄已合併。':'')+memoryNote;cloud?.changed();}catch(err){$('backup-status').textContent=err.message||'還原未完成；請保留兩份備份。';}finally{e.target.value='';}};
$('answer-form').onsubmit=e=>{e.preventDefault();pause();capture();const w=work(),c=exercise();if(w.submittedId)return;if(c.fields.some(f=>!w.values[f.id]?.trim()||!Number.isFinite(Number(w.values[f.id])))){$('answer-result').textContent='請先填齊本題數值；零請明確輸入 0。推導或圖解不會因此被刪除。';return;}freezeInitial(w);const id=crypto.randomUUID(),stamp=now(),record={id,day,activeMs:w.activeMs,reasoning:w.reasoning,explanation:w.explanation,mistake:w.diagnostic,hint:w.hint,answerViewed:w.answerViewed,errorType:'未判定',values:clone(w.values),...(w.confidence?{confidence:w.confidence}:{}),startedAt:w.startedAt||stamp,updatedAt:stamp,drawing:clone(w.drawing),submittedAt:stamp,curriculumVersion:'studio-content-'+(c.contentRevision??1),assessment:assess(c.fields,w.values,w.hint),studio:{version:1,selected:c.id,stage:'reflect',workspaces:{[c.id]:clone(w)}}};if(correctionGroups.some(g=>g.keys.includes(c.id))&&!staleExercise(w,lesson().cases.find(q=>q.id===c.id)))record.correctionSet=correctionSet;state.records.push(record);draft().activeMs=Math.max(0,draft().activeMs-w.activeMs);w.activeMs=0;w.submittedId=id;delete w.confidence;$('confidence').value='';const saved=persist();if(!saved){$('answer-result').textContent='尚未存入瀏覽器；本次作答只保留於目前分頁記憶體。請立即到備份頁匯出完整 JSON，勿關閉分頁。';lockSubmit(true);return;}showFieldChecks(record.assessment.checks);$('answer-result').textContent=record.assessment.text+'\n原始作答已保留；詳解及錯因可接續核對。';lockSubmit(true);$('new-attempt').hidden=false;$('goto-reflect').hidden=false;$('schedule-review').hidden=false;updateReviewButton();renderRecordError();refreshCaseOptions();$('course-count').textContent=new Set(state.records.map(r=>r.day)).size+' / 30 課有演練紀錄';cloud?.submitted();};
$('new-attempt').onclick=()=>{if(!pauseForChange())return;const s=draft().studio,c=exercise();if(!work().submittedId){status('目前仍有未提交修改，請先提交或匯出。',true);return;}delete s.workspaces[c.id];work();renderCase();warmups();persist();};
function currentSolution(){
 const c=exercise(),current=lesson().cases.find(item=>item.id===c.id);
 return staleExercise(work(),current)?c.steps:workedSteps(c);
}
async function showDeepGuide(c){
 $('deep-guide').replaceChildren();$('deep-guide').hidden=true;
 let guides;
 try{guides=await loadGuides();}catch{return;}
 if($('solution').open&&exercise().id===c.id)renderDeepGuideBlock($('deep-guide'),guides,guides.deepGuideForModel(c.model),c.model,c);
}
$('solution').addEventListener('toggle',()=>{if(!$('solution').open||!course)return;capture();reveal(work());lockSubmit(false);$('new-attempt').hidden=true;$('goto-reflect').hidden=true;$('solution-steps').replaceChildren(...currentSolution().map(s=>stepRow(stripNum(s),node)));stepList($('solution-steps'),$('solution-rest'));$('plain-answer').textContent=exercise().plain;$('drawing-check').textContent=exercise().drawing.task;showDeepGuide(exercise());const original=originalLesson().guide??{};$('original-reference').replaceChildren(node('h3','原課題參考與驗收重點'),...((lesson().originalReference??original.worked)??[]).map(t=>node('p',t)),node('p',original.plain??''),...((original.draw)??[]).map(t=>node('p',t)));$('assistance-note').textContent='已看答案（協助 3）；首次數值與原稿保留，建議另次閉卷重練。';persist();});
$('diagnostic-answer').addEventListener('toggle',()=>{if(!$('diagnostic-answer').open||!course)return;capture();revealDiagnostic(work());lockSubmit(false);$('new-attempt').hidden=true;$('goto-reflect').hidden=true;$('diagnostic-explanation').textContent=lesson().diagnostic.explanation;persist();});
$('timer-toggle').onclick=()=>{if(tick!==null)pause();else{tick=performance.now();delete work().submittedId;lockSubmit(false);$('new-attempt').hidden=true;$('goto-reflect').hidden=true;work().startedAt??=now();$('timer-toggle').textContent='暫停計時';clock();persist();}};
$('lesson').onchange=()=>switchDay(Number($('lesson').value));$('previous').onclick=()=>switchDay(day-1);$('next').onclick=()=>switchDay(day+1);
$('case').onchange=()=>{const target=$('case').value;if(!pauseForChange()){$('case').value=draft().studio.selected;return;}draft().studio.selected=target;work();renderCase();warmups();persist();};
for(const b of document.querySelectorAll('[data-stage]'))b.onclick=()=>stage(b.dataset.stage);
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>view(b.dataset.view);
$('direct-solve').onclick=()=>stage('solve');$('warmup-next').onclick=()=>stage('solve');$('goto-reflect').onclick=()=>stage('reflect');$('choose-variant').onclick=()=>{stage('solve');$('case').focus();};
$('schedule-review').onclick=()=>{const notes=loadNotes(),due=reviewDate();notes.reviews[String(day)]={due,scheduledAt:now()};if(saveNotes(notes)){updateReviewButton();status(`已排入本課 +2 日重練（${due}），將顯示於 30 天路線與備份檔。`);}};
$('start-closed-book').onclick=()=>{prefs.reviewMode=prefs.reviewMode==='advanced'?'progressive':'advanced';applyPrefs();storePrefs();};
$('route-next').onclick=()=>{const s=nextLesson(state);if(switchDay(s.day,{resume:true}))view('practice');};
for(const b of document.querySelectorAll('[data-route-filter]'))b.onclick=()=>{routeFilter=b.dataset.routeFilter;for(const x of document.querySelectorAll('[data-route-filter]'))x.setAttribute('aria-pressed',String(x===b));renderRoute();};
for(const b of document.querySelectorAll('[data-history-filter]'))b.onclick=()=>{historyFilter=b.dataset.historyFilter;for(const x of document.querySelectorAll('[data-history-filter]'))x.setAttribute('aria-pressed',String(x===b));renderHistory();};
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&!document.querySelector('dialog[open]')&&document.body.classList.contains('focus-canvas')){$('focus').click();$('focus').focus();}});
for(const id of ['reasoning','explanation','diagnostic'])$(id).oninput=queue;
$('confidence').onchange=queue;
$('route-search').oninput=renderRoute;
$('route-sort').onchange=()=>{routeSort=$('route-sort').value;renderRoute();};
const drill=mountFormulaDrill({topicId:TOPIC_ID,sandbox:SANDBOX,cards:allFormulaCards(TOPIC_ID),renderDetails:formulaDetails,listCards:filteredFormulaCards,onChange:()=>{if(currentView==='formulas')renderFormulas();},notify:status});drill.refresh();
$('formula-search').oninput=renderFormulas;
$('formula-mask').onclick=()=>{formulaMasked=!formulaMasked;$('formula-mask').setAttribute('aria-pressed',String(formulaMasked));$('formula-mask').textContent=formulaMasked?'顯示全部公式（結束遮蔽）':'清單遮蔽公式（快速自測）';renderFormulas();};
for(const b of document.querySelectorAll('[data-formula-memory]'))b.onclick=()=>{formulaMemoryFilter=b.dataset.formulaMemory;for(const x of document.querySelectorAll('[data-formula-memory]'))x.setAttribute('aria-pressed',String(x===b));renderFormulas();};
for(const b of document.querySelectorAll('[data-formula-filter]'))b.onclick=()=>{formulaFilter=b.dataset.formulaFilter;for(const x of document.querySelectorAll('[data-formula-filter]'))x.setAttribute('aria-pressed',String(x===b));renderFormulas();};
$('question-toggle').onclick=()=>{const closed=document.querySelector('.problem-paper').classList.toggle('is-collapsed');$('question-toggle').textContent=closed?'展開題目':'收合題目';$('question-toggle').setAttribute('aria-expanded',String(!closed));};
$('focus').onclick=()=>{document.body.classList.toggle('focus-canvas');const focused=document.body.classList.contains('focus-canvas');$('focus').textContent=focused?'還原配置':'放大作圖區';if(focused){if(innerWidth<=760&&!document.querySelector('.problem-paper').classList.contains('is-collapsed'))$('question-toggle').click();document.querySelector('.drawing-paper').scrollIntoView({block:'start',behavior:'instant'});}};
for(const button of readingButtons)button.onclick=()=>{prefs.largeText=!prefs.largeText;applyPrefs();storePrefs();};
$('duration').onchange=()=>{prefs.minutes=Number($('duration').value);applyPrefs();if(course)clock();storePrefs();document.querySelector('.preferences').open=false;};
window.addEventListener('storage',e=>{
 if(e.key===focusLog.key&&focusLog.refresh())refreshFocusViews();
 if(currentView==='daily'&&/:(focus-work|last-sync):v1$/.test(e.key))refreshDaily();
 if(e.key===key){pause();writable=false;status('另一個分頁有新紀錄，已停止覆寫；請匯出目前草稿後再重新整理。',true);}});
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&currentView==='daily')refreshDaily();
 if(document.hidden&&course){pause();if(delay)flush();}
});window.addEventListener('beforeunload',()=>{if(course){pause();flush();}});
let planDay=localDay();
setInterval(()=>{if(planDay!==localDay()){planDay=localDay();if(currentView==='daily')refreshDaily();}},30000);
setInterval(()=>{if(course&&tick!==null)clock();},500);
setInterval(()=>{if(course&&tick!==null){capture();persist();}},5000);
// The other entry page, or another subject, may have to show the linked question.
const link=readDeepLink(location.search,'studio');
if(link?.redirect){location.replace(link.redirect);await new Promise(()=>{});}
if(link?.search)history.replaceState(null,'',link.search);
async function openLink(shown){
 showLinkNotice(link.notice,$('daily'));
 const {question,part}=link,target=currentView;let card=null;
 if(question&&target==='practice'){
  if(question.startsWith('focus-')){if(await openDayFocus(link.day))card=$('focus-question');}
  else if(exercise().id===question)stage('solve');
 }else if(question&&target==='trends'){
  const set=$('trend-mode').value;
  await shown;
  // The reader may have opened something else while the questions were loading.
  if(currentView===target&&$('trend-mode').value===set){
   // They did not arrive and "reload" is on screen, so the address keeps the link.
   if($('trends-list').dataset.set!==set)return;
   card=$(question);
   if(!card)showLinkNotice(missingQuestion,$('daily'));
  }
 }
 const section=part&&card?.querySelectorAll('.exam-part')[part-1];
 // The question list scrolls to its card on the next frame. Its part comes after that.
 if(section)requestAnimationFrame(()=>requestAnimationFrame(()=>section.scrollIntoView({block:'start'})));
 consumeLink(target==='trends'?['view','question']:['view','day']);
}
async function init(){applyPrefs();renderRotationBar();for(const[id,t]of Object.entries(TOPICS)){const o=node('option',t.name);o.value=id;$('topic').append(o);}$('topic').value=TOPIC_ID;$('topic').onchange=()=>{const target=$('topic').value;$('topic').value=TOPIC_ID;topicChange(target);};$('subject-name').textContent=TOPICS[TOPIC_ID].name+' · 30 天複習';const classic='../?topic='+TOPIC_ID+(SANDBOX?'&sandbox=1':'');$('classic-link').href=classic;$('old-backup').href=classic+'#backup';$('sandbox-notice').hidden=!SANDBOX;const artIndex=Object.keys(TOPICS).indexOf(TOPIC_ID);$('subject-picture').style.backgroundPosition=(artIndex*25)+'% 50%';
 if(matchMedia('(min-width:1151px)').matches)$('subject-picture').style.backgroundImage='url(../assets/studio-subjects-v1.jpg)';
 const [r,cases]=await Promise.all([fetch('content/'+TOPIC_ID+'.json?v=0.73.0'),loadExamCases(TOPIC_ID)]);examCases=cases;if(!r.ok)throw Error('課程尚未載入，請重新整理；原有紀錄未刪除。');course=await r.json();if(course.topic!==TOPIC_ID||course.lessons.length!==30)throw Error('課程主題或課數不符。');
 course=practiceCourse(course);
 // An untouched workspace is pre-created on visit. Keep any actual work,
 // including submitted snapshots, with its own problem and grading key.
 for(const l of course.lessons){
  const s=state.drafts[l.day]?.studio;
  if(s)for(const c of l.cases){
   const w=s.workspaces[c.id];
   if(w&&!w.submittedId&&!hasWorkContent(w)&&w.firstValues===undefined&&staleExercise(w,c))delete s.workspaces[c.id];
  }
 }
 correctionGroups=correctionCatalog(course,TREND_CASES[TOPIC_ID],examCases);
 renderCorrections=mountCorrections({root:$('revision-board'),course,catalog:correctionGroups,readState:readTopicState,changeTopic:topicChange,retry:retryCorrection});
 $('revision-history').onclick=()=>view('corrections',{done:true});
 for(const l of course.lessons){const o=node('option','D'+String(l.day).padStart(2,'0')+' · '+l.focus);o.value=String(l.day);$('lesson').append(o);}editor=new DrawingEditor($('drawing-editor'),queue);
 let initial=1;try{const d=Number(new URLSearchParams(location.search).get('day')||sessionStorage.getItem('studio-day:'+TOPIC_ID));if(Number.isInteger(d)&&d>=1&&d<=30)initial=d;}catch{}loadDay(initial,{resume:new URLSearchParams(location.search).get('resume')==='1',caseId:link?.question??undefined});
 const params=new URLSearchParams(location.search);
 const initialView=resolveInitialStudioView(location.search);
 let shown;
 if(initialView==='corrections')view('corrections',{done:params.getAll('filter').includes('done'),answers:params.getAll('filter').includes('answers')});
 else if(initialView==='history'&&['focus','review'].includes(params.get('filter')))showFocusHistory(params.get('filter'));
 else shown=view(initialView);
 if(initialView==='daily'&&params.has('retry')){coach.show();coach.openTest(params.get('retry'));}
 if(initialView==='daily'&&params.get('plan')==='1')coach.show();
 if(initialView==='route'&&params.get('radar')==='1'){
  $('exam-radar').open=true;
  requestAnimationFrame(()=>$('exam-radar').scrollIntoView({block:'start'}));
 }
 if(initialView==='formulas'){
  const id=params.get('card');
  if(id&&allFormulaCards(TOPIC_ID).some(c=>cardId(c)===id)){
   const answer=$('formula-answer-'+id);
   answer.querySelector('details').open=true;
   requestAnimationFrame(()=>answer.closest('article').scrollIntoView({block:'start'}));
  }
 }
 if(link)void openLink(shown);
 loadCloudHistory().then(({mountCloudHistory,mergeCloudRecords})=>{cloud=mountCloudHistory({topicId:TOPIC_ID,sandbox:SANDBOX,focusLog,onFocusMerge:refreshFocusViews,getState:()=>state,beforeBackup:()=>{if(!flush())throw Error('本機儲存尚未完成，請先匯出紀錄。');},onMerge:remote=>{if(!pauseForChange())throw Error('本機尚未保存，未合併。');const merged=mergeCloudRecords(state,remote);state=merged;if(!persist())throw Error('合併結果未保存，請匯出。');loadDay(day);if(currentView==='corrections')renderCorrections();},download});}).catch(()=>{$('cloud-status').textContent='雲端備份尚未載入，請確認網路後重新整理。本機紀錄不受影響。';});
}
init().catch(e=>{
 status(e.message,true);
 for(const b of document.querySelectorAll('button')){
  if(!['backup','daily'].includes(b.dataset.view)&&!['export','export-raw'].includes(b.id))b.disabled=true;
 }
 $('practice').hidden=true;
 $('daily').hidden=true;
}).finally(()=>{
 for(const root of document.querySelectorAll('#daily,#practice,.studio-nav,.preferences'))root.removeAttribute('inert');
 document.body.classList.remove('is-loading');
 if(course&&editor)startDailyDeck();
});
async function startDailyDeck(){
 if(currentView!=='daily')await new Promise(done=>(window.requestIdleCallback??(fn=>setTimeout(fn,1500)))(done,{timeout:4000}));
 try{
  const {mountDailyDeck}=await loadDailyDeck();
  dailyDeck=mountDailyDeck($('daily-points'),{
   currentTopic:TOPIC_ID,
   sandbox:SANDBOX,
   getCourse:()=>course,
   readTopicState,
   readTopicNotes,
   formulaDetails,
   focusPending:id=>pendingParts((id===TOPIC_ID?focusLog:focusStore(id,SANDBOX)).book()).length,
   onNavigate:({topic,...target})=>topicChange(topic,target.view==='trends'?{...target,set:'focus'}:target),
   pause,
   notify:status
  });
 }catch(err){
  console.error(err);
  $('daily-points').replaceChildren(node('p','每日必學尚未載入，請確認網路後重新整理。其他頁面可照常使用。','muted'));
 }
}

$('use-latest-case').onclick=()=>{if(!pauseForChange())return;try{const current=lesson().cases.find(c=>c.id===draft().studio.selected);if(useCurrentExercise(draft().studio,current,new Set(state.records.map(r=>r.id)))){work();renderCase();warmups();persist();status('已開啟修正版題組；舊提交原稿保留於歷史。');}}catch(e){status(e.message,true);}};
