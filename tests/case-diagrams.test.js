import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TOPICS} from '../site/topics.js';
import {variant} from '../site/studio/variant-bank.js';
import {MODELS} from '../site/studio/models.js';
import {problemDiagram,numericDiagram,CASE_ART} from '../site/studio/diagram.js';
import {numericParameterSets,numericQuestionFromParameters} from '../site/graded-numeric.js';
import {EXAM_CASES} from '../site/studio/exam-bank.js';
import {TREND_CASES} from '../site/studio/trends.js';
import {examSketch} from '../site/studio/exam-sketches.js';
import {trendDiagram} from '../site/studio/case-trends.js';
import {renderVisualSvg,visualForModel} from '../site/studio/guide-visuals.js';
import {diagramDrawing,REVIEW_CONTENT} from '../site/review-content.js';

class Element {
 constructor(tag){this.tag=tag;this.attrs={};this.children=[];}
 append(...nodes){this.children.push(...nodes);}
 setAttribute(k,v){this.attrs[k]=String(v);}
}
globalThis.document={createElementNS:(_,tag)=>new Element(tag)};
const topics=Object.keys(TOPICS);
const lessons=topics.flatMap(t=>JSON.parse(readFileSync(new URL('../site/studio/content/'+t+'.json',import.meta.url))).lessons);
const all=lessons.flatMap(l=>l.cases);
function valid(svg,id){
 assert.equal(svg.tag,'svg',id);
 assert.ok(svg.attrs['aria-label'],id);
 assert.ok(svg.children.length>2,id);
 assert.doesNotMatch(JSON.stringify(svg),/NaN|undefined|Infinity|此舊題/,id);
}
const draw=(model,alt=false,worked=false)=>problemDiagram(all.find(c=>c.model===model&&c.index===(alt?2:0)),worked);
const support=svg=>svg.children.map(e=>e.attrs['data-support']).filter(Boolean);
const vectors=(svg,kind)=>svg.children.filter(e=>e.attrs['data-vector']===kind).map(e=>Object.fromEntries(['x1','y1','x2','y2'].map(k=>[k,+e.attrs[k]])));
const arrow=(...args)=>{const v=vectors(...args);assert.equal(v.length,1,args[1]);return v[0];};
const down=v=>v.y2>v.y1,up=v=>v.y2<v.y1,right=v=>v.x2>v.x1;
const labels=svg=>svg.attrs['aria-label'];

test('Every registered model has a renderer and 750 current cases render both stages without leaking inverse parameters',()=>{
 assert.deepEqual(Object.keys(CASE_ART).sort(),Object.keys(MODELS).sort());
 assert.equal(all.length,750);
 for(const c of all){
  const raw=JSON.stringify(c),svg=problemDiagram(c);
  valid(svg,c.id);valid(problemDiagram(c,true),c.id);
  assert.equal(svg.attrs['data-model'],c.model);
  assert.equal(JSON.stringify(c),raw);
  if(c.unknown){
   const altered={...c,params:{...c.params,[c.unknown]:123456.789},fields:[],steps:[]};
   assert.deepEqual(problemDiagram(altered),svg,c.id);
  }
 }
 for(const {cases} of lessons)assert.notDeepEqual(problemDiagram(cases[0]).children,problemDiagram(cases[2]).children,cases[2].id);
});

test('Beam and frame load paths follow the current support and span definitions',()=>{
 assert.deepEqual(support(draw('udl')),['pin','roller']);
 assert.deepEqual(support(draw('udl',true)),['fixed-left']);
 assert.deepEqual(support(draw('propped')),['fixed-left','roller']);
 assert.deepEqual(support(draw('propped',true)),['fixed-left']);
 assert.deepEqual(support(draw('plastic',true)),['fixed-left','fixed-right']);
 assert.deepEqual(support(draw('frame')),['fixed']);
 assert.deepEqual(support(draw('truss')),['ceiling','ceiling']);
 for(const alt of [false,true]){
  for(const id of ['point','influence']){
   const v=arrow(draw(id,alt),'P');
   assert.ok(down(v));assert.equal(v.x1>180,alt);
  }
  const forces=draw('two-loads',alt),a=arrow(forces,'P1'),b=arrow(forces,'P2');
  assert.ok(down(a)&&down(b));assert.deepEqual([a.x1,b.x1],alt?[226,134]:[134,226]);
  assert.equal(up(arrow(draw('settlement',alt),'settlement')),alt);
  assert.equal(up(arrow(draw('settlement',alt,true),'reaction-change')),alt);
  assert.ok(vectors(draw('propped',alt),'uniform').every(down));
 }
});

test('Load reversal changes the eccentric couple and shear pair but gravity stays down',()=>{
 for(const alt of [false,true]){
  const bolt=draw('eccentric',alt,true);
  assert.equal(arrow(bolt,'V').x1<180,alt);
  assert.equal(right(arrow(bolt,'torsion-x')),!alt);
  assert.equal(down(arrow(bolt,'torsion-y')),!alt);
  assert.equal(vectors(draw('bolt',alt),'V').length,1);
  assert.equal(vectors(draw('torsion',alt),'shear-flow').length,4);
  for(const model of ['capacity','steel-capacity','rc-capacity']){
   const v=draw(model,alt,true);
   assert.equal(vectors(v,alt?'counterclockwise':'clockwise').length,2);
   assert.ok(vectors(v,'uniform').every(down));
   assert.equal(up(arrow(v,'VM-right')),!alt);
   assert.equal(up(arrow(v,'VM-left')),alt);
  }
 }
 assert.match(labels(draw('prestress',true)),/e = −100 mm/);
 assert.match(labels(draw('tbeam',true)),/hf = 40 mm/);
 assert.match(labels(draw('h-section',true)),/tw = 16 mm/);
 assert.match(labels(draw('spectrum',true)),/2T = 1.6 s/);
 assert.match(labels(draw('modal',true)),/二樓 = −1.6/);
 const v=draw('base-shear',true);
 assert.ok(arrow(v,'F2').y1<arrow(v,'F1').y1);
 assert.ok(!right(arrow(v,'base-reaction')));
});

