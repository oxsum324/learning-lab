import {beamFactors} from '../rc-strength.js?v=0.52.0';
import {MODELS,evaluate} from './models.js?v=0.52.0';
import {beamResults,compact} from './variant-bank.js?v=0.52.0';

// Use the course's own units and solution branch, including the drill's
// non-third-point beam geometry. Never extract numbers from solution prose.
export function resultStep(c,index=0){
 const {model:id,params:p,condition:h}=c;
 const results=id==='two-loads'&&p.x1!=null?beamResults(p,h):evaluate(id,p,h);
 const {label,unit,value,formula}=results[index];
 return {label,unit,value,integer:!!c.fields[index]?.integer,rule:MODELS[id].formula,expression:formula};
}

export function designMoment(item){
 const mn=resultStep(item),a=resultStep(item,1);
 const r=beamFactors(item.params,a.value,mn.value);
 return {...mn,label:'折減彎矩試算 φMn',value:r.design,
  expression:'φMn＝'+compact(r.phi)+'×'+compact(mn.value),
  rule:'依 f′c 求 β₁，從 c 與最外排 dt 判別 φ，最後以拉筋形心 d 計算內力偶。'};
}

export function compactionStep(c,percent){
 const {gamma,w,gdmax}=c.params;
 const wet=compact(gamma)+(c.condition?' × 0.95':'');
 const dry=resultStep(c,1);
 dry.expression='γd = '+wet+' ÷ (1 + '+compact(w)+')';
 dry.rule='含水量以乾土重為分母。將濕單位重除以 1 + w，先扣除水重。';
 if(!percent)return dry;
 const ratio=resultStep(c);
 return {...ratio,unit:'%',value:100*ratio.value,
  rule:dry.rule+'再將現地乾單位重與試驗最大乾單位重相比。',
  working:[dry.expression+' = '+compact(dry.value)+' '+dry.unit],
  expression:'RC = '+compact(dry.value)+' ÷ '+compact(gdmax)+' × 100'};
}

export function releaseAcceleration({params:p}){
 return {label:'釋放瞬間加速度（與初位移同向為正）',unit:'m/s²',value:-(p.omega**2)*p.u0,
  rule:'靜止釋放時初速度為零，回復力仍指向平衡位置。由 ma₀ = −ku₀ 求加速度。',
  expression:'a₀ = −ωₙ²u₀ = −'+compact(p.omega)+'² × '+compact(p.u0)};
}

export function stepTolerance(q){
 return q.integer?0:Math.max(1e-6,Math.abs(q.value)*.01);
}
export function acceptsStep(q,value){
 return Number.isFinite(value)&&Math.abs(q.value-value)<=stepTolerance(q);
}

// A formula may describe a squared frequency or a branch decision. Keep
// the requested quantity explicit instead of chaining unrelated equalities.
export function answerLines(q){
 return [...(q.working??[]),q.expression,q.label+' = '+compact(q.value)+(q.unit?' '+q.unit:'')];
}
