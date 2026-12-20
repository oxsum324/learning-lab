import {auditCost} from './audit-cost.mjs';
import {stockExample} from '../site/studio/stock-exercise.js';
import {auditStock} from './audit-stock.mjs';
import assert from 'node:assert/strict';
import {separateWhole} from './recalc-whole.mjs';
import {exampleWhole,wholeFields,wholeSteps,rowSteps} from '../site/studio/whole-exercise.js';
import {hybridPlans} from '../site/studio/coupler-exercise.js';
import {batchPlans} from '../site/studio/batch-exercise.js';
import {analyseBeam} from '../site/studio/continuous.js';
import {wholeBeam} from '../site/studio/beam-run.js';
import {assess} from '../site/core.js';

export function auditWhole(tc,plans,beam,ref,log,prose,sample){
 if(sample===true){
  const p=batchPlans(tc);
  // Only the bar schedule changes. Verify reuse of the matrix solution.
  const updated=analyseBeam(p);
  assert.deepEqual(updated.cases,beam.cases);
  auditWhole(tc,p,updated,ref,log,prose,'batches');
  const hybrid=hybridPlans(tc),sleeves=analyseBeam(hybrid);
  assert.deepEqual(sleeves.cases,beam.cases);
  auditWhole(tc,hybrid,sleeves,ref,log,prose,'mixed');
  auditWhole(tc,hybrid,sleeves,ref,log,prose,'stock');
  auditCost(tc,sleeves,ref,log,prose);
 }
 const groupName=sample==='stock'?'定尺配置':sample==='mixed'?'機續':sample==='batches'?'分批':'整梁';
 const full=()=>({cuts:plans.map(()=>({cut:0,points:[]})),links:plans.slice(1).map(()=>({mode:'through'})),ends:['straight','straight']});
 const basic={top:full(),bottom:full()};
 const {input,result}=sample==='stock'?stockExample(tc):sample?exampleWhole(tc,beam,plans,sample==='mixed'?'mixed':sample==='batches'):{input:basic,result:wholeBeam(tc,beam,plans,basic)};
 if(sample)assert.ok(result.ok,tc.id+' '+result.issues.join(','));
 if(sample)auditStock(tc,plans,input,result,log,prose,groupName);
 const expected=separateWhole(tc,plans,ref,input);
 const fields=wholeFields(result);
 assert.equal(new Set(fields.map(v=>v.id)).size,fields.length);
 for(const field of fields)log(groupName+'作答','-'+field.id,field,expected.values[field.id]);
 const answers=Object.fromEntries(fields.map(v=>[v.id,Number(expected.values[v.id].toFixed(3))]));
 assert.equal(assess(fields,answers,0).correct,fields.length);
 prose(wholeSteps(result));
 result.groups.forEach((group,g)=>{
  const alt=expected.groups[g],tag=g?'底':'頂';
  const compare=(id,label,unit,value,ref)=>log(groupName+'詳解','-'+tag+id,{label,unit,value},ref);
  const device=(id,v,r)=>{
   for(const key of ['available','force','cover','pitch','required','bend','tail','height','room','raw','r','o','c','ath','ahs']){
    if(v[key]!=null)compare(id,key,key==='force'?'tf':['ath','ahs'].includes(key)?'cm²':key.length===1?'':'mm',v[key],r[key]);
   }
  };
  group.ends.forEach((v,k)=>device('端'+k,v,alt.ends[k]));
  group.joints.forEach((v,j)=>{
   const id='柱'+(j+1),a=alt.joints[j];
   if(v.anchors)v.anchors.forEach((item,k)=>device(id+'側'+k,item,a.anchors[k]));
   if(!v.zone)return;
   if(v.mix){
    compare(id,'同斷面套筒取大','支',v.mix.peak,a.mix.peak);
    v.mix.sleeves.forEach((q,k)=>{
     const r=a.mix.sleeves[k];
     compare(id+'筋'+q.slot,'左緣','m',q.start,r.start/1000);
     compare(id+'筋'+q.slot,'右緣','m',q.finish,r.end/1000);
     compare(id+'筋'+q.slot,'試驗拉力','tf',q.rated,r.rated);
    });
   }
   if(v.batches){
    assert.equal(v.sections.length,a.sections.length);
    v.sections.forEach((s,k)=>{
     for(const [key,unit] of Object.entries({lo:'m',hi:'m',moment:'tf·m',block:'cm',calc:'cm²',provided:'cm²',need:'cm²',ratio:'',pct:'%'}))
      compare(id+'段'+(k+1),key,unit,s[key],a.sections[k][key]);
    });
   }
   for(const key of ['ld','st','clear','shift','dz'])compare(id,key,'mm',v[key],a[key]);
   for(const key of ['d','a','net','minimum','lo','hi'])
    compare(id,key,['d','a'].includes(key)?'cm':['net','minimum'].includes(key)?'cm²':'m',v.zone[key],a.zone[key]);
   v.zone.envelope.forEach((p,k)=>compare(id+p.code,'區間控制彎矩','tf·m',p.M,a.zone.envelope[k].M));
  });
  group.rows.forEach((row,i)=>{
   prose(rowSteps(row));
   row.slots.forEach((vs,k)=>vs.forEach((v,j)=>compare('跨'+(i+1)+(k?'右':'左'),'第'+(j+1)+'筋傳力投影','mm',v,alt.rows[i].slots[k][j])));
  });
 });
}
