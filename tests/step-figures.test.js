import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
import {fullPapers} from '../site/studio/past-papers.js';
import {loadFigures} from '../site/studio/step-figures.js';
import {loadPlain,loadDetail,plainSteps} from '../site/studio/plain-steps.js';

class Element {
 constructor(tag){this.tag=tag;this.attrs={};this.children=[];}
 append(...nodes){this.children.push(...nodes);}
 setAttribute(k,v){this.attrs[k]=String(v);}
}
globalThis.document={createElementNS:(_,tag)=>new Element(tag)};
const all=[],files=readdirSync(new URL('../site/studio/figs',import.meta.url));
for(const file of files){
 const [,topic,year]=file.match(/^(.+)-(\d+)\.js$/),{FIGURES}=await import('../site/studio/figs/'+file);
 const plain=await loadPlain(topic),detail=await loadDetail(topic,year);
 for(const [id,list] of Object.entries(FIGURES)){
  const q=fullPapers[topic][year].find(x=>x.id===id);
  assert.ok(q,id);
  for(const f of list)all.push({f,q,plain:plain[id],detail:detail[id],name:id+' '+f.plain,svg:f.draw()});
 }
}

test('Every paper has its own file of pictures',async()=>{
 const papers=Object.entries(fullPapers).flatMap(([topic,years])=>Object.keys(years).map(year=>topic+'-'+year));
 assert.deepEqual(files.map(f=>f.replace('.js','')).sort(),papers.sort());
 for(const id of papers){
  const [,topic,year]=id.match(/^(.+)-(\d+)$/);
  assert.equal(Object.keys(await loadFigures(topic,year)).length,fullPapers[topic][year].length,id);
 }
});

test('Every study script and page asks for the current version of its files',()=>{
 const site=new URL('../site/studio/',import.meta.url),{version}=JSON.parse(readFileSync(new URL('../package.json',import.meta.url)));
 for(const file of readdirSync(site,{recursive:true}))if(/\.(js|html)$/.test(file))for(const [,v] of readFileSync(new URL(file.replaceAll('\\','/'),site),'utf8').matchAll(/\?v=(\d+\.\d+\.\d+)/g))assert.equal(v,version,file);
});

test('Every question has at least one picture',()=>{
 const drawn=new Set(all.map(x=>x.q.id));
 for(const [topic,years] of Object.entries(fullPapers))for(const q of Object.values(years).flat())assert.ok(drawn.has(q.id),`${topic} ${q.id} 沒有配圖`);
});

test('Each picture is attached to exactly one step of the short form and one of the long form',()=>{
 assert.ok(all.length>=451);
 for(const {f,plain,detail,name} of all){
  assert.equal(plainSteps(plain).filter(s=>s.title===f.plain).length,1,name);
  assert.equal(plainSteps(detail).filter(s=>s.title===f.detail).length,1,name+' → '+f.detail);
 }
});

test('Labels stay on the sheet and never cover one another',()=>{
 for(const {svg,name} of all){
  const height=Number(svg.attrs.viewBox.split(' ')[3]),L=svg.labels;
  assert.doesNotMatch(JSON.stringify(svg),/NaN|undefined|Infinity/,name);
  assert.ok(svg.attrs['aria-label'],name);
  L.forEach((a,i)=>{
   assert.ok(a.x>=0&&a.x+a.w<=360&&a.y>=0&&a.y+a.h<=height,`${name}：「${a.t}」超出圖面`);
   for(const b of L.slice(i+1))assert.ok(a.x+1>=b.x+b.w||b.x+1>=a.x+a.w||a.y+2>=b.y+b.h||b.y+2>=a.y+a.h,`${name}：「${a.t}」與「${b.t}」重疊`);
  });
 }
});

test('Every number on a picture or in its caption is one the reader meets in the question or the working',()=>{
 for(const {f,q,plain,detail,svg,name} of all){
  const known=[...JSON.stringify([q.stem,q.ask,q.note,plain,detail]).matchAll(/\d+(?:\.\d+)?/g)].map(m=>Number(m[0]));
  for(const t of [f.caption,...svg.labels.map(l=>l.t)])for(const [n] of t.matchAll(/\d+(?:\.\d+)?/g)){
   const half=.5000001*10**-(n.split('.')[1]?.length??0);
   assert.ok(known.some(k=>Math.abs(k-Number(n))<=half),`${name}：${t} 的 ${n} 沒有來源`);
  }
 }
});
