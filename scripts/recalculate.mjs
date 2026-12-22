import {auditFocus} from './recalc-focus.mjs';
import {auditArchive} from './audit-archive.mjs';
import {auditPast} from './audit-past.mjs';
import {auditContinuous} from './audit-continuous.mjs';
import {loadCases} from '../site/studio/loading-bank.js';
import {solvePrintedLoads} from './recalc-loading.mjs';
import {resizeCases} from '../site/studio/resize-bank.js';
import {reference,planLabel} from '../site/studio/redesign-bank.js';
import {solvePrintedPlan} from './recalc-redesign.mjs';
import {combinedCases} from '../site/studio/combined-bank.js';
import {solvePrintedCombined} from './recalc-combined.mjs';
import {interactionCases} from '../site/studio/interaction-bank.js';
import {solvePrintedInteraction} from './recalc-interaction.mjs';
import fs from 'node:fs';
import {TOPICS} from '../site/topics.js';
import {beamFactors} from '../site/rc-strength.js';
import {MODELS} from '../site/studio/models.js';
import {appliedCase,practiceCourse} from '../site/studio/applied-practice.js';
import {appliedTrend} from '../site/studio/applied-trends.js';
import {TREND_CASES} from '../site/studio/trends.js';
import {EXAM_CASES} from '../site/studio/exam-bank.js';
import {EXTRA_CASES} from '../site/studio/extra-bank.js';
import {rcCurrentCourse} from '../site/rc-units.js';
import {calc,follow,close,strengthCheck} from './recalc-models.mjs';
import {followUp} from '../site/studio/follow-up.js';
import {workedSteps,exampleSteps} from '../site/studio/worked-steps.js';
import {resultStep,acceptsStep} from '../site/studio/review-step.js';
import {compact} from '../site/studio/variant-bank.js';
import {dailyExercise} from '../site/studio/daily-plan.js';
import {compareCases} from '../site/studio/noon.js';
import {assess} from '../site/core.js';
import assert from 'node:assert/strict';
import {matrices,matrixCount} from './recalc-matrices.mjs';
import {inspect,totals} from './recalc-prose.mjs';
import {firstStep} from '../site/studio/first-step.js';
import {morningExercise} from '../site/studio/morning.js';
import {cards} from './recalc-cards.mjs';
import {trendRefs} from './recalc-trends.mjs';
import {trendSteps} from '../site/studio/trend-steps.js';
import {numericParameterSets,numericQuestionFromParameters} from '../site/graded-numeric.js';
import {legacyChecks,rcChecks,steelReferences} from './recalc-classic.mjs';
// Run from project root with node scripts/recalculate.mjs [path.tsv].
const read=n=>JSON.parse(fs.readFileSync('site/'+n+'.json','utf8'));
const topics=Object.keys(TOPICS),raw=topics.map(t=>read('studio/content/'+t)),rc=rcCurrentCourse(read('rc-curriculum'));
const courses=raw.map(practiceCourse);
const ts=[TREND_CASES,EXAM_CASES,EXTRA_CASES].flatMap(t=>Object.values(t).flat()).map(appliedTrend);