test('Drainage, passive pressure, eccentric contact and pile resistance use signed directions',()=>{
 for(const alt of [false,true]){
  const d=draw('consolidation-time',alt),pile=draw('pile',alt),wall=draw('earth',alt);
  assert.equal(vectors(d,'drain-bottom').length,alt?0:3);
  assert.ok(vectors(d,'drain-bottom').every(down)&&vectors(d,'drain-top').every(up));
  assert.ok(vectors(pile,'skin').length===4&&vectors(pile,'skin').every(alt?down:up));
  assert.ok(up(arrow(pile,'tip')));
  assert.ok(vectors(wall,'earth-pressure').every(v=>v.x2<v.x1));
  assert.equal(right(arrow(wall,'wall-motion')),alt);
  const base=draw('footing-eccentric',alt),soil=vectors(base,'soil-reaction');
  assert.ok(soil.every(up));assert.equal(soil[0].y1>soil.at(-1).y1,alt);
  assert.equal(arrow(base,'P').x1<180,alt);
 }
});

test('All classic numeric combinations retain prompt dimensions irrespective of answer units',()=>{
 let n=0;
 for(const t of topics)for(const p of numericParameterSets(t)){
  const q=numericQuestionFromParameters(t,p,'art',{steelUnits:'cm'});
  const svg=numericDiagram(q);valid(svg,t);valid(numericDiagram(q,true),t);n++;
  if(p.a){assert.ok(Math.abs(arrow(svg,'P').x1-42-276*p.a/p.L)<1e-8);assert.deepEqual(support(svg),['pin','roller']);}
  if(p.H)assert.ok(labels(svg).includes('H = '+p.H+' mm'));
  if(p.As){
   assert.ok(labels(svg).includes('h = '+p.h+' mm'));
   assert.ok(!labels(svg).includes('d = '+p.d+' mm'));
   assert.ok(labels(numericDiagram(q,true)).includes('d = '+p.d+' mm'));
  }
  if(p.k)assert.ok(labels(svg).includes('k = '+p.k+' N/m'));
  assert.deepEqual(svg,numericDiagram(numericQuestionFromParameters(t,p,'old',{rcUnits:'si'})));
 }
 assert.equal(n,163);
});

test('The exam stems, existing answer plots and warmup figures have question-specific drawings',()=>{
 let stems=0,plots=0,parts=0,warmups=0;
 for(const t of topics){
  for(const c of EXAM_CASES[t]){
   valid(examSketch(c.id),c.id);stems++;
   c.parts.forEach((p,i)=>{
    const svg=examSketch(c.id+'-'+(i+1));parts++;
    if(svg){valid(svg,c.id);plots++;}
   });
  }
  for(const item of TREND_CASES[t]){
   valid(trendDiagram(item)??renderVisualSvg(visualForModel(item.id)),item.id);warmups++;
  }
 }
 assert.deepEqual([stems,parts,plots,warmups],[25,75,15,25]);
 const beam=trendDiagram({id:'st-t3'});
 assert.deepEqual(support(beam),['roller','pin','fixed-right']);
 assert.ok(down(arrow(beam,'1.5P')));
 const weld=trendDiagram({id:'st-t2'});
 assert.equal(vectors(weld,'P').length,1);
 assert.ok(labels(weld).includes('銲長'));
});

test('T-section diagram options preserve the intended distractors and keep bars inside the section',()=>{
 const tee=Object.values(REVIEW_CONTENT['reinforced-concrete']).find(c=>c.visual?.family==='tsection').visual;
 for(let i=0;i<3;i++){
  const shapes=diagramDrawing(tee,i).sheets.workspace,block=shapes.find(s=>s.type==='rect');
  assert.equal(block.x1,i===0?220:390);
  assert.equal(block.y1,[60,130,270][i]);
  const bars=shapes.filter(s=>s.type==='circle');
  assert.equal(bars.length,3);assert.ok(bars.every(s=>s.x2<610&&s.x1>390&&(i===2?s.y2<130:s.y1>190)));
 }
});
test('beam sketches show total depth first, align layers, and disclose effective depth only in solutions',()=>{
 let count=0;
 for(const {cases} of lessons){
  if(!cases[0].params.mainSize)continue;
  for(const c of [...cases,...Array.from({length:8},(_,i)=>variant(cases[0],i%4,i>=4))]){
   const p=c.params,pre=problemDiagram(c),post=problemDiagram(c,true);
   assert.ok(labels(pre).includes('h = '+p.h+' mm'));
   assert.doesNotMatch(labels(pre),/\bd\s*[=＝]\s*\d/);
   assert.ok(labels(post).includes('d = '+Number(p.d.toFixed(3))+' mm'));
   if(c.model!=='rc-shear'){
    const dots=pre.children.filter(e=>e.tag==='circle');
    assert.equal(dots.length,p.barCount??0);
    if(p.innerCount)for(const dot of dots.slice(p.outerCount))
     assert.ok(dots.slice(0,p.outerCount).some(other=>other.attrs.cx===dot.attrs.cx&&+other.attrs.cy>+dot.attrs.cy));
   }
   count++;
  }
 }
 assert.equal(count,104);
});
