// 公式記憶卡的間隔重複（Leitner 五盒）與抽背排程。儲存操作集中於 formulaStore。
// 第 n 盒答對後隔 BOX_DAYS[n-1] 日再考；忘了退回第 1 盒。
import {plainFormulaNotation} from './formula-notation.js?v=0.17.17';
export const BOX_DAYS=[1,2,4,7,15];
export const MAX_BOX=BOX_DAYS.length;
export const GRADES=['again','hard','good'];
export const GRADE_LABELS={again:'忘了',hard:'模糊',good:'記得'};
export const DIRECTIONS=['recall','cloze','reverse'];
const DAY=/^\d{4}-\d{2}-\d{2}$/;
const ID=/^f[0-9a-f]{8}$/;
// 係數挖空：只遮獨立數字。緊接在字母、撇號或 # 之後的視為下標或編號（M0、β1、σ'3、log10、#4、SD420W），
// 排版標記中的上下標，以及 112 新版等規範年版，一律保留。
const NUM=/[_^]\{[^{}]+\}|(?<![A-Za-z\u0370-\u03FF_\d.'′#])\d+(?:\.\d+)?(?!\d|\.\d)(?!\s*(?:新版|舊版|規範|年版))/g;

export const memoryKey=(topic,sandbox=false)=>'learning-lab:'+(sandbox?'sandbox:':'')+topic+':formula-memory:v1';

// 以初次發布名稱的雜湊識別卡片；改題名時保留 legacyName 以沿用練習紀錄。
export function cardId(card){
 let h=0x811c9dc5;
 for(const ch of plainFormulaNotation(String(card?.legacyName??card?.name??''))){h^=ch.codePointAt(0);h=Math.imul(h,0x01000193)>>>0;}
 return 'f'+h.toString(16).padStart(8,'0');
}

export function localDay(date=new Date()){
 return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
}

export function addDays(day,n){
 const [y,m,d]=day.split('-').map(Number);
 return localDay(new Date(y,m-1,d+n));
}

export const emptyMemory=()=>({version:1,cards:{},days:{}});
export const hasMemory=memory=>Object.keys(memory.cards).length>0||Object.keys(memory.days).length>0;

// 兩個入口共用獨立的本機儲存鍵。寫入失敗時保留分頁內的自評，仍可匯出。
export function formulaStore(topic,sandbox,storage=()=>localStorage){
 const key=memoryKey(topic,sandbox);
 let memory=emptyMemory(),pending=false,readable=false;
 function sync(){
  try{
   const raw=storage().getItem(key);
   const value=raw===null?emptyMemory():JSON.parse(raw);
   if(!plain(value?.cards)||!plain(value?.days)||value.version!==1)throw Error('抽背進度格式不符。');
   const latest=normalizeMemory(value);
   readable=true;
   memory=pending?mergeMemory(latest,memory):latest;
  }catch{readable=false;}
  return memory;
 }
 function save(){
  pending=true;
  if(!readable)return false;
  try{
   storage().setItem(key,JSON.stringify(memory));
   pending=false;
  }catch{ /* 由呼叫端顯示備份提醒。 */ }
  return !pending;
 }
 function merge(incoming){
  memory=mergeMemory(sync(),incoming);
  return save();
 }
 return {key,sync,save,merge,get memory(){return memory;},get readable(){return readable;}};
}

function entryOK(e){
 return e!==null&&typeof e==='object'&&Number.isInteger(e.box)&&e.box>=1&&e.box<=MAX_BOX&&typeof e.due==='string'&&DAY.test(e.due)
  &&Number.isInteger(e.seen)&&e.seen>=1&&e.seen<=100000&&Number.isInteger(e.lapses)&&e.lapses>=0&&e.lapses<=e.seen
  &&typeof e.last==='string'&&e.last.length<=40&&Number.isFinite(Date.parse(e.last));
}
const count=v=>Number.isInteger(v)&&v>=0&&v<=100000;
const dayLogOK=d=>d!==null&&typeof d==='object'&&count(d.again)&&count(d.hard)&&count(d.good)&&d.again+d.hard+d.good>0;
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);

export function normalizeMemory(value){
 const out=emptyMemory();
 if(!plain(value))return out;
 if(plain(value.cards))for(const [id,e] of Object.entries(value.cards).slice(0,2000))if(ID.test(id)&&entryOK(e))out.cards[id]={box:e.box,due:e.due,seen:e.seen,lapses:e.lapses,last:e.last};
 // 每日抽背張數只留最近 400 天，足以看連續天數與近況。
 if(plain(value.days))for(const day of Object.keys(value.days).filter(k=>DAY.test(k)&&dayLogOK(value.days[k])).sort().slice(-400)){const d=value.days[day];out.days[day]={again:d.again,hard:d.hard,good:d.good};}
 return out;
}

// assisted：翻牌前看過提示，「記得」只算「模糊」，不升盒。
export function rateCard(memory,id,grade,date=new Date(),assisted=false){
 if(!ID.test(id)||!GRADES.includes(grade))throw Error('自評資料無效，未記錄。');
 const prev=memory.cards[id],applied=assisted&&grade==='good'?'hard':grade;
 let box=prev?.box??1,gap=1;
 if(applied==='again')box=1;
 else if(applied==='hard')gap=Math.max(1,Math.floor(BOX_DAYS[box-1]/2));
 else{box=prev?Math.min(MAX_BOX,box+1):2;gap=BOX_DAYS[box-1];}
 const entry={box,due:addDays(localDay(date),gap),seen:(prev?.seen??0)+1,lapses:(prev?.lapses??0)+(applied==='again'?1:0),last:date.toISOString()};
 memory.cards[id]=entry;
 return {entry,applied};
}

// 每張卡每輪只記第一次自評；同日重抽不重複計數。
export function logReview(memory,applied,date=new Date()){
 if(!GRADES.includes(applied))throw Error('自評資料無效，未記錄。');
 const log=memory.days[localDay(date)]??={again:0,hard:0,good:0};
 log[applied]++;
 return log;
}

export const dayTotal=log=>log?log.again+log.hard+log.good:0;

// 今天還沒抽背時從昨天起算，避免一早就顯示斷鏈。
export function streak(memory,today=localDay()){
 let day=dayTotal(memory.days[today])?today:addDays(today,-1),n=0;
 while(dayTotal(memory.days[day])){n++;day=addDays(day,-1);}
 return n;
}

export function cardStatus(entry,today=localDay()){
 if(!entry)return 'new';
 if(entry.due<=today)return 'due';
 return entry.box>=4?'mastered':'learning';
}

export const isWeak=entry=>!!entry&&(entry.box===1||(entry.lapses>=2&&entry.box<=3));

export function statusLabel(entry,today=localDay()){
 const status=cardStatus(entry,today);
 if(status==='new')return '新卡';
 if(status==='due')return `到期 · 第 ${entry.box} 盒`;
 return `${status==='mastered'?'已熟':'學習中'} · 第 ${entry.box} 盒 · ${entry.due.slice(5).replace('-','/')} 再考`;
}

export function memorySummary(cards,memory,today=localDay()){
 const s={total:cards.length,fresh:0,due:0,learning:0,mastered:0,weak:0,seen:0};
 for(const c of cards){
  const e=memory.cards[cardId(c)],status=cardStatus(e,today);
  if(status==='new')s.fresh++;else{s.seen++;s[status]++;}
  if(isWeak(e))s.weak++;
 }
 return s;
}

export function matchesMemoryFilter(entry,filter,today=localDay()){
 if(filter==='weak')return isWeak(entry);
 if(['new','due','learning','mastered'].includes(filter))return cardStatus(entry,today)===filter;
 return true;
}

export function shuffle(list,rng=Math.random){
 const a=[...list];
 for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
 return a;
}

// daily：到期卡（低盒優先）＋依教材順序的新卡；複習一律打散，避免背順序。
export function buildQueue(cards,memory,{today=localDay(),scope='daily',limit=0,newLimit=10,rng=Math.random}={}){
 const rows=cards.map(card=>{const id=cardId(card);return {card,id,entry:memory.cards[id]};});
 const due=shuffle(rows.filter(r=>cardStatus(r.entry,today)==='due'),rng).sort((a,b)=>a.entry.box-b.entry.box||a.entry.due.localeCompare(b.entry.due));
 let queue;
 if(scope==='due')queue=due;
 else if(scope==='weak')queue=shuffle(rows.filter(r=>isWeak(r.entry)),rng);
 else if(scope==='all')queue=shuffle(rows,rng);
 else queue=[...due,...rows.filter(r=>!r.entry).slice(0,Math.max(0,newLimit))];
 return limit>0?queue.slice(0,limit):queue;
}

export function clozeFormula(formula){
 let blanks=0;
 const text=String(formula??'').replace(NUM,match=>{if(match[0]==='_'||match[0]==='^')return match;blanks++;return '▢';});
 return {text,blanks};
}

// 新卡先練「看名稱默寫」；沒有數字可挖空的卡改回默寫。
export function pickDirection(mode,entry,card,rng=Math.random){
 const canCloze=clozeFormula(card.formula).blanks>0;
 if(mode==='reverse')return 'reverse';
 if(mode==='cloze')return canCloze?'cloze':'recall';
 if(mode!=='mixed'||!entry)return 'recall';
 const pool=canCloze?DIRECTIONS:['recall','reverse'];
 return pool[Math.floor(rng()*pool.length)];
}

// 兩台裝置各自抽背時，同一張卡保留較晚的那次結果；同一天的張數取較多者，避免重複匯入時加倍。
export function mergeMemory(a,b){
 const out=normalizeMemory(a),other=normalizeMemory(b);
 for(const [id,e] of Object.entries(other.cards)){
  const current=out.cards[id];
  if(!current||Date.parse(e.last)>Date.parse(current.last))out.cards[id]=e;
 }
 for(const [day,log] of Object.entries(other.days))if(dayTotal(log)>dayTotal(out.days[day]))out.days[day]=log;
 return normalizeMemory(out);
}

export function memoryMarkdown(cards,memory,today=localDay()){
 const s=memorySummary(cards,memory,today);
 if(!s.seen)return '';
 const weak=cards.map(c=>({c,e:memory.cards[cardId(c)]})).filter(r=>isWeak(r.e)).map(r=>`- ${plainFormulaNotation(r.c.name)}（第 ${r.e.box} 盒；抽背 ${r.e.seen} 次、忘記 ${r.e.lapses} 次）`);
 const week=Array.from({length:7},(_,i)=>addDays(today,i-6)).map(day=>`${day.slice(5)} ${dayTotal(memory.days[day])} 張`).join('、');
 return `\n## 公式記憶抽背進度（${today}）\n\n- 已抽背 ${s.seen}／${s.total} 張：已熟 ${s.mastered}、學習中 ${s.learning}、到期 ${s.due}；未抽 ${s.fresh} 張。\n- 連續 ${streak(memory,today)} 天；近 7 日：${week}。\n- 自評為本人翻牌後判定，未經教練審閱。\n`+(weak.length?`\n### 弱卡（優先重背）\n\n${weak.join('\n')}\n`:'');
}