function datum(c){
 for(let i=0;i<47;i++){
  const u=followUp(c,.86+i/100);
  if(c.prompt.includes(u.text))return u.datum;
 }
 throw Error(c.model+' no datum');
}
const report=[],counts={};
function record(group,key,field,ref,tol){
 close(field.value,ref,key+' '+field.label,tol);
 report.push([group,key,field.label,field.unit??'',field.value,ref,Math.abs(field.value-ref)]);
 counts[group]=(counts[group]??0)+1;
}
// Expected dimensions in the order returned by the independent calculation.
// Last column is the additional design check. A dash denotes a ratio or count.
const units=Object.fromEntries(`
udl kN·m kN kN·m
point kN kN kN·m kN·m
stability - - -
truss kN kN kN
frame kN·m kN kN m
cantilever m rad mm
beam-deflection m rad mm
point-deflection m kN·m mrad
truss-displacement m kN mm
propped kN kN kN·m kN
force-flexibility m m/kN kN
settlement kN kN kN·m
joint rad kN·m kN·m
influence kN - kN
two-loads kN kN·m
axial m kN/m kN
rc-flexure tf·m mm tf/m
tbeam tf·m mm tf/m
rc-column tf mm² tf
magnify tf·m - tf·m
rc-shear tf mm² tf tf tf tf/m
torsion tf·m cm² cm² cm² cm tf·m tf·m tf
development mm tf tf
service m tf·m² mm
slab tf·m/m mm²/m tf·m/m
punch kgf/cm² mm² kgf/cm²
rc-capacity tf tf tf
prestress kgf/cm² kgf/cm² kgf/cm²
loss tf tf tf/m
prestress-range mm kgf/cm² kgf/cm²
asdlrfd tf tf tf
h-section cm⁴ cm² cm³ tf/cm²
steel-tension tf tf cm²
block tf tf tf
buckling tf cm tf
torsional tf tf tf
classification - - mm
steel-bending tf·m tf·m tf
ltb tf·m cm cm
steel-shear tf tf tf/m
steel-interaction - - tf·m
bolt tf tf tf
weld tf mm mm
eccentric tf cm² tf
plastic tf - tf
fatigue tf/cm² - -
steel-capacity tf tf tf
period rad/s s kN·s/m
free m s mm
damping - rad/s mm
harmonic m - m/s²
impulse m m/s mm
spectrum m m/s -
two-dof rad/s rad/s 1/s
rayleigh 1/s s %
modal kN·s²/m - kN
srss kN kN kN
newmark m/s m kN
base-shear kN kN kN·m
drift - - -
capacity kN kN kN
interaction - - kN·m
bridge s kN/m s
isolation s kN %
phase - kN/m³ kN
effective kPa kPa kPa
darcy m³/s - h
seepage - - kPa
compaction - kN/m³ m³
stress-increment kPa m kPa
oc-consolidation m - mm
consolidation-time day m m²/day
mohr kPa kPa kPa
triaxial kPa kPa 度
consolidation m kPa mm
bearing kPa kPa kN
footing-eccentric kPa kPa kN·m
pile kN kN kPa
pile-group kN kN kN
earth kN/m - kN·m/m
wall - kN/m kN/m
uplift - kN m
slope - - 度
liquefaction - - %
elastic-settlement m - kPa
`.trim().split('\n').map(line=>{const [id,...u]=line.split(' ');return [id,u.map(x=>x==='-'?'':x)];}));
function base(c,key,rows){
 const values=calc(c);
 for(const [i,v] of values.entries()){
  const r=resultStep(c,i);
  assert.equal(r.unit,units[c.model][i],key+' unit '+i);
  close(r.value,v,key+' '+i);
  if(rows){
   const prefix=r.label+'＝'+compact(r.value)+(r.unit?' '+r.unit:'');
   assert.ok(rows.includes(prefix),key+' missing '+prefix);
   record('詳解原式',key,r,v);
  }
 }
 return values;
}
function reverse(c){
 // Locate the admissible root on the stated branch and substitute back.
 const {params:p,unknown:k}=c,t=c.target.value;
 if(c.model==='stability')return t-3*(p.m-p.j);
 const residual=x=>calc({...c,params:{...p,[k]:x}})[0]-t;
 let l=.999*p[k],r=1.001*p[k];
 const left=residual(l);
 assert.ok(left*residual(r)<0,c.id+' not locally unique');
 for(let i=0;i<48;i++){
  const mid=(l+r)/2;
  if(residual(mid)*left>0)l=mid;else r=mid;
 }
 close(residual(r),0,c.id+' back substitution');
 return (r+l)/2;
}
const barMM={10:71.33,13:126.7,16:198.6,19:286.5,22:387.1,25:506.7,29:646.9,32:814.3};
function checkBars(prompt,p,area){
 const m=prompt.match(/(\d+)-D(\d+)/);
 assert.ok(m,prompt);
 assert.equal(+m[1],p.barCount);assert.equal(+m[2],p.barSize);
 const value=Number(m[1])*barMM[m[2]];
 close(value,p[area],prompt);
 return value;
}
// Independent check from the printed dimensions. Compute each ordinate
// from the compression face, then average the individual bar ordinates.
function checkDepth(prompt,p,key,rows){
 const m=prompt.match(/梁總深 h＝(\d+) mm，保護層至箍筋外緣 (\d+) mm，箍筋 D(\d+)，梁底受拉主筋 (?:(\d+)-)?D(\d+) (單排|兩排，(?:由下往上 (\d+)、(\d+) 支|各排等面積)，排間淨距 (\d+) mm)/);
 assert.ok(m,prompt);assert.doesNotMatch(prompt,/(\bd\s*[=＝]|有效深度(?:為|取)?\s*)\d/);
 const [,h,cover,tie,longitudinal,size,,outer,inner,gap]=m;
 const diameter={10:9.53,13:12.7,16:15.9,19:19.1,22:22.2,25:25.4,29:28.7,32:32.2};
 const db=diameter[size],side=Number(cover)+diameter[tie],d1=Number(h)-side-db/2;
 const n1=outer?+outer:gap?1:p.As&&p.barCount?p.barCount:+longitudinal||1;
 const n2=inner?+inner:gap?1:0;
 const d2=gap?d1-db-Number(gap):d1;
 if(p.As&&p.barCount){assert.equal(n1+n2,p.barCount);assert.equal(+size,p.barSize);}
 if(p.Av){
  assert.equal(+longitudinal,p.outerCount);
  if(p.barSize)assert.equal(+tie,p.barSize);
 }
 assert.ok((p.bw??p.b)-2*side>=n1*db+(n1-1)*Math.max(db,25,4*19/3),key+' row width');
 assert.ok(!gap||(+gap>=25&&n2<=n1),key+' row spacing');
 const d=(d1*n1+d2*n2)/(n1+n2);
 assert.ok(rows.includes('≈ '+Number(d.toFixed(6))+' mm'),key+' worked effective depth');
 record('梁有效深度',key,{label:'d',unit:'mm',value:p.d},d,1e-8);
}
function first(c,[a,b],inverse){
 const {params:p,condition:h,model:id}=c;
 if(p.modulus)return p.modulus*1000*(p.width/1000)*(p.depth/1000)**3/12;
 if(id==='bolt'&&p.diameter)return Math.PI*(p.diameter/20)**2*p.shearStress;
 if(id==='period'&&p.weight)return p.weight/9.81;
 if(id==='effective'&&p.blanket)return p.blanket*p.density;
 if(c.unknown)return ({stability:3*p.j,slab:b,prestress:1e5*p.P/p.A})[id]??inverse;
 if(p.barCount&&id!=='development')return p.barCount*barMM[p.barSize]/100;
 if(['udl','beam-deflection','propped','force-flexibility','service'].includes(id))return p.q*p.L;
 if(['truss','truss-displacement','point-deflection'].includes(id))return p.P/2;
 if(['tbeam','rc-column','rc-shear','torsion','punch','prestress-range','steel-capacity','rc-capacity','capacity','period','axial','impulse','seepage','wall','uplift','consolidation','bearing','darcy','weld','block','steel-shear','asdlrfd','mohr','compaction'].includes(id))return b;
 return ({
  stability:3*p.j,cantilever:p.P*p.L,'rc-flexure':p.As/100,development:Math.PI*p.db,loss:p.P0*p.ri,
  'h-section':.1*(p.h-2*p.tf),'steel-bending':p.Z/p.S,'steel-interaction':p.Pu/p.Pc,interaction:p.Pu/p.Pc,
  eccentric:(h?-1:1)*p.e*p.V,plastic:p.L/2,damping:Math.log(p.ratio)/(h?2:1),harmonic:p.F/p.k,
  'two-dof':(a*a+b*b)/3,rayleigh:p.w1+p.w2,modal:1+(h?-p.r:p.r),newmark:.5*(p.a1+p.a0),
  'base-shear':p.h*(h?3:2),bridge:b/(h?2:1),effective:a+b,triaxial:p.q+p.s3,
  'footing-eccentric':(h?-6:6)*p.e/p.B,pile:Math.PI*p.D*p.L,slope:Math.tan(Math.PI*p.phi/180),
  buckling:p.K===1?a:b,free:h?-p.u0*p.omega**2:p.v0/p.omega,prestress:p.P*p.e/1000
 })[id]??a;
}
function check(c,key,group){
 const {params:p,model:id,unknown}=c;
 const barKey=({'rc-flexure':'As',tbeam:'As','rc-column':'Ast','rc-shear':'Av'})[id];
 if(barKey&&barKey!==unknown)checkBars(c.prompt,p,barKey);
 if(barKey===unknown&&barKey)assert.doesNotMatch(c.prompt,barKey==='Av'?/\d+-D(?:10|13)\b/:/\d+-D\d+/);
 const rows=workedSteps(c).join('\n');
 if(['rc-flexure','tbeam','rc-shear'].includes(id))checkDepth(c.prompt,p,key,rows);
 assert.doesNotMatch(rows,/NaN|undefined|Infinity/);
 inspect(key,rows);
 const [a,b,z,s3,s4,s5,s6]=base(c,key,rows);
 if(id==='rc-flexure'||id==='tbeam'){
  const expected=strengthCheck(p,b),actual=beamFactors(p,resultStep(c,1).value,resultStep(c).value);
  for(const [k,label,unit] of [['beta','β₁',''],['dt','dt','mm'],['et','εt',''],['phi','φ',''],['design','φMn','tf·m']]){
   record('彎曲控制',key,{label,unit,value:actual[k]},k==='design'?expected.phi*a:expected[k],1e-9);
  }
  assert.ok(rows.includes(actual.zone)&&rows.includes(actual.strain),key);
 }
 const x=datum(c),extra=follow(c,x,[a,b,z]);
 matrices(id,rows,[a,b,z],p,c.condition,x);
 const answers={s0:a,s1:b,s2:z,s3,s4,s5,s6:id==='torsion'?s6:p.Pu/p.Pc,s7:extra};
 if(id==='stability')answers.s8=p.r+Number(c.condition)+3*(p.m+3*x-p.j-2*x);
 if(id==='prestress')answers.s8=2*p.P*1e5/p.A-extra;
 if(unknown){
  close(c.target.value,a,key+' target');
  answers.s0=reverse(c);
  assert.equal(c.target.unit,units[id][0]);
 }
 const inputUnit=({'beam-deflection':'kN·m²','point-deflection':'kN·m²',period:'kN·s²/m',bolt:'tf',effective:'kPa'})[id];
 if(inputUnit)answers.s5=first(c,[a,b],answers.s0);
 const submission={};
 if(group!=='暖身詳解')record('第一步',key,firstStep(c),first(c,[a,b],answers.s0));
 for(const f of c.fields){
  const i=Number(f.id.slice(1)),ref=answers[f.id];
  const unit=i===0&&unknown?MODELS[id].vars.find(v=>v.symbol===unknown).unit:i===5&&inputUnit?inputUnit:i===6&&id!=='torsion'?'':i>=7?units[id].at(-1):units[id][i];
  assert.equal(f.unit,unit,key+' '+f.id);
  record(group,key,f,ref);
  const token=compact(f.value)+(f.unit?' '+f.unit:'');
  assert.ok(rows.includes(token),key+' '+f.id+' missing '+token);
  submission[f.id]=Number(compact(ref));
 }
 assert.equal(assess(c.fields,submission).correct,c.fields.length,key+' grading');
 return answers;
}
function compare(cases,q,key,group){
 const id=cases[0].model;
 const [a,b]=cases.map(c=>{
   const derivation=exampleSteps(c).join('\n');
  inspect(key,derivation);
  const v=base(c,key);
  matrices(id,derivation,v,c.params,c.condition);
  if(id==='rc-flexure'||id==='tbeam')return strengthCheck(c.params,v[1]).phi*v[0];
  if(id==='torsion')return v[6];
  if(id==='rc-shear')return v[4];
  if(id==='stability')return 3*c.params.j-v[1];
  if(id==='two-dof')return v[1]/(2*Math.PI);
  if(id==='punch')return v[0]*10;
  if(id==='period'||id==='bolt')return v[1];
  return v[0];
 });
 const ref=({effective:100*(b-a)/a,stability:b,block:100*b/a,triaxial:100*(b-a)/a,compaction:100*(b-a)})[id]??(b-a);
 assert.equal(q.unit,({punch:'tf/m²',effective:'%',block:'%',period:'s','two-dof':'Hz',compaction:'百分點',triaxial:'%'})[id]??units[id][0],key);
 record(group,key,q,ref);
 assert.ok(acceptsStep(q,Number(compact(ref))),key);
}
function evening(c,q,key){
 const [a,b,z]=base(c,key),p=c.params;
 const ref=['rc-flexure','tbeam'].includes(c.model)?strengthCheck(p,b).phi*a:({bolt:b,torsion:a+p.T,'rc-shear':a+p.Vu,compaction:100*a,buckling:c.condition?b:a,free:c.condition?-p.u0*p.omega**2:a,
  propped:c.condition?z:a,'base-shear':b,uplift:b,asdlrfd:a/b,'steel-interaction':1-a,seepage:100/a})[c.model]??a;
 const changed=c.condition?{propped:'kN·m',buckling:'cm',free:'m/s²'}:{};
 assert.equal(q.unit,({...changed,asdlrfd:'',compaction:'%',seepage:'%',uplift:'kN'})[c.model]??units[c.model][0],key);
 record('晚間',key,q,ref);
 assert.ok(acceptsStep(q,Number(compact(ref))),key);
}
for(const course of courses)for(const l of course.lessons){
 const root=course.topic+'-D'+l.day;
 for(const c of l.cases)check(c,c.id,'課程');
 for(let i=0;i<8;i++){
  const key=root+'-V'+i;
  const {item,step}=dailyExercise({topic:course.topic,lessonDay:l.day,index:i%4,condition:i>=4},course);
  check(appliedCase(item,l.day),key,'變題');
  evening(item,step,key);
  if(i<4){
   const pair=compareCases(l.cases[0],l.day,i);
   compare(pair.examples,pair.step,key,'午間');
  }
 }
 const [,pair,ext]=l.warmups;
 compare(pair.examples,pair.numeric,root+'-W1','暖身');
 if(ext.example)record('暖身',root+'-W2',ext.numeric,check(ext.example,root+'-W2','暖身詳解')[ext.numeric.id]);
 else if(ext.id==='design-k'){assert.equal(ext.answer,'2.1');close(ext.figure.params.K,2.1);}
 else {
  assert.equal(ext.id,'column-ratio');
  assert.equal(ext.answer,'1/4');
  close(calc(pair.examples[1])[0]/calc(pair.examples[0])[0],.25);
 }
}

