import {legacyChecks,rcChecks} from '../scripts/recalc-classic.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {rcCurrentCourse,rcPreviousCourse,rcLegacyCourse} from '../site/rc-units.js';
import {previousSteelCourse} from '../site/steel-previous.js';
import {blockShear,beamColumn} from '../site/steel-strength.js';
import {compression} from '../scripts/steel-exam-course.mjs';
import {evaluate} from '../site/studio/models.js';
import {TREND_CASES} from '../site/studio/trends.js';
import {EXAM_CASES} from '../site/studio/exam-bank.js';
import {DEEP_GUIDES} from '../site/studio/deep-guides.js';
import {visualForModel} from '../site/studio/guide-visuals.js';
import {assess} from '../site/core.js';
import {QUESTION_BANK} from '../site/graded-bank.js';
import {numericModel} from '../site/graded-numeric.js';

const read=path=>JSON.parse(readFileSync(new URL('../site/'+path+'.json',import.meta.url)));
const near=(x,y,label)=>assert.ok(Math.abs(x-y)<=Math.max(1e-10,Math.abs(y)*.00013),label+' '+x+' vs '+y);
const g=9.80665,pi=Math.PI;
const raw=read('rc-curriculum'),rc=rcCurrentCourse(raw),steel=read('steel-exam-curriculum');
const cases=topic=>read('studio/content/'+topic).lessons.flatMap(l=>l.cases);

// The references below derive from the problem givens, independent of production solvers.
// Steel's remaining fields are checked exhaustively in steel-units.test.js.
function courseCheck(course,refs){
 assert.deepEqual(course.days.filter(day=>day.fields.length).map(d=>d.day),Object.keys(refs).map(Number));
 for(const [day,values] of Object.entries(refs)){
  const fields=course.days[day-1].fields;
  assert.equal(fields.length,values.length);
  fields.forEach((f,i)=>near(f.value,values[i],'D'+day+' '+f.id));
  const answers=Object.fromEntries(fields.map((f,i)=>[f.id,values[i]]));
  assert.equal(assess(fields,answers).correct,values.length);
 }
}

test('classic structure, dynamics and soil — recompute every numeric short exercise in its stated unit',()=>{
 legacyChecks(courseCheck,read);
});

test('RC — all 28 short-answer keys in gravity units, including net compression steel and shear flow',()=>{
 // Subtract displaced concrete directly from area and first moment, keeping the two steel forces gross.
 const pn=23.8*(400*170-1200)/1000/g;
 const mn=(23.8*(400*170*115-1200*150)+420*1200*300)/1e6/g;
 const column=[pn,mn,.65*pn,.65*mn];
 const beam=(A,b,d)=>{const a=A*420/(23.8*b),m=A*420*(d-a/2)/1e6/g;return [a,m,.9*m];};
 const a=500-Math.sqrt(500**2-2*220e6/(.9*23.8*300)),vs=142*420*500/150/1000;
 const torsion=2*102000/150*71*420/1e6/g,vc=1.06*Math.sqrt(2800/g)*180*20/1000;
 courseCheck(rcPreviousCourse(raw),{
  2:beam(1500,300,500),3:beam(2000,900,600),4:column,5:[12/7,120*12/7/g],6:[vs/g,.75*(110+vs)/g],
  7:[a*23.8*300/420,a,...column],14:[torsion,torsion*.75,vc,vc*.75],
  23:[900/g,.75,100*1.3**2/2/g,84.5e6/(.9*420*.9*500)]
 });
 const past=rcLegacyCourse(raw);
 assert.equal(raw.days[3].fields[0].value,1618.4);
 near(past.days[3].fields[0].value,1618.4/g,'old RC');
 rcChecks(courseCheck,rc);
 assert.match(rc.days[6].problem,/扣除壓力塊內鋼筋排開的混凝土/);
 assert.match(rc.days[6].guide.worked.join(' '),/Cs＝11.613×\(4200−238\)/);
 assert.match(rc.days[13].problem,/Ao=0.85Aoh/);
 assert.match(rc.days[13].problem,/Vc=1.06/);
 const c={b:300,fc:28,d:500,fy:420,Es:200000};
 const mid=500*.003/(.003+.00505);
 assert.throws(()=>numericModel('reinforced-concrete',{...c,As:mid*.85*23.8*300/420}),/延性/);
});

