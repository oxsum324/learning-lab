import {engineeringInput} from './engineering-inputs.js?v=0.56.0';
import {variant,compact} from './variant-bank.js?v=0.56.0';
import {MODELS} from './models.js?v=0.56.0';
import {REASONING} from './noon-reasoning.js?v=0.56.0';
import {designMoment,resultStep,compactionStep} from './review-step.js?v=0.56.0';

function comparison(item){
 const {model,params:p,condition}=item;
 if(model==='rc-flexure'||model==='tbeam')return designMoment(item);
 if(model==='torsion')return resultStep(item,6);
 if(model==='rc-shear')return resultStep(item,4);
 if(model==='stability'){
  const restraints=p.r+Number(condition);
  return {value:3*p.j-restraints,integer:true,unit:'',expression:'3×'+p.j+' − '+restraints};
 }
 if(model==='compaction'){
  const dry=compactionStep(item,false);
  return {...resultStep(item),expression:dry.expression+' = '+compact(dry.value)+'，再除以 '+p.gdmax};
 }
 if(model==='bolt'||model==='period')return resultStep(item,1);
 if(model==='punch'){
  const r=resultStep(item);
  return {...r,unit:'tf/m²',value:r.value*10,expression:'vu＝Vu×10⁶/(bo d)，周長與深度採 mm'};
 }
 if(model==='two-dof'){
  const r=resultStep(item,1);
  return {...r,label:'第二自然頻率',unit:'Hz',value:r.value/(2*Math.PI),expression:'f₂ = √[(3＋√5) '+(condition?'(2k)':'k')+'/(2m)] / (2π)'};
 }
 return resultStep(item);
}

export function noonExercise(plan,course,index=(plan.index+1)%4){
 const lesson=course?.lessons?.[plan.lessonDay-1];
 if(course?.topic!==plan.topic||lesson?.day!==plan.lessonDay)throw Error('課次不符');
 return compareCases(lesson.cases[0],plan.day,index);
}
export function compareCases(seed,day,index){
 const base=variant(seed,index,false);
 const changed=variant(seed,index,true);
 const id=base.model,model=MODELS[id];
 const input=engineeringInput(id,base.params);
 const a=comparison(base),b=comparison(changed);
 const [reason,...others]=REASONING[id];
 const options=(day+index)%2?others.reverse():others;
 options.splice((day+index)%3,0,reason);
 let label=(id==='pile'?'可供上部荷重的有號餘額':a.label)+'的變化量（新值減原值）';
 let unit=a.unit,value=b.value-a.value,expression=compact(b.value)+' − ('+compact(a.value)+')';
 // A single additional restraint or a given pore pressure can otherwise
 // provide the entire difference. Ask for a nontrivial independent check.
 if(id==='stability'){
  label='新增約束後剩餘的獨立節點位移自由度（計入軸向變形）';
  value=b.value;
  expression='每個節點有兩個平移與一個轉角，扣除獨立外約束。自由度＝3j−(r＋1)';
 }else if(id==='effective'){
  label='變更後鉛直有效應力相對於原況的增加率';
  unit='%';value=100*(b.value-a.value)/a.value;
  expression='('+expression+') ÷ '+compact(a.value)+' × 100';
 }else if(id==='block'){
  label='增孔後名義強度占原名義強度的百分比';
  unit='%';value=b.value/a.value*100;
  expression=compact(b.value)+' ÷ '+compact(a.value)+' × 100';
 }else if(id==='triaxial'){
  label=a.label+'的變化率（以原值為基準，增加為正）';
  unit='%';value=value/a.value*100;
  expression='('+expression+') ÷ '+compact(a.value)+' × 100';
 }else if(id==='compaction'){
  label='相對壓實度變化（新值減原值）';
  unit='百分點';value*=100;expression='('+expression+') × 100';
 }
 const result=(prefix,r)=>prefix+'　'+r.expression+' → '+compact(r.value)+(r.unit?' '+r.unit:'');
 const explain=id==='compaction'?'相對壓實度之差乘百分之百，以百分點表示。':
  id==='stability'?'節點位移自由度和靜不定次數是不同的計數。':model.formula;
 return {index,examples:[base,changed],model:id,title:base.title,givens:'原況　'+base.givens+'\n變更　'+model.change,
  results:[a.value,b.value,value],
  options,reason,step:{label,unit,value,integer:a.integer,expression,
   rule:reason+'。'+explain,working:[...(input?[input.rule,input.expression]:[]),result('原況',a),result('變更',b)]}};
}
