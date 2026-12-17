import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {endCases,columnData} from '../site/studio/column-length.js';
import {lengthHint} from '../site/studio/column-reference.js';
import {evaluate} from '../site/studio/models.js';
import {variant,variationCount} from '../site/studio/variant-bank.js';
import {firstStep} from '../site/studio/first-step.js';
import {dailyExercise,dailyTime,dailyPlan} from '../site/studio/daily-plan.js';
import {allFormulaCards} from '../site/studio/formulas.js';
import {cardId} from '../site/studio/formula-memory.js';

const course=JSON.parse(readFileSync(new URL('../site/studio/content/steel-structures.json',import.meta.url)));
const lessons=course.lessons.filter(l=>l.cases[0].model==='buckling');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,[a,b].join(' vs '));

test('Taiwan Fig C4.8-1 distinguishes the six end conditions including the two theoretical K=2 columns',()=>{
 assert.deepEqual(endCases.map(({id,theory,design})=>[id,theory,design]),[
  ['a',.5,.65],['b',.7,.8],['c',1,1],['d',1,1.2],['e',2,2.1],['f',2,2]
 ]);
 assert.match(endCases[3].ends,/下固定.*可側移但禁轉/);
 assert.match(endCases[4].ends,/固定.*自由/);
 assert.match(endCases[5].ends,/下鉸接.*可側移但禁轉/);
 const card=allFormulaCards('steel-structures').find(c=>c.diag==='st-lengths');
 assert.equal(cardId(card),cardId({name:'柱有效長度係數 K 建議設計值'}));
 assert.match(card.formula,/懸臂 2\.0 → 2\.1/);
 for(const K of new Set(endCases.flatMap(r=>[r.theory,r.design]))){
  const [critical,length]=evaluate('buckling',{E:2040,I:960,L:297,K},true);
  near(length.value,297*K);
  near(critical.value,Math.PI**2*2040*960/(297*K)**2);
 }
});

test('steel D06 and D14 prompts, drawings, forward, inverse and supplementary cases agree on one K',()=>{
 assert.deepEqual(lessons.map(l=>l.day),[6,14]);
 assert.deepEqual(lessons.map(l=>l.warmups[2].answer),['1/4','2.1']);
 assert.deepEqual(lessons.map(l=>{
  const {id,figure}=l.warmups[2],{row,k}=columnData(figure);
  return [id,figure.basis,row.id,k];
 }),[['column-ratio','theory','e',2],['design-k','design','e',2.1]]);
 for(const l of lessons){
  const base=l.cases[0];
  near(l.cases[2].fields[0].value,base.fields[0].value/4);
  const drills=Array.from({length:variationCount},(_,i)=>[variant(base,i,false),variant(base,i,true)]).flat();
  for(const item of [...l.cases,...drills]){
   const {L,E,I,K}=item.params;
   assert.equal(item.columnEnd,item.condition?'e':'c');
   assert.equal(K,item.condition?2:1);
   const text=item.condition?'下端固定、上端自由，理論 K＝2.0':'兩端鉸接，無側移，理論 K＝1.0';
   assert.ok(item.prompt.includes(text));
   assert.ok(item.drawing.labels.includes(text));
   assert.doesNotMatch(item.prompt,/題給有效長度加倍|2 × KL/);
   if(item.condition)assert.doesNotMatch(item.prompt,/K＝1/);
   if(item.unknown){
    assert.equal(item.unknown,'L');
    assert.doesNotMatch(item.prompt,/柱長 L＝/);
    near(item.target.value,Math.PI**2*E*I/(K*L)**2);
    near(firstStep(item).value,L);
   }else{
    // A pinned column has KL = L. Test the critical force instead of repeating L.
    near(firstStep(item).value,K===1?Math.PI**2*E*I/L**2:K*L);
    near(item.fields[1].value,K*L);
    near(item.fields[0].value,Math.PI**2*E*I/(K*L)**2);
   }
  }
 }
});

test('daily L=297 cm accepts 594 and explains using 2.1 or applying the factor twice',()=>{
 const plan=dailyPlan(dailyTime(new Date('2026-12-15T11:00:00Z')).day);
 const {item,step,givens,answer}=dailyExercise(plan,course);
 assert.match(givens,/理論 K＝2\.0/);
 assert.match(answer,/2\.1/);
 assert.equal(step.value,594);
 assert.match(step.expression,/2\.0 × 297/);
 near(item.fields[0].value,54.78078557486594);
 assert.match(lengthHint(item,623.7),/設計建議值 2\.1/);
 assert.match(lengthHint(item,1188),/重複加倍/);
 assert.equal(lengthHint(item,594),'');
});

test('old conditional SI attempts keep their original result and do not gain inferred restraints',()=>{
 const old={model:'buckling',condition:true,params:{K:1,L:3000},fields:[{label:'有效長度',value:6000,unit:'mm'}]};
 const before=JSON.stringify(old);
 assert.deepEqual(columnData(old),{row:undefined,k:2,unit:'mm'});
 const step=firstStep(old);
 assert.equal(step.unit,'mm');assert.equal(step.value,6000);
 assert.doesNotMatch(step.rule,/懸臂|自由/);
 assert.equal(JSON.stringify(old),before);
});