test('every published Studio answer key passes the actual grader, including exact integer counts',()=>{
 let fields=0;
 for(const topic of Object.keys(EXAM_CASES)){
  const exercises=cases(topic);
  assert.equal(exercises.length,150);
  for(const c of exercises){
   const answers=Object.fromEntries(c.fields.map(f=>[f.id,f.value]));
   assert.equal(assess(c.fields,answers).correct,c.fields.length,c.id);
   fields+=c.fields.length;
  }
 }
 assert.equal(fields,1386);
});

test('all dynamics variants — 240 forward fields and 30 inverse targets from stated conditions',()=>{
 const twice=2*pi;
 const reference={
  period:({m,k},v)=>{const t=twice*Math.sqrt(m*(v?2:1)/k);return [twice/t,t];},
  free:({u0,v0,omega},v)=>[Math.hypot(u0,v?0:v0/omega),twice/omega],
  damping:({ratio,omega},v)=>{const x=Math.log(ratio)/(v?2:1)/twice;return [x/Math.hypot(1,x),omega/Math.hypot(1,x)];},
  harmonic:({F,k,r,z},v)=>{const w=v?1:r,x=F/Math.hypot(k-k*w*w,2*z*k*w);return [x,k*x/F];},
  impulse:({I,m,omega},v)=>{const vel=I*(v?2:1)/m;return [vel/omega,vel];},
  spectrum:({Sa,T},v)=>{const w=twice/(T*(v?2:1));return [Sa/w/w,Sa/w];},
  'two-dof':({k,m},v)=>[1,3].map(i=>2*Math.sqrt(k*(v?2:1)/m)*Math.sin(i*pi/10)),
  rayleigh:({z,w1,w2},v)=>{const b=2*z*(v?2:1)/(w1+w2);return [b*w1*w2,b];},
  modal:({m,r},v)=>{const sum=1+(v?-r:r),gamma=sum/(1+r*r);return [m*sum*gamma,gamma];},
  srss:({R1,R2,rho},v)=>[Math.sqrt(R1**2+R2**2+(v?2*R1*R2*rho:0)),Math.abs(R1)+Math.abs(R2)],
  newmark:({a0,a1,v0,dt},v)=>{const h=v?dt/2:dt,u=v0+h*(a0+a1)/2;return [u,(v0+u)*h/2];},
  'base-shear':({V,w1,w2},v)=>{const f=V*w1/(w1+w2*(v?3:2));return [V-f,f];},
  drift:({delta,h,P,V},v)=>{const r=delta*(v?2:1)/h;return [r,r*P/V];},
  capacity:({M,L,q},v)=>[(2*M+(v?-1:1)*q*L**2/2)/L,2*M/L],
  interaction:({Pu,Pc,Mr},v)=>[(Pu+Pc*Mr*(v?1.5:1))/Pc,(Pc-Pu)/Pc],
  bridge:({EI,L,m},v)=>{const c=L**3/(3*EI*(v?2:1));return [twice*Math.sqrt(m*c),1/c];},
  isolation:({k,m,D},v)=>{const f=k*D/(v?2:1);return [twice*Math.sqrt(m*D/f),f];}
 };
 let forward=0,inverse=0;
 for(const c of cases('structural-dynamics')){
  const back=c.index===3,p=back?{...c.params,[c.unknown]:c.fields[0].value}:c.params;
  const values=reference[c.model](p,c.condition);
  if(back)inverse++;else forward+=c.fields.length;
  const fields=back?[c.target]:c.fields;
  fields.forEach((f,i)=>assert.ok(Math.abs(f.value-values[i])<=1e-9*Math.max(1,Math.abs(f.value)),c.id+' '+f.label));
 }
 assert.deepEqual([forward,inverse],[240,30]);
});

