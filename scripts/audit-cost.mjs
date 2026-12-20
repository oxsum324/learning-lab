import assert from 'node:assert/strict';
import {compare} from '../site/studio/beam-cost.js';
import {blankSteps,priceSteps,rankSteps,costQuote,costFields,costExamples} from '../site/studio/cost-exercise.js';
import {assess} from '../site/core.js';
import {wholeFields,wholeSteps} from '../site/studio/whole-exercise.js';
import {separateWhole} from './recalc-whole.mjs';
import {independentPrice} from './recalc-cost.mjs';

export function auditCost(tc,beam,ref,log,prose){
 const q=costQuote(tc),options=costExamples(tc),bid=compare(options,q);
 const expected={},ok=[];
 const detail=(id,label,unit,value,other)=>log('比價詳解','-'+id,{label,unit,value},other);
 for(const [i,op] of options.entries()){
  assert.deepEqual(op.beam.cases,beam.cases);
  const tag=String.fromCharCode(65+i);
  const alt=separateWhole(tc,op.plans,ref,op.input);
  for(const f of wholeFields(op.result))log('比價配置','-'+tag+'-'+f.id,f,alt.values[f.id]);
  assert.equal(alt.values.whole,1);
  prose(wholeSteps(op.result));
 }
 for(const [i,row] of bid.rows.entries()){
  const op=options[row.i],id=row.label;
  const alt=independentPrice(tc,op.plans,op.input,q,row.offer);
  expected['fit-'+id]=alt.ok?1:2;
  assert.equal(row.ok,alt.ok);
  assert.deepEqual(row.counts,alt.counts);
  if(i%q.offers.length===0){
   const parts=new Map(alt.items.map(p=>[p.route,p]));
   for(const p of row.parts){
    const a=parts.get(p.route);
    assert.equal(a.size,p.size);
    assert.equal(a.threads,p.threads);
    detail(id[0]+p.id,p.route+' 中心線','mm',p.raw,a.raw);
    detail(id[0]+p.id,p.route+' 加工前毛料','mm',p.blank,a.blank);
    parts.delete(p.route);
   }
   assert.equal(parts.size,0);
   prose(blankSteps(row,q));
  }
  prose(priceSteps(row,q));
  if(!row.ok)continue;
  const used=new Set(),drawn=new Set();
  for(const [k,b] of row.bins.entries()){
   if(b.use){assert.ok(!drawn.has(b.size));drawn.add(b.size);}
   let remain=b.use?q.inventory[b.size]:row.offer.length;
   for(const [j,p] of b.items.entries()){
    assert.equal(p.size,b.size);assert.ok(!used.has(p.id));used.add(p.id);
    remain-=p.blank;
    if(j<b.cuts)remain-=q.kerf;
    assert.ok(remain>=0);
   }
   assert.equal(b.cuts,b.items.length-Number(b.cap===b.items.reduce((s,p)=>s+p.blank,0)+q.kerf*(b.items.length-1)));
   assert.equal(b.returned,remain>=q.threshold?remain:0);
   detail(id+'-'+k,'D'+b.size+' 餘長','mm',b.rest,remain);
  }
  assert.equal(used.size,row.parts.length);
  ok.push({i:i+1,total:alt.t.total});
  const t=row.t;
  detail(id,'投入守恆','kg',t.newKg+t.oldKg,t.netKg+t.sawKg+t.threadKg+t.scrapKg+t.returnKg);
  for(const [key,label] of Object.entries({newKg:'新料',oldKg:'庫料',netKg:'成品',wasteKg:'淨耗損',anchors:'機錨',sleeves:'套筒'}))
   detail(id,label,key.endsWith('Kg')?'kg':'元',t[key],alt.t[key]);
  for(const [key,x] of Object.entries(alt.t))expected[id+'-'+key]=x;
 }
 ok.sort((a,b)=>a.total-b.total);
 expected.cheapest=ok[0].i;
 expected.saving=ok[1].total-ok[0].total;
 const fields=costFields(bid),answers={};
 assert.equal(new Set(fields.map(f=>f.id)).size,fields.length);
 for(const f of fields){
  log('比價作答','-'+f.id,f,expected[f.id]);
  answers[f.id]=+expected[f.id].toFixed(3);
 }
 assert.equal(assess(fields,answers,0).correct,fields.length);
 prose(rankSteps(bid));
}
