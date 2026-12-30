// When this device last put each subject's answers somewhere safe. Used by both versions of the site.
// "at" is when the copy finished. "upTo" is when it was taken, so an answer given during the upload still counts as waiting.
const DAY=86400000,STALE_DAYS=3;
const keyOf=topic=>'learning-lab:'+topic+':last-sync:v1';
const valid=x=>Number.isFinite(x?.at)&&Number.isFinite(x.upTo);

export function readSync(topic,getStorage=()=>localStorage){
 let saved={};
 try{saved=JSON.parse(getStorage().getItem(keyOf(topic)))??{};}catch{}
 return Object.fromEntries(['lessons','practice','file'].filter(kind=>valid(saved[kind])).map(kind=>[kind,saved[kind]]));
}
// The backup itself has already succeeded by now, so a full or blocked storage must not turn it into an error.
export function noteSync(topic,kind,upTo,getStorage=()=>localStorage){
 try{getStorage().setItem(keyOf(topic),JSON.stringify({...readSync(topic,getStorage),[kind]:{at:Date.now(),upTo}}));}catch{}
 globalThis.dispatchEvent?.(new Event('learning-lab-sync'));
}

export const answerTimes=(state,book)=>({
 lessons:(state?.records??[]).map(r=>Date.parse(r.submittedAt)),
 practice:[...(book?.items??[]).flatMap(row=>row.attempts.map(a=>a.at)),...(book?.reviews??[]).map(e=>e.at)]
});

export function subjectSync(times,sync,now=Date.now()){
 const waiting={};
 for(const kind of ['lessons','practice']){
  const safe=Math.max(sync[kind]?.upTo??0,sync.file?.upTo??0);
  waiting[kind]=times[kind].filter(t=>t>safe);
 }
 const open=[...waiting.lessons,...waiting.practice],since=open.length?Math.min(...open):null;
 return {
  answers:times.lessons.length+times.practice.length,
  last:Math.max(sync.lessons?.at??0,sync.practice?.at??0)||null,
  exported:sync.file?.at??null,
  lessons:waiting.lessons.length,practice:waiting.practice.length,since,
  stale:since!==null&&now-since>=STALE_DAYS*DAY
 };
}

const midnight=t=>new Date(t).setHours(0,0,0,0);
export function timeText(t,now=Date.now()){
 const d=new Date(t),days=Math.round((midnight(now)-midnight(t))/DAY);
 const clock=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
 if(days<=0)return '今天 '+clock;
 if(days===1)return '昨天 '+clock;
 return (d.getFullYear()===new Date(now).getFullYear()?'':d.getFullYear()+'/')+(d.getMonth()+1)+'/'+d.getDate()+' '+clock+'（'+days+' 天前）';
}
