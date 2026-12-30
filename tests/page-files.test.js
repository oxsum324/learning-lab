import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {posix} from 'node:path';
import {fullPapers} from '../site/studio/past-papers.js';
import {EXAM_CASES} from '../site/studio/exam-bank.js';
import {examIndex} from '../site/studio/exam-index.js';
import {loadPapers,loadExamCases} from '../site/studio/page-files.js';

const site=new URL('../site/',import.meta.url),read=f=>readFileSync(new URL(f,site),'utf8');
const imports=f=>[...read(f).matchAll(/^\s*(?:import|export)\s*(?:[^'"()]*?\sfrom\s*)?['"](\.[^'"]+)['"]/gm)]
 .map(m=>posix.normalize(posix.dirname(f)+'/'+m[1].replace(/\?.*/,'')));
function graph(entry){
 const seen=new Set();
 (function walk(f){if(!seen.has(f)){seen.add(f);imports(f).forEach(walk);}})(entry);
 return seen;
}

test('The question index matches the papers. After changing a title, marks or answers run npm run build:index',()=>{
 assert.deepEqual(Object.keys(examIndex),Object.keys(fullPapers));
 for(const [topic,years] of Object.entries(fullPapers))for(const [year,qs] of Object.entries(years))
  assert.deepEqual(examIndex[topic][year].map(q=>({...q,fields:q.fields.length})),
   qs.map(({id,no,title,points,fields})=>({id,topic,year:Number(year),no,title,points,fields:fields.length})),topic+' '+year);
});

test('A subject loads its own papers and exam practice',async()=>{
 for(const topic of Object.keys(fullPapers)){
  assert.deepEqual((await loadPapers(topic)).years,fullPapers[topic]);
  assert.equal(await loadExamCases(topic),EXAM_CASES[topic]);
  const other=[...graph(`studio/papers-${topic}.js`)].filter(f=>/papers-|archive-|past-115-/.test(f));
  assert.equal(other.length,3,topic+' 載入了 '+other);
 }
});

test('The study page starts without files that only one page or one subject needs',()=>{
 const start=graph('studio/app.js');
 for(const f of ['past-papers','past-panel','exam-bank','card-parts','design-sets','whole-panel','continuous-panel','deep-guides','formula-diagrams','daily-deck'])
  assert.ok(!start.has(`studio/${f}.js`),f+' 不應在開頁時載入');
 assert.ok(!start.has('cloud-history.js'));
 assert.ok(![...start].some(f=>/papers-|archive-|figs\/|detail\/|plain-(?!steps)/.test(f)));
 assert.ok(start.size<=85,'開頁載入 '+start.size+' 檔');
});

test('Every file requested by the page loader exists',()=>{
 const names=new Set(readdirSync(new URL('studio/',site)));
 for(const [,f] of read('studio/page-files.js').matchAll(/import\(['"`]\.\/([\w-]+\.js)\?/g))assert.ok(names.has(f),f);
 for(const [,open,from] of read('studio/page-files.js').matchAll(/^export const (\w+)=.*?(import\()/gm)){
  assert.ok(from);assert.match(read('studio/app.js')+read('studio/early.js'),new RegExp('\\b'+open+'\\b'),open+' 沒有使用');
 }
});
