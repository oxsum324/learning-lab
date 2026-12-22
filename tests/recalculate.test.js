import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {rcCurrentCourse,rcPreviousCourse,rcLegacyCourse,rcDisplay} from '../site/rc-units.js';
import {morningExercise} from '../site/studio/morning.js';
import concrete from '../site/studio/morning-concrete.js';
import {practiceCourse} from '../site/studio/applied-practice.js';
import {variant} from '../site/studio/variant-bank.js';
import {workedSteps,exampleSteps} from '../site/studio/worked-steps.js';
import {currentSubmission} from '../site/studio/corrections.js';
import {evaluateText} from '../scripts/recalc-prose.mjs';

test('all five subjects match independent solutions, matrices, printed arithmetic and grading',async()=>{
 const {summary,ledger}=await import('../scripts/recalculate.mjs');
 assert.equal(summary.fields,82044);
 assert.equal(summary.counts['課程趨勢加練'],972);
 assert.equal(summary.counts['趨勢複合特訓'],162);
 assert.equal(summary.focusMatrices,112);
 assert.equal(summary.counts['歷屆試題'],680);
 assert.equal(summary.matrices,767);
 assert.equal(summary.continuousMatrices,97);
 assert.equal(summary.counts['連續梁同時內力'],2394);
 assert.equal(summary.counts['連續梁包絡'],840);
 assert.equal(summary.counts['連續梁配筋'],16933);
 assert.equal(summary.counts['連續梁淨跨極值'],798);
 assert.equal(summary.counts['連續梁正彎矩包絡'],102);
 assert.equal(summary.counts['連續梁支承剪扭'],6384);
 assert.equal(summary.counts['連續梁設計切面'],6384);
 assert.equal(summary.counts['連續梁反曲點'],1064);
 assert.equal(summary.counts['連續梁截斷錨定'],2848);
 assert.equal(summary.counts['連續梁逐點錨定'],1909);
 assert.equal(summary.counts['連續梁截點內力'],9830);
 assert.equal(summary.counts['連續梁整梁作答'],420);
 assert.equal(summary.counts['連續梁整梁詳解'],1074);
 assert.equal(summary.counts['連續梁分批作答'],389);
 assert.equal(summary.counts['連續梁分批詳解'],811);
 assert.equal(summary.counts['連續梁機續作答'],478);
 assert.equal(summary.counts['連續梁機續詳解'],805);
 assert.equal(summary.counts['剪扭交互'],85);
 assert.equal(summary.counts['彎剪扭聯合'],85);
 assert.equal(summary.counts['重新選配'],51);
 assert.equal(summary.counts['原梁尺寸'],30);
 assert.equal(summary.counts['斷面重設'],82);
 assert.equal(summary.counts['自重原梁'],85);
 assert.equal(summary.counts['自重重設'],150);
 assert.equal(summary.counts['彎曲控制'],350);
 assert.equal(summary.counts['連續梁定尺作答'],863);
 assert.equal(summary.counts['連續梁定尺詳解'],969);
 assert.equal(summary.counts['連續梁定尺配置作答'],494);
 assert.equal(summary.counts['連續梁定尺配置詳解'],806);
 assert.equal(summary.counts['連續梁比價配置'],1265);
 assert.equal(summary.counts['連續梁比價詳解'],2023);
 assert.equal(summary.counts['連續梁比價作答'],497);
 assert.equal(summary.arithmetic,110370);
 assert.equal(summary.counts['課程'],2215);
 assert.equal(summary.counts['變題'],3725);
 assert.equal(ledger.trimEnd().split('\n').length,summary.fields+1);
 assert.ok(!/undefined|NaN|Infinity/.test(ledger));
 assert.equal(evaluateText('4(6²＋8²)'),400);
 assert.equal(evaluateText('[20×4200×(50−6)]/10⁵'),36.96);
 assert.equal(evaluateText('√(3²＋4²)'),5);
});

