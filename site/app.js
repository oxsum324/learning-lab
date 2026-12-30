import {STAGES,newReview,reviewMaterial,availableMaterial,numericRecognitionNote,markSupport,recognitionResult,reviewOutcome,recommendedStage} from './progressive-review.js?v=0.70.0';
import {TOPICS} from './topics.js?v=0.70.0';
import {focusStore,pendingParts} from './studio/focus-records.js?v=0.70.0';
import {KEY,DAY_KEY,TOPIC_ID,SANDBOX,emptyState,assess,validateState,safeSave} from './core.js?v=0.70.0';
import {DrawingEditor,renderAnswerDrawing,renderDrawing} from './drawing.js?v=0.70.0';
import {hasDrawing} from './drawing-model.js?v=0.70.0';
import {formulaStore,hasMemory,normalizeMemory,memoryMarkdown} from './studio/formula-memory.js?v=0.70.0';
import {mergeLocalBackup} from './studio/local-backup.js?v=0.70.0';
import {hasStudioWork} from './studio/state.js?v=0.70.0';
import {GUIDES} from './teaching-guides.js?v=0.70.0';
import {mountCloudHistory,mergeCloudRecords} from './cloud-history.js?v=0.70.0';
import {noteSync} from './studio/sync-record.js?v=0.70.0';
import {PHASES,RANGES,RECALL,meaningfulDraft,keepDraft,hasClassicWork,classicActiveMs,submitClassic,dayStatus,nextLesson,lessonMode,practiceBudget,normalizePrefs,coachSummary,gradedAnswerText} from './learning-flow.js?v=0.70.0';
import {sessionPhases,phaseAt,referenceLocked,referenceAccess,recordHint} from './session-phases.js?v=0.70.0';
import {normalizeNotes,mergeNotes,reviewDate,notesMarkdown} from './practice-notes.js?v=0.70.0';
import {TOPIC_ART,PHASE_ART,decorativeImage,loadPanelArt} from './illustrations.js?v=0.70.0';
import {createPractice,setPracticeLevel,selectQuestion,revealSupport,practiceOutcome} from './graded-practice.js?v=0.70.0';
import {getQuestions} from './graded-bank.js?v=0.70.0';
import {gradedQuestion} from './attempt-model.js?v=0.70.0';
import {readDeepLink,consumeLink,showLinkNotice,missingQuestion} from './deep-link.js?v=0.70.0';
import {numericQuestion} from './graded-numeric.js?v=0.70.0';
import {previousSteelCourse} from './steel-previous.js?v=0.70.0';
import {rcGradeCourse,rcBarCourse,rcDepthCourse,rcStrengthCourse,rcShearCourse,rcCurrentCourse,rcPreviousCourse,rcLegacyCourse,rcText} from './rc-units.js?v=0.70.0';
import {steelLegacyCourse,steelText} from './steel-units.js?v=0.70.0';
// Subjects whose new drafts use Taiwan gravity units. Older drafts keep their SI wording, values and snapshots.
const UNIT_SYSTEMS={
 'reinforced-concrete':{key:'rcUnitSystem',marker:'kgf-tf-v8',text:rcText,course:rcCurrentCourse,previous:{'kgf-tf-v7':{course:rcShearCourse,units:'kgf/cm²、tf/m²、tf／tf·m',note:'舊稿保留原扭力題與評分。'},'kgf-tf-v6':{course:rcStrengthCourse,units:'kgf/cm²、tf/m²、tf／tf·m',note:'舊稿沿用原剪力題與評分。新題由配箍與斷面推算。'},'kgf-tf-v5':{course:rcDepthCourse,units:'kgf/cm²、tf/m²、tf／tf·m',note:'沿用原稿的係數與評分。新題自行判斷 β₁ 與 φ。'},'kgf-tf-v4':{course:rcBarCourse,units:'kgf/cm²、tf/m²、tf／tf·m',note:'沿用原稿有效深度與評分。新題由梁深、保護層和配筋計算 d。'},'kgf-tf-v3':{course:rcGradeCourse,units:'kgf/cm²、tf/m²、tf／tf·m',note:'沿用草稿指定的鋼筋面積與評分。新題請按號數與支數查表。'},'kgf-tf-v2':{course:rcPreviousCourse,units:'kgf/cm²、tf/m²、tf／tf·m',note:'保留原稿的材料強度與評分。新題另指定鋼筋等級。'},'kgf-tf-v1':{course:rcLegacyCourse,units:'kgf/cm²、tf／tf·m',note:'校訂前草稿，沿用當時的題設與答案。新練習將使用修正後的公式。'}},units:'kgf/cm²、tf/m²、tf／tf·m',legacy:'此為既有草稿：保留原 SI 題面、數值、提示與快照，以原單位核對；提交後的新練習才採 kgf/cm²、tf/m² 與 tf。',fresh:'本次新稿採 kgf/cm²、tf/m²、tf／tf·m；幾何保留 mm，請依欄位及式內換算作答。'},
 // Current steel lessons are authored natively in exam-paper units; drafts marked tf-cm2-v1 keep the earlier converted mm wording.
 'steel-structures':{key:'steelUnitSystem',marker:'exam-cm-v3',native:true,text:steelText,units:'原卷整數題給、tf/cm²、tf／tf·m 與 cm 斷面性質',legacy:'此為既有草稿：保留原 SI 題面、數值、提示與快照，以原單位核對；提交後的新練習才採原卷單位。',fresh:'本次新稿依原卷：Fy、Fu、E 用 tf/cm²，力用 tf，彎矩用 tf·m；斷面性質（A、I、S、Z、r）與構材長度用 cm 系。',
  previous:{'exam-cm-v2':{course:previousSteelCourse,exam:true,units:'tf/cm²、tf／tf·m、cm',note:'校訂前草稿，沿用當時的題設與答案。新練習將使用修正後的公式。'},'tf-cm2-v1':{course:steelLegacyCourse,units:'tf/cm²、tf／tf·m（幾何 mm）',note:'此為前一版單位草稿（tf/cm² 換算、幾何 mm）：保留換算後的 tf/cm² 題面、mm 幾何與原值，以原單位核對；提交後的新練習才改用原卷整數題給與 cm 斷面性質。'}}}
};
import {renderGradedPractice,refreshGradedLimit,normalizeStarts,startPreference,starterFor,gradedAccess,priorCoreAssistance} from './graded-ui.js?v=0.70.0';
// The studio, or another subject, may have to show the linked question.
const link=readDeepLink(location.search,'classic');
if(link?.redirect){location.replace(link.redirect);await new Promise(()=>{});}
let cloud,awaitingLink=null;
const focusLog=focusStore(TOPIC_ID,SANDBOX);
const notesKey='learning-lab:'+(SANDBOX?'sandbox:':'')+TOPIC_ID+':practice-notes:v1';
let notes=normalizeNotes(),notesExpected=null,notesWritable=true,lastSubmitted=null,phaseKey='',activePhase=-2,pendingReference='';
const approvedReferences=new Set();
try{notesExpected=localStorage.getItem(notesKey);notes=normalizeNotes(JSON.parse(notesExpected||'null'));}catch{notesWritable=false;}
function saveNotes(){try{if(!notesWritable||localStorage.getItem(notesKey)!==notesExpected)throw Error('另一分頁已改動補充註記，請先匯出 JSON 再重新整理。');const value=JSON.stringify(notes);localStorage.setItem(notesKey,value);notesExpected=value;cloud?.changed();return true;}catch{notesWritable=false;return false;}}
function noteSaveMessage(){return saveNotes()?'已存於目前瀏覽器。':'補充註記未能存入瀏覽器，請立即匯出 JSON；保留另一分頁資料後再重新整理。';}

