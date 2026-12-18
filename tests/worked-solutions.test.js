import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TOPICS} from '../site/topics.js';
import {variant,compact} from '../site/studio/variant-bank.js';
import {appliedCase,practiceCourse} from '../site/studio/applied-practice.js';
import {workedSteps,exampleSteps} from '../site/studio/worked-steps.js';
import {matrixReview} from '../site/studio/matrix-review.js';
import {TREND_CASES} from '../site/studio/trends.js';
import {EXAM_CASES} from '../site/studio/exam-bank.js';
import {EXTRA_CASES} from '../site/studio/extra-bank.js';
import {appliedTrend} from '../site/studio/applied-trends.js';
import {trendSteps} from '../site/studio/trend-steps.js';
import {morningExercise} from '../site/studio/morning.js';

const lessons=Object.keys(TOPICS).flatMap(topic=>practiceCourse(JSON.parse(
 readFileSync(new URL('../site/studio/content/'+topic+'.json',import.meta.url))
)).lessons);
const regular=lessons.flatMap(l=>l.cases);
const drills=lessons.flatMap(l=>Array.from({length:8},(_,n)=>appliedCase(variant(l.cases[0],n%4,n>=4),l.day)));
const trends=[TREND_CASES,EXAM_CASES,EXTRA_CASES].flatMap(bank=>Object.values(bank).flat()).map(appliedTrend);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6*Math.max(1,Math.abs(b)),a+' vs '+b);
function checkLines(rows){
 assert.ok(rows.length>=3);
 for(const s of rows){
  assert.ok(s.trim());
  assert.doesNotMatch(s,/undefined|Infinity|NaN|不可採用|\uFFFD/);
  const parts=s.split('@');
  assert.equal(parts.length%2,1,s);
  for(let i=1;i<parts.length;i+=2){
   const cols=parts[i].split(';').map(r=>r.split(','));
   assert.ok(cols.every(r=>r.length===cols[0].length&&r.every(x=>x.trim())),s);
  }
 }
}

test('course and lab give the model, conditions, calculation, inverse and follow-up without rewriting attempts',()=>{
 assert.deepEqual([regular.length,drills.length,new Set(regular.map(c=>c.model)).size],[750,1200,85]);
 for(const c of [...regular,...drills]){
  const snapshot=JSON.stringify(c),rows=workedSteps(c);
  assert.match(rows[0],/^選式理由/);
  assert.match(rows[1],/^適用條件/);
  if(c.condition)assert.match(rows[2],/本組改用/);
  if(c.unknown){
   const a=rows.findIndex(s=>s.startsWith('反算')),b=rows.findIndex(s=>s.startsWith('>解得'));
   assert.ok(a>=0&&b>a+1&&rows.findIndex(s=>s.startsWith('回代核對'))>b,c.id);
  }
  const follow=rows.findIndex(s=>s.startsWith('延伸驗算'));
  assert.ok(follow>3&&rows.length-follow>=4,c.model);
  assert.ok(rows.at(-1).includes(compact(c.fields.at(-1).value)));
  checkLines(rows);
  assert.equal(JSON.stringify(c),snapshot);
  assert.equal(workedSteps({...c,contentRevision:3}),c.steps);
 }
 for(const lesson of lessons){
  for(const c of lesson.warmups[1].examples)checkLines(exampleSteps(c));
  if(lesson.warmups[2].example)checkLines(workedSteps(lesson.warmups[2].example));
 }
});

test('two-story roots satisfy both floor equations and Rayleigh coefficients recover both target ratios',()=>{
 for(const c of [...regular,...drills].filter(c=>c.model==='two-dof')){
  const rows=workedSteps(c),K=c.params.k*(c.condition?2:1),m=c.params.m;
  assert.ok(rows.indexOf(rows.find(s=>s.includes('行列式')))<rows.findIndex(s=>s.includes('判別式')));
  const omega=[1,-1].map(sign=>{
   const r=(1+sign*Math.sqrt(5))/2;
   const w=Math.sqrt((2-r)*K/m);
   near(K*(r-1),w*w*m*r);
   assert.ok(rows.some(s=>s.includes(compact(w)+' rad/s')));
   return w;
  });
  const z=Number(c.prompt.match(/阻尼比均為 ([.\d]+)%/)[1])/100;
  const alpha=c.fields.find(f=>f.id==='s7').value;
  const beta=(2*z*omega[0]-alpha)/omega[0]**2;
  for(const w of omega)near((alpha/w+beta*w)/2,z);
  assert.ok(rows.some(s=>s.includes(compact(beta)+' s')));
  assert.ok(rows.some(s=>s.includes('第二列減第一列')));
 }
});