const seen=new Set();
for(const name of ['analysis','concrete','steel','dynamics','soil']){
 const bank=(await import('../site/studio/morning-'+name+'.js')).default;
 for(const [id,[givens]] of Object.entries(bank)){
  assert.equal(givens.length,4);
  assert.ok(cards[id]&&!seen.has(id),id);seen.add(id);
  for(const [i,x] of givens.entries()){
   const {step,derivation}=morningExercise({card:{diag:id}},i);
   inspect(id,[...(derivation??[]),step.expression].join('\n'));
   const ref=cards[id](x);
   matrices(id,(derivation??[]).join('\n'),[ref],{},false,x);
   record('早晨',id+'-'+i,step,ref);
   assert.ok(acceptsStep(step,Number(compact(ref))),id);
   assert.doesNotMatch(step.expression,/NaN|Infinity|undefined|@/);
  }
 }
}
assert.equal(seen.size,200);

// Unit signatures of the fields in paper order, then the follow-up.
const trendUnits=Object.fromEntries(`
sa-t1 mm - mm kN/m
sa-t2 kN kN kN·m mm
sa-t3 m kN·m -
sa-t4 kN/m mm mrad kN·m kN·m
sa-t5 kN kN mm mm °C
rc-t1 tf - tf·m tf
rc-t2 tf·m tf cm² tf tf tf/m
rc-t3 tf tf·m kgf/cm² tf
rc-t4 cm cm ‰ tf·m cm²
rc-t5 cm tf tf·m cm tf·m
st-t1 tf - - tf·m
st-t2 tf/cm tf/cm tf/cm² tf
st-t3 tf tf tf tf %
st-t4 - tf - tf cm
st-t5 cm² cm² tf - mm
sd-t1 rad/s s - %
sd-t2 kN kN kN·m
sd-t3 s mm %
sd-t4 % rad/s N/m mm mm
sd-t5 - % kN mm %
sf-t1 mm yr yr
sf-t2 kN/m - kN/m
sf-t3 - - m
sf-t4 - ° kPa kPa kPa
sf-t5 kN kN m kN m
sa-e1 kN/mm kN/mrad kN/mm mm mrad mrad kN kN·m kN·m kN
sa-e2 kN mm mm mm °C mm mm
sa-e3 - m kN·m m kN·m m kN kN kN
sa-e4 mm/kN mm/(kN·m) kN/m kN·m/m mm kN kN·m kN·m
sa-e5 kN/mm mm kN kN/mm kN mm kN kN kN·m
rc-e1 tf cm cm kgf/cm² ‰ tf tf·m tf·m
rc-e2 cm tf tf·m tf tf tf·m tf·m tf tf·m
rc-e3 tf·m tf·m tf tf tf cm² tf tf cm cm tf
rc-e4 kgf/cm² kgf/cm² cm cm kgf/cm² - %
rc-e5 tf/m² tf tf tf tf cm tf·m cm² cm
st-e1 - tf cm tf tf cm cm
st-e2 tf tf cm² cm² tf cm cm tf
st-e3 cm cm⁴ tf·m cm cm³ tf·m - tf·m -
st-e4 - tf·m tf·m - tf·m tf·m tf/m tf/m tf·m
st-e5 cm³ tf/cm tf·cm tf/cm tf/cm tf/cm mm tf cm
sd-e1 kN/m rad/s rad/s - - kN·s²/m mm mm mm kN J
sd-e2 - - % kN - mm mm mm %
sd-e3 kN/m kN·s/m % mm ° rad/s mm mm
sd-e4 kN kN kN kN kN·m m kN·m kN kN
sd-e5 1/s s kN·s/m kN·s/m kN·s/m kN·s/m kN·s/m kN·m
sf-e1 kPa ° kPa kPa kPa ° kPa ° kPa kPa
sf-e2 m²/年 年 年 mm mm mm mm mm %
sf-e3 kN/m kN·m/m kN/m - m m m m kPa
sf-e4 kPa kPa kN kN kN/m kN m m kN kN
sf-e5 m² m² m² - - - kPa kPa kN
sa-x1 kN kN kN·m kN·m m m kN·m
rc-x1 kgf cm cm - - tf·m mm
ss-x1 cm² tf·cm tf tf tf tf tf tf tf·cm
sd-x1 kN kN kN kN mm kN/m kN/m kN·m
sf-x1 kN kN kN kN kPa kPa
`.trim().split('\n').map(r=>{const [k,...u]=r.split(' ');return [k,u];}));
const {refs,added}=trendRefs();
assert.equal(Object.keys(refs).length,55);
let trendFields=0;
for(const source of [TREND_CASES,EXAM_CASES,EXTRA_CASES].flatMap(d=>Object.values(d).flat())){
 const {id}=source,original=refs[id],q=ts.find(c=>c.id===id);
 assert.equal(source.fields.length,original.length,id);
 const lookup=new Map(source.fields.map((f,i)=>[f.id,original[i]]));
 if(id in added)lookup.set('application',added[id]);
 if(id==='st-t3')lookup.set('reduction',100*(1-added[id]/Math.min(...original)));
 const lines=(q.parts??[q]).flatMap((_,i)=>trendSteps(q,i)).join('\n');
 inspect(id,lines);matrices(id,lines,original);
 assert.doesNotMatch(lines,/NaN|undefined|Infinity/);
 assert.ok(lines.includes('適用條件'),id);
 const dims=[];
 for(const [key,v] of lookup){
  const published=q.fields.find(f=>f.id===key),f=published??source.fields.find(f=>f.id===key);
  dims.push(f.unit||'-');
  record(published?'趨勢':'趨勢未計分步驟',id+'-'+key,f,v,2e-6);
 }
 assert.deepEqual(dims,trendUnits[id],id);
 const answers=Object.fromEntries(q.fields.map(f=>[f.id,Number(compact(lookup.get(f.id)))]));
 assert.equal(assess(q.fields,answers).correct,q.fields.length,id);
 trendFields+=q.fields.length;
}
for(const t of topics)for(const [i,p] of numericParameterSets(t).entries()){
 const q=numericQuestionFromParameters(t,p,'recheck',{steelUnits:'cm'});
 const {parameters:v,correct,unit}=q.numericMeta;
 let ref;
 if(t===topics[0])ref=v.P-v.P*v.a/v.L;
 if(t===topics[1]){
  const fc=v.fcGrade,beta=({210:.85,280:.85,350:.80,420:.75})[fc];
  assert.ok(beta&&q.prompt.includes("f'c="+fc+" kgf/cm²"));
  close(v.fc,fc*.0980665);close(v.beta,beta);close(v.Es,2040000*.0980665);
  checkDepth(q.prompt,v,t+'-graded-'+i,q.explanation);
  const T=4200*checkBars(q.prompt,v,'As')/100,width=v.b/10,block=T/(.85*fc*width);
  const c=block/beta,eps=.003*(v.d/10/c-1);
  assert.ok(eps>=4200/2040000);
  const reduction=Math.min(.90,.65+(eps-4200/2040000)/.012);
  assert.ok(q.explanation.includes(reduction<.9?'未達 §9.3.3.1':'符合純彎'));
  assert.ok(q.explanation.includes('c=a/β1='+(10*c).toFixed(4)));
  // Exact rational numbers in millionths of strain, including half-step ties.
  const denominator=v.As*4200*10000;
  const numerator=3000*(v.d*85*fc*v.b*Math.round(beta*100)-denominator);
  const rounded=Math.floor((numerator+denominator/2)/denominator);
  assert.ok(q.explanation.includes('εt=0.003(d−c)/c='+(rounded/1e6).toFixed(6)));
  ref=reduction*T*(v.d/10-block/2)/1e5;
  assert.ok(q.explanation.includes('='+ref.toFixed(6)+' tf·m'));
  assert.match(q.prompt,/fy=4200 kgf\/cm²/);
  close(v.fy,4200*.0980665);
 }
 if(t===topics[2]){
  const [h,b,w,d]=[v.H,v.bf,v.tw,v.tf].map(n=>n/10);
  ref=Math.sqrt((b*h**3-(b-w)*(h-2*d)**3)/(12*(2*b*d+(h-2*d)*w)));
 }
 if(t===topics[3])ref=2*Math.PI/Math.sqrt(v.k/v.m);
 if(t===topics[4])ref=v.gw*v.Gs/(1+v.e);
 assert.equal(unit,['kN','tf·m','cm','s','kN/m³'][topics.indexOf(t)]);
 record('分級',t+'-D2-'+i,{value:correct,unit,label:q.numericMeta.fieldLabel??q.id},ref);
}

