import assert from 'node:assert/strict';
import {assess} from '../site/core.js';
import {stockFields,stockSteps} from '../site/studio/stock-exercise.js';
import {stockPlan} from '../site/studio/beam-stock.js';
import {independentStock} from './recalc-stock.mjs';

export function auditStock(tc,plans,input,result,log,prose,label){
 const plan=stockPlan(result);
 const ref=independentStock(tc,plans,input,12000);
 const pieces=new Map(ref.items.map(p=>[p.route,p]));
 assert.equal(plan.pieces.length,pieces.size);
 const detail=(id,title,unit,value,expected)=>log('定尺詳解','-'+label+'-'+id,{label:title,unit,value},expected);
 for(const p of plan.pieces){
  const other=pieces.get(p.route);
  assert.equal(other.size,p.size);
  detail(p.id,p.route+' 中心線長','mm',p.raw,other.raw);
  ref.values[p.id]=other.mm;
  pieces.delete(p.route);
 }
 assert.equal(pieces.size,0);
 const fields=stockFields(plan);
 const answers={};
 for(const f of fields){
  const expected=ref.values[f.id.slice(6)];
  log('定尺作答','-'+label+'-'+f.id,f,expected);
  answers[f.id]=Number(expected.toFixed(3));
 }
 assert.equal(new Set(fields.map(f=>f.id)).size,Object.keys(ref.values).length);
 assert.equal(assess(fields,answers,0).correct,fields.length);
 if(plan.all){
  detail('全梁','購入重量','kg',plan.all.boughtMass,ref.boughtMass);
  detail('全梁','成品重量','kg',plan.all.netMass,ref.netMass);
  const used=new Set();
  for(const g of plan.groups)g.bins.forEach((b,k)=>{
   let remain=plan.stock;
   for(const p of b.items){
    assert.equal(p.size,g.size);
    assert.ok(!used.has(p.id));
    used.add(p.id);
    remain-=ref.values[p.id];
   }
   assert.ok(remain>=0);
   detail('D'+g.size+'-'+(k+1),'原材餘長','mm',b.rest,remain);
  });
  assert.equal(used.size,plan.pieces.length);
 }
 prose(stockSteps(plan));
}
