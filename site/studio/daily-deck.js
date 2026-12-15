import {columnReference,lengthHint} from './column-reference.js?v=0.22.2';
import {TOPICS} from '../topics.js?v=0.22.2';
import {dayStatus,nextLesson} from '../learning-flow.js?v=0.22.2';
import {todayRotation} from './helpers.js?v=0.22.2';
import {dailyPlan,dailyTime,dailyExercise,dateKey,dailyKey,markPoint,recentMarks} from './daily-plan.js?v=0.22.2';
import {allFormulaCards} from './formulas.js?v=0.22.2';
import {formulaNode} from './formula-notation.js?v=0.22.2';
import {formulaStore,cardId,localDay,cardStatus,isWeak,statusLabel,memorySummary,rateCard,logReview} from './formula-memory.js?v=0.22.2';
import {compact} from './variant-bank.js?v=0.22.2';
import {trendNumber} from './trends.js?v=0.22.2';
import {problemDiagram} from './diagram.js?v=0.22.2';
import {readDiagram} from './read-diagram.js?v=0.22.2';

export const STUDIO_VIEWS=['daily','practice','corrections','route','trends','formulas','history','backup'];

const SLOT_META=[
 {code:'01 · 晨間必背',short:'早 · 公式',theme:'is-morning',cta:'✦ 翻開公式牌面',cue:'先在腦中默寫完整公式、常數係數與單位，再翻開牌面核對。'},
 {code:'02 · 午間觀念',short:'午 · 觀念',theme:'is-noon',cta:'✦ 翻開觀念解析',cue:'先判斷控制機制、正負號與比例關係，再翻牌檢驗物理觀念。'},
 {code:'03 · 晚間實戰',short:'晚 · 試算',theme:'is-evening',cta:'✦ 抽題開始試算',cue:'抽取今日變式數據，動手算完關鍵第一步數值再核對列式。'}
];

const SUBJECT_TAGS={
 'structural-analysis':'靜不定力法・傾角變位・矩陣剛度',
 'reinforced-concrete':'台灣重力制・112 年新規範對照',
 'steel-structures':'考卷 cm-tf 制・挫屈與接合控制',
 'structural-dynamics':'單多自由度・反應譜與耐震規範',
 'soil-foundations':'有效應力・滲流壓密與基礎承載'
};

const SHORT_NAMES={
 'structural-analysis':'結構學',
 'reinforced-concrete':'鋼筋混凝土',
 'steel-structures':'鋼結構',
 'structural-dynamics':'結構動力',
 'soil-foundations':'土壤與基礎'
};

function el(tag,text,cls){
 const n=document.createElement(tag);
 if(text!==undefined)n.textContent=text;
 if(cls)n.className=cls;
 if(tag==='button')n.type='button';
 return n;
}

function createCardEmblem(slot){
 const ns='http://www.w3.org/2000/svg';
 const svg=document.createElementNS(ns,'svg');
 svg.setAttribute('viewBox','0 0 120 56');
 svg.setAttribute('aria-hidden','true');
 svg.setAttribute('class','card-emblem-svg');
 const add=(tag,attrs)=>{
  const p=document.createElementNS(ns,tag);
  for(const [k,v] of Object.entries(attrs))p.setAttribute(k,String(v));
  svg.append(p);
  return p;
 };
 add('line',{x1:10,y1:46,x2:110,y2:46,stroke:'currentColor','stroke-opacity':'.28','stroke-width':'1.2','stroke-dasharray':'3 3'});
 if(slot===0){
  add('path',{d:'M16 44 Q60 6 104 44',fill:'none',stroke:'#38bdf8','stroke-width':'2.2'});
  add('line',{x1:60,y1:25,x2:60,y2:46,stroke:'#34d399','stroke-width':'1.6'});
  add('circle',{cx:16,cy:44,r:3,fill:'#38bdf8'});
  add('circle',{cx:60,cy:25,r:3.2,fill:'#34d399'});
  add('circle',{cx:104,cy:44,r:3,fill:'#38bdf8'});
 }else if(slot===1){
  add('polygon',{points:'22,44 60,12 98,44',fill:'none',stroke:'#34d399','stroke-width':'2','stroke-linejoin':'round'});
  add('line',{x1:60,y1:12,x2:60,y2:44,stroke:'#38bdf8','stroke-width':'1.6'});
  add('line',{x1:41,y1:28,x2:79,y2:28,stroke:'#38bdf8','stroke-width':'1.4'});
  for(const [cx,cy] of [[22,44],[60,12],[98,44],[60,44]])add('circle',{cx,cy,r:2.8,fill:'#34d399'});
 }else{
  add('path',{d:'M24 44 V16 H84 V44',fill:'none',stroke:'#fbbf24','stroke-width':'2.2','stroke-linejoin':'round'});
  add('path',{d:'M24 44 C26 24 34 16 42 16 H96 C94 26 90 36 84 44',fill:'none',stroke:'#38bdf8','stroke-width':'1.5','stroke-dasharray':'4 3'});
  add('circle',{cx:24,cy:16,r:2.8,fill:'#fbbf24'});
  add('circle',{cx:84,cy:16,r:2.8,fill:'#fbbf24'});
 }
 return svg;
}

