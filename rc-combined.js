import {interactionRequirements} from './rc-interaction.js?v=0.48.0';
import {sectionFactors} from './rc-strength.js?v=0.48.0';
import {bars} from './rebar.js?v=0.48.0';

// The net flexural lever arm can differ from the physical centroid when
// only the outer layer contributes to the torsion cage.
export function bendingDemand({Mu,fc,fy},bw,d,physicalDepth=d){
 const M=Math.abs(Mu)*1e5,k=.85*fc*bw;
 const disc=d*d-2*M/(.90*k);
 if(!(disc>0))throw Error('單筋矩形梁無可用解');
 const a=d-Math.sqrt(disc),calc=k*a/fy,min=Math.max(.8*Math.sqrt(fc),14)*bw*physicalDepth/fy;
 const as=Math.max(calc,min);
 return {M,k,a,calc,min,as};
}

// One layer on each face, identical main bar sizes. Use kgf and cm internally.
// §9.5.4.3 requires superposition. The tributary lengths below are a stated
// exercise assumption, not a prescribed distribution or a detailing approval.
export function combinedDesign(p){
 const {Mu,top,bottom,sideSize,mainSize,spacing,fy}=p;
 if(!Number.isFinite(Mu)||!Mu||![top,bottom].every(n=>Number.isInteger(n)&&n>=3)||!(spacing>0))
  throw Error('須指定彎矩、上下排支數與原間距');
 const {section:g,design:m}=interactionRequirements(p);
 if(!m)throw Error('剪扭斷面不足，應調整尺寸再設計');
 const {d,bw,bo,ho,ph,tie}=g;
 if(!(m.s>0&&m.av>=m.minRate&&bo<=m.crossMax))throw Error('須另核剪力最小量或箍筋肢距');
 const row=bars(Mu<0?top:bottom,mainSize),mid=bars(1,sideSize);
 const {M,k,a,calc,min,as}=bendingDemand(p,bw,d);
 const factors=area=>sectionFactors(p,area*fy/k,d,'cm');
 const req=factors(as),gross=factors(row.cm2);
 if([req,gross].some(x=>x.zone!=='拉力控制'))throw Error('超出本組拉力控制範圍');

 const density=m.al/ph,face=density*(bo+ho/2),side=density*ho/2;
 const quota=n=>{
  const pitch=bo/(n-1);
  return {pitch,corner:density*(pitch/2+ho/4),inner:density*pitch};
 };
 const upper=quota(top),lower=quota(bottom);
 const maxBar=Math.max(upper.corner,upper.inner,lower.corner,lower.inner);
 const pitch=Math.max(upper.pitch,lower.pitch,ho/2);
 const diameter=Math.min(row.diameter,mid.diameter)/10;
 const diamMin=s=>Math.max(.95,.042*s);
 if(pitch>30||diameter<diamMin(m.s))throw Error('新間距須調整縱筋細節');
 const need=as+face,net=row.cm2-face;
 // Reserving steel for torsion can only reduce the block depth in this model.
 if(!(net>0))throw Error('受拉排無剩餘彎曲鋼筋');
 const ar=net*fy/k,capacity=gross.phi*net*fy*(d-ar/2)/1e5;
 const longOK=row.one>=maxBar&&mid.one>=side&&net>=as&&diameter>=diamMin(spacing/10);
 const original=20*tie.one/spacing,amountOK=original>=m.rate,spacingOK=spacing<=10*m.detailMax;
 const tieOK=amountOK&&spacingOK;
 return {g,m,row,mid,M,k,a,calc,min,as,req,gross,density,face,side,upper,lower,maxBar,pitch,
  diameter,minDiameter:diamMin(spacing/10),need,net,ar,capacity,longOK,original,amountOK,spacingOK,tieOK,ok:longOK&&tieOK};
}