test('concrete strength, compression block and allowable stress stay distinct in lessons and daily variants',()=>{
 const baseline=JSON.parse(readFileSync(new URL('../site/studio/content/reinforced-concrete.json',import.meta.url)));
 const grades=[210,280,350,420],beta=new Map([[210,.85],[280,.85],[350,.8],[420,.75]]);
 const seen=new Set();
 for(const l of practiceCourse(baseline).lessons){
  for(const c of [...l.cases,...Array.from({length:8},(_,i)=>variant(l.cases[0],i%4,i>=4))]){
   if(!('fc' in c.params))continue;
   const {fc,beta1}=c.params;
   if(c.model==='prestress-range'){
    assert.equal(fc,150);assert.match(c.prompt,/fallow＝150 kgf\/cm²/);
    assert.doesNotMatch(c.prompt,/f′c/);
    continue;
   }
   seen.add(fc);
   assert.ok(c.prompt.includes('f′c＝'+fc+' kgf/cm²'));
   if(['rc-column','rc-shear','torsion'].includes(c.model))continue;
   assert.equal(beta1,beta.get(fc));
   const steps=c.id?workedSteps(c):exampleSteps(c);
   assert.ok(steps.some(s=>s.includes('表 22.2.2.4.3')&&s.includes('＝'+beta1.toFixed(2))));
  }
 }
 assert.deepEqual([...seen].sort(),grades);
 const wide=practiceCourse(baseline).lessons[6].cases[2].fields;
 const [mn,a]=['s0','s1'].map(k=>wide.find(f=>f.id===k).value);
 assert.ok(Math.abs(mn-a)>.01*(mn+a),'D07 Mn 與壓力塊深度的給分範圍不可重疊');
 for(const diag of Object.keys(concrete))for(let i=0;i<4;i++){
  const {givens,step}=morningExercise({card:{diag}},i);
  if(!givens.includes('f′c＝'))continue;
  const fc=Number(/f′c＝(\d+) kgf\/cm²/.exec(givens)[1]);
  assert.ok(grades.includes(fc),diag);
  if(['rc-fr-beta1','rc-ec-curve'].includes(diag))assert.equal(fc,grades[i]);
  if(diag==='rc-fr-beta1')assert.ok(step.expression.includes('＝'+beta.get(fc).toFixed(2)));
  if(diag==='rc-stirrup-ladder'){
   assert.ok(Math.abs(step.value-([540,620,700,780][i]-62.23)/(i<2?40:20))<1e-10);
   assert.ok(step.expression.includes(i<2?'大於分界':'未超過分界'));
  }
  if(diag==='rc-crack-moment')assert.match(step.expression,/2√420/);
 }
});

test('nominal reinforcement inputs survive every variant while SI and earlier drafts remain intact',()=>{
 const read=name=>JSON.parse(readFileSync(new URL('../site/'+name+'.json',import.meta.url)));
 const source=read('rc-curriculum'),frozen=JSON.stringify(source);
 const old=rcPreviousCourse(source),v1=rcLegacyCourse(source),current=rcCurrentCourse(source);
 assert.equal(JSON.stringify(source),frozen);
 assert.equal(rcDisplay(420,'MPa'),420/.0980665);
 for(const course of [old,v1])assert.match(course.days[1].problem,/4282\.808/);
 assert.match(current.days[1].problem,/fy=4200 kgf\/cm²/);
 assert.notEqual(old.days[1].fields[1].value,current.days[1].fields[1].value);
 assert.doesNotMatch(JSON.stringify(current),/4282\.808|285\.5205/);
 const topic='reinforced-concrete';
 for(const day of [4,7,14]){
  const group={topic,kind:'classic',day};
  assert.ok(!currentSubmission(group,{},{rcUnitSystem:'kgf-tf-v2',correctionSet:'audit-0181'}));
  assert.ok(!currentSubmission(group,{},{rcUnitSystem:'kgf-tf-v3'}));
  for(const v of [4,5])assert.ok(!currentSubmission(group,{},{rcUnitSystem:'kgf-tf-v'+v}));
  for(const v of [6,7])assert.equal(currentSubmission(group,{},{rcUnitSystem:'kgf-tf-v'+v}),day!==14);
  assert.ok(currentSubmission(group,{},{rcUnitSystem:'kgf-tf-v8'}));
 }
 const course=practiceCourse(read('studio/content/'+topic)),grades=new Set();
 for(const l of course.lessons){
  for(const c of [...l.cases,...Array.from({length:8},(_,i)=>variant(l.cases[0],i%4,i>=4))]){
   if(!('fy' in c.params))continue;
   const v=c.params.fy;
   assert.equal(v,l.day===6?2800:l.day===7?5600:4200);
   grades.add(v);
   assert.ok(c.prompt.includes(String(v)),c.id);
   assert.doesNotMatch(c.prompt+workedSteps(c).join(' '),/4282\.808|285\.5205/);
  }
 }
 assert.deepEqual([...grades].sort(),[2800,4200,5600]);
});
