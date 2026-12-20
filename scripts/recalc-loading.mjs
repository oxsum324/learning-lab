import {solvePrintedPlan} from './recalc-redesign.mjs';

// Use kgf and m. Determine end actions from boundary conditions, independently
// of the practice bank. Two-point Gauss integration is exact for degree <= 3.
function reactions(type,L,w){
 const z=[-1,1].map(sign=>L*(1+sign/Math.sqrt(3))/2);
 const integrate=fn=>L*(fn(z[0])+fn(z[1]))/2;
 // Each row gives coefficients for M0, R0 and the known uniform load term.
 const moment=[1,L,w*L**2/2],free=[0,1,w*L];
 const rotation=[1,x=>x,x=>w*x*x/2].map(v=>integrate(x=>typeof v==='number'?v:v(x)));
 const displacement=[1,x=>x,x=>w*x*x/2].map(v=>integrate(x=>(L-x)*(typeof v==='number'?v:v(x))));
 const [[a,b,c],[d,e,f]]=({
  '左鉸右滾簡支梁':[[1,0,0],moment],
  '左固定右自由懸臂梁':[moment,free],
  '兩端固定梁':[rotation,displacement],
  '左固定右滾撐懸臂梁':[moment,displacement]
 })[type];
 const det=a*e-d*b;
 return [(c*e-f*b)/det,(a*f-d*c)/det];
}
export function solvePrintedLoads(stem,label=null){
 const num=re=>Number(stem.match(re)[1]);
 const [b,h]=label?label.match(/^(\d+) × (\d+) mm/).slice(1).map(Number):[num(/梁寬 b＝(\d+)/),num(/梁深 h＝(\d+)/)];
 const L=num(/梁跨 ℓ＝([\d.]+)/),x=num(/x＝([\d.]+) m/),e=num(/ e＝([\d.]+) cm/)/100;
 const add=num(/D₀＝([\d.]+)/)*1000,live=num(/ L＝([\d.]+)/)*1000;
 const own=b*h*num(/γ＝([\d.]+)/)/1000;
 const both=stem.includes('兩端均拘束扭轉');
 if(!both&&!stem.includes('僅左端拘束扭轉'))throw Error('缺少抗扭支承條件');
 const values={self:own/1000,dead:(own+add)/1000};
 const cases=[];
 for(const [key,gd,gl] of [['A',14,0],['B',12,16]]){
  const w=((own+add)*gd+live*gl)/10;
  const [M0,R]=reactions(stem.split('，')[0],L,w);
  // Integrate shear from left to cut by the trapezoidal rule.
  const shear=R-w*x,Mu=(M0+x*(R+shear)/2)/1000;
  const m=(w-own*gd/10)*e;
  const rightT=both?-m*L/2:0;
  const Vu=shear/1000,Tu=(rightT+m*(L-x))/1000;
  values['w'+key]=w/1000;values['mu'+key]=Mu;values['vu'+key]=Vu;values['tu'+key]=Tu;
  const actions={Mu,Vu,Tu};
  cases.push({actions,g:solvePrintedPlan(stem,label,true,actions),plan:solvePrintedPlan(stem,label,false,actions)});
 }
 const [A,B]=cases.map(t=>t.g);
 const geometry={d:A.d,aoh:A.aoh,ph:A.ph,vlim:A.vlim,stressA:A.stress,stressB:B.stress,section:Math.max(A.section,B.section)};
 const [a,bv]=cases.map(t=>t.plan?.values);
 const steel=a&&bv?{
  area:a.area,netA:a.net,netB:bv.net,...(a.df!=null?{dfA:a.df,dfB:bv.df}:{}),
  asA:a.as,asB:bv.as,et:a.et,rate:Math.max(a.rate,bv.rate),limit:Math.min(a.limit,bv.limit),
  supply:a.supply,...(a.cross!=null?{cross:a.cross}:{}),ok:Math.max(a.ok,bv.ok)
 }:null;
 return {values,geometry,steel,cases};
}
