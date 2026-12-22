import {engineeringInput} from './engineering-inputs.js?v=0.51.0';
import {beamLayout} from '../beam-depth.js?v=0.51.0';
import {followUp} from './follow-up.js?v=0.51.0';
import {variant,compact} from './variant-bank.js?v=0.51.0';
import {compareCases} from './noon.js?v=0.51.0';
import {MODELS,evaluate} from './models.js?v=0.51.0';

// Keep the full derivation on paper. Only independently derived numbers
// belong in the self-check. This also handles accidental rounding matches.
export function visibleNumbers(text){
 const s=text.replace(/(?<=\d),(?=\d{3}\b)/g,'');
 return (s.match(/(?<![a-zA-Z\d.])[−+-]?\d+(?:\.\d+)?(?:[Ee][-+]?\d+)?(?![\d.])/gu)??[]).map(t=>Number(t.replace('−','-')));
}
export function independent(f,values){
 const tolerance=f.integer?1e-6:Math.max(1e-6,Math.abs(f.value)*.01);
 return Number.isFinite(f.value)&&Math.abs(f.value)>tolerance&&
  values.every(n=>Math.abs(Math.abs(n)-Math.abs(f.value))>tolerance);
}
const paperOnly={
 'stability':[1],'frame':[1,2],'service':[1],'buckling':[1],'ltb':[1],
 'stress-increment':[1],'consolidation-time':[1],'plastic':[1]
};
function derived(c,i){
 if(c.unknown)return true;
 if(paperOnly[c.model]?.includes(i))return false;
 if(c.model==='joint'&&i===1&&c.condition)return false;
 if(c.model==='influence'&&i===1&&c.condition)return false;
 if(c.model==='triaxial'&&i===1&&c.condition)return false;
 if(c.model==='free'&&!i&&c.condition)return false;
 if(c.model==='effective'&&i===1&&c.condition)return false;
 if(c.model==='liquefaction'&&i===1&&c.params.MSF===1)return false;
 return true;
}
const unit=f=>f.unit?'（'+f.unit+'）':'';
const display=f=>f.label+unit(f);
const worked=f=>f.method+' '+f.label+'＝'+compact(f.value)+(f.unit?' '+f.unit:'')+'。';
// The baseline scales the first variable with the calendar day. Soil
// specific gravity and field unit weight need bounded specimens instead.
function specimen(c,day){
 const id=c.model;
 if(!c.id||c.unknown||!['seepage','compaction','prestress'].includes(id))return c;
 const [key,value]=id==='compaction'?['gamma',c.index===1?20.6:19.95]:
  id==='prestress'?['e',73]:['Gs',(day===5?2.66:2.71)+(c.index===1?.06:0)];
 const params={...c.params,[key]:value},results=evaluate(id,params,c.condition);
 const change=t=>t.replace(key+'＝'+compact(c.params[key]),key+'＝'+compact(value));
 const labels=c.drawing.labels.map(change);
 const steps=[...c.steps.slice(0,c.condition?3:2).map(change),...results.map(f=>f.formula+' → '+f.label+'＝'+compact(f.value)+' '+f.unit+'。'),c.steps.at(-1)];
 return {...c,params,prompt:change(c.prompt),drawing:{...c.drawing,labels},steps,
  fields:c.fields.map((f,i)=>({...f,value:results[i].value}))};
}
// In the source lessons the first exercise supplies the missing variable
// for its inverse. Change it, not the other givens, and solve again.
function separateInverse(c,day){
 const {model:id,unknown:key}=c;
 const p={...c.params},model=MODELS[id];
 if(!key)return c;
 if(id==='prestress'){
  const change=t=>t.replace('e＝100 mm','e＝73 mm');
  p.e=73;
  c={...c,prompt:change(c.prompt),steps:c.steps.map(change),drawing:{...c.drawing,labels:c.drawing.labels.map(change)}};
 }
 const ratio=id==='compaction'?.883:id==='seepage'?(day===5?2.74:2.64)/p.Gs:id==='steel-bending'?1.06:id==='stability'?1.5:.88+(day%6)*.01;
 p[key]=Number((p[key]*ratio).toPrecision(6));
 const results=evaluate(id,p),target=results[0],f={...c.fields[0],value:p[key]};
 const prompt=c.prompt.replace(/已量得[\s\S]+$/,'指定 '+target.label+'＝'+compact(target.value)+' '+target.unit+'，反算 '+f.label+' '+(id==='torsion'?'Tu':key)+'，並回代驗證。');
 const steps=[c.steps[0],...(p.mainSize?[beamLayout(p).work]:[]),model.formula,'將指定的 '+target.label+' 代入 '+target.formula+'，保留 '+key+' 為未知數。'];
 if(id==='buckling')steps.push('反算 L＝π√(EI/Pcr)/K，K 取本題理論值。');
 if(id==='rc-flexure'||id==='tbeam'){
  const depth=results[1].value/p.beta1;
  steps.push('由力平衡及彎矩聯立，取受拉筋降伏的根。c＝'+compact(depth)+' mm，εs＝'+compact(p.ecu*(p.d-depth)/depth)+'，與 fy/Es＝'+compact(p.fy/p.Es)+' 比較。');
 }
 steps.push('反解 '+key+'＝'+compact(f.value)+' '+f.unit+'，以下逐項回代。',...results.map(r=>r.formula+' → '+r.label+'＝'+compact(r.value)+' '+r.unit+'。'));
 if(['rc-shear','torsion'].includes(id)){
  const additional=results.slice(1).map(({label,value,unit},i)=>({id:'s'+(i+1),label,value,unit}));
  return {...c,params:p,steps,fields:[f,...additional],prompt:prompt+'另逐項填入 '+additional.map(display).join('、')+'。',target};
 }
 return {...c,params:p,steps,fields:[f],prompt,target};
}
function paperTask(c){
 if(c.unknown)return c.prompt;
 const ask=c.fields.filter((f,i)=>derived(c,i));
 const s=c.prompt.lastIndexOf('求'+(c.id?' ':'')+c.fields[0].label);
 if(s<0||ask.length===c.fields.length)return c.prompt;
 return c.prompt.slice(0,s)+(ask.length?'求'+ask.map(display).join('、')+'。':'先畫出變更後的受力與邊界條件。');
}
export function appliedCase(c,day){
 if(c.contentRevision===5)return c;
 c=separateInverse(specimen(c,day),day);
 // The sketches show the new ratio/gradient, not only its multiplier.
 const sketch=c.condition&&c.model==='steel-interaction'?[c.params.Mr*1.5]:
  c.condition&&c.model==='seepage'?[c.params.i*1.5]:[];
 const interaction=c.model==='steel-interaction'&&c.condition;
 const input=engineeringInput(c.model,c.params);
 const base=paperTask(c).replaceAll('（）','（無因次）')+(interaction?' 另求軸力比 Pu/Pc。':'')+(input?' 另填'+display(input)+'。':''),known=[...visibleNumbers(base),...sketch],original=[];
 for(const [i,f] of c.fields.entries()){
  if(!derived(c,i)||!independent(f,known))continue;
  original.push(f);known.push(f.value);
 }
 const axial={id:'s6',label:'軸力比 Pu/Pc',unit:'',value:interaction?c.params.Pu/c.params.Pc:0};
 if(input){
  const {label,unit,value}=input;
  if(!independent(input,known))throw Error('中間量數值重疊 '+c.model+' '+day+' '+c.index);
  original.splice(c.unknown?1:0,0,{id:'s5',label,unit,value});
 }
 if(interaction&&independent(axial,known))original.push(axial);
 // Only vary the additional load / geometry. The five original cases,
 // their inverse diagrams and all previous saved work remain reproducible.
 for(let i=0;i<47;i++){
  const scale=.86+((day*13+c.index*9+(c.condition?5:0)+i*17)%47)/100;
  const r=followUp(c,scale),extra=r.extra?[r,r.extra]:[r];
  const prompt=base+'\n\n延伸驗算　'+r.text+'\n求'+extra.map(display).join('、')+'。';
  const seen=[...visibleNumbers(prompt),...sketch];
  if(!extra.every(f=>independent(f,seen)))continue;
  const kept=original.filter(f=>independent(f,seen)&&independent(f,extra.map(a=>a.value)));
  const fields=kept.concat(extra.map(({label,unit,value,integer},j)=>({id:'s'+(7+j),label,unit,value,...(integer?{integer:true}:{})})));
  if(input&&kept.length!==original.length)continue;
  if(['rc-shear','torsion'].includes(c.model)){
   const count=c.model==='torsion'?6:4;
   if(fields.length<count+2)continue;
   if(!c.unknown)fields.splice(count,0,fields.shift());
  }
  if(fields.length<2)continue;
  const steps=[...c.steps,...(input&&c.unknown?[input.rule,input.expression]:[]),...(interaction?['軸力比 Pu/Pc＝'+compact(axial.value)+'。']:[]),'延伸驗算　'+r.text,...extra.map(worked)];
  const units=c.unknown?{[c.unknown]:c.fields[0].unit}:undefined;
  return {...c,contentRevision:5,prompt,fields,steps,...(units?{units}:{}),
   application:r.method};
 }
 throw Error('延伸題數值或單位需要複核 '+(c.id??c.model+' '+day+' '+c.index+' '+c.condition));
}