function classic(course,answers){
 for(const day of course.days){
  inspect(course.version+day.day,(day.guide?.worked??[]).join('\n'));
  const refs=answers[day.day]??[],key=course.version+'-D'+day.day;
  assert.equal(refs.length,day.fields.length,key);
  day.fields.forEach((f,i)=>record('原版短題',key,f,refs[i],.00013));
 }
}
legacyChecks(classic,read);
rcChecks(classic,rc);
const steel=steelReferences();
for(const day of read('steel-exam-curriculum').days)for(const f of day.fields){
 const [value,unit]=steel[f.id];
 assert.equal(f.unit,unit,f.id);
 record('原版短題','steel-D'+day.day,f,value,1e-6);
}
// Permeability in series and parallel is also exposed as a model outside the 150 lessons.
for(const condition of [false,true]){
 const data={model:'layer-k',condition,params:{k1:.008,k2:.0002},fields:[]};
 calc(data).forEach((v,i)=>close(resultStep(data,i).value,v,'layer-k',1e-12));
}
assert.equal(counts['原版短題'],145);
assert.equal(counts['分級'],163);
assert.equal(counts['早晨'],800);
assert.equal(counts['午間'],600);
assert.equal(counts['晚間'],1200);
assert.equal(counts['第一步'],1950);
assert.equal(counts['暖身'],298);
assert.equal(trendFields,334);
for(const c of interactionCases){
 const {values,selectedWidth,phiT}=solvePrintedInteraction(c.prompt);
 const solution=c.parts.flatMap(p=>p.steps).join('\n');
 inspect(c.id,solution);
 assert.ok(c.check.includes('梁寬 '+selectedWidth+' mm'));
 assert.ok(solution.includes(compact(phiT)+' tf·m ≥ Tu'));
 assert.equal(assess(c.fields,values).correct,17);
 for(const field of c.fields){
  const label=field.choices?field.label+'（'+field.choices[field.value-1]+'）':field.label;
  record('剪扭交互',c.id,{...field,label},values[field.id],1e-9);
 }
}
assert.equal(counts['剪扭交互'],85);
for(const c of combinedCases){
 const {values,capacity,et,grossEt,vc,detail,quantity}=solvePrintedCombined(c.prompt);
 const solution=c.parts.flatMap(p=>p.steps).join('\n');
 inspect(c.id,solution);
 for(const [value,unit] of [[capacity,' tf·m'],[vc,' tf'],[detail,' mm'],[quantity,' mm']])
  assert.ok(solution.includes(compact(value)+unit),c.id+' '+value);
 assert.ok(solution.includes(Number(et.toFixed(6))+'（'));
 assert.ok(solution.includes(Number(grossEt.toFixed(6))+'，仍達拉力控制'));
 assert.equal(assess(c.fields,values).correct,17);
 for(const field of c.fields){
  const label=field.choices?field.label+'（'+field.choices[field.value-1]+'）':field.label;
  record('彎剪扭聯合',c.id,{...field,label},values[field.id],1e-9);
 }
}
assert.equal(counts['彎剪扭聯合'],85);
for(const c of resizeCases){
 const original=solvePrintedPlan(c.prompt,null,true);
 inspect(c.id,c.parts[0].steps.join('\n'));
 assert.equal(assess(c.fields,original).correct,6);
 for(const f of c.fields)record('原梁尺寸',c.id,f,original[f.id],1e-9);
}
for(const c of [...combinedCases,...resizeCases]){
 const {fields,q,steps,x,check}=reference(c);
 if(c.resize){
  const geometry=solvePrintedPlan(c.prompt,planLabel(c.params,q),true);
  assert.equal(geometry.section,1);
  assert.equal(assess(check.fields,geometry).correct,6);
  for(const f of check.fields)record('斷面重設',c.id,f,geometry[f.id],1e-9);
 }
 const {values,capacity,al,stress,vc}=solvePrintedPlan(c.prompt,planLabel(c.params,q));
 const solution=steps.join('\n');
 inspect(c.id+'-design',solution);
 assert.equal(values.ok,1);
 assert.equal(assess(fields,values).correct,fields.length);
 for(const [amount,unit] of [[capacity,' tf·m'],[al,' cm²'],[stress,' kgf/cm²'],[vc,' tf']]){
  assert.ok(solution.includes(compact(amount)+unit),c.id+' '+amount);
 }
 const group=c.resize?'斷面重設':'重新選配';
 for(const field of fields)if(!c.resize||field.id!=='d')record(group,c.id,field,values[field.id],1e-9);
 record(group,c.id,{label:'扣筋後 φMn',unit:'tf·m',value:x.capacity},capacity,1e-9);
}
assert.equal(counts['重新選配'],51);
assert.equal(counts['原梁尺寸'],30);
for(const c of loadCases){
 const {q,load,check,fields,steps,trials}=reference(c);
 const original=solvePrintedLoads(c.prompt),updated=solvePrintedLoads(c.prompt,planLabel(c.params,q));
 for(const [group,items,expected] of [
  ['自重原梁',c.fields,{...original.values,...original.geometry}],
  ['自重重設',load.fields,updated.values],
  ['自重重設',check.fields,updated.geometry],
  ['自重重設',fields,updated.steel]
 ]){
  assert.equal(assess(items,expected).correct,items.length);
  for(const field of items)record(group,c.id,{...field,label:field.id+' '+field.label},expected[field.id],1e-9);
 }
 inspect(c.id,c.parts.flatMap(part=>part.steps).join('\n'));
 inspect(c.id+'-design',steps.concat(check.steps).join('\n'));
 assert.equal(updated.steel.ok,1);
 for(const [i,{x}] of trials.entries()){
  const cap=updated.cases[i].plan.capacity;
  record('自重重設',c.id,{label:(i?'B':'A')+' 組扣筋後 φMn',unit:'tf·m',value:x.capacity},cap,1e-9);
  assert.ok(steps.join(' ').includes(compact(cap)+' tf·m'));
 }
}
assert.equal(counts['自重原梁'],85);
assert.equal(counts['自重重設'],150);
assert.equal(counts['斷面重設'],82);
assert.equal(counts['梁有效深度'],160);
assert.equal(counts['彎曲控制'],350);
const focus=auditFocus(record);
auditPast(record);
auditArchive(record);
const continuousMatrices=auditContinuous(record);
const tbody=[['類型','題號','計算量','單位','評分或詳解值','獨立驗算','差值絕對值'],...report];
export const ledger=tbody.map(row=>row.join('\t')).join('\n')+'\n';
const [arithmetic,errors,details]=totals();
assert.equal(errors,0,JSON.stringify(details));
export const summary={counts,arithmetic,matrices:matrixCount()+continuousMatrices,focusMatrices:focus.matrices,continuousMatrices,fields:report.length};
if(import.meta.main){
 if(process.argv[2])fs.writeFileSync(process.argv[2],'\ufeff'+ledger);
 console.log(JSON.stringify(summary));
}
