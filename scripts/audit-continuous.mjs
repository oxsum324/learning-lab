import assert from 'node:assert/strict';
import {byThreeMoments,independentBar} from './recalc-continuous.mjs';
import {analyseBeam,units} from '../site/studio/continuous.js';
import {continuousCases,referencePlans,propertyFields,loadFields,envelopeFields,checkSpan,trialSteps} from '../site/studio/continuous-bank.js';
import {geometrySteps,matrixSteps,envelopeSteps,steelSteps} from '../site/studio/continuous-steps.js';
import {inspect} from './recalc-prose.mjs';
import {close} from './recalc-models.mjs';

export function auditContinuous(record){
 let matrices=0;
 for(const tc of continuousCases)for(const plans of [tc.plans,referencePlans(tc)]){
  const key=tc.id+(plans===tc.plans?'-原梁':'-改梁');
  const beam=analyseBeam(plans),ref=byThreeMoments(plans);
  const log=(group,id,field,v)=>record('連續梁'+group,key+id,field,v,1e-9);
  const prose=steps=>{
   const body=steps.join('\n');
   assert.doesNotMatch(body,/undefined|NaN|Infinity/);
   inspect(key,body);
  };
  prose(geometrySteps(beam));
  for(const field of propertyFields(beam)){
   const [k,i]=field.id;
   log('截面','',field,ref.spans[i][k]*('IJ'.includes(k)?1000:1));
  }
  beam.cases.forEach((c,j)=>{
   const alt=ref.cases[j],id='-'+c.code;
   assert.equal(c.code,alt.code);
   const {K,F,a,u}=c.system;
   matrices++;
   prose(matrixSteps(beam,c));
   for(const field of loadFields(c)){
    const i=Number(field.id.at(-1));
    log('載重',id,field,field.id==='TA'?alt.TA:field.id[0]==='u'?alt.u[i]:field.id.startsWith('end')?alt.cuts[i*3+2].M:alt.loads[i][field.id[0]]);
   }
   for(let i=0;i<u.length;i++){
    log('矩陣',id,{label:'u'+i,value:u[i],unit:'tf·m'},alt.u[i]);
    log('反力',id,{label:'R'+i,value:c.reactions[i],unit:'tf'},alt.reactions[i]);
    const dot=row=>u.reduce((v,x,j)=>v+x*row[j],0);
    close(dot(K[i]),F[i],key+' 原式');
    close(dot(a[i]),a[i].at(-1),key+' 消去列');
    close(dot(K[i].map((_,j)=>K[j][i])),F[i],key+' 對稱');
   }
   c.cuts.forEach((cut,k)=>{
    for(const [label,unit] of Object.entries(units))
     log('同時內力',id+cut.label,{label,unit,value:cut[label]},alt.cuts[k][label]);
   });
  });
  beam.stations.forEach((st,k)=>{
   prose(envelopeSteps(st));
   for(const field of envelopeFields(st)){
    const v=ref.cases.map(t=>t.cuts[k][field.id[0]]);
    if(field.choices){
     const max=Math.max(...v.map(Math.abs));
     const same=v.flatMap((x,i)=>Math.abs(Math.abs(x)-max)<1e-9?[i+1]:[]);
     assert.deepEqual(field.accepted,same);
     log('包絡',st.label,field,same[0]);
    }else log('包絡',st.label,field,field.id.endsWith('max')?Math.max(...v):Math.min(...v));
   }
  });
  plans.forEach((s,i)=>{
   const result=checkSpan(tc,beam,i,s);
   if(plans!==tc.plans)assert.ok(result.ok,key);
   prose(steelSteps(result));
   const results=result.tests.map(t=>{
    const {x,row,face,p}=t;
    const id='-'+row.code+row.label+face;
    const alt=ref.cases.find(c=>c.code===row.code);
    const cut=alt.cuts[3*i+(row.x===0?0:row.x===s.L?2:1)];
    assert.equal(face,cut.M< -1e-10||p.zeroTop?'頂':'底');
    const {section,design}=independentBar(tc,s,cut,p.zeroTop);
    const check=(label,unit,value,v)=>log('配筋',id,{label,unit,value},v);
    check('合成應力','kgf/cm²',x.g.demand,section.stress);
    check('尺寸判斷','',x.g.ok?1:2,section.section);
    check('d','cm',x.g.d,section.d);
    check('通過','',x.ok?1:2,design?.values.ok??2);
    assert.equal(!!x.errors.length,!design,id);
    if(design){
     const {values:v}=design;
     check('R','cm²/cm',x.m.rate,v.rate);
     check('限距','mm',10*x.m.ceiling,v.limit);
     check('Al','cm²',x.m.al,design.al);
     check('An','cm²',x.net,v.net);
     check('As','cm²',x.flex.as,v.as);
     check('應變','‰',x.gross.et*1000,v.et);
     if(x.capacity===null)assert.equal(design.capacity,null);
     else check('φMn','tf·m',x.capacity,design.capacity);
    }
    prose(trialSteps(t));
    return {section,design,top:cut.M< -1e-10||p.zeroTop};
   });
   const expected={
    dTop:(s.h-40-({10:9.53,13:12.7,16:15.9})[s.tieSize]-({19:19.1,22:22.2,25:25.4,29:28.7,32:32.2})[s.topSize]/2)/10,
    dBottom:(s.h-40-({10:9.53,13:12.7,16:15.9})[s.tieSize]-({19:19.1,22:22.2,25:25.4,29:28.7,32:32.2})[s.bottomSize]/2)/10,
    stress:Math.max(...results.map(r=>r.section.stress)),
    ok:results.every(r=>r.design?.values.ok===1)?1:2
   };
   if(results.every(r=>r.design)){
    for(const [id,face] of [['topNeed',true],['bottomNeed',false]]){
     expected[id]=Math.max(...results.map(({design:{values:v},top})=>v.area-v.net+(top===face?v.as:0)));
    }
    expected.rate=Math.max(...results.map(r=>r.design.values.rate));
    expected.limit=Math.min(...results.map(r=>r.design.values.limit));
   }
   for(const field of result.fields)log('總核','-跨'+(i+1),field,expected[field.id]);
  });
 }
 return matrices;
}
