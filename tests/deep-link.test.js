import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {locateQuestion,readDeepLink} from '../site/deep-link.js';
import {gradedQuestion,classicQuestion,PREFIX} from '../site/attempt-model.js';
import {TOPICS} from '../site/topics.js';
import {getQuestions} from '../site/graded-bank.js';
import {STUDIO_VIEWS,resolveInitialStudioView} from '../site/studio/daily-deck.js';
import {focusCases,dayCase} from '../site/studio/focus-bank.js';
import {fullPapers,paperKey} from '../site/studio/past-papers.js';
import {TREND_CASES} from '../site/studio/trends.js';
import {EXAM_CASES} from '../site/studio/exam-bank.js';
import {EXTRA_CASES} from '../site/studio/extra-bank.js';

const topics=Object.keys(TOPICS),sa=topics[0];
const at=(params,entry='classic')=>readDeepLink('?'+new URLSearchParams(params),entry);
const query=url=>Object.fromEntries(new URL(url,'https://example.test/learning-lab/').searchParams);

test('every published question id leads back to its own subject, day and set',()=>{
 let count=0;const check=(id,expected)=>{const found=locateQuestion(id);assert.ok(found,id);for(const [key,value] of Object.entries(expected))assert.equal(found[key],value,id+' '+key);count++;};
 for(const topic of topics){
  const course=JSON.parse(readFileSync(new URL('../site/studio/content/'+topic+'.json',import.meta.url),'utf8'));
  for(const l of course.lessons){
   for(const c of l.cases)check(c.id,{entry:'studio',topic,view:'practice',day:l.day,question:c.id});
   check(classicQuestion(topic,l.day),{entry:'classic',topic,view:'today',day:l.day,question:null});
   check(dayCase(topic,l.day).id+'-p2',{entry:'studio',topic,view:'practice',day:l.day,question:dayCase(topic,l.day).id,part:2});
  }
  for(let day=1;day<=7;day++)for(const q of getQuestions(topic,day)){const id=gradedQuestion(topic,q);check(id,{entry:'classic',topic,view:'today',day,question:id});check(id+'-tf',{question:id});}
  check(gradedQuestion(topic,{numeric:true,day:2}),{entry:'classic',topic,day:2});
  for(const q of focusCases(topic))check(q.id,{topic,view:'trends',set:'focus',question:q.id});
  for(const [year,items] of Object.entries(fullPapers[topic]))for(const q of items)check(q.id,{topic,view:'trends',set:paperKey(year),question:q.id});
  for(const [set,bank] of [['warmup',TREND_CASES],['exam',EXAM_CASES],['challenge',EXTRA_CASES]])for(const q of bank[topic])check(q.id,{topic,view:'trends',set,question:q.id});
 }
 assert.ok(count>1700,'checked '+count);
 assert.equal(new Set(Object.values(PREFIX)).size,5);
});

test('one base address opens either entry page',()=>{
 const link=at({topic:sa,day:'5',view:'practice',question:sa+'-d05-v3'});
 assert.ok(link.redirect.startsWith('studio/index.html?'));
 assert.deepEqual(query(link.redirect),{topic:sa,view:'practice',day:'5',question:sa+'-d05-v3'});
 const same=readDeepLink(link.redirect.slice(link.redirect.indexOf('?')),'studio');
 assert.equal(same.redirect,null);assert.equal(same.question,sa+'-d05-v3');assert.equal(same.notice,'');
 const back=at({topic:sa,question:'sa-d01-diag-load'},'studio');
 assert.ok(back.redirect.startsWith('../index.html?'));
 assert.equal(at({topic:sa,question:'sa-d01-diag-load'}).redirect,null);
 assert.equal(at({question:'past-steel-structures-113-2'}).topic,'steel-structures');
 assert.equal(query(at({question:'past-steel-structures-114-2'}).redirect).set,'past');
 assert.equal(query(at({topic:sa,question:sa+'-c4',sandbox:'1'},'studio').redirect).sandbox,'1');
});