function numericWarmup(c){
 const f=c.fields.at(-1);
 return {id:'application-5',prompt:'另案獨立驗算（與上題數據分開）。\n'+c.prompt+'\n本步只填「'+display(f)+'」。',numeric:f,example:c,explanation:'可逐步核對本題推導。'};
}

function practiceLesson(l){
 const day=l.day,base=l.cases[0],index=day%4;
 const cases=l.cases.map(c=>appliedCase(c,day));
 const n=compareCases(cases[0],day,index);
 const mechanism={id:'mechanism-5',prompt:n.givens+'\n哪一項能說明變更後的控制機制？',options:n.options,answer:n.reason,explanation:n.step.rule};
 const f=n.step;
 const comparison={id:'comparison-5',examples:n.examples,prompt:'沿用第一題的原況與變更，求'+display(f)+'。',numeric:f,
  explanation:[...f.working,f.expression,compact(f.value)+unit(f)].join('\n')};
 const independentCase=appliedCase(variant(cases[0],(index+2)%4,day%2===0),day);
 const third=base.model==='buckling'?l.warmups[2]:numericWarmup(independentCase);
 return {...l,cases,warmups:[mechanism,comparison,third]};
}
export const practiceCourse=course=>({...course,lessons:course.lessons.map(practiceLesson)});
