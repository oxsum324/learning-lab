import test from 'node:test';
import assert from 'node:assert/strict';
import {continuousCases} from '../site/studio/continuous-bank.js';
import {analyseBeam} from '../site/studio/continuous.js';
import {wholeBeam} from '../site/studio/beam-run.js';
import {certified,specimens} from '../site/studio/couplers.js';
import {hybridPlans} from '../site/studio/coupler-exercise.js';
import {exampleWhole,wholeFields,wholeSteps} from '../site/studio/whole-exercise.js';

function fixture(id,top=id!==1){
 const tc=continuousCases[id-1],p=hybridPlans(tc);
 const {input,result}=exampleWhole(tc,analyseBeam(p),p,'mixed');
 const run=()=>wholeBeam(tc,analyseBeam(p),p,input);
 const joint=()=>run().groups[Number(!top)].joints[0];
 const link=input[top?'top':'bottom'].links[0];
 return {input,result,run,joint,link,p};
}
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' vs '+b);
const sleeve=(x,kind='P')=>({kind,x});

test('five worked layouts, including a mechanical-only joint, grade 478 unique numeric and decision fields',()=>{
 let total=0;
 for(let i=1;i<=5;i++){
  const {result}=fixture(i),fields=wholeFields(result);
  assert.ok(result.ok,result.issues.join());
  assert.equal(new Set(fields.map(q=>q.id)).size,fields.length);
  assert.equal(fields.at(-1).value,1);
  assert.doesNotMatch(wholeSteps(result).join(' '),/undefined|NaN|Infinity/);
  total+=fields.length;
 }
 assert.equal(total,478);
 const {joint,p}=fixture(3);
 const v=joint();
 assert.deepEqual(v.batches,[]);
 close(v.zone.d,(p[1].h-40-15.9-32.2/2)/10);
 assert.equal(v.mix.total,100);
 assert.equal(v.mix.pct,25);
});

test('strength alone never certifies the report, threshold equality and missing evidence are handled',()=>{
 assert.deepEqual(Object.values(specimens).map(certified),[1,2,3,0]);
 assert.equal(certified({...specimens.P,stress:5250,elong:2,slip:.3,repeat:.3}),1);
 assert.equal(certified({...specimens.P,stress:5249}),0);
 assert.equal(certified({...specimens.P,repeat:undefined}),0);
 assert.equal(certified({...specimens.Q,stress:5600,delta:.3,s24:.9,elong:4}),2);
 assert.equal(certified({...specimens.Q,elong:3.99}),0);
 assert.equal(certified({...specimens.R,s32:1.8,elong:9}),3);
 assert.equal(certified({...specimens.R,s32:1.81}),0);
 assert.equal(certified({...specimens.R,s32:1.81,test24:true}),2);
});

test('ordinary beams do not inherit the tensile tie offset or Class A 50 percent limit',()=>{
 const {link,joint,run}=fixture(1);
 link.rods=link.rods.map(()=>sleeve(7.4));
 let v=joint();
 assert.equal(v.mix.pct,100);
 assert.equal(v.mix.pairs[0].need,0);
 assert.ok(run().ok);
 link.rule='stagger';
 v=joint();
 assert.equal(v.mix.pairs[0].need,500);
 assert.match(v.issues.join(),/比例/);
 assert.match(v.issues.join(),/錯開/);
 assert.equal(run().groups[1].rows[0].m.embed[1],0);
 link.rods=link.rods.map((_,i)=>sleeve(i%2?7.4:6.85));
 assert.ok(run().ok);
 assert.equal(joint().mix.pct,50);
});

test('an insufficient lap may be replaced without double counting steel or deleting adjacent laps',()=>{
 const {link,run,joint}=fixture(1);
 link.rods[2].length=700;
 assert.match(run().issues.join(),/搭接長度不足/);
 link.rods[2]=sleeve(7.4);
 const v=joint();
 assert.ok(run().ok);
 assert.equal(v.batches.length,1);
 assert.equal(v.sections[0].pct,25);
 close(v.fixed,3*5.067);close(v.sections[0].provided,4*5.067);
 assert.equal(v.mix.total,75);
 assert.deepEqual(v.batches[0].slots,[4]);
});

test('reducers use the qualified reference area, and a full-strength designation changes the governing force',()=>{
 const {joint,link}=fixture(2);
 close(joint().mix.sleeves[0].required,5.067*5.6);
 link.rods[0].kind='P';
 assert.match(joint().issues.join(),/類別/);
 link.profile='ordinary';
 close(joint().mix.sleeves[0].required,5.067*5.25);
 assert.equal(joint().mix.sleeves[0].errors.length,0);
 link.rods[0].kind='X';
 assert.match(joint().issues.join(),/試驗證據/);
});

test('check both ends of a sleeve and an extra yield section instead of relying on the centre or moment sign',()=>{
 const {link,joint}=fixture(3);
 assert.deepEqual(joint().mix.sleeves.map(q=>q.minimum),[3,1,3,3]);
 link.rods[0].x=5.525+1.46+.04;
 assert.equal(joint().mix.sleeves[0].minimum,3);
 link.rods[0].x+=.0001;
 assert.equal(joint().mix.sleeves[0].minimum,1);
 link.rods[2].kind='Q';
 assert.match(joint().issues.join(),/類別/);
 link.critical=null;
 assert.equal(joint().mix.sleeves[2].minimum,1);
 link.critical=12.4;
 assert.throws(joint,/臨界斷面/);
});

test('precast half-depth limit applies even for III, special frame lap limits include the tie pitch',()=>{
 const {link,joint,p}=fixture(4);
 link.rods[0].x=.3+.365+.04;
 assert.ok(joint().mix.sleeves[0].permitted);
 link.rods[0].x-=.001;
 assert.equal(joint().mix.sleeves[0].permitted,false);
 link.rods[1].x=1.70;
 assert.match(joint().issues.join(),/禁搭/);
 p[0].spacing=110;
 assert.match(joint().issues.join(),/閉合箍筋/);
});

test('measure sleeve-to-tie interference, transverse congestion and minimum axial separation independently',()=>{
 const {link,joint,p}=fixture(1);
 link.rods[0].x+=.055;
 assert.match(joint().issues.join(),/筒端/);
 link.rods[0].x-=.055;
 for(const s of p)s.b=340;
 link.rods[0].kind=link.rods[1].kind='R';
 const pair=joint().mix.pairs[0];
 assert.equal(pair.need,90);
 assert.match(joint().issues.join(),/橫向淨距/);
 link.rods[1].x+=.11;
 assert.ok(joint().mix.pairs[0].actual>=joint().mix.clearance);
 assert.doesNotMatch(joint().issues.join(),/橫向淨距|錯開/);
});

test('designated integrity bars have a separate position check and cannot use a class A lap',()=>{
 const {link,joint}=fixture(5);
 assert.equal(joint().batches[0].grade,'甲');
 link.rods[0].integrity=true;
 assert.equal(joint().batches[0].grade,'乙');
 assert.match(joint().issues.join(),/整體性筋區/);
 link.profile='precast';
 assert.throws(joint,/只適用場鑄梁/);
});

test('blank entries and a row with no one-to-one pairing cannot silently generate valid answers',()=>{
 const {link,joint,input}=fixture(1);
 link.rods[0].x=NaN;assert.throws(joint,/座標/);
 link.rods.pop();assert.throws(joint,/逐支指定/);
 input.bottom.cuts[0]={cut:1,points:[.9,3.95]};
 assert.throws(joint,/逐支配對/);
});