const prefsKey='learning-lab:'+ (SANDBOX?'sandbox:':'')+'preferences:v1';
let prefs=normalizePrefs();
try{prefs=normalizePrefs(JSON.parse(localStorage.getItem(prefsKey)||'null'));}catch{}
const startsKey=prefsKey.replace('preferences:v1','topic-starts:v1');
let starts={};try{starts=normalizeStarts(JSON.parse(localStorage.getItem(startsKey)||'null'));}catch{}
function applyPrefs(){document.documentElement.classList.toggle('large-text',prefs.largeText);document.documentElement.classList.toggle('reduce-motion',prefs.reduceMotion);$('pref-minutes').value=String(prefs.minutes);$('pref-large').checked=prefs.largeText;$('pref-motion').checked=prefs.reduceMotion;$('pref-today').checked=prefs.startToday;$('pref-review-mode').value=prefs.reviewMode;$('session-target').textContent='本次目標 '+prefs.minutes+' 分鐘';$('time-target').textContent='目標 '+prefs.minutes+' 分鐘';$('session-progress').max=prefs.minutes*60000;}
function savePrefs(announce=false){try{localStorage.setItem(prefsKey,JSON.stringify(prefs));if(announce)$('prefs-status').textContent='已保存於目前瀏覽器。';}catch{if(announce)$('prefs-status').textContent='偏好未能保存，本頁仍可使用；學習紀錄請另行備份。';}}
const labels={overview:'學習總覽',today:'今日練習',route:'30天路線',history:'紀錄與重練',backup:'備份與還原',settings:'學習設定'};
const el=(tag,text,className)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(className)n.className=className;return n;};
const $=id=>document.getElementById(id);const now=()=>new Date().toISOString();
let state=emptyState(),expected=null,writable=true,currentDay=1,tickFrom=null,course,originalCourse,editor,gradedSubmissionView=null,unreadRaw=null;
document.querySelector('[data-studio-link]').href='studio/index.html?topic='+TOPIC_ID+(SANDBOX?'&sandbox=1':'');
if(SANDBOX){document.querySelector('.notice').hidden=false;document.querySelector('.notice').textContent='功能測試空間：與正式學習紀錄分開保存，不連接私人雲端。';document.querySelector('.version').textContent+=' · 功能測試';}
function storageMessage(msg,bad=false){$('storage-status').textContent=msg;$('storage-status').className=bad?'warning':'';$('workspace-storage').textContent=bad?msg:'';$('workspace-storage').hidden=!bad;}
try{expected=localStorage.getItem(KEY);if(expected)state=validateState(JSON.parse(expected));storageMessage('本機儲存可用');}catch{writable=false;unreadRaw=expected;$('export-original').hidden=typeof unreadRaw!=='string';storageMessage('無法讀取原有資料，已停止覆寫。請至備份頁下載原始未讀取資料；本頁新作答須另行匯出，勿清除瀏覽器資料。',true);}
function persist(){if(!writable)return false;try{expected=safeSave(localStorage,state,expected);storageMessage('已存至目前瀏覽器 · '+new Date().toLocaleTimeString('zh-TW'));cloud?.changed();return true;}catch(e){writable=false;storageMessage(e.message+' 儲存未完成，請先匯出本頁資料。',true);return false;}}
const UNITS=UNIT_SYSTEMS[TOPIC_ID];
const blank=()=>({activeMs:0,reasoning:'',explanation:'',mistake:'',hint:0,answerViewed:false,errorType:'未判定',values:{},startedAt:'',updatedAt:now(),...(UNITS?{[UNITS.key]:UNITS.marker}:{})});
function draft(){return state.drafts[currentDay]??=blank();}
function legacyUnits(day=currentDay){return !!UNITS&&!!state.drafts[day]&&draftView(day).kind==='legacy';}
// A marker selects the course its draft or record was written against: current, an earlier converted wording, or the SI source.
let previousCourses={};
function unitView(marker){if(!UNITS||marker===UNITS.marker)return {kind:'current',course};const previous=UNITS.previous?.[marker];return previous?{kind:'previous',course:previousCourses[marker],previous}:{kind:'legacy',course:originalCourse};}
function draftView(day=currentDay){return state.drafts[day]?unitView(state.drafts[day][UNITS?.key]):unitView(UNITS?.marker);}
function lessonFor(day=currentDay){return draftView(day).course.days[day-1];}
function unitText(value){if(typeof value==='string')return UNITS.text(value);if(Array.isArray(value))return value.map(unitText);if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([key,item])=>[key,unitText(item)]));return value;}
function unitContent(value){return UNITS&&draftView().kind!=='legacy'?unitText(value):value;}
// The steel recognition bank is authored in exam units; only RC questions need a converted copy with its own id.
function lessonQuestions(){return getQuestions(TOPIC_ID,currentDay).map(q=>TOPIC_ID==='reinforced-concrete'&&!legacyUnits()?{...unitText(q),id:q.id+'-tf',version:q.version+1}:q);}
function lessonStarter(fallback){if(TOPIC_ID==='reinforced-concrete'&&!legacyUnits()&&currentDay===2)return '先寫 T=As fy/100、C=0.85f′c b a/100（As、b、a 保留 mm 制，應力採 kgf/cm²，合力為 kgf）。令 C=T 求 a，再用 Mn=T(d−a/2)/10⁶ 換成 tf·m；尚未確認控制條件前不逕套折減係數。';return unitContent(starterFor(TOPIC_ID,currentDay,fallback));}
function timeText(ms){const seconds=Math.floor(ms/1000);return `${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;}
function elapsed(){return classicActiveMs(state.drafts[currentDay])+(tickFrom===null?0:Math.max(0,performance.now()-tickFrom));}
function bankTick(){if(tickFrom!==null){draft().activeMs+=Math.max(0,performance.now()-tickFrom);tickFrom=performance.now();draft().updatedAt=now();}}
function pause(){if(tickFrom===null)return;bankTick();tickFrom=null;$('timer-note').textContent='已暫停。按繼續計時才會累計時間。';$('start').disabled=false;$('pause').disabled=true;$('start').textContent='繼續計時';persist();paintStats();}
function capture(){const d=draft();for(const k of ['reasoning','explanation','mistake'])d[k]=$(k).value;d.hint=Math.max(d.hint??0,d.answerViewed?3:0,Number($('hint').value),d.progressive?.assistance??0);if(d.progressive?.version===2&&d.progressive.assistance<d.hint)revealSupport(d.progressive,d.hint,'reference');$('hint').value=String(d.hint);d.errorType=$('error-type').value;const confidence=Number($('confidence').value);if(confidence)d.confidence=confidence;else delete d.confidence;document.querySelectorAll('[data-answer]').forEach(el=>d.values[el.dataset.answer]=el.value);d.drawing=editor?.get();d.updatedAt=now();return d;}
function textDoc(container,text){container.replaceChildren();for(const line of text.split('\n')){if(!line.trim())continue;let tag='p',value=line;const heading=line.match(/^#{1,4}\s+(.*)/);if(heading){tag='h3';value=heading[1];}else if(line.startsWith('---'))continue;const el=document.createElement(tag);el.textContent=value.replace(/\*\*/g,'');container.append(el);}}
function statusFor(day){
 const info=dayStatus(state,day,notes);
 if(info.planned&&!info.draft)info.label+=' · '+info.planned.due;
 return info;
}
function refreshDayOptions(){if(!course)return;for(const option of $('day-select').options){const day=Number(option.value),status=statusFor(day),phase=RANGES.findIndex(([a,b])=>day>=a&&day<=b);option.textContent=`${status.draft?'✎':status.review?'↻':status.latest?'✓':'○'} D${String(day).padStart(2,'0')} · ${status.label} · ${PHASES[TOPIC_ID][phase]} · ${course.days[day-1].task.slice(0,30)}`;}}
function paintStats(){
 const days=new Set(state.records.map(r=>r.day)),statuses=Array.from({length:30},(_,i)=>statusFor(i+1));
 $('count').textContent=days.size;$('course-progress').value=days.size;
 const ms=state.records.reduce((n,r)=>n+r.activeMs,0)+Object.values(state.drafts).reduce((n,d)=>n+d.activeMs,0);
 $('minutes').textContent=(ms/60000).toFixed(1)+' 分鐘';$('draft-count').textContent=statuses.filter(d=>d.draft).length;$('review-count').textContent=statuses.filter(d=>d.review).length;
 if(!course)return;refreshDayOptions();const next=nextLesson(state);$('resume-title').textContent='D'+String(next.day).padStart(2,'0')+' · '+course.days[next.day-1].task;$('resume-reason').textContent=next.reason;$('resume').disabled=false;
 $('phase-overview').replaceChildren();RANGES.forEach(([a,b],index)=>{const card=el('article',undefined,'phase-card'),p=el('p','D'+String(a).padStart(2,'0')+'—D'+String(b).padStart(2,'0'),'eyebrow'),title=el('h3',PHASES[TOPIC_ID][index]),done=[...days].filter(d=>d>=a&&d<=b).length,progress=el('progress');progress.max=b-a+1;progress.value=done;progress.setAttribute('aria-label',PHASES[TOPIC_ID][index]+'已提交進度');card.append(decorativeImage(PHASE_ART[index],'phase-art',96,96),p,title,progress,el('span',done+' / '+(b-a+1)+' 課已提交','muted'));$('phase-overview').append(card);});loadPanelArt('overview');
}
function paintLessonMeta(){
 if(!course)return;const lesson=course.days[currentDay-1],mode=lessonMode(lesson,TOPIC_ID),budget=practiceBudget(prefs.minutes,currentDay,TOPIC_ID),phase=RANGES.findIndex(([a,b])=>currentDay>=a&&currentDay<=b);
 $('lesson-mode').textContent=mode.label;$('lesson-mode-note').textContent=mode.note;$('lesson-phase').textContent=PHASES[TOPIC_ID][phase];$('recall-prompt').textContent=RECALL[TOPIC_ID];$('step-read').textContent=budget.read;$('step-do').textContent=budget.practice;$('step-check').textContent=budget.check;$('rhythm-note').textContent=budget.text;
 $('studio-resume').hidden=!hasStudioWork(state.drafts[currentDay]?.studio);$('studio-resume-link').href='studio/index.html?topic='+TOPIC_ID+'&day='+currentDay+'&resume=1'+(SANDBOX?'&sandbox=1':'');
 $('prev-day').disabled=currentDay===1;$('next-day').disabled=currentDay===30;paintSession();
}
function switchDay(day){if(!course||day<1||day>30)return;pause();const d=capture();if(!keepDraft(d))delete state.drafts[currentDay];if(!persist()){$('day-select').value=String(currentDay);return;}showDay(day);paintStats();}
function openLesson(day){switchDay(day);showTab('today');$('day-title').focus({preventScroll:true});}

function studioPath(view,day){
 const params=new URLSearchParams({topic:TOPIC_ID,view});
 if(day)params.set('day',String(day));
 if(SANDBOX)params.set('sandbox','1');
 return 'studio/index.html?'+params;
}
function showDay(day){
 $('applied-link').href=studioPath('practice',day);
 $('library-link').href=studioPath('formulas');
 pause();if(day!==currentDay)gradedSubmissionView=null;lastSubmitted=null;$('submission-feedback').hidden=true;approvedReferences.clear();$('concept-details').open=false;phaseKey='';currentDay=day;localStorageSelection(day);
 // 題組工作室建立的空白原版欄位沒有舊題單位，不可誤判為 SI 草稿。
 const existing=state.drafts[day];
 if(UNITS&&existing?.studio&&!existing[UNITS.key]&&!existing.progressive&&!existing.startedAt&&!hasClassicWork(existing))existing[UNITS.key]=UNITS.marker;
 $('day-select').value=String(day);const lesson=lessonFor(day),d=state.drafts[day]??blank();$('day-title').textContent=`D${String(day).padStart(2,'0')} · ${lesson.task}`;$('workspace-lesson').textContent=$('day-title').textContent;$('read-task').textContent=lesson.read;$('do-task').textContent=lesson.activity??lesson.task;$('check-task').textContent=lesson.check;textDoc($('problem'),lesson.problem);$('beam-diagram').hidden=TOPIC_ID!=='structural-analysis'||day!==1;$('answer-details').open=false;$('guide-details').open=false;const guide=lesson.guide??GUIDES[day];textDoc($('guide-worked'),guide.worked.join('\n'));$('guide-plain').textContent=guide.plain;textDoc($('guide-draw'),guide.draw.join('\n'));$('numeric-fields').replaceChildren();for(const f of lesson.fields){const label=document.createElement('label');label.textContent=f.label;const input=document.createElement('input');input.type='text';input.inputMode='decimal';input.dataset.answer=f.id;input.setAttribute('aria-label',f.label);input.maxLength=100;input.value=d.values[f.id]??'';const unit=el('span',f.unit,'input-unit'),wrap=el('span',undefined,'numeric-input');wrap.append(input,unit);input.setAttribute('aria-label',f.label+'（'+f.unit+'）');label.append(wrap);$('numeric-fields').append(label);}
 $('numeric-note').textContent=(UNITS?{legacy:UNITS.legacy,previous:draftView(day).previous?.note,current:UNITS.fresh}[draftView(day).kind]:'')+(lesson.fields.length?'關鍵數值採相對誤差 1% 核對；欄位單位固定如標示。數值符合不代表推導已驗收。':'今天以觀念與推導練習為主，提交後標記待教練審閱。');for(const k of ['reasoning','explanation','mistake'])$(k).value=d[k];$('hint').value=String(d.hint);$('error-type').value=d.errorType;$('confidence').value=String(d.confidence??'');$('timer').textContent=timeText(classicActiveMs(d));$('start').textContent=classicActiveMs(d)?'繼續計時':'開始計時';$('result').textContent='';editor?.set(d.drawing,TOPIC_ID,day);paintLessonMeta();paintReview();}
function material(){const exam=!!UNITS?.native&&(draftView().kind==='current'||draftView().previous?.exam),lesson=(exam?draftView().course:originalCourse).days[currentDay-1];return unitContent(reviewMaterial(lesson,TOPIC_ID,lesson.guide??GUIDES[currentDay],{exam}));}
function usesGraded(){return currentDay<=7&&(!state.drafts[currentDay]?.progressive||state.drafts[currentDay].progressive.version===2);}
function topicStart(){return startPreference(starts,TOPIC_ID,state.records.length>0||Object.values(state.drafts).some(d=>d.progressive?.version===1&&meaningfulDraft(d)));}
function saveStart(value,apply=false){starts[TOPIC_ID]={startLevel:value,configured:true};try{localStorage.setItem(startsKey,JSON.stringify(starts));$('prefs-status').textContent='這一科起點已存於本瀏覽器；尚未同步至雲端。';}catch{$('prefs-status').textContent='起點尚未保存，本頁仍可使用。';}$('pref-start-level').value=value;$('start-level-setup').hidden=true;if(apply&&usesGraded()){const p=reviewDraft();p.startLevel=value;setPracticeLevel(p,currentDay===7&&!weeklySubmitted()?5:currentDay===1&&value!=='C'?1:({A:1,B:3,C:5}[value]));p.selectedStage=true;capture();persist();paintReview();}}
function weeklySubmitted(){return state.records.some(r=>r.day===currentDay&&!r.studio);}
function reviewDraft(){const d=draft();if(!d.progressive){if(usesGraded()){const history=state.records.filter(r=>r.day===currentDay&&r.progressive?.version===2),exposures=[...new Map(history.flatMap(r=>r.progressive.exposures).map(e=>[e.id,e])).values()].slice(-120);d.progressive=createPractice(topicStart().startLevel,{topic:TOPIC_ID,day:currentDay,exposures});if(currentDay===1&&d.progressive.startLevel!=='C')setPracticeLevel(d.progressive,1);if(currentDay===7&&!weeklySubmitted())setPracticeLevel(d.progressive,5);const prior=priorCoreAssistance(state.records,currentDay);if(prior>0)revealSupport(d.progressive,prior,'same-day-core-question');}else{d.progressive=newReview(prefs.reviewMode==='advanced'?'independent':(material().questions.length?recommendedStage(state.records,currentDay):'guided'));d.progressive.mode=prefs.reviewMode;}}return d.progressive;}
function inWorkPhase(){const phases=sessionPhases(prefs.minutes,currentDay,TOPIC_ID);return !lastSubmitted&&phases[phaseAt(phases,elapsed())]?.id==='work';}
function currentMaterial(){return availableMaterial(material(),reviewDraft());}
let reviewAccessKey='';
function gradedAllowed(){const p=reviewDraft();return gradedAccess({day:currentDay,startLevel:p.startLevel,submitted:weeklySubmitted(),inWork:inWorkPhase(),assistance:p.assistance}).allowed;}
function paintGraded(){
 if(gradedSubmissionView===currentDay){$('graded-practice').replaceChildren(el('p','本課原稿已提交。按下方「接續本課建議階段」可開始補強；已提交原答保留。'));reviewAccessKey=String(inWorkPhase());return;}
 const p=reviewDraft(),m=material(),blocked=currentDay===7&&!weeklySubmitted();
 $('pref-start-level').value=topicStart().startLevel;$('start-level-setup').hidden=topicStart().configured;
 reviewAccessKey=String(inWorkPhase());
 const save=(active=true)=>{if(active){beginNewAttempt();if(tickFrom===null&&!draft().startedAt)$('start').click();}draft().hint=Math.max(draft().hint,p.assistance);$('hint').value=String(draft().hint);draft().updatedAt=now();persist();};
 renderGradedPractice($('graded-practice'),{practice:p,questions:lessonQuestions(),day:currentDay,allowed:gradedAllowed(),weeklyLocked:blocked,activeMs:elapsed,onChange:save,onRender:paintReview,onLevel:level=>{if(level<5&&!gradedAllowed())return;beginNewAttempt();capture();p.activeMs=Math.max(p.activeMs,Math.round(elapsed()));setPracticeLevel(p,level);p.selectedStage=true;save(false);paintReview();},onCore:()=>$('answer-workspace').scrollIntoView({block:'start'}),onFinish:()=>$('written-answer').scrollIntoView({block:'start'}),onPreference:value=>saveStart(value),hasScaffold:!!m.scaffold,starter:lessonStarter(m.starter),draw:m.draw,numericFactory:currentDay===2?seed=>numericQuestion(TOPIC_ID,seed,{rcUnits:legacyUnits()?'si':'traditional',steelUnits:TOPIC_ID==='steel-structures'&&(draftView().kind==='current'||draftView().previous?.exam)?'cm':'mm'}):null,onStarter:()=>{p.starterSeen=true;revealSupport(p,2,'worked-step');save();paintReview();},onScaffold:()=>{if(!m.scaffold||p.scaffoldId)return;revealSupport(p,2,'scaffold');editor.commit(()=>editor.data.sheets.workspace.push(...structuredClone(m.scaffold.drawing.sheets.workspace)));p.scaffoldId=m.scaffold.id;save();paintReview();$('answer-workspace').scrollIntoView({block:'start'});}});
}
function paintReview(){
 const graded=usesGraded();$('graded-practice').hidden=!graded;$('legacy-review').hidden=graded;
 if(graded){paintGraded();return;}$('start-level-setup').hidden=topicStart().configured;
 const p=reviewDraft(),m=currentMaterial(),allowed=inWorkPhase();
 reviewAccessKey=String(allowed);
 if(!allowed){$('candidate-zoom').close();$('candidate-zoom-content').replaceChildren();}
 $('review-mode').value=p.mode;$('review-stage').value=p.stage;
 const advanced=p.mode==='advanced',recognize=allowed&&!advanced&&p.stage==='recognize',guided=allowed&&!advanced&&p.stage==='guided';
 if(recognize)markSupport(p,1);if(guided)markSupport(p,2);
 $('review-stage').querySelector('[value=recognize]').disabled=!allowed||!m.questions.length;$('review-stage').querySelector('[value=guided]').disabled=!allowed;$('review-help').hidden=p.stage!=='independent';$('use-guided').disabled=!allowed;$('use-recognize').disabled=!allowed||!m.questions.length;$('review-phase-note').hidden=allowed;$('submit-numeric').hidden=!recognize||!material().questions.some(q=>q.id==='quantity')||!!p.numericSubmission;$('check-recognition').disabled=!m.questions.length;$('load-scaffold').hidden=!m.scaffold;$('load-scaffold').disabled=!!p.scaffoldId;$('load-scaffold').textContent=p.scaffoldId?'半成品已加入（可在畫布復原）':'加入本課半成品圖（協助 2）';$('recognition-panel').hidden=!recognize;$('guided-panel').hidden=!guided;
 $('review-instructions').textContent=advanced||p.stage==='independent'?'閉卷畫圖、計算並說明；需要時仍可開提示，協助程度會保留。':recognize?'先選候選，不需要從空白紙畫完整圖。選項未預先勾選；可先辨識，再寫一句理由。':'先補起式，再完成圖解或推導；不必一次做完整題。';
 textDoc($('recognition-problem'),lessonFor().problem);$('recognition-questions').replaceChildren();
 for(const q of recognize?m.questions:[]){if(q.id==='quantity')p.quantitySeen=true;const group=el('fieldset'),legend=el('legend',q.prompt);group.append(legend);for(const o of q.options){const label=el('label',undefined,'recognition-option'),input=el('input');input.type='radio';input.name='review-'+q.id;input.value=o.id;input.dataset.reviewQuestion=q.id;input.checked=p.selections[q.id]===o.id;input.onchange=()=>{beginNewAttempt();p.selections[q.id]=o.id;p.checked=false;$('recognition-status').textContent='選擇已保存，請核對候選。';capture();persist();};const body=el('span',undefined,'candidate-body');if(o.drawing){const svg=renderDrawing(o.drawing,'workspace');svg.setAttribute('viewBox','0 0 1000 480');svg.setAttribute('aria-label',o.alt+'；示意不按比例');svg.classList.add('candidate-diagram');body.append(svg);const zoom=el('button','放大圖像','secondary candidate-zoom-button');zoom.type='button';zoom.dataset.zoomDiagram=q.id+'-'+o.id;zoom.setAttribute('aria-label','放大：'+o.alt);zoom.onclick=e=>{e.preventDefault();e.stopPropagation();$('candidate-zoom-content').replaceChildren(svg.cloneNode(true));$('candidate-zoom').showModal();$('candidate-zoom-close').focus();};label._zoom=zoom;label.classList.add('image-option');group.classList.add('image-question');}body.append(el('span',o.text));label.append(input,body);if(label._zoom){const choice=el('div',undefined,'image-choice');choice.append(label,label._zoom);group.append(choice);}else group.append(label);}$('recognition-questions').append(group);}
 $('recognition-status').textContent=p.checked?reviewOutcome(p,m).text:!m.questions.length?'本課未備可靠候選，請選補完或獨立作答。':'';
 $('review-scope').textContent=m.scope;$('guided-starter').hidden=!p.starterSeen;$('guided-starter').textContent=guided?m.starter:'';
 $('guided-draw').textContent=guided&&p.starterSeen?m.draw:'';$('guided-task').textContent=guided?m.complete:'';
 $('show-starter').textContent=p.starterSeen?'起式提示已開啟（等級 2）':'開啟部分推導與圖解提示';
 $('hint').value=String(Math.max(draft().hint,p.assistance));
 // Stage selection itself is a meaningful draft and must survive reload.
 draft().hint=Math.max(draft().hint,p.assistance);persist();
}
$('candidate-zoom-close').onclick=()=>$('candidate-zoom').close();
$('review-mode').onchange=()=>{beginNewAttempt();capture();const p=reviewDraft();p.selectedStage=true;p.mode=$('review-mode').value;prefs.reviewMode=p.mode;savePrefs();p.stage=p.mode==='advanced'?'independent':(material().questions.length?recommendedStage(state.records,currentDay):'guided');applyPrefs();paintReview();};
function selectReviewStage(stage){if(stage!=='independent'&&!inWorkPhase())return;beginNewAttempt();capture();const p=reviewDraft();p.selectedStage=true;p.stage=stage;p.mode='progressive';paintReview();}
$('review-stage').onchange=()=>selectReviewStage($('review-stage').value);
$('use-guided').onclick=()=>selectReviewStage('guided');
$('use-recognize').onclick=()=>selectReviewStage('recognize');
$('submit-numeric').onclick=()=>{if(!inWorkPhase())return;const d=capture(),p=reviewDraft(),fields=lessonFor().fields;if(p.numericSubmission)return;if(!fields.length||fields.some(f=>!d.values[f.id]?.trim()||!Number.isFinite(Number(d.values[f.id])))){$('recognition-status').textContent='請先填齊本課數值，再提交數值查看候選。';return;}p.numericSubmission=Object.fromEntries(fields.map(f=>[f.id,d.values[f.id]]));p.checked=false;paintReview();$('recognition-status').textContent='首次數值已保留，現在可辨識數值候選；本次不計閉卷。';};
$('check-recognition').onclick=()=>{if(!inWorkPhase())return;const p=reviewDraft(),m=currentMaterial(),r=recognitionResult(m,p);if(!r.complete){$('recognition-status').textContent='請先選完每一組候選；沒有預先勾選的答案。';return;}p.checked=true;capture();persist();$('recognition-status').textContent=reviewOutcome(p,m).text+' '+reviewOutcome(p,m).checks.filter(c=>!c.ok).map(c=>'需訂正：'+c.reason).join(' ');};
$('load-scaffold').onclick=()=>{if(!inWorkPhase())return;beginNewAttempt();capture();const m=material(),p=reviewDraft();if(!m.scaffold||p.scaffoldId)return;markSupport(p,2);draft().hint=Math.max(draft().hint,2);const before=JSON.stringify(editor.get());editor.commit(()=>{editor.data.sheets.workspace.push(...structuredClone(m.scaffold.drawing.sheets.workspace));});if(before!==JSON.stringify(editor.get()))p.scaffoldId=m.scaffold.id;capture();paintReview();$('answer-workspace').scrollIntoView({block:'start'});};
$('show-starter').onclick=()=>{if(!inWorkPhase())return;beginNewAttempt();const p=reviewDraft();p.starterSeen=true;markSupport(p,2);draft().hint=Math.max(draft().hint,2);paintReview();};
$('review-continue').onclick=()=>{$('submission-feedback').hidden=true;lastSubmitted=null;gradedSubmissionView=null;paintReview();(usesGraded()?$('graded-practice').querySelector('button'):$('review-stage'))?.focus();};
function localStorageSelection(day){try{sessionStorage.setItem(DAY_KEY,String(day));}catch{}prefs.lastDays[TOPIC_ID]=day;savePrefs();}
function showTab(name){
 if(!Object.hasOwn(labels,name))return;if(!course&&['today','route','history'].includes(name))return;
 document.querySelectorAll('.panel').forEach(n=>n.hidden=n.id!==name);document.querySelectorAll('[data-tab]').forEach(n=>{n.classList.toggle('active',n.dataset.tab===name);if(n.dataset.tab===name)n.setAttribute('aria-current','page');else n.removeAttribute('aria-current');});
 document.body.dataset.view=name;$('page-name').textContent=labels[name];if(name!=='today')pause();if(name==='history')renderHistory();if(name==='route')renderRoute();if(name==='overview')paintStats();
 loadPanelArt(name);history.replaceState(null,'','#'+name);window.scrollTo({top:0,behavior:'instant'});
}
function renderRoute(){
 const query=$('route-search').value.trim().toLowerCase(),filter=$('route-filter').value;let count=0;$('route-list').replaceChildren();
 RANGES.forEach(([first,last],index)=>{const section=el('section',undefined,'route-phase');section.append(el('h3',PHASES[TOPIC_ID][index]));
  for(const d of course.days.filter(d=>d.day>=first&&d.day<=last)){
   const status=statusFor(d.day);if(query&&!('D'+String(d.day).padStart(2,'0')+' '+d.task+' '+d.check).toLowerCase().includes(query))continue;
   if(filter==='new'&&status.latest||filter==='draft'&&!status.draft||filter==='review'&&!status.review)continue;
   count++;const row=el('article',undefined,'route-row'),number=el('span','D'+String(d.day).padStart(2,'0'),'day-number'),body=el('div',undefined,'route-body'),badge=el('span',status.label,'badge '+(status.review?'needs-review':''));
   body.append(el('strong',d.task),el('p',d.check),badge,el('span',lessonMode(d,TOPIC_ID).label,'source-label'));const button=el('button',status.draft?'接續草稿':status.latest?'再練一次':'開始','secondary');button.onclick=()=>openLesson(d.day);const link=el('a','技師題組與延伸驗算 →');link.href=studioPath('practice',d.day);body.append(el('br'),link);row.append(number,body,button);section.append(row);
  }if(section.children.length>1)$('route-list').append(section);
 });$('route-count').textContent='找到 '+count+' 課；已提交不代表完整驗收通過。';if(!count)$('route-list').append(el('p','沒有符合的課次，試試其他篩選條件。','empty'));
}
function historicalValues(record){
 const snapshot=record.studio?.workspaces[record.studio.selected]?.snapshot;
 const fields=snapshot?.fields??unitView(record[UNITS?.key]).course.days[record.day-1].fields;
 return Object.entries(record.values).map(([id,value])=>{const field=fields.find(f=>f.id===id);return (field?.label??id)+'='+value+(field?.unit?' '+field.unit:'');}).join('，')||'未填';
}
function renderHistory(){
 $('history-list').replaceChildren();const filter=$('history-filter').value,day=$('history-day').value;
 const records=[...state.records].filter(r=>(day==='all'||r.day===Number(day))&&(filter!=='review'||statusFor(r.day).review)).sort((a,b)=>b.submittedAt.localeCompare(a.submittedAt));
 $('history-count').textContent=records.length+' 筆作答 · 待重練依各課最近一次作答的提示、數值核對與錯因整理。';
 focusLog.refresh();
 const pending=pendingParts(focusLog.book()).length;
 if(focusLog.book().items.length){
  const link=el('a','特訓與加練 · '+pending+' 小題待重練，前往工作台查看紀錄 ↗');
  link.href=document.querySelector('[data-studio-link]').href+'&view=history&filter='+(filter==='review'?'review':'focus');
  $('history-count').append(el('br'),link);
 }
 if(!records.length){const empty=el('div',undefined,'empty history-empty');if(!state.records.length)empty.append(decorativeImage(TOPIC_ART[TOPIC_ID],'empty-art',240,160));empty.append(el('p',state.records.length?'沒有符合的紀錄。':'尚未提交練習。從一題開始，留下你的第一份解題過程。'));$('history-list').append(empty);loadPanelArt('history');return;}
 for(const r of records){
  const card=el('article',undefined,'history-item'),head=el('div',undefined,'history-heading'),title=el('h3','D'+String(r.day).padStart(2,'0')+' · '+course.days[r.day-1].task),redo=el('button','重練這課','secondary');redo.onclick=()=>openLesson(r.day);head.append(title,redo);
  const info=el('p',new Date(r.submittedAt).toLocaleString('zh-TW')+' · '+(r.activeMs/60000).toFixed(1)+' 分鐘 · '+(r.progressive?STAGES[r.progressive.stage]:r.studio?'題組作答':'舊版作答')+' · 提示 '+r.hint+' · '+r.errorType,'muted');const details=el('details'),summary=el('summary','查看原稿與圖解');details.append(summary);
  if(UNITS){const view=unitView(r[UNITS.key]);details.append(el('p',r.studio?'題組原稿：沿用提交快照的單位，未重算。':view.kind==='current'?'本次原稿採 '+UNITS.units+'；數值及原始題目保留。':view.kind==='previous'?'先前原稿採 '+view.previous.units+'；沿用當時題面與數值，未重算。':'舊版原稿：沿用原 SI 題面及單位，未轉換數值或重算核對結果。','muted'));}
  const pre=el('pre','數值：'+historicalValues(r)+'\n推導：'+(r.reasoning||'未填')+'\n白話解釋：'+(r.explanation||'未填')+'\n錯因／問題：'+(r.mistake||'未填'));details.append(pre);for(const c of r.assessment.review?.checks??[])details.append(el('p',c.prompt+'：'+c.selected+'（'+(c.ok?'辨識符合':'待重練')+'）'));if(Object.hasOwn(notes.mistakes,r.id))details.append(el('p','提交後錯因卡：'+(notes.mistakes[r.id].mistake||'（已清空補充；原稿保留）'),'annotation-note'));
  if(r.progressive?.version===2)for(const a of r.progressive.attempts){const item=el('details');item.append(el('summary',a.question.prompt),el('p','原答：'+gradedAnswerText(a.question,a.answer)),el('p','本題核對：'+(a.result.correct?'符合':'需訂正')+' · 協助 '+a.assistance));item.append(el('p','題目版本：'+a.question.version+' · 題目依據：'+a.question.source.label+'｜'+a.question.source.locator,'muted'));if(a.question.numericInitial)item.append(el('p','首次數值：'+(a.question.numericInitial.status==='unknown'?'目前不知道':a.question.numericInitial.value+' '+a.question.numericMeta.unit)));for(const message of a.result.feedback)item.append(el('p',message));details.append(item);}
  // Render tall drawings only when their original record is opened.
  if(hasDrawing(r.drawing))details.addEventListener('toggle',()=>{if(details.open&&!details.dataset.rendered){details.append(renderAnswerDrawing(r.drawing));details.dataset.rendered='1';}});
  const remove=el('button','刪除此筆紀錄','text-button danger-text');remove.onclick=async()=>{const dialog=$('delete-dialog');dialog.returnValue='cancel';dialog.showModal();dialog.querySelector('button[value="cancel"]').focus();const value=await new Promise(resolve=>dialog.addEventListener('close',()=>resolve(dialog.returnValue),{once:true}));if(value!=='delete')return;state.records=state.records.filter(x=>x.id!==r.id);persist();paintStats();renderHistory();};
  card.append(head,info,el('p',r.assessment.text,'assessment-note'),details,remove);$('history-list').append(card);
 }
}


function beginNewAttempt(){if(!lastSubmitted)return;const refreshGraded=gradedSubmissionView===currentDay;lastSubmitted=null;gradedSubmissionView=null;$('submission-feedback').hidden=true;approvedReferences.clear();for(const id of ['concept-details','guide-details','answer-details'])$(id).open=false;paintSession();if(refreshGraded&&usesGraded())paintReview();}
function paintSession(){
 if(!course)return;
 const phases=sessionPhases(prefs.minutes,currentDay,TOPIC_ID),key=JSON.stringify(phases),ms=elapsed(),index=phaseAt(phases,ms);
 if(key!==phaseKey){phaseKey=key;activePhase=-2;$('phase-strip').replaceChildren();for(const p of phases){const part=el('div',undefined,'phase-segment phase-'+p.id);part.style.flexGrow=p.minutes;part.append(el('span',p.label),el('small',p.minutes+' 分'));$('phase-strip').append(part);}}
 [...$('phase-strip').children].forEach((part,i)=>{const p=phases[i],percent=Math.max(0,Math.min(100,(ms-p.startMs)/(p.endMs-p.startMs)*100));part.classList.toggle('is-current',i===index);part.classList.toggle('is-done',ms>=p.endMs);part.style.setProperty('--phase-progress',percent+'%');if(i===index)part.setAttribute('aria-current','step');else part.removeAttribute('aria-current');});
 if(index!==activePhase){activePhase=index;$('phase-hint').textContent=index<0?'本次時間已完成，請核對並留下紀錄。':phases[index].label+'｜'+phases[index].hint;}
 const locked=referenceLocked(phases,ms,!!lastSubmitted);$('answer-references').classList.toggle('is-locked',locked);
 for(const id of ['concept-details','guide-details','answer-details'])$(id).classList.toggle('is-locked',currentReferenceAccess(id).locked);
 $('reference-status').textContent=lastSubmitted?'本次已提交，可自由核對參考。':!currentReferenceAccess('concept-details').locked?'回想與讀題可自由查看觀念速查，不記提示；完整參考仍會記錄提示。':'已開始手算 · 重開觀念速查先選提示等級；完整答案會記錄已看答案。';
 if(reviewAccessKey!==String(inWorkPhase()))paintReview();if(awaitingLink)followWaitingLink();if(usesGraded()&&state.drafts[currentDay]?.progressive?.version===2)refreshGradedLimit($('graded-practice'),state.drafts[currentDay].progressive,ms);
 $('mobile-timer').textContent=tickFrom===null?'▶ 計時':'Ⅱ 暫停';
 for(const b of document.querySelectorAll('[data-mobile-action]'))b.disabled=!editor?.[b.dataset.mobileAction==='undo'?'past':'future'].length;
}
function openReference(id,level){
 if(!lastSubmitted&&level>0){recordHint(draft(),level);$('hint').value=String(draft().hint);capture();persist();refreshDayOptions();}
 approvedReferences.add(id);$(id).open=true;
}
function currentReferenceAccess(id){const ms=elapsed();return referenceAccess(id,sessionPhases(prefs.minutes,currentDay,TOPIC_ID),ms,{started:!!state.drafts[currentDay]?.startedAt||ms>0,submitted:!!lastSubmitted});}
function requestReference(id){
 if(!course)return;
 const access=currentReferenceAccess(id);
 if(access.locked){pendingReference=id;$('hint-preview').textContent='';const first=$('hint-dialog').querySelector('[data-hint-level="1"]');first.textContent=id==='concept-details'?'1 · 查看觀念速查（一般提醒）':'1 · 只看方向提醒';$('hint-dialog').showModal();first.focus();return;}
 openReference(id,access.hint);
}
for(const id of ['concept-details','guide-details','answer-details']){
 $(id).querySelector('summary').addEventListener('click',e=>{e.preventDefault();if($(id).open){$(id).open=false;return;}requestReference(id);});
 $(id).addEventListener('toggle',()=>{if($(id).open&&!approvedReferences.has(id)){$(id).open=false;requestReference(id);}});
}
for(const b of document.querySelectorAll('[data-hint-level]'))b.onclick=()=>{
 const level=Number(b.dataset.hintLevel);recordHint(draft(),level);$('hint').value=String(draft().hint);capture();persist();refreshDayOptions();
 if(level===1&&pendingReference!=='concept-details'){$('hint-preview').textContent=RECALL[TOPIC_ID]+'（已記錄方向提示；可返回作答。）';return;}
 $('hint-dialog').close();openReference(level===2?'concept-details':pendingReference,level);$(level===2?'concept-details':pendingReference).scrollIntoView({block:'start'});
};
$('hint-close').onclick=()=>$('hint-dialog').close();
function showFeedback(record){
 lastSubmitted=record;$('submission-feedback').hidden=false;$('feedback-title').textContent='D'+String(record.day).padStart(2,'0')+' · 本次練習已提交';
 $('feedback-metrics').textContent=(record.progressive?numericRecognitionNote(record.progressive):'')+(record.assessment.total?'數值符合 '+record.assessment.correct+'／'+record.assessment.total:'數值尚未核對，待教練審閱')+' · '+(record.progressive?STAGES[record.progressive.stage]:'舊版作答')+' · 提示等級 '+record.hint+' · 錯因：'+record.errorType;
 $('feedback-mistake').value=notes.mistakes[record.id]?.mistake??record.mistake;$('feedback-status').textContent='';$('feedback-next').disabled=record.day===30;paintSession();$('submission-feedback').scrollIntoView({block:'start'});$('feedback-title').focus({preventScroll:true});
}
$('feedback-mistake').addEventListener('input',()=>{if(!lastSubmitted)return;notes.mistakes[lastSubmitted.id]={mistake:$('feedback-mistake').value,updatedAt:now()};$('feedback-status').textContent=noteSaveMessage();paintStats();});
$('feedback-export').onclick=()=>{if(lastSubmitted)download(coachSummary({...state,records:[lastSubmitted],drafts:{}},TOPICS[TOPIC_ID].name)+notesMarkdown(notes,[lastSubmitted]),`learning-review-${TOPIC_ID}-D${String(lastSubmitted.day).padStart(2,'0')}.md`);};
$('feedback-review').onclick=()=>{if(!lastSubmitted)return;const due=reviewDate();notes.reviews[lastSubmitted.day]={due,scheduledAt:now()};$('feedback-status').textContent='已排 '+due+' 重做（本機待重練清單；無推播）。'+noteSaveMessage();paintStats();};
$('feedback-next').onclick=()=>{if(lastSubmitted)openLesson(lastSubmitted.day+1);};
$('usage-feedback').value=notes.feedback;
$('usage-feedback').addEventListener('input',()=>{notes.feedback=$('usage-feedback').value;$('usage-feedback-status').textContent=noteSaveMessage();});
$('mobile-timer').onclick=()=>{if(tickFrom===null)$('start').click();else $('pause').click();};
$('mobile-submit').onclick=()=>{if(course)$('practice-form').requestSubmit();};
$('mobile-focus').onclick=()=>$('focus-drawing').click();
for(const b of document.querySelectorAll('[data-mobile-jump]'))b.onclick=()=>$(b.dataset.mobileJump).scrollIntoView({block:'start',behavior:prefs.reduceMotion?'instant':'smooth'});
for(const b of document.querySelectorAll('[data-mobile-action]'))b.onclick=()=>editor?.action(b.dataset.mobileAction);
$('numeric-fields').addEventListener('keydown',e=>{if(e.key!=='Enter')return;e.preventDefault();const fields=[...document.querySelectorAll('[data-answer]')],next=fields[fields.indexOf(e.target)+1];(next??$('reasoning')).focus();});
new ResizeObserver(()=>document.documentElement.style.setProperty('--session-clock-height',Math.ceil($('session-clock').getBoundingClientRect().height)+'px')).observe($('session-clock'));

$('start').onclick=()=>{if(!course)return;beginNewAttempt();const d=draft();if(!d.startedAt)d.startedAt=now();tickFrom=performance.now();$('start').disabled=true;$('pause').disabled=false;$('timer-note').textContent='計時中 · 離開分頁會自動暫停。';persist();};$('pause').onclick=pause;
$('practice-form').addEventListener('input',()=>{beginNewAttempt();capture();persist();});$('practice-form').addEventListener('change',e=>{if(e.target.closest('#written-answer'))beginNewAttempt();capture();persist();});
function submitGradedLesson(){pause();const d=capture(),p=reviewDraft();if(!p.attempts.length&&!d.reasoning.trim()&&!d.explanation.trim()&&!Object.values(d.values).some(v=>v.trim())&&!hasDrawing(d.drawing)){$('result').textContent='請先留下本課圖解、推導或一題已核對練習，再儲存。';return;}if(d.hint>p.assistance)revealSupport(p,d.hint,'lesson-reference');p.activeMs=Math.max(p.activeMs,Math.round(classicActiveMs(d)));const hasNumeric=Object.values(d.values).some(v=>v.trim()),assessment=assess(hasNumeric?lessonFor().fields:[],d.values,d.hint),outcome=practiceOutcome(p);assessment.review={stage:p.stage,assistance:p.assistance,checks:[],text:p.assistance?outcome.text:'已留下本課無提示原稿；圖解與推導待教練核對。'};assessment.text=assessment.review.text+' '+assessment.text;const record=submitClassic(state,currentDay,{id:crypto.randomUUID(),submittedAt:now(),curriculumVersion:draftView().course.version,assessment},blank());gradedSubmissionView=currentDay;const saved=persist();showDay(currentDay);$('result').textContent=(saved?'本次作答已存至瀏覽器。':'尚未保存，請立即匯出備份。')+assessment.text;paintStats();showFeedback(record);cloud?.submitted();}
$('practice-form').onsubmit=e=>{e.preventDefault();if(usesGraded()){submitGradedLesson();return;}pause();const d=capture();const p=reviewDraft(),m=currentMaterial();if(p.stage!=='independent'&&!inWorkPhase()&&p.assistance===0){$('result').textContent='請先在手算階段完成辨識或補完，再提交作答。';return;}if(p.stage==='recognize'&&p.mode==='progressive'){const r=recognitionResult(m,p);if(!r.complete){$('result').textContent='請先選完候選，再儲存辨識作答。';return;}p.checked=true;}if(p.stage!=='recognize'&&!d.reasoning.trim()&&!d.explanation.trim()&&!Object.values(d.values).some(v=>v.trim())&&!hasDrawing(d.drawing)){$('result').textContent='請先畫圖或填寫答案、推導、白話解釋，再儲存作答。';return;}const hasNumeric=Object.values(d.values).some(v=>v.trim());const assessment=assess(hasNumeric?lessonFor().fields:[],d.values,d.hint);markSupport(p,d.hint);assessment.review=reviewOutcome(p,m,d.hint,d.answerViewed);assessment.text=numericRecognitionNote(p)+assessment.review.text+' '+assessment.text;if(hasDrawing(d.drawing))assessment.text='圖解已保留；'+assessment.text;const record=submitClassic(state,currentDay,{id:crypto.randomUUID(),submittedAt:now(),curriculumVersion:draftView().course.version,assessment},blank());const saved=persist();showDay(currentDay);$('result').textContent=(saved?'本次作答已存至瀏覽器。':'作答保留於本頁記憶體，請立即匯出備份。')+assessment.text;paintStats();showFeedback(record);cloud?.submitted();};
document.querySelectorAll('[data-tab]').forEach(el=>el.onclick=()=>showTab(el.dataset.tab));$('day-select').onchange=e=>switchDay(Number(e.target.value));
$('prev-day').onclick=()=>switchDay(currentDay-1);$('next-day').onclick=()=>switchDay(currentDay+1);
$('resume').onclick=()=>openLesson(nextLesson(state).day);$('open-review').onclick=()=>{$('route-filter').value='review';$('route-search').value='';showTab('route');};
for(const id of ['route-filter','route-search'])$(id).addEventListener('input',renderRoute);for(const id of ['history-filter','history-day'])$(id).addEventListener('change',renderHistory);
for(let d=1;d<=30;d++){const o=el('option','D'+String(d).padStart(2,'0'));o.value=d;$('history-day').append(o);}
document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>showTab(b.dataset.open));document.querySelector('.brand').onclick=e=>{e.preventDefault();showTab('overview');};
document.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{$(b.dataset.jump).scrollIntoView({block:'start',behavior:prefs.reduceMotion?'instant':'smooth'});});
for(const id of ['pref-minutes','pref-large','pref-motion','pref-today'])$(id).onchange=()=>{prefs.minutes=Number($('pref-minutes').value);prefs.largeText=$('pref-large').checked;prefs.reduceMotion=$('pref-motion').checked;prefs.startToday=$('pref-today').checked;applyPrefs();savePrefs(true);paintLessonMeta();};
$('pref-start-level').onchange=()=>saveStart($('pref-start-level').value);
for(const b of document.querySelectorAll('[data-start-level]'))b.onclick=()=>saveStart(b.dataset.startLevel,true);
$('skip-start-level').onclick=()=>saveStart('C',true);
$('pref-review-mode').onchange=()=>{prefs.reviewMode=$('pref-review-mode').value;savePrefs(true);};applyPrefs();
function download(value,name){const blob=new Blob([value],{type:name.endsWith('.md')?'text/markdown;charset=utf-8':'application/json;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
const formulas=formulaStore(TOPIC_ID,SANDBOX);
async function exportSummary(){
 pause();
 const memory=formulas.sync();
 let text=coachSummary(state,TOPICS[TOPIC_ID].name)+notesMarkdown(notes,state.records);
 if(hasMemory(memory)){
  try{
   const {allFormulaCards}=await import('./studio/formulas.js?v=0.70.0');
   text+=memoryMarkdown(allFormulaCards(TOPIC_ID),memory);
  }catch{ text+='\n## 公式抽背\n\n公式清單未能載入，抽背紀錄請見完整 JSON。\n'; }
 }
 download(text,'learning-review-'+TOPIC_ID+'.md');
 $('export-status').textContent='已匯出教練回顧摘要；完整圖解請另附 JSON。';
}
$('export-summary').onclick=exportSummary;$('history-export').onclick=exportSummary;
$('export-original').onclick=()=>{if(typeof unreadRaw!=='string')return;download(unreadRaw,`learning-lab-original-${TOPIC_ID}.json`);$('export-status').textContent='原始未讀取資料已交給瀏覽器下載；內容未重寫，請保留並交給教練核對。';};
$('export').onclick=()=>{
 pause();
 const memory=formulas.sync();
 const data={...state,...focusLog.backup(),exportedAt:now(),source:'learning-lab-browser-v0.70.0',localPracticeNotes:notes,...(hasMemory(memory)?{localFormulaMemory:memory}:{})};
 download(JSON.stringify(data,null,2),`learning-lab-${TOPIC_ID}-${new Date().toISOString().slice(0,10)}.json`);if(!SANDBOX&&formulas.readable&&focusLog.readable()&&!unreadRaw)noteSync(TOPIC_ID,'file',Date.now());$('export-status').textContent='已交給瀏覽器下載，請確認檔案確實保存。'+(formulas.readable?'':'無法讀取原抽背紀錄，僅匯出本頁可用的進度。')+(focusLog.readable()?'':'特訓與加練僅匯出可讀取的紀錄。')+(unreadRaw?'另請下載原始未讀取資料。':'');};
$('import').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>20*1024*1024)throw Error('檔案超過20MB。');
 pause();
 const incoming=JSON.parse(await file.text());
 if(!writable)throw Error('本頁已停止覆寫，請先匯出備份再重新整理。');
 const merged=mergeLocalBackup(state,incoming);
 expected=focusLog.withImport(incoming.localFocusWork,()=>safeSave(localStorage,merged,expected));
 state=merged;
 notes=mergeNotes(notes,mergeNotes(incoming.localPracticeNotes,incoming.practiceNotes));
 const notesSaved=saveNotes();
 const memory=normalizeMemory(incoming.localFormulaMemory);
 const memoryNote=hasMemory(memory)?(formulas.merge(memory)?'公式抽背進度已合併。':'抽背進度僅保留在本頁，請立即匯出完整 JSON。'):'';
 $('usage-feedback').value=notes.feedback;
 showDay(currentDay);paintStats();cloud?.changed();
 $('usage-feedback-status').textContent=notesSaved?'已合併本機補充註記。':'補充註記尚未保存，請匯出 JSON。';
 $('import-status').textContent=`已合併，共 ${state.records.length} 筆作答。`+(incoming.localFocusWork?'特訓與加練紀錄已合併。':'')+memoryNote+(notesSaved?'':'補充註記尚未保存，請立即匯出完整 JSON。');
 }catch(err){$('import-status').textContent='未匯入：'+err.message;}e.target.value='';};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});window.addEventListener('pagehide',pause);window.addEventListener('storage',e=>{if(e.key===KEY&&e.newValue!==expected){writable=false;pause();storageMessage('另一個分頁已更新紀錄，本頁已停止覆寫。請匯出本頁資料，再重新整理合併。',true);}});
setInterval(()=>{const ms=elapsed();$('timer').textContent=timeText(ms);$('session-progress').value=Math.min(ms,prefs.minutes*60000);$('time-target').textContent=ms>=prefs.minutes*60000?'已達本次目標，可核對並記錄':'目標 '+prefs.minutes+' 分鐘';paintSession();},250);setInterval(()=>{if(tickFrom!==null){bankTick();persist();paintStats();}},5000);

const topic=TOPICS[TOPIC_ID];
document.title='學習工作室｜'+topic.name;
$('topic-name').textContent=topic.name+' · 30天複習';
$('hero-description').textContent=topic.description;
$('route-description').textContent=topic.route;
$('backup-topic').textContent='目前主題：'+topic.name+'。匯出及還原僅處理這個主題；另一科請切換後另行備份。';
for(const [id,item] of Object.entries(TOPICS)){const option=document.createElement('option');option.value=id;option.textContent=item.name+(id==='reinforced-concrete'?'（含預力）':'');$('topic-select').append(option);}
$('topic-select').value=TOPIC_ID;
$('topic-select').onchange=e=>{const next=e.target.value;if(course){pause();const d=capture();if(!keepDraft(d))delete state.drafts[currentDay];if(!persist()){$('topic-select').value=TOPIC_ID;storageMessage('尚有未保存資料，請先匯出備份，再切換主題。',true);return;}}const url=new URL(location.href);url.searchParams.set('topic',next);url.searchParams.set('v','0.70.0');url.hash='';location.assign(url.href);};
if(TOPIC_ID!=='structural-analysis'){
 $('step-do').textContent='02 / 做什麼 · 17分鐘';$('step-check').textContent='03 / 怎麼驗收 · 5分鐘';
 $('rhythm-note').textContent='另留3分鐘閉卷提取。可加量至60分鐘；週測20分鐘作答＋10分鐘核對，歷屆題25分鐘作答＋5分鐘檢查。';
 $('problem-note').textContent='本頁列出短題時直接依題設作答；標示自選教材或官方原卷時，請記錄題源與完整條件。係數依題設模型；條文查核需註明規範版本。完整作答由教練審閱。';
 $('guide-details').querySelector('summary').textContent='本課解題提示與白話參考（非逐題數值詳解；會記錄已看答案）';
 $('guide-worked').previousElementSibling.textContent='作答架構與檢核提示';
 $('answer-details').querySelector('summary').textContent='題源與核對方式';
 for(const label of ['排水條件','規範版本','參數選擇','時間分配']){const option=document.createElement('option');option.textContent=label;$('error-type').append(option);}
 $('reasoning').placeholder='記下教材／題號／規範版本、已知條件、受力或應變圖與推導。';
 $('explanation').placeholder='先用自己的話說明模型、適用條件與控制機制。';
 document.querySelector('footer p').textContent=topic.name+'考前複習；具體計算依題目條件及指定規範。提交不等於已通過驗收。';
 document.querySelectorAll('footer a').forEach(a=>a.remove());
}

// Move the same workspace into a native dialog so drawing state and focus are retained.
const workspace=$('answer-workspace'),focusDialog=$('drawing-focus'),focusButton=$('focus-drawing');
const workspaceAnchor=document.createComment('answer workspace');workspace.before(workspaceAnchor);
let questionWasOpen=true,focusScroll=0;
focusButton.onclick=()=>{
 if(focusDialog.open){focusDialog.close();return;}
 editor.cancelDrag();editor.closeMenus();questionWasOpen=$('question-panel').open;focusScroll=window.scrollY;
 if(matchMedia('(max-width: 959px)').matches)$('question-panel').open=false;
 focusDialog.append(workspace);focusButton.textContent='結束專注';focusButton.setAttribute('aria-pressed','true');
 document.body.classList.add('drawing-focused');focusDialog.showModal();focusButton.focus({preventScroll:true});
};
focusDialog.addEventListener('close',()=>{
 editor.cancelDrag();workspaceAnchor.after(workspace);$('question-panel').open=questionWasOpen;
 focusButton.textContent='專注畫圖';focusButton.setAttribute('aria-pressed','false');document.body.classList.remove('drawing-focused');
 window.scrollTo({top:focusScroll,behavior:'instant'});focusButton.focus({preventScroll:true});
});

editor=new DrawingEditor($('drawing-editor'),data=>{beginNewAttempt();const d=draft();d.drawing=data;d.updatedAt=now();persist();});
try{const response=await fetch(TOPICS[TOPIC_ID].curriculum+new URL(import.meta.url).search);if(!response.ok)throw Error('教材讀取失敗');originalCourse=await response.json();if(UNITS?.native){const exam=await fetch(TOPICS[TOPIC_ID].examCurriculum+new URL(import.meta.url).search);if(!exam.ok)throw Error('教材讀取失敗');course=await exam.json();if(course.topicId!==TOPIC_ID||course.days?.length!==30)throw Error('教材主題或課次不正確');}else course=UNITS?UNITS.course(originalCourse):originalCourse;previousCourses=Object.fromEntries(Object.entries(UNITS?.previous??{}).map(([marker,v])=>[marker,v.course(originalCourse,course)]));if(course.days.length!==30||course.days.some((d,i)=>d.day!==i+1)||course.topicId&&course.topicId!==TOPIC_ID)throw Error('教材主題或課次不正確');for(const d of course.days){const option=document.createElement('option');option.value=String(d.day);option.textContent=`D${String(d.day).padStart(2,'0')} · ${d.task.slice(0,30)}`;$('day-select').append(option);}if(course.sources){$('lesson-sources').replaceChildren();for(const source of course.sources){const a=document.createElement('a');a.href=source.url;a.textContent=source.label;a.target='_blank';a.rel='noopener';$('lesson-sources').append(a);}}textDoc($('reference'),course.reference);textDoc($('answers'),course.answers);let savedDay=prefs.startToday&&!location.hash?nextLesson(state).day:(prefs.lastDays[TOPIC_ID]||nextLesson(state).day);try{if(location.hash||!prefs.startToday)savedDay=Number(sessionStorage.getItem(DAY_KEY))||savedDay;}catch{}showDay(Number.isInteger(savedDay)&&savedDay>=1&&savedDay<=30?savedDay:1);$('day-select').disabled=false;$('practice-controls').disabled=false;$('start').disabled=false;paintStats();}catch(e){$('day-title').textContent='教材尚未載入，請重新整理。';storageMessage(e.message,true);$('start').disabled=true;}

cloud=mountCloudHistory({topicId:TOPIC_ID,sandbox:SANDBOX,focusLog,
 onFocusMerge:()=>{if(document.body.dataset.view==='history')renderHistory();},getState:()=>state,download,onMerge:remote=>{
 if(!course)throw Error('請等待教材載入後再合併。');
 if(!writable)throw Error('本頁無法安全寫入，請先匯出紀錄並重新整理。');
 pause();const merged=mergeCloudRecords(state,remote);
 const next=safeSave(localStorage,merged,expected);state=merged;expected=next;showDay(currentDay);paintStats();
}});

import('./studio/daily-points.js?v=0.70.0').then(({mountDailyPoints})=>{
 mountDailyPoints($('daily-points'),{sandbox:SANDBOX,pause});
}).catch(()=>{ $('daily-points').textContent='知識點暫時無法載入，請重新整理。';$('daily-points').hidden=false; });

$('topic-art').append(decorativeImage(TOPIC_ART[TOPIC_ID],'topic-hero',960,640));
matchMedia('(min-width: 601px)').addEventListener('change',()=>loadPanelArt(document.body.dataset.view));
// Opening a linked question never discards an unchecked answer and never lifts a
// closed-book or weekly-test lock. A closed-book link waits for the work phase.
function openLinkedQuestion(id,scroll=true){
 const q=lessonQuestions().find(q=>gradedQuestion(TOPIC_ID,q)===id);
 if(!q)return id.endsWith('-numeric')?'數值變式每次重新出題，已開啟第 '+currentDay+' 課。可在小題核對後選「另做一題數值變式」。':missingQuestion;
 if(!usesGraded())return '本課有舊版未完成草稿，請先提交或保留後再開小題。';
 if(currentDay===7&&!weeklySubmitted())return '本課為限時週測，提交後才能開啟連結的小題。';
 if(!gradedAllowed()){awaitingLink={day:currentDay,question:id};return '目前為閉卷時段；進入手算階段後，會自動開啟連結的小題。';}
 const p=reviewDraft(),answered=x=>!!x&&!x.graded&&(x.response!==undefined||x.numericInitial!==undefined||!!x.numericDraft?.trim()),same=x=>!!x&&!x.graded&&gradedQuestion(TOPIC_ID,x)===id;
 const waiting=p.current?.level===q.level?p.current:p.parked?.[q.level];
 if(!same(waiting)){
  if(answered(waiting))return '同一階段還有未核對的作答，請先核對，再重新開啟連結。';
  if(waiting===p.current)p.current=null;else if(waiting)delete p.parked[q.level];
 }
 setPracticeLevel(p,q.level);
 selectQuestion([q],p,{level:q.level,allowRepeat:true});
 paintReview();
 if(!same(p.current))return '本課練習次數已達上限，請先提交本次作答。';
 if(scroll)$('graded-practice').querySelector('.graded-question')?.scrollIntoView({block:'start'});
 return '';
}
// The phase can change while the reader is writing, so this never moves the page.
function followWaitingLink(){
 if(awaitingLink.day===currentDay&&!gradedAllowed())return;
 const {day,question}=awaitingLink;
 awaitingLink=null;
 showLinkNotice(day===currentDay?openLinkedQuestion(question,false)||'已進入手算階段，連結的小題已開啟。':'',$('overview'));
}
showTab(Object.hasOwn(labels,location.hash.slice(1))?location.hash.slice(1):(prefs.startToday?'today':'overview'));
if(link){
 consumeLink();
 showTab(link.view);
 let notice=link.notice;
 if(course&&link.day){
  switchDay(link.day);
  if(link.question)notice=[notice,openLinkedQuestion(link.question)].filter(Boolean).join('');
 }
 showLinkNotice(notice,$('overview'));
}