export function resolveInitialStudioView(search=''){
 const params=new URLSearchParams(search);
 const explicit=params.get('view');
 if(STUDIO_VIEWS.includes(explicit))return explicit;
 if(params.has('card'))return 'formulas';
 if(params.has('day')||params.get('resume')==='1')return 'practice';
 return 'daily';
}

export function pickBonusFlashcard({memories={},seenIds=new Set(),topicFilter='all',rng=Math.random,today=localDay()}={}){
 const topicIds=topicFilter!=='all'&&TOPICS[topicFilter]?[topicFilter]:Object.keys(TOPICS);
 const all=[];
 for(const topicId of topicIds){
  const mem=memories[topicId]?.cards??{};
  for(const card of allFormulaCards(topicId)){
   const id=cardId(card),key=topicId+':'+id,entry=mem[id],status=cardStatus(entry,today),weak=isWeak(entry);
   all.push({topicId,card,id,key,entry,status,weak});
  }
 }
 if(!all.length)return null;
 let pool=all.filter(item=>!seenIds.has(item.key));
 if(!pool.length)pool=all;
 const tiers=[
  {reason:'到期優先',items:pool.filter(x=>x.status==='due')},
  {reason:'弱項補強',items:pool.filter(x=>x.weak)},
  {reason:'新卡探索',items:pool.filter(x=>x.status==='new')},
  {reason:'跨科複習',items:pool}
 ];
 const chosenTier=tiers.find(t=>t.items.length)||tiers[3];
 const pick=chosenTier.items[Math.min(chosenTier.items.length-1,Math.floor(rng()*chosenTier.items.length))];
 return {...pick,reason:chosenTier.reason};
}

export function subjectMatrixStats({topicId,state,notes,formulaMemory,rotation=todayRotation(),today=localDay()}){
 const records=state?.records??[];
 const doneDays=new Set(records.map(r=>r.day)).size;
 let draftDays=0,reviewDays=0;
 if(state){
  for(let d=1;d<=30;d++){
   const st=dayStatus(state,d,notes);
   if(st.draft)draftDays++;
   if(st.review)reviewDays++;
  }
 }
 const next=state?nextLesson(state):{day:1,reason:'進度起點'};
 const formulas=memorySummary(allFormulaCards(topicId),formulaMemory??{cards:{},days:{}},today);
 const rotationRole=rotation?.primary===topicId?'primary':rotation?.secondary===topicId?'secondary':null;
 return {topicId,doneDays,draftDays,reviewDays,next,formulas,rotationRole};
}

const dayCaption=d=>dateKey(d).slice(5).replace('-','/')+' · 週'+'日一二三四五六'[new Date(dateKey(d)).getUTCDay()];
const markLabel=mark=>mark==='known'?'✓ 已記住':mark==='review'?'↻ 待複習':'未翻牌';