test('a subject derived from the question reloads the page once and then settles',()=>{
 for(const id of ['rc-d03-anything','focus-soil-foundations-exam-2-p3','st-e4','structural-dynamics-d11-v1'])for(const entry of ['classic','studio']){
  let link=at({question:id},entry),place=entry,hops=0;
  while(link?.redirect){place=link.entry;const search=link.redirect.slice(link.redirect.indexOf('?'));link=readDeepLink(search,place);assert.ok(++hops<=1,id);}
  assert.equal(place,locateQuestion(id).entry);
 }
});

test('a part survives the change of page for lesson and exam sets alike',()=>{
 for(const id of ['focus-steel-structures-day-12-p2','focus-reinforced-concrete-exam-4-p3']){
  const moved=at({question:id}),there=readDeepLink(moved.redirect.slice(moved.redirect.indexOf('?')),'studio');
  assert.equal(there.part,Number(id.at(-1)),id);assert.equal(there.question,id.slice(0,-3));
 }
 assert.equal(at({question:sa+'-d05-v1',part:'2'}).part,null);
});

test('conflicting or unknown parts are explained and fall back to the lesson',()=>{
 const day=at({topic:sa,day:'9',question:sa+'-d05-v1'},'studio');
 assert.equal(day.day,5);assert.match(day.notice,/課次與題目不一致/);
 const moved=at({topic:sa,day:'9',question:sa+'-d05-v1'});
 assert.match(readDeepLink(moved.redirect.slice(moved.redirect.indexOf('?')),'studio').notice,/課次與題目不一致/,'the warning survives the change of page');
 const other=at({topic:'steel-structures',day:'6',question:sa+'-d05-v1'});
 assert.equal(other.topic,'steel-structures');assert.equal(other.day,6);assert.equal(other.view,'today');assert.match(other.notice,/不屬於指定科目/);
 for(const question of ['nope',sa+'-d31-v1',sa+'-d05-v9','sa-d09-diag-load','past-'+sa+'-104-1','focus-'+sa+'-day-31','<img src=x>'])assert.match(at({topic:sa,day:'3',question}).notice,/找不到/,question);
 assert.match(at({topic:sa,day:'40',view:'today'}).notice,/1 至 30/);
});

test('the coaching contract only names links and views that open',()=>{
 const doc=readFileSync(new URL('../docs/coach-data-contract.md',import.meta.url),'utf8');
 const ids=[...doc.matchAll(/^\| \S+ \| `([a-z0-9-]+)` \| [^|]+ \|$/gm)].map(m=>m[1]).filter(id=>/\d/.test(id));
 assert.equal(ids.length,6);
 for(const id of ids)assert.ok(locateQuestion(id),id);
 for(const view of doc.split('`view` 可用：')[1].split('\n')[0].matchAll(/`([a-z]+)`/g))assert.equal(at({topic:sa,view:view[1]},'classic')?.view??'overview',view[1]);
});

test('ordinary visits and existing studio addresses are left alone',()=>{
 for(const search of ['','?topic='+sa,'?topic='+sa+'&v=0.68.0','?sandbox=1','?day='])if(search!=='?day=')assert.equal(readDeepLink(search,'classic'),null,search);
 for(const search of ['','?topic='+sa+'&view=practice&day=4','?view=trends&set=settlement&question=past-'+sa+'-108-3','?view=formulas&card=x','?view=daily&retry=focus-'+sa+'-exam-1','?view=backup&delivery=1&setup=phone','?day=3&resume=1','?view=history&filter=focus'])assert.equal(readDeepLink(search,'studio'),null,search);
 assert.equal(readDeepLink('?topic=material-mechanics&question=x','classic'),null);
});

test('views and days work without a question on both pages',()=>{
 assert.deepEqual([at({topic:sa,day:'4'}).view,at({topic:sa,day:'4'}).day],['today',4]);
 assert.equal(at({topic:sa,view:'settings'}).view,'settings');assert.equal(at({topic:sa,view:'history'}).redirect,null);
 for(const view of STUDIO_VIEWS){
  const link=at({topic:sa,view,day:'4'}),studio=link.entry==='studio';
  assert.equal(studio,!['route','history','backup'].includes(view),view);
  if(studio)assert.equal(resolveInitialStudioView(link.redirect.slice(link.redirect.indexOf('?'))),view);
 }
 assert.ok(at({topic:sa,view:'today',day:'4'},'studio').redirect.startsWith('../index.html?'));
});
