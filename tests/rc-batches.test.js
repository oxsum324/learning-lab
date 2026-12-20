import test from 'node:test';
import assert from 'node:assert/strict';
import {continuousCases} from '../site/studio/continuous-bank.js';
import {analyseBeam} from '../site/studio/continuous.js';
import {wholeBeam} from '../site/studio/beam-run.js';
import {exampleWhole,wholeFields,wholeSteps} from '../site/studio/whole-exercise.js';
import {batchPlans} from '../site/studio/batch-exercise.js';
import {gradeBatches} from '../site/studio/lap-batches.js';

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' ≠ '+b);
function sample(id){
 const tc=continuousCases[id-1],plans=batchPlans(tc),beam=analyseBeam(plans);
 const {input,result}=exampleWhole(tc,beam,plans,true);
 return {result,input,run:()=>wholeBeam(tc,beam,plans,input)};
}

test('all five batch designs are feasible, with A, B, mixed and multi-joint examples',()=>{
 const classes=['乙乙','乙乙乙','甲甲','甲乙乙乙','甲甲乙乙乙'];
 let fields=0;
 classes.forEach((expected,i)=>{
  const {result}=sample(i+1);
  assert.ok(result.ok);
  const batches=result.groups.flatMap(g=>g.joints.flatMap(v=>v.batches??[]));
  assert.equal(batches.map(q=>q.grade).join(''),expected);
  const f=wholeFields(result);
  assert.equal(new Set(f.map(q=>q.id)).size,f.length);
  assert.ok(f.every(q=>Number.isFinite(q.value)));
  fields+=f.length;
  assert.doesNotMatch(wholeSteps(result).join(' '),/NaN|undefined|Infinity/);
 });
 assert.equal(fields,389);
});

test('two times the required As and 50 percent are inclusive, slight shortages change the class',()=>{
 function grades(delta){
  const host={origin:0,m:{rows:[],s:{b:300},tc:{fc:280},dev:{bar:{one:5}},g:{reserve:5+delta}}};
  // As,min = 14(30)(50)/4200 = 5 cm². With F=5 and As=20 the ratio is 2.
  const parts=[0,1].map(i=>({index:i,count:2,start:i,length:1000,finish:i+1}));
  return gradeBatches(parts,host,{bar:{one:5}},false,{d:50},{classA:900,required:1170},[]).batches;
 }
 const exact=grades(0);
 close(exact[0].critical.ratio,2);close(exact[0].pct,50);
 assert.ok(exact.every(b=>b.grade==='甲'&&b.ok));
 assert.ok(grades(.0001).every(b=>b.grade==='乙'&&!b.ok));
});

test('a short entered length cannot disguise the splice percent in the required window',()=>{
 const {input,run}=sample(3);
 const [a,b]=input.top.links[0].batches;
 a.length=2400;b.start=a.start+2.5;
 const r=run(),link=r.groups[0].joints[0];
 assert.ok(link.batches.every(p=>p.pct===50&&p.window===100&&p.grade==='乙'));
 close(link.batches[1].gap,100);
 assert.match(r.issues.join(),/乙級搭接長度不足/);
 assert.equal(r.groups[0].rows[0].m.embed[1],0);
 assert.equal(r.ok,false);
});

test('a lap ending exactly at the next start shares no length, and a 1 mm overlap is detected',()=>{
 const {input,run}=sample(3);
 const [a,b]=input.top.links[0].batches;
 b.start=a.start+a.length/1000;
 assert.ok(run().ok);
 b.start-=.001;
 const changed=run().groups[0].joints[0];
 assert.equal(changed.sections.length,3);
 close(changed.batches[1].gap,-1);
 assert.ok(changed.batches.every(p=>p.pct===100&&p.grade==='乙'));
});

test('diameter changes use active steel area, count a lap pair once and check both development candidates',()=>{
 const {result}=sample(2);
 const v=result.groups[0].joints[0],s=v.sections[3];
 assert.equal(v.sections.length,5);
 close(s.provided,4*5.067+6.469);
 close(s.pct,100*4*5.067/(4*5.067+6.469));
 assert.notEqual(s.pct,80);
 close(v.batches[0].required,4200*1.3**2*25.4/(3.5*Math.sqrt(350)));
 close(v.batches[1].offset,1100);close(v.batches[1].gap,-1700);
 const other=sample(4).result.groups[1].joints[1];
 close(other.sections[1].provided,2*5.067+2*6.469);
});

test('partial and nested overlaps are combined only on the relevant interval',()=>{
 const {result,input,run}=sample(5);
 let link=result.groups[0].joints[0];
 assert.deepEqual(link.sections.map(s=>s.lapped),[1,2,1,3]);
 assert.deepEqual(link.batches.map(b=>b.slots),[[1],[2],[3,4,5]]);
 assert.ok(link.batches.every(p=>p.critical.ratio>2));
 input.top.links[0].batches[1].length=900;
 link=run().groups[0].joints[0];
 assert.deepEqual(link.sections.map(s=>s.active),[[0],[0,1],[0],[2]]);
 close(link.batches[0].pct,40);
 assert.equal(link.batches[1].ok,false);
});

test('the bottom reinforcement demand uses the true interior positive maximum and alternative placements are valid',()=>{
 const {result,input,run}=sample(1);
 const s=result.groups[1].joints[0].sections[1];
 assert.ok(s.control.x+6>s.lo&&s.control.x+6<s.hi);
 close(s.control.V,0);
 input.bottom.links[0].batches[0].start+=.03;
 assert.ok(run().ok);
});

test('offset input asks for X instead, missing bars, invalid positions or crossing a cutoff cannot pass',()=>{
 const {run,input}=sample(1),p=input.bottom.links[0].batches;
 p[1].byOffset=true;
 const ids=wholeFields(run()).map(v=>v.id);
 assert.ok(ids.includes('bj0p1position')&&!ids.includes('bj0p1offset'));
 p[0].count=0;assert.throws(run,/正整數/);
 p[0].count=1;assert.throws(run,/合計/);
 p[0].count=2;p[0].length=NaN;assert.throws(run,/長度/);
 p[0].length=2400;p[1].start=p[0].start;assert.throws(run,/依序/);
 p[1].start=11;assert.throws(run,/淨跨/);
 p[1].start=8.9;
 input.bottom.cuts[0]={cut:1,points:[.9,3.95]};assert.throws(run,/逐支配對/);
 input.bottom.cuts[1]={cut:1,points:[2.05,5.10]};p[0].count=1;
 assert.match(run().issues.join(),/截點/);
});