export function mountDailyDeck(root,{
 currentTopic,
 sandbox=false,
 getCourse,
 readTopicState,
 readTopicNotes,
 formulaDetails,
 onNavigate,
 pause,
 notify
}){
 const storeKey=dailyKey(sandbox);
 const stores=Object.fromEntries(Object.keys(TOPICS).map(id=>[id,formulaStore(id,sandbox)]));
 const courseCache=new Map();
 const bonusSeen=new Set();
 let clock=dailyTime(),day=clock.day,plan=dailyPlan(day);
 let marks={},canSave=true;
 const flipped=[false,false,false];

 const hero=el('div',undefined,'deck-hero');
 const heroCopy=el('div',undefined,'deck-hero-copy');
 const topMeta=el('div',undefined,'deck-top-meta');
 const dateSelect=el('select',undefined,'deck-date-select');
 dateSelect.id='deck-date';
 dateSelect.setAttribute('aria-label','選擇近七天牌組');
 topMeta.append(el('span','跨五科每日輪動牌組','eyebrow'),dateSelect);
 heroCopy.append(
  topMeta,
  el('h1','每日必學三卡抽牌艙'),
  el('p','每天開站先翻開三張跨科核心牌完成破冰自評，再由下方五科戰情矩陣進入單科三欄演算工作台。')
 );

 const gauge=el('div',undefined,'deck-gauge');
 const gaugeHead=el('div',undefined,'deck-gauge-head');
 const scoreEl=el('strong','0 / 3','deck-score');
 scoreEl.id='deck-score';
 gaugeHead.append(el('span','今日破冰完賽'),scoreEl);
 const pips=el('div',undefined,'deck-pips');
 const pipNodes=SLOT_META.map((m,i)=>{
  const pip=el('button',m.short,'deck-pip');
  pip.onclick=()=>focusCard(i,true);
  pips.append(pip);
  return pip;
 });
 const bonusTrigger=el('button','⚡ 隨機加抽跨科快閃卡','bonus-trigger-btn');
 bonusTrigger.id='bonus-draw-trigger';
 gauge.append(gaugeHead,pips,bonusTrigger);
 hero.append(heroCopy,gauge);

 const storageAlert=el('p',undefined,'notice');
 storageAlert.hidden=true;
 storageAlert.setAttribute('role','status');

 const deckGrid=el('div',undefined,'deck-cards-grid');
 const bonusHost=el('section',undefined,'bonus-draw-pod paper');
 bonusHost.id='bonus-draw-pod';
 bonusHost.hidden=true;

 const matrixSection=el('section',undefined,'subject-matrix-section');
 matrixSection.id='subject-matrix';
 const matrixHead=el('div',undefined,'matrix-heading');
 const matrixTitles=el('div');
 matrixTitles.append(el('p','選擇今日主修戰場','eyebrow'),el('h2','五科演練戰情矩陣'));
 const matrixRotBadge=el('span',undefined,'matrix-rotation-pill');
 matrixHead.append(matrixTitles,matrixRotBadge);
 const matrixGrid=el('div',undefined,'subject-matrix-grid');
 matrixSection.append(matrixHead,matrixGrid);

 root.replaceChildren(hero,storageAlert,deckGrid,bonusHost,matrixSection);

 root.addEventListener('click',()=>pause?.(),true);

 function readMarks(){
  if(!canSave)return;
  try{
   const data=JSON.parse(localStorage.getItem(storeKey)??'{}');
   if(!data||typeof data!=='object'||Array.isArray(data))throw Error();
   marks=recentMarks(data,clock.day);
  }catch{
   canSave=false;
   storageAlert.hidden=false;
   storageAlert.textContent='無法存取本機每日抽卡紀錄，本次自評僅保留於目前頁面。';
  }
 }

 const currentRow=()=>marks[dateKey(day)]??[null,null,null];

 function saveMark(slotIndex,value){
  if(dailyTime().day!==clock.day){refreshTime();return;}
  readMarks();
  const nextVal=currentRow()[slotIndex]===value?null:value;
  marks=markPoint(marks,clock.day,day,slotIndex,nextVal);
  if(canSave){
   try{localStorage.setItem(storeKey,JSON.stringify(marks));}
   catch{
    canSave=false;
    storageAlert.hidden=false;
    storageAlert.textContent='無法寫入本機每日抽卡紀錄，本次自評僅保留於目前頁面。';
   }
  }
  paintStatus();
 }

 async function loadTopicCourse(topicId){
  const active=getCourse?.();
  if(active?.topic===topicId)return active;
  if(!courseCache.has(topicId)){
   const url=new URL('./content/'+topicId+'.json?v=0.22.2',import.meta.url);
   courseCache.set(topicId,fetch(url).then(r=>{
    if(!r.ok)throw Error('課程尚未載入');
    return r.json();
   }).catch(err=>{
    courseCache.delete(topicId);
    throw err;
   }));
  }
  return courseCache.get(topicId);
 }

 function rebuildDates(){
  dateSelect.replaceChildren();
  for(let d=clock.day;d>clock.day-7;d--){
   dateSelect.add(new Option(dayCaption(d),String(d)));
  }
  dateSelect.value=String(day);
 }

 function updateNavBadge(){
  const navBadge=document.getElementById('daily-nav-badge');
  if(!navBadge)return;
  const todayMarks=marks[dateKey(clock.day)]??[];
  const done=todayMarks.filter(Boolean).length;
  navBadge.textContent=done+'/3';
  navBadge.classList.toggle('is-complete',done===3);
  navBadge.hidden=false;
 }

 const cardElements=[];

 function focusCard(i,autoFlip=false){
  const card=cardElements[i];
  if(!card)return;
  if(autoFlip&&!flipped[i])card.setFlipped(true);
  card.root.scrollIntoView({block:'nearest',behavior:'smooth'});
 }

 function makeStampFooter(slotIndex){
  const bar=el('div',undefined,'card-stamp-bar');
  const buttons=['known','review'].map(rate=>{
   const label=rate==='known'?'✓ 記住了':'↻ 再複習';
   const btn=el('button',label,'secondary stamp-btn is-'+rate);
   btn.dataset.rate=rate;
   btn.onclick=()=>saveMark(slotIndex,rate);
   bar.append(btn);
   return btn;
  });
  return {bar,buttons};
 }

 function buildMiniCalc(container,exercise,onSolved){
  const {item,givens,step:q}=exercise;
  const sketch=el('details',undefined,'dp-sketch');
  sketch.append(el('summary','展開本題結構示意圖'));
  sketch.ontoggle=()=>{
   if(sketch.open&&sketch.childElementCount===1)sketch.append(readDiagram(problemDiagram(item),item));
  };
  const form=el('form',undefined,'deck-calc-form');
  const label=el('label','求：'+q.label+(q.unit?'（'+q.unit+'）':''));
  const input=el('input');
  input.type='text';
  input.inputMode='decimal';
  input.maxLength=60;
  input.placeholder='輸入計算數值';
  const sign=el('button','±','secondary');
  sign.setAttribute('aria-label','切換試算正負號');
  sign.onclick=()=>{
   const raw=input.value.trim();
   input.value=/^[-−－]/.test(raw)?raw.slice(1):'-'+raw.replace(/^\+/,'');
   input.dispatchEvent(new Event('input'));
   input.focus();
  };
  const check=el('button','核對數值');
  check.type='submit';
  const row=el('div',undefined,'deck-calc-row');
  row.append(input,sign,check);
  const feedback=el('p',undefined,'deck-calc-feedback');
  feedback.setAttribute('role','status');
  input.oninput=()=>{feedback.textContent='';};
  form.onsubmit=ev=>{
   ev.preventDefault();
   const value=trendNumber(input.value);
   if(!Number.isFinite(value)){feedback.textContent='請填寫有效數值，單位不需輸入。';input.focus();return;}
   const integer=['stability','bolt'].includes(item.model);
   const ok=integer?value===q.value:Math.abs(q.value-value)<=Math.max(.000001,Math.abs(q.value)*.01);
   feedback.textContent=ok?'核對正確！已解鎖下方列式與完整課次入口。':
    integer&&!Number.isInteger(value)?'此題需填寫整數。':
    value*q.value<0?'正負號相反，請檢查受力或座標方向。':
    lengthHint(item,value)||(value>q.value?'數值偏大。':'數值偏小。')+q.rule;
   feedback.className='deck-calc-feedback '+(ok?'is-ok':'is-bad');
   if(ok)onSolved();
  };
  form.append(label,row,feedback);
  if(item.columnEnd)container.classList.add('column-exercise');
  container.append(el('p',givens,'deck-givens preserve-lines'),sketch,form);
 }

 function buildDeckCards(){
  deckGrid.replaceChildren();
  cardElements.length=0;
  for(let i=0;i<3;i++){
   const meta=SLOT_META[i];
   const topicId=i===0?plan.formulaTopic:plan.topic;
   const topicName=SHORT_NAMES[topicId]??TOPICS[topicId].name;
   const cardRoot=el('article',undefined,'tactical-card '+meta.theme);
   cardRoot.dataset.slot=String(i);

   const cover=el('div',undefined,'card-face card-face-cover');
   const coverTop=el('div',undefined,'card-face-top');
   const slotTag=el('span',meta.code,'card-slot-code');
   const sealBadge=el('span','未翻牌','card-seal-badge');
   coverTop.append(slotTag,sealBadge);

   const coverSubject=el('div',undefined,'card-subject-row');
   coverSubject.append(el('span',topicName,'card-subject-pill'));
   if(i===0)coverSubject.append(el('span',plan.card.cat,'card-cat-pill'));
   else coverSubject.append(el('span','D'+String(plan.lessonDay).padStart(2,'0'),'card-cat-pill'));

   const coverBody=el('div',undefined,'card-cover-body');
   const coverTitle=i===0?formulaNode('h3',plan.card.name,'card-cover-title'):el('h3','載入今日考點中…','card-cover-title');
   const coverCue=el('p',meta.cue,'card-cover-cue');
   coverBody.append(createCardEmblem(i),coverTitle,coverCue);

   const flipBtn=el('button',meta.cta,'card-flip-btn');
   cover.append(coverTop,coverSubject,coverBody,flipBtn);

   const openFace=el('div',undefined,'card-face card-face-open');
   openFace.hidden=true;
   const openTop=el('div',undefined,'card-face-top');
   const openMeta=el('div',undefined,'badge-group');
   openMeta.append(el('span',meta.short,'soft-badge'),el('span',topicName,'soft-badge'));
   const foldBack=el('button','↺ 蓋回牌面','secondary card-refold-btn');
   openTop.append(openMeta,foldBack);

   const openBody=el('div',undefined,'card-open-body');
   const stamp=makeStampFooter(i);
   openFace.append(openTop,openBody,stamp.bar);

   function setFlipped(open){
    flipped[i]=open;
    cover.hidden=open;
    openFace.hidden=!open;
    cardRoot.classList.toggle('is-open',open);
    const activeFace=open?openFace:cover;
    activeFace.classList.remove('is-flipping');
    void activeFace.offsetWidth;
    activeFace.classList.add('is-flipping');
   }

   flipBtn.onclick=()=>setFlipped(true);
   foldBack.onclick=()=>setFlipped(false);

   if(i===0){
    const c=plan.card;
    openBody.append(
     formulaNode('h3',c.name,'card-open-title'),
     formulaNode('div',c.formula,'formula-box'),
     formulaNode('p',c.note,'formula-note')
    );
    if(formulaDetails)openBody.append(formulaDetails(c,topicId));
    const jumpFormula=el('button','前往'+topicName+'公式記憶庫 →','secondary card-jump-btn');
    jumpFormula.onclick=()=>onNavigate({topic:topicId,view:'formulas',card:cardId(c)});
    openBody.append(jumpFormula);
   }else{
    openBody.append(el('p','正在載入題組模型…','muted'));
    loadTopicCourse(topicId).then(loadedCourse=>{
     if(plan.day!==day)return;
     const task=dailyExercise(plan,loadedCourse);
     if(i===1){
      coverTitle.replaceWith(formulaNode('h3',task.question,'card-cover-title'));
      openBody.replaceChildren(
       formulaNode('h3',task.question,'card-open-title'),
       formulaNode('div',task.answer,'deck-concept-answer')
      );
      const pairBtn=el('button','⚡ 連動翻開 03 晚間同題型試算 →','secondary card-jump-btn');
      pairBtn.onclick=()=>focusCard(2,true);
      openBody.append(pairBtn);
     }else{
      coverTitle.textContent=task.item.title;
      coverCue.textContent='目標快算：'+task.step.label+(task.step.unit?'（'+task.step.unit+'）':'')+'。翻開即可直接輸入試算。';
      openBody.replaceChildren(el('h3',task.item.title,'card-open-title'));
      const answerBox=el('div',undefined,'deck-step-solution');
      answerBox.hidden=true;
      const showAnsBtn=el('button','查看列式與標準答案','secondary card-jump-btn');
      const revealStep=()=>{
       answerBox.hidden=false;
       showAnsBtn.textContent='已展開列式與答案';
       showAnsBtn.disabled=true;
      };
      showAnsBtn.onclick=()=>revealStep();
      buildMiniCalc(openBody,task,revealStep);
      const jumpLesson=el('button',`進入 ${topicName} D${String(plan.lessonDay).padStart(2,'0')} 三欄演算台 →`,'card-jump-btn');
      jumpLesson.onclick=()=>onNavigate({topic:topicId,view:'practice',day:plan.lessonDay});
      answerBox.append(
       el('p',task.step.rule,'formula-note'),
       el('div',task.step.expression+' = '+compact(task.step.value)+' '+task.step.unit,'formula-box'),
       ...(task.item.columnEnd?[columnReference(task.item)]:[]),jumpLesson
      );
      openBody.append(showAnsBtn,answerBox);
     }
    }).catch(()=>{
     coverTitle.textContent=topicName+'考點暫時無法載入';
     openBody.replaceChildren(el('p','課程資料暫時無法載入，請重新整理頁面。','muted'));
    });
   }

   cardRoot.append(cover,openFace);
   deckGrid.append(cardRoot);
   cardElements.push({root:cardRoot,sealBadge,stampButtons:stamp.buttons,setFlipped});
  }
 }

 function paintStatus(){
  const row=currentRow();
  const doneCount=row.filter(Boolean).length;
  scoreEl.textContent=doneCount+' / 3';
  hero.classList.toggle('is-all-clear',doneCount===3);
  for(let i=0;i<3;i++){
   const mark=row[i],entry=cardElements[i],pip=pipNodes[i];
   const isActiveSlot=day===clock.day&&clock.slot===i;
   if(entry){
    entry.root.dataset.mark=mark??'';
    entry.root.classList.toggle('is-active-slot',isActiveSlot);
    entry.sealBadge.textContent=markLabel(mark);
    entry.sealBadge.className='card-seal-badge'+(mark?' is-'+mark:'');
    for(const b of entry.stampButtons)b.setAttribute('aria-pressed',String(mark===b.dataset.rate));
   }
   if(pip){
    pip.dataset.mark=mark??'';
    pip.classList.toggle('is-now',isActiveSlot);
    pip.textContent=SLOT_META[i].short+(mark==='known'?' ✓':mark==='review'?' ↻':'');
   }
  }
  for(const opt of dateSelect.options){
   const d=Number(opt.value),r=marks[dateKey(d)]??[];
   const done=r.filter(Boolean).length,rev=r.filter(v=>v==='review').length;
   opt.textContent=(d===clock.day?'今天 ':'')+dayCaption(d)+`（${done}/3`+(rev?` · 待複習 ${rev}`:'')+'）';
  }
  updateNavBadge();
 }

 let bonusTopicFilter='all';
 function drawBonusCard(){
  bonusHost.hidden=false;
  const memories=Object.fromEntries(Object.entries(stores).map(([id,st])=>[id,st.sync()]));
  const picked=pickBonusFlashcard({memories,seenIds:bonusSeen,topicFilter:bonusTopicFilter,today:localDay()});
  if(!picked){
   bonusHost.replaceChildren(el('p','目前無可抽選的公式卡。','muted'));
   return;
  }
  bonusSeen.add(picked.key);
  const {topicId,card,id,entry,reason}=picked;
  const topicName=SHORT_NAMES[topicId]??TOPICS[topicId].name;

  const head=el('div',undefined,'bonus-head');
  const titleGroup=el('div',undefined,'badge-group');
  titleGroup.append(
   el('span','⚡ 跨科快閃加抽','bonus-kicker'),
   el('span',topicName,'soft-badge'),
   el('span',card.cat,'soft-badge'),
   el('span',reason,'soft-badge'),
   el('span',statusLabel(entry,localDay()),'soft-badge memory-badge is-'+cardStatus(entry,localDay()))
  );

  const controls=el('div',undefined,'bonus-controls');
  const filterSel=el('select',undefined,'bonus-topic-select');
  filterSel.setAttribute('aria-label','加抽科目範圍');
  filterSel.add(new Option('五科智慧隨機（到期／弱卡優先）','all'));
  for(const [tid,t] of Object.entries(TOPICS))filterSel.add(new Option('鎖定：'+t.name,tid));
  filterSel.value=bonusTopicFilter;
  filterSel.onchange=()=>{bonusTopicFilter=filterSel.value;drawBonusCard();};

  const redrawBtn=el('button','🎲 再抽一張','secondary');
  redrawBtn.onclick=()=>drawBonusCard();
  const closeBtn=el('button','✕ 收起','secondary');
  closeBtn.onclick=()=>{bonusHost.hidden=true;};
  controls.append(filterSel,redrawBtn,closeBtn);
  head.append(titleGroup,controls);

  const stage=el('div',undefined,'bonus-card-stage is-flipping');
  const questionSide=el('div',undefined,'bonus-question-side');
  questionSide.append(
   formulaNode('h3',card.name,'bonus-card-title'),
   el('p','請先閉卷默寫整條公式、關鍵係數與規範適用門檻，再翻開核對並自評記憶盒等級。','muted')
  );
  const hintBox=formulaNode('p','記憶口訣提示：'+card.mnemonic,'mnemonic-box');
  hintBox.hidden=true;
  let assisted=false;
  const qActions=el('div',undefined,'bonus-actions');
  const hintBtn=el('button','💡 看口訣提示','secondary');
  hintBtn.onclick=()=>{assisted=true;hintBox.hidden=false;hintBtn.disabled=true;};
  const revealBtn=el('button','✦ 翻牌核對公式');
  qActions.append(revealBtn,hintBtn);

  const answerSide=el('div',undefined,'bonus-answer-side');
  answerSide.hidden=true;
  answerSide.append(
   formulaNode('div',card.formula,'formula-box'),
   formulaNode('p',card.note,'formula-note')
  );
  if(formulaDetails)answerSide.append(formulaDetails(card,topicId));

  const rateWrap=el('div',undefined,'drill-rate bonus-rate');
  const rateFeedback=el('p',undefined,'muted');
  for(const [grade,title,sub,cls] of [
   ['again','忘了','退回第 1 盒（明日重考）','is-again'],
   ['hard','模糊','維持原盒（短間隔複習）','is-hard'],
   ['good','記得','晉升下一盒（拉長間隔）','is-good']
  ]){
   const btn=el('button',undefined,cls);
   btn.append(el('span',title),el('small',sub));
   btn.onclick=()=>{
    const st=stores[topicId],mem=st.sync();
    const res=rateCard(mem,id,grade,new Date(),assisted);
    logReview(mem,res.applied,new Date());
    const saved=st.save();
    for(const b of rateWrap.querySelectorAll('button'))b.disabled=true;
    rateFeedback.textContent=(saved?'已寫入記憶盒進度：':'本頁暫存進度：')+statusLabel(res.entry,localDay())+'。';
    notify?.(`${topicName}「${card.name}」已記錄抽背進度。`);
    renderMatrix();
    const nextDraw=el('button','🎲 立刻再抽下一張 →');
    nextDraw.onclick=()=>drawBonusCard();
    rateFeedback.append(' ',nextDraw);
   };
   rateWrap.append(btn);
  }
  const openFullDrill=el('button',`進入${topicName}完整公式抽背艙 →`,'secondary');
  openFullDrill.onclick=()=>onNavigate({topic:topicId,view:'formulas',card:id});
  answerSide.append(el('p','誠實自評本次記憶程度（同步寫入間隔重複記憶盒）：','drill-rate-title'),rateWrap,rateFeedback,openFullDrill);

  revealBtn.onclick=()=>{
   answerSide.hidden=false;
   qActions.hidden=true;
   answerSide.classList.add('is-flipping');
  };

  stage.append(questionSide,hintBox,qActions,answerSide);
  bonusHost.replaceChildren(head,stage);
  bonusHost.scrollIntoView({block:'nearest',behavior:'smooth'});
 }

 bonusTrigger.onclick=()=>{
  if(bonusHost.hidden)drawBonusCard();
  else drawBonusCard();
 };

 function renderMatrix(){
  const rot=todayRotation(),today=localDay();
  matrixRotBadge.textContent=`${rot.weekday}建議輪讀：${SHORT_NAMES[rot.primary]} 30 分 ＋ ${SHORT_NAMES[rot.secondary]} 30 分`;
  matrixGrid.replaceChildren();

  for(const [tid,t] of Object.entries(TOPICS)){
   const st=readTopicState(tid);
   const notes=readTopicNotes(tid);
   const mem=stores[tid].sync();
   const info=subjectMatrixStats({topicId:tid,state:st,notes,formulaMemory:mem,rotation:rot,today});

   const card=el('article',undefined,'matrix-card paper'+(info.rotationRole?' is-recommended-'+info.rotationRole:'')+(tid===currentTopic?' is-current-topic':''));
   const top=el('div',undefined,'matrix-card-top');
   const badges=el('div',undefined,'badge-group');
   if(info.rotationRole==='primary')badges.append(el('span','★ 今日主推','matrix-role-pill is-primary'));
   else if(info.rotationRole==='secondary')badges.append(el('span','✦ 今日副推','matrix-role-pill is-secondary'));
   if(tid===currentTopic)badges.append(el('span','目前鎖定','soft-badge'));
   top.append(el('h3',t.name),badges);

   const subTag=el('p',SUBJECT_TAGS[tid]??t.description,'matrix-subtag');

   const progressWrap=el('div',undefined,'matrix-progress-wrap');
   const progHead=el('div',undefined,'matrix-progress-head');
   progHead.append(el('span','30 天課次進度'),el('strong',`${info.doneDays} / 30 課`));
   const prog=el('progress');
   prog.max=30;
   prog.value=info.doneDays;
   prog.setAttribute('aria-label',t.name+'已提交課次進度');
   progressWrap.append(progHead,prog);

   const metrics=el('div',undefined,'matrix-metrics');
   const m1=el('div',undefined,'matrix-metric');
   m1.append(el('span','待重練 / 草稿'),el('strong',`${info.reviewDays} / ${info.draftDays}`));
   const m2=el('div',undefined,'matrix-metric');
   m2.append(el('span','公式到期 / 已熟'),el('strong',`${info.formulas.due} / ${info.formulas.mastered}`));
   metrics.append(m1,m2);

   const nextChip=el('p',`接續建議：D${String(info.next.day).padStart(2,'0')}（${info.next.reason}）`,'matrix-next-chip');

   const primaryBtn=el('button',`進入${SHORT_NAMES[tid]}演算台 →`,'matrix-enter-btn');
   primaryBtn.onclick=()=>onNavigate({topic:tid,view:'practice',day:info.next.day,resume:true});

   const quickRow=el('div',undefined,'matrix-quick-links');
   for(const [label,targetView] of [['30天路線','route'],['趨勢特訓','trends'],['公式抽考','formulas']]){
    const qBtn=el('button',label,'secondary');
    qBtn.onclick=()=>onNavigate({topic:tid,view:targetView});
    quickRow.append(qBtn);
   }

   card.append(top,subTag,progressWrap,metrics,nextChip,primaryBtn,quickRow);
   matrixGrid.append(card);
  }
 }

 function changeDeckDate(nextDay){
  day=nextDay;
  plan=dailyPlan(day);
  flipped[0]=false;flipped[1]=false;flipped[2]=false;
  dateSelect.value=String(day);
  buildDeckCards();
  paintStatus();
 }

 dateSelect.onchange=()=>changeDeckDate(Number(dateSelect.value));

 function refreshTime(){
  if(document.hidden)return;
  const next=dailyTime();
  const dayChanged=next.day!==clock.day;
  clock=next;
  readMarks();
  if(dayChanged){
   rebuildDates();
   changeDeckDate(clock.day);
  }else{
   paintStatus();
  }
 }

 readMarks();
 rebuildDates();
 buildDeckCards();
 paintStatus();
 renderMatrix();

 document.addEventListener('visibilitychange',refreshTime);
 window.addEventListener('pageshow',refreshTime);
 window.addEventListener('storage',ev=>{
  if(!ev.key||ev.key===storeKey||ev.key.includes('learning-lab:')){
   refreshTime();
   renderMatrix();
  }
 });
 setInterval(()=>{
  if(document.hidden)return;
  const next=dailyTime();
  if(next.day!==clock.day||next.slot!==clock.slot){
   clock=next;
   refreshTime();
  }
 },30000);

 return {
  refresh(){
   readMarks();
   paintStatus();
   renderMatrix();
  }
 };
}
