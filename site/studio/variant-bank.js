import {assignInputs} from './engineering-inputs.js?v=0.59.1';
import {torsionSteps} from '../rc-torsion.js?v=0.59.1';
import {assignDepth} from '../beam-depth.js?v=0.59.1';
import {assignBars,reinforcement} from '../rebar.js?v=0.59.1';
import {columnEnd,columnLabel} from './column-length.js?v=0.59.1';
import {MODELS,evaluate} from './models.js?v=0.59.1';

// Each pair changes two independent givens, keeping strengths, units and
// model-specific constraints explicit. Only the supplementary drill uses these.
const pairs={
 udl:'q L',point:'P r',stability:'m j',truss:'P theta',frame:'P a',cantilever:'P L',
 'beam-deflection':'q L','point-deflection':'P L','truss-displacement':'P L',
 propped:'q L','force-flexibility':'q L',settlement:'delta L',joint:'M k1',influence:'P r',
 'two-loads':'P1 L',axial:'P L',
 'rc-flexure':'As d',tbeam:'As d','rc-column':'Ag Ast',magnify:'M2 r','rc-shear':'Vu s',
 torsion:'T s',development:'db tau',service:'q L',slab:'q L',punch:'Vu d','rc-capacity':'M L',
 prestress:'P e',loss:'P0 ri','prestress-range':'Z P',
 asdlrfd:'Rn Omega','h-section':'h b','steel-tension':'Ag An',block:'Av At',
 buckling:'L I',torsional:'L GJ',classification:'b t','steel-bending':'Z S',ltb:'Lb Iy',
 'steel-shear':'Aw Fy','steel-interaction':'Pu Mr',bolt:'V Rn',weld:'w L',eccentric:'V e',
 plastic:'Mp L',fatigue:'dF A','steel-capacity':'M L',
 period:'k m',free:'u0 v0',damping:'ratio omega',harmonic:'F k',impulse:'I m',
 spectrum:'Sa T','two-dof':'k m',rayleigh:'z w1',modal:'m r',srss:'R1 R2',newmark:'a0 dt',
 'base-shear':'V h',drift:'delta h',capacity:'M L',interaction:'Pu Mr',bridge:'L m',isolation:'k D',
 phase:'e S',effective:'z q',darcy:'dh L',seepage:'e i',compaction:'gamma w',
 'stress-increment':'P z','oc-consolidation':'H Cc','consolidation-time':'H Cv',
 mohr:'sn c',triaxial:'s3 q',consolidation:'H ds',bearing:'B FS','footing-eccentric':'P e',
 pile:'D L','pile-group':'Q eta',earth:'H gamma',wall:'W P',uplift:'W h',slope:'beta phi',
 liquefaction:'CRR CSR','elastic-settlement':'q B'
};
export const compact=x=>String(Number(x.toPrecision(7)));
const scale=[[.9,1.2],[1.12,.9],[.84,1.1],[1.2,.8]];
const fmt=(v,unit)=>compact(v)+(unit?' '+unit:'');
export function twoLoads(p,alt=false){
 const [x1,x2]=p.x1==null?[p.L/3,2*p.L/3]:[p.x1,p.x2];
 return alt?[x2,x1]:[x1,x2];
}
export function beamResults(p,alt){
 const [a,b]=twoLoads(p,alt),{P1,P2,L}=p;
 const R=(P1*(L-a)+P2*(L-b))/L;
 const M=R*L/2-P1*Math.max(0,L/2-a)-P2*Math.max(0,L/2-b);
 return [
  {label:'A 支承反力',unit:'kN',value:R,formula:'Rₐ = [P₁(L−x₁) + P₂(L−x₂)] / L'},
  {label:'跨中彎矩',unit:'kN·m',value:M,formula:'M = Rₐ L/2 − Σ左側 Pᵢ(L/2−xᵢ)'}
 ];
}
function beamSteps(p,alt,[left,mid]){
 const [x1,x2]=twoLoads(p,alt),{P1,P2,L}=p;
 const [P,x]=x1<L/2?[P1,x1]:[P2,x2];
 const f=compact;
 return [
  '先依本題位置標出 P₁、P₂ 到 B 的力臂，分別為 '+f(L-x1)+' m、'+f(L-x2)+' m。',
  left.formula+'。對 B 取矩，B 的反力沒有力臂。',
  'Rₐ = ('+P1+' × '+f(L-x1)+' ＋ '+P2+' × '+f(L-x2)+') / '+L+' = '+f(left.value)+' kN',
  '在距 A '+f(L/2)+' m 處切開，切面左側只有 '+P+' kN 的向下集中力。',
  'M = '+f(left.value)+' × '+f(L/2)+' − '+P+' × '+f(L/2-x)+' = '+f(mid.value)+' kN·m',
  '驗算兩端反力和。Rᵦ = '+f(P1+P2)+' − '+f(left.value)+' = '+f(P1+P2-left.value)+' kN。只有位於跨中的力，對 A 的反力影響線縱距才是 1/2。'
 ];
}
export function variant(base,index,condition=false){
 const id=base.model,m=MODELS[id],p={...base.params},i=index%scale.length;
 const [a,b]=pairs[id].split(' '),[s,t]=scale[i];
 p[a]=Number((p[a]*s).toPrecision(5));p[b]=Number((p[b]*t).toPrecision(5));
 // Discrete geometry and coupled variables require separate domains.
 switch(id){
  case 'stability':p.m=4+i;p.j=p.m+1;p.r=[5,4,5,4][i];break;
  case 'truss':p.theta=[40,50,55,48][i];break;
  case 'point':case 'influence':p.r=[.3,.4,.6,.7][i];break;
  case 'two-loads':{
   p.L=[6,8,10,12][i];p.x1=[2,2,3,4][i];p.x2=[5,5,8,10][i];
   p.P1=[14.8,12,18,25][i];p.P2=[20,24,15,16][i];break;
  }
  case 'torsion':
   p.s=[135,105,155,180][i];p.b=[320,350,340,360][i];break;
  case 'rc-shear':
   p.s=[140,155,145,180][i];
   p.Vu=[17,27,33,41][i];break;
  case 'tbeam':case 'rc-flexure':
   if(id==='tbeam')p.bf=[940,960,980,1020][i]+(p.barCount===7?100:0);
   else p.b=[310,340,360,380][i]+(p.barSize===29?10:0);
   break;
  case 'prestress-range':p.P=Number((base.params.P*[.8,.9,.95,.85][i]).toPrecision(5));break;
  case 'steel-bending':case 'steel-tension':
   p[b]=Number((base.params[b]*s).toPrecision(6));break;
  case 'block':p.Av=[19,21,22,20][i];p.At=[7,8.5,9,7.5][i];break;
  case 'phase':p.S=[.72,.85,.95,.65][i];break;
  // Pair realistic wet weights with the four moisture contents instead
  // of scaling to 26.4 kN/m³ at w=0.096 for this 19 kN/m³ reference.
  case 'compaction':p.gamma=[19.8,20.3,18.48,20.4][i];break;
  case 'modal':p.r=[1.2,1.35,1.45,1.5][i];break;
  case 'pile-group':p.eta=[.75,.84,.7,.92][i];break;
  case 'rayleigh':p.w1=[4,6,7,8][i];break;
  case 'eccentric':p.e=[10,11,13,14][i];break;
  case 'h-section':p.h=Math.round(p.h);p.b=Math.round(p.b);break;
 }
 const input=assignInputs(id,p,i+1);
 assignBars(id,p,i);
 const section=assignDepth(id,p,i);
 const steel=reinforcement(id,p);
 const end=id==='buckling'?columnEnd(condition):null;
 if(end)p.K=end.theory;
 const custom=id==='two-loads';
 const results=custom?beamResults(p,condition):evaluate(id,p,condition);
 if(!results.every(r=>Number.isFinite(r.value)))throw Error('題設參數超出模型範圍 '+id);
 const labels=m.vars.filter(v=>!(id==='rc-shear'&&v.symbol==='b')&&v.symbol!=='beta1').map(v=>input?.key===v.symbol?input.given:id==='torsion'&&v.symbol==='tieSize'?'封閉箍筋 D'+p.tieSize:section&&v.symbol==='d'?section.label:steel?.key===v.symbol?steel.label:end&&v.symbol==='K'?columnLabel(end):v.label+' '+(v.displaySymbol??v.symbol)+'＝'+fmt(p[v.symbol],v.unit));
 const conditionText=condition?'本題變更　'+m.change:'';
 const assumptions=custom?'A 鉸、B 水平面滾支承。兩力向下，由 A 起算，P₁ 在 '+p.x1+' m、P₂ 在 '+p.x2+' m。':m.assumptions;
 const fields=results.map((r,j)=>({id:'s'+j,label:r.label,unit:r.unit,value:r.value,...(base.fields[j]?.integer?{integer:true}:{})}));
 const givens=[assumptions,end?labels.slice(0,-1).join('、')+'\n'+labels.at(-1):labels.join('、'),conditionText].filter(Boolean).join('\n');
 return {model:id,title:m.title,index:i,params:p,condition,...(end?{columnEnd:end.id}:{}),fields,unitSystem:base.unitSystem,givens,
  prompt:givens+'\n求'+fields.map(f=>f.label+(f.unit?'（'+f.unit+'）':'')).join('、')+'。',
  drawing:{labels},steps:custom?beamSteps(p,condition,results):[
   ...(condition?[conditionText]:[]),...(steel?[steel.work]:[]),...(section?[section.work]:[]),...(input?[input.rule,input.expression]:[]),m.formula,
   ...(id==='torsion'?[torsionSteps(p,condition).join('')]:[]),
   ...results.map(r=>r.formula+' → '+r.label+'＝'+fmt(r.value,r.unit))]};
}
export const variationCount=scale.length;
