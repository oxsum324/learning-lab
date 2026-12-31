// One address for every question: ?topic=&day=&view=&question= on either entry page.
// This module only reads the address. Opening the question stays with each page.
import {TOPICS} from './topics.js?v=0.73.0';
import {PREFIX} from './attempt-model.js?v=0.73.0';

const topicIds=Object.keys(TOPICS);
const byPrefix=Object.fromEntries(Object.entries(PREFIX).map(([topic,prefix])=>[prefix,topic]));
// Exam-style sets use a few other prefixes for the same subjects.
const bankPrefix={...byPrefix,sd:'structural-dynamics',sf:'soil-foundations',ss:'steel-structures'};
const bankSet={t:'warmup',e:'exam',x:'challenge'};
// Views of each entry page. The shared names stay on the page that was opened.
const STUDIO_ONLY=['daily','lab','practice','corrections','trends','formulas'],CLASSIC_ONLY=['overview','today','settings'],SHARED=['route','history','backup'];
const KNOWN=[...STUDIO_ONLY,...CLASSIC_ONLY,...SHARED];
const NOTES={
 day:'連結的課次與題目不一致，已依題目開啟。',
 topic:'連結的題目不屬於指定科目，已改開啟該科的課次。',
 question:'找不到連結指定的題目，已改開啟該科的課次。',
 range:'連結的課次須為 1 至 30。'
};
export const missingQuestion=NOTES.question;
const lessonDay=n=>/^(0?[1-9]|[12][0-9]|30)$/.test(n??'')?Number(n):null;

// Where a question id lives, from its shape alone. Null means it is not one of ours.
export function locateQuestion(id){
 let m;
 const topic=topicIds.find(t=>id.startsWith(t+'-')),rest=topic&&id.slice(topic.length);
 if(topic&&(m=/^-d(\d{2})(-v[0-4])?$/.exec(rest))&&lessonDay(m[1]))return {entry:'studio',topic,view:'practice',day:lessonDay(m[1]),question:m[2]?id:null};
 if(topic&&(m=/^-c(\d{1,2})$/.exec(rest))&&lessonDay(m[1]))return {entry:'classic',topic,view:'today',day:lessonDay(m[1]),question:null};
 if((m=/^focus-(.+)-day-(\d{1,2})(?:-p([1-3]))?$/.exec(id))&&topicIds.includes(m[1])&&lessonDay(m[2]))
  return {entry:'studio',topic:m[1],view:'practice',day:lessonDay(m[2]),question:'focus-'+m[1]+'-day-'+Number(m[2]),part:m[3]?Number(m[3]):null};
 if((m=/^focus-(.+)-exam-([1-5])(?:-p([1-3]))?$/.exec(id))&&topicIds.includes(m[1]))
  return {entry:'studio',topic:m[1],view:'trends',set:'focus',day:null,question:'focus-'+m[1]+'-exam-'+m[2],part:m[3]?Number(m[3]):null};
 if((m=/^past-(.+)-(10[5-9]|11[0-5])-([1-9])$/.exec(id))&&topicIds.includes(m[1]))
  return {entry:'studio',topic:m[1],view:'trends',set:m[2]==='114'?'past':'past'+m[2],day:null,question:id};
 if((m=/^([a-z]{2})-([tex])\d$/.exec(id))&&Object.hasOwn(bankPrefix,m[1]))
  return {entry:'studio',topic:bankPrefix[m[1]],view:'trends',set:bankSet[m[2]],day:null,question:id};
 if((m=/^([a-z]{2})-d0([1-7])-[a-z0-9-]{1,80}$/.exec(id))&&Object.hasOwn(byPrefix,m[1]))
  return {entry:'classic',topic:byPrefix[m[1]],view:'today',day:Number(m[2]),question:id.replace(/-tf$/,'')};
 return null;
}

// Null for an ordinary visit. "redirect" is set when the other page, or a reload
// with another subject, has to show the target.
export function readDeepLink(search,entry){
 const params=new URLSearchParams(search),question=params.get('question'),view=params.get('view'),given=params.get('topic')||null;
 const carried=NOTES[params.get('note')]??'',part=/^[1-3]$/.test(params.get('part')??'')?Number(params.get('part')):null;
 if(given&&!topicIds.includes(given))return null;
 // Addresses made by the studio already name a set, a card or a retest.
 if(entry==='studio'&&['set','card','retry'].some(key=>params.has(key)))return carried||part?{question,part,notice:carried,redirect:null,search:null}:null;
 const place=CLASSIC_ONLY.includes(view)?'classic':STUDIO_ONLY.includes(view)?'studio':entry;
 const found=question?locateQuestion(question):null,topic=given??found?.topic??topicIds[0],day=lessonDay(params.get('day'));
 let target,code=null;
 if(found?.topic===topic){
  target={...found,part:found.part??(found.question?.startsWith('focus-')?part:null)};
  if(day!==null&&found.day!==null&&found.day!==day)code='day';
 }else{
  if(question)code=found?'topic':'question';
  else if(params.has('day')&&day===null)code='range';
  const ordinary=!question&&place===entry&&code===null&&(entry==='studio'||!KNOWN.includes(view)&&day===null);
  if(ordinary)return carried?{question:null,part:null,notice:carried,redirect:null,search:null}:null;
  target={entry:place,topic,day,question:null,view:KNOWN.includes(view)?view:place==='studio'?(day?'practice':'daily'):day?'today':'overview'};
 }
 const next=new URLSearchParams({topic:target.topic,view:target.view});
 if(target.day)next.set('day',String(target.day));
 if(target.set)next.set('set',target.set);
 if(target.question)next.set('question',target.question);
 if(target.part)next.set('part',String(target.part));
 if(params.get('sandbox')==='1')next.set('sandbox','1');
 const moved=target.entry!==entry,reload=moved||target.topic!==(given??topicIds[0]);
 const base=!moved?'index.html':target.entry==='studio'?'studio/index.html':'../index.html';
 return {...target,part:target.part??null,notice:NOTES[code]??carried,search:'?'+next,redirect:reload?base+'?'+next+(code?'&note='+code:''):null};
}

// A link is followed once. Later reloads and subject changes start from the saved lesson.
export function consumeLink(keep=[]){
 const url=new URL(location.href);
 for(const key of ['day','view','question','part','note'])if(!keep.includes(key))url.searchParams.delete(key);
 history.replaceState(null,'',url);
}
export function showLinkNotice(text,before){
 document.querySelector('[data-link-notice]')?.remove();
 if(!text)return;
 const box=document.createElement('p');
 box.className='notice';box.setAttribute('role','status');box.dataset.linkNotice='';box.textContent=text;
 before.before(box);
}
