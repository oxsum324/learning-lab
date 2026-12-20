import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {beamShear} from '../site/rc-shear.js';
import {rcCurrentCourse,rcStrengthCourse} from '../site/rc-units.js';
import {practiceCourse,appliedCase,visibleNumbers,independent} from '../site/studio/applied-practice.js';
import {variant} from '../site/studio/variant-bank.js';
import {workedSteps} from '../site/studio/worked-steps.js';
import {morningExercise} from '../site/studio/morning.js';
import {TREND_CASES} from '../site/studio/trends.js';
import {EXAM_CASES} from '../site/studio/exam-bank.js';
import {appliedTrend} from '../site/studio/applied-trends.js';

const topic='reinforced-concrete';
const read=name=>JSON.parse(readFileSync(new URL('../site/'+name+'.json',import.meta.url)));
const {lessons}=practiceCourse(read('studio/content/'+topic));
const near=(n,ref)=>assert.ok(Math.abs(n-ref)<1e-7,n+' vs '+ref);
function hidden(stem){
 assert.doesNotMatch(stem,/(?:\bAv|\bVc|\bVs|φVn|φ|\bd)\s*(?:[=＝]|取|為)\s*\d|題定混凝土貢獻|忽略混凝土剪力|斜壓桿角改/);
}

test('read every shear input from the exercise text and solve in mm before checking four separate answers',()=>{
 let n=0,below=0,high=0;
 for(const day of [6,18,22]){
  const l=lessons[day-1];
  const variants=Array.from({length:8},(_,i)=>appliedCase(variant(l.cases[0],i%4,i>=4),day));
  for(const c of [...l.cases,...variants]){
   const text=c.prompt,readValue=re=>Number(text.match(re)[1]);
   hidden(text+' '+c.drawing.labels.join(' '));
   const b=readValue(/梁寬 b＝(\d+)/),h=readValue(/梁總深 h＝(\d+)/),cover=readValue(/外緣 (\d+) mm/);
   const fc=readValue(/f′c＝(\d+)/),fy=readValue(/fyt＝(\d+)/);
   const mark=readValue(/每組箍筋 \d+-D(\d+)/),legs=readValue(/每組箍筋 (\d+)-D/);
   assert.equal(mark,readValue(/箍筋 D(\d+)/));
   assert.equal(legs,readValue(/每組 (\d+) 肢/));
   const d=h-cover-({10:9.53,13:12.7})[mark]-25.4/2;
   assert.match(text,/4-D25 單排/);
   const s=readValue(/間距 s＝(\d+) mm/)*(text.includes('兩倍')?2:1);
   const A=legs*({10:71.33,13:126.70})[mark];
   const root=Math.sqrt(fc),adequate=A*fy>=b*s*Math.max(root/5,3.5);
   const vc=(adequate?.53:2.12*Math.sqrt(500/(250+d))*Math.cbrt(2026.8/(b*d)))*root*b*d/1e5;
   const vs=A*fy*d/s/1e5;
   const results={s1:A,s2:vc,s3:vs,s4:.75*(vc+vs)};
   for(const [id,value] of Object.entries(results)){
    const f=c.fields.find(f=>f.id===id);
    assert.equal(f.unit,id==='s1'?'mm²':'tf');
    near(f.value,value);
    assert.ok(independent(f,visibleNumbers(text)),c.id+' '+f.label);
   }
   const rows=workedSteps(c).join(' ');
   assert.match(rows,adequate?/採 \(a\)/:/須採 \(c\)/);
   assert.match(rows,vs>1.06*root*b*d/1e5?/大於分界/:/未超過分界/);
   assert.match(rows,/表 21\.2\.1/);
   if(!adequate)below++;
   if(vs>1.06*root*b*d/1e5)high++;
   n++;
  }
 }
 assert.equal(n,39);assert.ok(below>0&&below<n&&high>0&&high<n);
});

test('minimum area equality, strength versus spacing and inconsistent schedules',()=>{
 const p={d:500,b:300,fc:280,fy:4200,Av:125,s:500,mainSize:25,outerCount:4};
 assert.equal(beamShear(p).adequate,true);
 assert.equal(beamShear({...p,Av:124.999}).adequate,false);
 const c=lessons[17].cases[0],r=beamShear(c.params);
 assert.ok(r.design>c.params.Vu&&r.s>r.sMax);
 assert.match(workedSteps(c).join(' '),/超限，須縮小間距/);
 assert.throws(()=>beamShear({...c.params,barCount:4}));
 const changed=lessons[5].cases[2];
 const old=beamShear(changed.params),next=beamShear(changed.params,true);
 assert.ok(old.adequate&&!next.adequate&&next.vc<old.vc);
 near(old.vs,2*next.vs);
});

test('classic D06 keeps previous submitted grading separate and the current prompt leaves all four values open',()=>{
 const original=read('rc-curriculum'),v6=rcStrengthCourse(original).days[5],day=rcCurrentCourse(original).days[5];
 hidden(day.problem);
 assert.deepEqual(day.fields.map(f=>f.id),['av','vc','vs','phi_vn']);
 assert.deepEqual(v6.fields.map(f=>f.id),['vs','phi_vn']);
 near(v6.fields[1].value,23.325151079);
 near(day.fields[3].value,24.845164957);
 assert.ok(day.guide.worked.some(s=>s.includes('24.845165')));
});

test('daily and seismic cases require their own shear contribution decisions',()=>{
 for(const diag of ['rc-size-effect','rc-stirrup-ladder'])for(let i=0;i<4;i++){
  const {givens,step}=morningExercise({card:{diag}},i);
  hidden(givens);
  assert.match(givens,/每組 [24] 肢/);
  assert.match(step.expression,/Av,min.*Vc＝.*Vs＝.*φVn＝/);
 }
 for(const q of [TREND_CASES[topic][1],EXAM_CASES[topic][2]].map(appliedTrend)){
  hidden([q.prompt,...(q.parts??[]).map(p=>p.ask)].join(' '));
  assert.match(q.prompt,/Pu＝/);
  assert.match(q.prompt,/2-D13/);
  const find=key=>q.fields.find(f=>f.label.includes(key));
  near(find('Av').value,2.534);
  near(find('φVn').value,.75*find('Vs').value);
  const steps=(q.parts??[q]).flatMap(p=>p.steps).join(' ');
  assert.match(steps,/18\.3\.5\.2.*Vc＝0/);
 }
});