test('column sign and bounds apply in generated, reverse, quiz, guide, figure and graded examples',()=>{
 const p={M2:12,r:.2,m:-.5},calc=params=>evaluate('magnify',params)[1].value;
 near(calc(p),12/11,'single curvature');
 assert.equal(calc({...p,m:.5}),1);
 assert.throws(()=>calc({...p,r:.75}));
 const examples=cases('reinforced-concrete').filter(c=>c.model==='magnify');
 assert.equal(examples.length,10);
 for(const e of examples){
  assert.match(e.prompt,/單曲率負、雙曲率正/);
  assert.match(e.steps.join(' '),/Cm＝0.8/);
  if(e.index===4)assert.match(e.steps.join(' '),/減號/);
 }
 const rcTrend=TREND_CASES['reinforced-concrete'][0];
 const text=JSON.stringify([rcTrend,DEEP_GUIDES.magnify,visualForModel('magnify').coeffs]);
 assert.doesNotMatch(text,/15000√|34−12|0\.6\s*[+＋]\s*0\.4/);
 assert.match(text,/超過 §6.2.5.3/);
 assert.equal(assess(rcTrend.fields,{t0:574.16,t1:1.46,t2:17.53}).correct,0);
 assert.ok(QUESTION_BANK.filter(q=>q.topic==='reinforced-concrete'&&q.day===5).every(q=>!q.prompt.includes('δ=1/')||q.prompt.includes('Cm=1')));
});

test('steel — both fracture branches, cap, column transition, interaction cutoff, previous draft keys',()=>{
 const r={Agv:18,Ant:4,Anv:15,Agt:4.5,Fy:2.5,Fu:4.1,phi:.75};
 near(blockShear(r),36.1125,'S>T');
 const tie={...r,Ant:9,Agt:10};
 near(blockShear(tie),.75*(36.9+25),'tie governed by S+Fy Agt');
 near(blockShear({...tie,Agv:15}),.75*(22.5+36.9),'tie governed by T+0.6Fy Agv');
 near(blockShear({...r,Ant:10,Agt:12}),.75*(27+41),'T>S');
 near(blockShear({...r,Agt:10}),.75*(36.9+16.4),'cap');
 for(const lambda of [1.49,1.5,1.51]){
  const F=2.5*(lambda>1.5?.877/lambda**2:Math.exp(-.419*lambda**2));
  near(compression({A:60,KL:lambda*pi,r:1,Fy:2.5,E:2.5,phi:.85}).strength,.85*60*F,'column transition');
 }
 for(const x of [.1,.199,.2,.201,.6]){
  const expected=x<.2?x/2+.45:x+.4;
  near(beamColumn(x,.45),expected,'interaction');
  near(evaluate('steel-interaction',{Pu:x*100,Pc:100,Mr:.45})[0].value,expected,'studio interaction');
 }
 const past=previousSteelCourse(null,steel);
 assert.deepEqual(past.days[4].fields.map(f=>f.value),[32.55,33.39]);
 assert.deepEqual(steel.days[4].fields.map(f=>f.value),[36.1125,33.39]);
 assert.doesNotMatch(JSON.stringify([steel,QUESTION_BANK.filter(q=>q.topic==='steel-structures')]),/0\.658\^|φc=0\.90|min\(R1,R2\)/);
});

test('signs, peak vs natural frequency, strict sliding threshold and branch-specific solution text',()=>{
 assert.match(TREND_CASES['structural-analysis'][1].steps.join(' '),/−102/);
 assert.match(DEEP_GUIDES.interaction.workflow.join(' '),/η＝p＋b/);
 assert.match(visualForModel('steel-interaction').title,/0.2/);
 assert.match(visualForModel('interaction').title,/線性相加/);
 assert.match(JSON.stringify(DEEP_GUIDES.harmonic),/√\(1−2ζ²\)/);
 assert.match(JSON.stringify(DEEP_GUIDES.modal),/超過 90%/);
 assert.match(EXAM_CASES['soil-foundations'][2].prompt,/FS＞1.50/);
 for(const c of cases('soil-foundations').filter(c=>c.condition)){
  if(c.model==='oc-consolidation')assert.match(c.steps.join(' '),/Cr log10\(σ′f\/σ′0\)/);
  if(c.model==='slope')assert.match(c.steps.join(' '),/FS=\(γ′\/γsat\)/);
 }
});
