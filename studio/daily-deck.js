import {TOPICS} from '../topics.js?v=0.55.2';
import {dayStatus,nextLesson} from '../learning-flow.js?v=0.55.2';
import {todayRotation} from './helpers.js?v=0.55.2';
import {dailyPlan,dailyTime,dateKey,dailyKey,markPoint,recentMarks} from './daily-plan.js?v=0.55.2';
import {mountChallenge,recallStore,recallCaption,pendingCaption} from './daily-challenge.js?v=0.55.2';
import {allFormulaCards} from './formulas.js?v=0.55.2';
import {formulaNode} from './formula-notation.js?v=0.55.2';
import {formulaStore,cardId,localDay,cardStatus,isWeak,statusLabel,memorySummary,rateCard,logReview} from './formula-memory.js?v=0.55.2';

export const STUDIO_VIEWS=['daily','practice','corrections','route','trends','formulas','history','backup'];

const SLOT_META=[
 {code:'01 · 晨間列式',short:'早 · 公式',theme:'is-morning',cta:'✦ 開始公式應用',cue:'先列出適用公式，再代入題給條件。'},
 {code:'02 · 午間觀念',short:'午 · 觀念',theme:'is-noon',cta:'✦ 開始觀念判讀',cue:'判斷控制機制，再以原況與變更後的計算佐證。'},
 {code:'03 · 晚間實戰',short:'晚 · 試算',theme:'is-evening',cta:'✦ 抽題開始試算',cue:'先獨立列式，再輸入計算結果。'}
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
 focusPending=()=>0,
 formulaDetails,
 onNavigate,
 pause,
 notify
}){
 const storeKey=dailyKey(sandbox);
 const recall=recallStore(storeKey,recallUnavailable);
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
  el('p','早上列式，中午判讀條件變化，晚上獨立試算。首次答對才能標記「記住了」，先看公式或解答可換題重算。')
 );

 const gauge=el('div',undefined,'deck-gauge');
 const gaugeHead=el('div',undefined,'deck-gauge-head');
 const scoreEl=el('strong','0 / 3','deck-score');
 scoreEl.id='deck-score';
 gaugeHead.append(el('span','已自評卡數'),scoreEl);
 const pips=el('div',undefined,'deck-pips');
 const pipNodes=SLOT_META.map((m,i)=>{
  const pip=el('button',m.short,'deck-pip');
  pip.onclick=()=>focusCard(i,true);
  pips.append(pip);
  return pip;
 });
 const bonusTrigger=el('button','⚡ 隨機加抽跨科快閃卡','bonus-trigger-btn');
 bonusTrigger.id='bonus-draw-trigger';
 const library=el('button','Σ 複習公式與圖解','bonus-trigger-btn');
 library.onclick=()=>onNavigate({topic:plan.formulaTopic,view:'formulas'});
 gauge.append(gaugeHead,pips,library,bonusTrigger);
 hero.append(heroCopy,gauge);

 const storageAlert=el('p',undefined,'notice');
 storageAlert.hidden=true;
 storageAlert.setAttribute('role','status');

 const deckGrid=el('div',undefined,'deck-cards-grid');
 const recallBar=el('div',undefined,'deck-recall');
 const recallText=el('span');
 const recallBtn=el('button','跨日複測','secondary');
 recallBar.append(recallText,recallBtn);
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

 root.replaceChildren(hero,storageAlert,recallBar,deckGrid,bonusHost,matrixSection);

 root.addEventListener('click',()=>pause?.(),true);

 function readMarks(){
  recall.read(clock.day);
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

 function recallUnavailable(){
  storageAlert.hidden=false;
  storageAlert.textContent='無法存取本機複測紀錄，這次試算結果僅保留於目前頁面。';
 }

 function paintRecall(){
  const summary=recall.summary(clock.day);
  const {pending}=summary;
  recallText.textContent=recallCaption(summary);
  recallBtn.hidden=!pending.length;
  if(pending.length){
   const {day:target,slot}=pending[0];
   recallBtn.textContent=pendingCaption(pending);
   recallBtn.onclick=()=>{
    if(day!==target)changeDeckDate(target);
    focusCard(slot,true);
   };
  }
 }

 function saveMark(slotIndex,value){
  if(dailyTime().day!==clock.day){refreshTime();return;}
  readMarks();
  const nextVal=currentRow()[slotIndex]===value?null:value;
  if(nextVal==='known'&&!cardElements[slotIndex].passed)return;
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
   const url=new URL('./content/'+topicId+'.json?v=0.55.2',import.meta.url);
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

 function buildDeckCards(){
  const requestedPlan=plan;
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
   const coverTitle=el('h3','載入今日考點中…','card-cover-title');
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

   cardRoot.append(cover,openFace);
   deckGrid.append(cardRoot);
   const entry={root:cardRoot,sealBadge,stampButtons:stamp.buttons,setFlipped};
   cardElements.push(entry);
   function begin(course){
    if(requestedPlan!==plan)return;
    mountChallenge(openBody,{slot:i,plan,course,store:recall,today:clock.day,formulaDetails,
     onExpired:refreshTime,
     onChange(passed,task,stage){
      entry.passed=passed;
      coverTitle.textContent=task.title??task.step.label;
      coverCue.textContent=stage+' · '+(i<2?meta.cue:
       '求'+task.step.label+(task.step.unit?'（'+task.step.unit+'）':'')+'。');
      paintStatus();
     },
     appendLinks(solution){
      if(i===0){
       const jump=el('button','前往'+topicName+'公式記憶庫 →','secondary card-jump-btn');
       jump.onclick=()=>onNavigate({topic:topicId,view:'formulas',card:cardId(plan.card)});
       solution.append(jump);
      }else if(i===1){
       const pair=el('button','接著試算同題型 →','secondary card-jump-btn');
       pair.onclick=()=>focusCard(2,true);
       solution.append(pair);
      }else{
       const jump=el('button',`進入 ${topicName} D${String(plan.lessonDay).padStart(2,'0')} 三欄演算台 →`,'secondary card-jump-btn');
       jump.onclick=()=>onNavigate({topic:topicId,view:'practice',day:plan.lessonDay});
       solution.append(jump);
      }
     }
    });
   }
   if(i===0)begin();
   else{
    openBody.append(el('p','正在載入題組模型…','muted'));
    loadTopicCourse(topicId).then(begin).catch(()=>{
     coverTitle.textContent=topicName+'考點暫時無法載入';
     openBody.replaceChildren(el('p','課程資料暫時無法載入，請重新整理頁面。','muted'));
    });
   }
  }
 }

 function paintStatus(){
  const row=currentRow();
  const doneCount=row.filter(Boolean).length;
  paintRecall();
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
    const known=entry.stampButtons[0];
    known.disabled=!entry.passed&&mark!=='known';
    known.textContent=mark==='known'?'撤銷「記住了」':'✓ 記住了';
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

   const pending=focusPending(tid);
   if(pending){
    const review=el('button','特訓與加練 · '+pending+' 小題待重練 →','secondary matrix-focus-review');
    review.onclick=()=>onNavigate({topic:tid,view:'history',filter:'review'});
    quickRow.append(review);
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
