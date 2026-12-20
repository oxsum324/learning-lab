import assert from 'node:assert/strict';
import {branches,separateDetail} from './recalc-bars.mjs';
import {barEnvelope} from '../site/studio/bar-envelope.js';
import {checkDetail} from '../site/studio/bar-check.js';
import {rootFields,rootSteps,limitFields,limitSteps,decisionFields,decisionSteps,exampleDetail} from '../site/studio/bar-practice.js';
import {checkSpan} from '../site/studio/continuous-bank.js';

export function auditBars(tc,plans,beam,ref,log,prose,detail){
 beam.cases.forEach((c,j)=>{
  const rows=plans.map((s,i)=>branches(tc,s,i,ref.cases[j]));
  for(const field of rootFields(tc,beam,c)){
   const r=rows[Number(field.id.at(-1))];
   log('反曲點','-'+c.code,field,field.choices?r.ips.length+1:field.id[0]==='d'?r.disc:r.ips[Number(field.id[0]==='y')]?.x??0);
  }
  prose(rootSteps(tc,beam,c));
 });
 plans.forEach((s,i)=>{
  const base=checkSpan(tc,beam,i,s).ok;
  for(const top of [false,true]){
   const example=detail?exampleDetail(tc,beam,i,s,top):null;
   if(example)assert.equal(example.result.ok,true,tc.id+' '+i+' '+example.result.issues.join(' '));
   for(let cut=0;cut<=s[top?'top':'bottom']-2;cut++){
    const model=barEnvelope(tc,beam,i,s,top,cut);
    const dist=top?2.18:.50;
    const points=example?.model.cut===cut?example.points:cut?[dist,s.L-dist]:[];
    const result=checkDetail(model,points,base);
    const alt=separateDetail(tc,s,i,ref,top,cut,points);
    const id='-跨'+(i+1)+(top?'頂':'底')+'截'+cut;
    for(const field of [...limitFields(model),...decisionFields(model,result)])
     log('截斷錨定',id,field,alt.values[field.id]);
    const margins=result.anchors.map(v=>v.margin).sort((a,b)=>a-b);
    alt.margins.sort((a,b)=>a-b);
    assert.equal(margins.length,alt.margins.length);
    margins.forEach((value,k)=>log('逐點錨定',id,{label:'餘裕由小至大 '+(k+1),value,unit:'mm'},alt.margins[k]));
    result.ends.forEach((e,k)=>e.shear.forEach((q,j)=>{
     for(const [key,unit] of Object.entries({M:'tf·m',V:'tf',T:'tf·m',strength:'tf',ratio:''})){
      log('截點內力',id+(k?'右':'左')+q.code,{label:key,unit,value:q[key]},alt.ends[k][j][key]);
     }
    }));
    prose(limitSteps(model));prose(decisionSteps(model,result));
   }
  }
 });
}
