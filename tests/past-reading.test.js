import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fullPapers} from '../site/studio/past-papers.js';
import {codeBasis} from '../site/studio/past-codes.js';
import {supportReading} from '../site/studio/past-reading.js';
import {spectrumReadings} from '../site/studio/spectrum-reading.js';
import {examPages} from '../site/studio/exam-pages.js';
import {allowable,reduction,modified,CAPACITY} from '../site/studio/seismic-table.js';

const all=Object.values(fullPapers).flatMap(years=>Object.values(years).flat());
const at=(topic,key)=>all.find(q=>q.topic===topic&&q.year+'-'+q.no===key);
const dyn=key=>at('structural-dynamics',key);
const value=(q,label)=>q.fields.find(f=>f.label.startsWith(label)).value;
const near=(a,b,rel=1e-3)=>assert.ok(Math.abs(a-b)<=rel*Math.abs(b),`${a} differs from ${b}`);

test('every past question names its code edition, or says that none applies',()=>{
 const counts={};
 for(const q of all){
  const b=codeBasis(q);
  assert.ok(b.name&&b.origin,q.id);
  (counts[q.topic]??={})[b.kind]=(counts[q.topic][b.kind]??0)+1;
 }
 // A typo in a question key would move that question to "none" and change these counts.
 const size=t=>all.filter(q=>q.topic===t).length;
 assert.deepEqual(counts['reinforced-concrete'],{edition:size('reinforced-concrete')});
 assert.deepEqual(counts['structural-analysis'],{none:44});
 assert.equal(counts['steel-structures'].named,24);
 assert.equal(counts['steel-structures'].site,4);
 assert.equal(counts['steel-structures'].given,1);
 assert.equal(counts['structural-dynamics'].given,3);
 assert.equal(counts['structural-dynamics'].named+counts['structural-dynamics'].site,12);
 assert.deepEqual([counts['soil-foundations'].named,counts['soil-foundations'].given],[2,2]);
});

test('concrete papers carry the edition printed on that year\'s sheet',()=>{
 for(const [year,edition] of [[105,'401-100'],[108,'401-100'],[111,'401-100'],[112,'401-110'],[113,'401-112'],[114,'401-112'],[115,'401-112']])
  for(const q of fullPapers['reinforced-concrete'][year])assert.match(codeBasis(q).name,new RegExp(edition));
 assert.match(codeBasis(at('reinforced-concrete','111-4')).origin,/公路橋梁耐震評估與補強/);
 assert.doesNotMatch(codeBasis(at('reinforced-concrete','111-3')).origin,/公路橋梁/);
});

test('solutions and labels agree on the steel design method',()=>{
 for(const q of all.filter(q=>q.topic==='steel-structures')){
  const text=q.title+q.stem+q.note,b=codeBasis(q);
  if(/ASD|容許應力設計/.test(text)&&b.kind!=='none')assert.match(b.name,/ASD/,q.id);
  if(/LRFD|極限設計法/.test(text))assert.match(b.name,/LRFD/,q.id);
 }
});

test('all 44 structural figures have a reading check without numeric answers',()=>{
 const list=all.filter(q=>q.topic==='structural-analysis');
 assert.equal(list.filter(supportReading).length,44);
 for(const q of list){
  const rows=supportReading(q);
  assert.ok(rows.every(([a,b])=>['支承','節點','次數','留意'].includes(a)&&b.endsWith('。')),q.id);
 }
 const hinge=Object.fromEntries(supportReading(at('structural-analysis','113-3')));
 assert.match(hinge['節點'],/C 的空心圓是內鉸/);
 assert.match(hinge['次數'],/靜不定 2 次/);
 assert.equal(supportReading(dyn('113-3')),undefined);
});

test('spectrum marks lie on the printed chart and reproduce the answers',()=>{
 const keys=['105-4','107-1','107-4','108-3','109-2','109-3','111-3'];
 assert.deepEqual(all.filter(spectrumReadings).map(q=>q.year+'-'+q.no).sort(),keys);
 for(const key of keys){
  const q=dyn(key),r=spectrumReadings(q);
  assert.ok(r.step<q.steps.length&&r.tip,key);
  if(!r.scan)continue;
  const [width,height]=examPages[r.page.slice(0,8)][Number(r.page.slice(9))-1],[x,y,w,h]=r.box,[x0,x1,y0,y1]=r.axis;
  assert.deepEqual(r.size,[width,height]);
  assert.ok(x>=0&&y>=0&&x+w<=width&&y+h<=height);
  assert.ok(x0>x&&x1<x+w&&y1>y&&y0<y+h);
  assert.ok(r.points.every(([a,b])=>a>0&&a<=r.max[0]&&b>0&&b<=r.max[1]));
 }
 // 105-4: rebuild the roof displacement and base shear from the three marks.
 const q=dyn('105-4'),marks=spectrumReadings(q).points,s=[Math.sqrt(3),0,-Math.sqrt(3)];
 const modes=s.map((x,i)=>{
  const top=x*x-1,g=(1+x+top/2)/(1+x*x+top*top/2),w2=230*(2-x);
  near(2*Math.PI/Math.sqrt(w2),marks[i][0],2e-3);
  const scale=g*marks[i][1]*9.81/w2;
  return [scale,scale*top];
 });
 near(1000*Math.hypot(...modes.map(m=>m[1])),value(q,'u₃'));
 near(1.15e3*Math.hypot(...modes.map(m=>m[0])),value(q,'V₁'));
 near(90000*spectrumReadings(dyn('108-3')).points[0][1]*9.81/5/1000,value(dyn('108-3'),'降伏剪力'));
 near(.48/value(dyn('107-4'),'Te')/.08,value(dyn('107-4'),'B'));
 near(spectrumReadings(dyn('107-4')).points[0][1],.08*value(dyn('107-4'),'B'));
 const two=spectrumReadings(dyn('111-3')).points;
 near(two[0][0],value(dyn('111-3'),'T₁'));near(two[1][0],value(dyn('111-3'),'T₂'));
 near(spectrumReadings(dyn('109-3')).points[0][1],.03775);
 near(1000*2.94*(spectrumReadings(dyn('107-1')).points[0][0]/(2*Math.PI))**2,value(dyn('107-1'),'水平峰值'));
});

test('seismic table follows equations 2-2 and 2-10 to 2-13',()=>{
 near(allowable(4),3);near(allowable(4,true),2.5);
 near(reduction(3,1),3);near(reduction(3,.4),Math.sqrt(5));near(reduction(3,0),1);
 for(const x of [.2,.6,1])near(reduction(3,x-1e-9),reduction(3,x),1e-6);
 for(const s of [.3,.8])near(modified(s-1e-9),modified(s),1e-6);
 assert.deepEqual(CAPACITY[1],['4.00','3.00','2.24','2.50','2.00','2.65']);
 const source=readFileSync(new URL('../site/studio/seismic-table.js',import.meta.url),'utf8');
 assert.match(source,/F_\{u\}\/3（臺北盆地 F_\{u\}\/2\.5）/);
});
