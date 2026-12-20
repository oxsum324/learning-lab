import test from 'node:test';
import assert from 'node:assert/strict';
import {analyseBeam} from '../site/studio/continuous.js';
import {continuousCases} from '../site/studio/continuous-bank.js';
import {detailPlans} from '../site/studio/bar-practice.js';
import {wholeBeam} from '../site/studio/beam-run.js';
import {spliceLengths} from '../site/studio/beam-anchors.js';
import {exampleWhole,wholeFields,wholeSteps} from '../site/studio/whole-exercise.js';

function fixture(index){
 const tc=continuousCases[index],plans=detailPlans(tc);
 const beam=analyseBeam(plans);
 const {input,result}=exampleWhole(tc,beam,plans);
 return {input,result,plans,run:()=>wholeBeam(tc,analyseBeam(plans),plans,input)};
}
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-7,x+' vs '+y);

test('all five entire beam solutions pass without treating the suggested lengths as unique',()=>{
 let count=0;
 for(const i of continuousCases.keys()){
  const {result}=fixture(i);
  assert.ok(result.ok);
  assert.doesNotMatch(wholeSteps(result).join(''),/NaN|undefined|Infinity/);
  const fields=wholeFields(result);
  assert.ok(fields.every(v=>Number.isFinite(v.value)));
  assert.equal(fields.at(-1).value,1);
  count+=fields.length;
 }
 assert.equal(count,215);
 const {input,run}=fixture(1);
 input.top.links[0].start=5.6;
 input.top.links[0].length=3140;
 assert.ok(run().ok);
});

test('through bars follow actual grids, not only the number and size, and stop at the adjacent cut',()=>{
 const {run,plans,input,result}=fixture(0);
 near(result.groups[0].rows[0].m.embed[1],600+6000-300-225+410);
 input.top.cuts[0]={cut:1,points:[1.4,4.5]};
 input.top.cuts[1]={cut:1,points:[.8,4.8]};
 const row=run().groups[0].rows[0];
 near(row.m.faceReach[1],600+800-300);
 assert.ok(row.m.embed[1]>row.m.faceReach[1]);
 assert.match(row.result.issues.join(),/直線錨定/);
 plans[1].h+=10;
 assert.equal(run().groups[0].joints[0].issues.length,0);
 assert.match(run().groups[1].joints[0].issues.join(),/筋心/);
 plans[1].b+=10;
 assert.equal(run().groups[0].rows[0].m.embed[1],0);
});

test('a change to a remote support propagates through two joints of a three-span beam',()=>{
 const {run,plans,input}=fixture(2);
 for(const p of plans)Object.assign(p,{b:400,h:700,top:4,topSize:29});
 input.top.cuts=plans.map(()=>({cut:0,points:[]}));
 input.top.links=[{mode:'through'},{mode:'through'}];
 const distance=()=>run().groups[0].rows[0].m.embed[1];
 near(distance(),325+7000+5800+250-40);
 input.top.links[1]={mode:'split'};
 near(distance(),325+7000-30);
 input.top.cuts[2]={cut:1,points:[1.3,4.6]};
 assert.equal(run().groups[0].rows[0].m.faceReach[1],distance());
});

test('Class B smaller-bar splice vs larger-bar development, including the floor and mixed k factors',()=>{
 const d19={size:19,db:19.1},d25={size:25,db:25.4},d29={size:29,db:28.7};
 const q=spliceLengths(d29,d19,350,false);
 near(q.required,4200*28.7/(3.5*Math.sqrt(350)));
 const p=spliceLengths(d25,d29,350,true);
 near(p.required,4200*1.3**2*25.4/(3.5*Math.sqrt(350)));
 const {input,result,run}=fixture(1);
 const link=input.top.links[0];
 link.length=result.groups[0].joints[0].required;
 assert.ok(run().ok);
 link.length-=.01;
 assert.match(run().issues.join(),/搭接長度不足/);
 link.start=4.6;
 assert.match(run().issues.join(),/指定淨跨/);
 link.start=NaN;
 assert.throws(run,/請輸入搭接/);
});

test('meeting, reversed, and overlapping splices or a cut across the transfer path invalidate that path',()=>{
 const {input,run}=fixture(4);
 input.bottom.links[1]={mode:'left',start:10.3,length:2000};
 assert.match(run().issues.join(),/重疊/);
 input.bottom.links[1].start=8.1;
 assert.match(run().issues.join(),/重疊/);
 input.bottom.links[1].start=7.7;
 assert.match(run().issues.join(),/次序/);
 input.bottom.links[1]={mode:'split'};
 input.bottom.cuts[1]={cut:1,points:[1.2,4.5]};
 assert.match(run().issues.join(),/截點/);
 input.top.cuts[0]={cut:1,points:[4.5,2.5]};
 assert.throws(run,/兩截點/);
});

test('straight failure, projected hook, 90-degree geometry and end exemptions stay separate',()=>{
 const {run,input,result}=fixture(0);
 const end=result.groups[1].ends[0];
 near(end.required,10*4200*(.6+280/1050)*2.54**1.5/(23*Math.sqrt(280)));
 near(end.bend,6*25.4);near(end.tail,12*25.4);
 const checks=()=>run().groups[1].rows[0].result.anchors;
 assert.ok(checks().some(v=>v.location==='反曲點'));
 assert.ok(!checks().some(v=>v.location==='簡支軸線'));
 input.bottom.ends[0]='straight';
 assert.match(run().issues.join(),/直筋自柱面/);
 assert.ok(checks().some(v=>v.location==='簡支軸線'));
 input.bottom.ends[0]='hook';
 input.top.ends[0]='hook';
 assert.match(run().issues.join(),/相向共用/);
 assert.match(run().issues.join(),/投影伸展不足/);
 near(run().groups[0].ends[0].bend,8*28.7);
});

test('an unapproved anchor is rejected even with enough nominal capacity, as is a weak approved anchor',()=>{
 const {run,plans,input}=fixture(0);
 input.top.ends[0]='MX';
 assert.match(run().issues.join(),/核可/);
 plans[0].topSize=32;
 input.top.ends[0]='M1';
 assert.match(run().issues.join(),/單支試驗/);
 input.top.ends[0]='M2';
 assert.deepEqual(run().groups[0].ends[0].issues,[]);
 near(run().groups[0].ends[0].force,8.143*4.2);
});