test('independently integrate beam bending, verify the two concrete compression zones and steel section inversion',()=>{
 for(const c of [...regular,...drills]){
  const {params:p,condition:h}=c,rows=workedSteps(c).join('\n');
  if(c.model==='beam-deflection'){
   // Unit-load method independent of the double integration in the explanation.
   const mid=Array.from({length:800},(_,i)=>(i+.5)*p.L/1600);
   const d=mid.reduce((v,x)=>v+p.q*x*(p.L-x)/2*x/2,0)*p.L/800/p.EI/(h?2:1);
   assert.ok(rows.includes(compact(5*p.q*p.L**4/(384*p.EI*(h?2:1)))));
   if(c.unknown)near(d,c.target.value);
  }
  if(c.model==='tbeam'){
   const hf=p.hf*(h?.5:1),T=p.As*p.fy/100,s=.85*p.fc/100;
   const F=Math.min(T,s*p.bf*hf),a=F/(s*p.bf),web=(T-F)/(s*p.bw);
   const M=(F*(p.d-a/2)+(T-F)*(p.d-hf-web/2))/1e6;
   assert.ok(rows.includes(compact(M)+' tf·m'));
   assert.ok(rows.includes(web>0?'外伸翼板':'都在翼板內'));
   assert.ok(rows.includes('拉筋達降伏'));
  }
  if(c.model==='h-section'&&c.unknown){
   const {h,b,tf,tw}=p;
   const I=2*(b*tf**3/12+b*tf*((h-tf)/2)**2)+tw*(h-2*tf)**3/12;
   near(c.target.value,I/1e4);
   assert.match(rows,/切線近似/);
  }
  if(c.model==='compaction'){
   assert.ok(rows.includes(compact(p.gamma*(h?.95:1)/(1+p.w)/p.gdmax)));
  }
 }
});

test('all trend solutions preserve each subquestion, show method limits and have rectangular matrices',()=>{
 assert.equal(trends.length,55);
 for(const c of trends){
  const previous=JSON.stringify(c);
  for(const [i,p] of (c.parts??[c]).entries()){
   const rows=trendSteps(c,i);
   checkLines(rows);
   if(!i){
    assert.match(rows[0],/^選式理由/);
    assert.match(rows[1],/^適用條件/);
   }
   if(c.parts)for(const s of p.steps)assert.ok(rows.includes(s));
   assert.equal(rows.at(-1),p.steps.at(-1));
  }
  assert.equal(JSON.stringify(c),previous);
 }
});

test('portal equilibrium, inverse flexibility, mode projection and energy are independently reproducible',()=>{
 const multiply=(A,B)=>A.map(row=>B[0].map((_,j)=>row.reduce((sum,x,k)=>sum+x*B[k][j],0)));
 const transpose=A=>A[0].map((_,j)=>A.map(row=>row[j]));
 const get=(id,i)=>trendSteps(trends.find(c=>c.id===id),i).join('\n');
 assert.deepEqual(multiply([[9,-6,-12],[-6,32,8],[-12,8,48]],[[23],[3],[5.25]]),[[126],[0],[0]]);
 assert.match(get('sa-e1',2),/9×23−6×3−12×5.25＝126/);
 assert.deepEqual(multiply([[24,10],[10,6]],[[6,-10],[-10,24]]),[[44,0],[0,44]]);
 assert.match(get('sa-e4',2),/@1,0;0,1@/);
 const V=[[1,1],[2,-1]],C=[[152,-32],[-32,72]];
 const matrix=multiply(transpose(V),multiply(C,V));
 assert.deepEqual(matrix,[[312,-24],[-24,288]]);
 assert.ok(get('sd-e5',2).includes('@'+matrix.map(row=>row.join(',')).join(';')+'@'));
 near((300*.013+480*.025)/2,7.95);
 assert.match(get('sd-x1',1),/100000,-40000;-40000,40000/);
});

test('morning matrix drills solve all substitutions and verify signed equilibrium',()=>{
 for(const diag of ['sa-flexibility','sa-rotation','sa-distribute','dyn-mdof','dyn-stiffness','dyn-condense','dyn-orthogonal','dyn-rayleigh','dyn-mass','dyn-floor','dyn-proportional','dyn-combine']){
  for(let i=0;i<4;i++){
   const m=morningExercise({card:{diag}},i);
   checkLines(m.derivation);
   assert.ok(m.derivation.some(s=>s.includes('@')));
   if(diag==='sa-flexibility'){
    const a=m.step.value,b=(-6-a)/3;
    near(4*a+b+[8,11,14,17][i],2);
   }
   if(diag==='dyn-stiffness'){
    const k=[8,12,16,20][i];
    near(m.step.value,-k*3+(k+9)*8-9*11);
   }
  }
 }
 assert.deepEqual(matrixReview('unrelated',42),[]);
});
