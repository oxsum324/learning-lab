// 公式抽背畫面：一次一張、先回想再翻牌、翻牌後自評，由 formula-memory.js 排下次複習日。
import {formulaStore,localDay,addDays,rateCard,logReview,dayTotal,streak,memorySummary,buildQueue,clozeFormula,pickDirection,statusLabel,GRADE_LABELS} from './formula-memory.js?v=0.17.17';

import {formulaNode} from './formula-notation.js?v=0.17.17';

const $=id=>document.getElementById(id);
const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
const shortDay=day=>day.slice(5).replace('-','/');
const DIRECTION={
 recall:{label:'看名稱默寫',ask:'把整條公式默寫出來（含係數、分母與適用條件），再翻牌核對。'},
 cloze:{label:'係數挖空',ask:'骨架已給，補上每個 ▢ 的數字，再翻牌核對。'},
 reverse:{label:'看公式說用途',ask:'說出這是哪一條公式或門檻、何時使用、有什麼限制，再翻牌核對。'}
};
// 忘了的卡隔幾張再出現一次，同一輪最多重抽三次。
const RETRY_GAP=3,RETRY_MAX=3;

export function mountFormulaDrill({topicId,sandbox,cards,renderDetails,listCards,onChange,notify}){
 const store=formulaStore(topicId,sandbox),home=$('drill-home'),panel=$('drill-panel'),browse=$('formula-browse');
 let memory=store.sync(),session=null;

 // 另一個分頁可能剛抽背過：寫入前先併入最新內容。
 function sync(){memory=store.sync();}

 function queueFor(scope,limit){return buildQueue(scope==='all'?listCards():cards,memory,{today:localDay(),scope,limit});}

 function renderHome(){
  const today=localDay(),s=memorySummary(cards,memory,today),days=streak(memory,today),done=dayTotal(memory.days[today]);
  updateBadge(s.due);
  if(home.hidden)return;
  const stats=$('drill-stats');stats.replaceChildren();
  for(const [text,cls] of [[`到期 ${s.due}`,s.due?'is-due':''],[`新卡 ${s.fresh}`,''],[`學習中 ${s.learning}`,''],[`已熟 ${s.mastered}／${s.total}`,s.mastered?'is-mastered':''],[`弱卡 ${s.weak}`,s.weak?'is-learning':'']])stats.append(node('span',text,'soft-badge memory-badge '+cls));
  $('drill-headline').textContent=s.due?`今天有 ${s.due} 張到期`:s.seen?'今天到期的都抽完了':'從第一輪抽背開始';
  const count=queueFor($('drill-scope').value,Number($('drill-size').value)).length;
  $('drill-start').disabled=!count;
  $('drill-start').textContent=count?`開始抽背（${count} 張）`:'這個範圍目前沒有卡';
  $('drill-note').textContent=(done?`今天已抽 ${done} 張`:'今天還沒抽背')+(days?`，連續 ${days} 天。`:'。')+'記得就升一盒，隔 1、2、4、7、15 日再考；忘了退回第 1 盒並在本輪重抽。進度存在這個瀏覽器，隨「匯出完整 JSON」一起備份。';
 }
 function updateBadge(due){
  const badge=$('formula-due-badge');
  if(!badge)return;
  badge.textContent=due?String(due):'';
  badge.hidden=!due;
  badge.setAttribute('aria-label',due?`到期 ${due} 張`:'');
 }

 function start(scope=$('drill-scope').value){
  const mode=$('drill-direction').value,queue=queueFor(scope,Number($('drill-size').value));
  if(!queue.length){renderHome();return;}
  session={queue:queue.map(r=>({...r,dir:pickDirection(mode,r.entry,r.card)})),index:0,counts:{again:0,hard:0,good:0},rated:new Set(),retries:new Map(),missed:[],startedAt:Date.now(),flipped:false,hints:0,done:false};
  home.hidden=true;browse.hidden=true;panel.hidden=false;
  show();
 }

 function hintsFor(item){
  const {card,dir}=item,skeleton=clozeFormula(card.formula);
  if(dir==='reverse')return [['白話理解',card.plain]];
  if(dir==='cloze'||!skeleton.blanks)return [['記憶口訣',card.mnemonic]];
  return [['公式骨架',skeleton.text],['記憶口訣',card.mnemonic]];
 }

 function show(){
  const item=session.queue[session.index],{card,dir}=item,cfg=DIRECTION[dir],hints=hintsFor(item);
  session.flipped=false;session.hints=0;panel.replaceChildren();
  const head=node('div',undefined,'section-title'),title=node('div'),tags=node('div',undefined,'badge-group');
  const question=formulaNode('h2',dir==='reverse'?'這是哪一條公式或門檻？':card.name);
  question.tabIndex=-1;
  title.append(node('p',`第 ${session.index+1}／${session.queue.length} 張${item.retry?' · 本輪重抽':''}`,'eyebrow'),question);
  tags.append(node('span',card.cat,'soft-badge'),node('span',cfg.label,'soft-badge'),node('span',statusLabel(memory.cards[item.id]),'soft-badge'));
  head.append(title,tags);panel.append(head);
  if(dir==='cloze')panel.append(formulaNode('div',clozeFormula(card.formula).text,'formula-box'));
  if(dir==='reverse')panel.append(formulaNode('div',card.formula,'formula-box'));
  panel.append(node('p',cfg.ask,'drill-ask'));
  const label=node('label','先寫下來（不存檔，翻牌後自己比對）'),attempt=node('textarea');
  attempt.id='drill-attempt';attempt.rows=2;attempt.maxLength=600;attempt.placeholder=dir==='reverse'?'名稱、使用時機、限制…':'也可以寫在紙上；重點是翻牌前先自己產出。';
  label.append(attempt);panel.append(label);
  const hintBox=node('div',undefined,'drill-hints'),actions=node('div',undefined,'drill-actions'),hintBtn=node('button',`看提示：${hints[0][0]}`,'secondary'),flipBtn=node('button','翻牌核對');
  hintBtn.type='button';flipBtn.type='button';flipBtn.id='drill-flip';
  hintBtn.onclick=()=>{
   const [name,text]=hints[session.hints++];
   hintBox.append(formulaNode('p',`${name}：${text}`,name==='公式骨架'?'formula-box':'mnemonic-box'));
   if(session.hints===1)hintBox.append(node('p','已看提示：這張最高記「模糊」，下次試著不看提示。','muted'));
   if(session.hints>=hints.length){hintBtn.disabled=true;hintBtn.textContent='提示已全部顯示';}else hintBtn.textContent=`再看提示：${hints[session.hints][0]}`;
  };
  flipBtn.onclick=flip;actions.append(hintBtn,flipBtn);
  const back=node('div',undefined,'drill-back');back.id='drill-back';back.hidden=true;back.tabIndex=-1;
  const foot=node('div',undefined,'drill-foot'),quit=node('button','結束本輪','secondary');quit.type='button';quit.onclick=()=>session.rated.size?finish():exit();
  foot.append(quit,node('small','快捷鍵：空白鍵翻牌；翻牌後按 1 忘了、2 模糊、3 記得。'));
  panel.append(hintBox,actions,back,foot);
  panel.scrollIntoView({block:'start',behavior:'instant'});
  question.focus({preventScroll:true});
 }

 function flip(){
  if(!session||session.done||session.flipped)return;
  session.flipped=true;
  const item=session.queue[session.index],{card,dir}=item,back=$('drill-back'),assisted=session.hints>0,first=!session.rated.has(item.id);
  for(const b of panel.querySelectorAll('.drill-actions button'))b.disabled=true;
  back.append(node('p',dir==='reverse'?'答案':'正確公式','eyebrow'));
  if(dir==='reverse')back.append(formulaNode('h3',card.name,'drill-answer-name'));else back.append(formulaNode('div',card.formula,'formula-box'));
  back.append(formulaNode('p',card.note,'formula-note'));
  back.append(renderDetails(card));
  back.append(node('p',first?'對照自己寫的，誠實自評：':'這張本輪已記錄，重抽只確認有沒有記起來，不改排程：','drill-rate-title'));
  const rateRow=node('div',undefined,'drill-rate');
  for(const [i,grade] of ['again','hard','good'].entries()){
   const btn=node('button',undefined,'is-'+grade);btn.type='button';btn.dataset.grade=grade;
   let detail=grade==='again'?'沒想起來或係數錯':grade==='hard'?'想很久或漏了條件':'流暢寫對';
   if(grade==='good'&&assisted){btn.disabled=true;detail='看過提示，這次不能選';}
   else if(first){const next=rateCard(structuredClone(memory),item.id,grade,new Date(),assisted).entry;detail+=grade==='again'?' · 明天再考，本輪重抽':` · 第 ${next.box} 盒，${shortDay(next.due)} 再考`;}
   btn.append(node('span',`${i+1} ${GRADE_LABELS[grade]}`),node('small',detail));
   btn.onclick=()=>rate(grade);rateRow.append(btn);
  }
  back.append(rateRow);
  back.hidden=false;
  back.scrollIntoView({block:'start',behavior:'instant'});
  back.focus({preventScroll:true});
 }

 function rate(grade){
  if(!session||session.done||!session.flipped)return;
  const item=session.queue[session.index],assisted=session.hints>0;
  if(grade==='good'&&assisted)return;
  if(!session.rated.has(item.id)){
   sync();
   const now=new Date();
   const {applied}=rateCard(memory,item.id,grade,now,assisted);
   logReview(memory,applied,now);
   if(!store.save())notify('本輪自評只保留在目前分頁，請先匯出完整 JSON。',true);
   session.rated.add(item.id);session.counts[applied]++;
   if(applied==='again')session.missed.push(item.card);
   // 清單收合時只更新統計，不必逐張重建全部公式與圖解。
   renderHome();
  }
  if(grade==='again'){
   const tries=(session.retries.get(item.id)??0)+1;
   if(tries<=RETRY_MAX){session.retries.set(item.id,tries);session.queue.splice(Math.min(session.queue.length,session.index+1+RETRY_GAP),0,{...item,retry:true});}
  }
  session.index++;
  if(session.index>=session.queue.length)finish();else show();
 }

 function finish(){
  session.done=true;
  const {counts,rated,missed}=session,today=localDay(),s=memorySummary(cards,memory,today),dueTomorrow=memorySummary(cards,memory,addDays(today,1)).due-s.due;
  const minutes=Math.max(1,Math.round((Date.now()-session.startedAt)/60000));
  panel.replaceChildren(node('p','本輪完成','eyebrow'),node('h2',`抽背 ${rated.size} 張：記得 ${counts.good}、模糊 ${counts.hard}、忘了 ${counts.again}`),node('p',`用時約 ${minutes} 分鐘。${s.due?`今天還有 ${s.due} 張到期，`:''}明天新增 ${dueTomorrow} 張到期；本科已熟 ${s.mastered}／${s.total} 張，連續 ${streak(memory,today)} 天。`));
  if(missed.length){
   panel.append(node('h3','本輪忘了的卡（睡前再看一眼）'));
   const list=node('ul',undefined,'drill-missed');
   for(const card of missed){const li=node('li');li.append(formulaNode('strong',card.name),formulaNode('span',card.formula,'formula-box'));list.append(li);}
   panel.append(list);
  }
  const actions=node('div',undefined,'drill-actions'),close=node('button','回到公式清單');close.type='button';close.onclick=exit;actions.append(close);
  if(s.weak){const count=queueFor('weak',Number($('drill-size').value)).length;const again=node('button',`再練弱卡（${count} 張）`,'secondary');again.type='button';again.onclick=()=>start('weak');actions.append(again);}
  panel.append(actions);
  panel.scrollIntoView({block:'start',behavior:'instant'});
  close.focus({preventScroll:true});
 }

 function exit(){
  session=null;panel.hidden=true;panel.replaceChildren();home.hidden=false;browse.hidden=false;renderHome();onChange();
  home.scrollIntoView({block:'start',behavior:'instant'});
  const startButton=$('drill-start');
  (startButton.disabled?$('drill-scope'):startButton).focus({preventScroll:true});
 }

 document.addEventListener('keydown',ev=>{
  if(!session||session.done||panel.hidden||$('formulas').hidden||ev.defaultPrevented||ev.metaKey||ev.altKey||ev.target.closest?.('dialog[open], .formula-diagram-pin'))return;
  const tag=ev.target?.tagName??'',typing=/^(TEXTAREA|INPUT|SELECT)$/.test(tag);
  if(!session.flipped){
   if(typing?ev.ctrlKey&&ev.key==='Enter':!ev.ctrlKey&&tag!=='BUTTON'&&tag!=='SUMMARY'&&(ev.key===' '||ev.key==='Enter')){ev.preventDefault();flip();}
   return;
  }
  if(typing||ev.ctrlKey)return;
  const grade={1:'again',2:'hard',3:'good'}[ev.key];
  if(grade){ev.preventDefault();rate(grade);}
 });
 window.addEventListener('storage',ev=>{if(ev.key===store.key){sync();renderHome();if(!session)onChange();}});
 $('drill-start').onclick=()=>start();
 for(const id of ['drill-scope','drill-size'])$(id).onchange=renderHome;

 return {
  memory:()=>memory,
  readable:()=>store.readable,
  refresh:()=>{if(!session)renderHome();},
  // 還原備份時併入匯入檔的記憶進度；回傳是否已存入瀏覽器。
  merge(incoming){const saved=store.merge(incoming);memory=store.memory;renderHome();return saved;}
 };
}
