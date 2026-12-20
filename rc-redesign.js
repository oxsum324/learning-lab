import {bars} from './rebar.js?v=0.36.0';
import {beamSection} from './beam-depth.js?v=0.36.0';
import {interactionRequirements} from './rc-interaction.js?v=0.36.0';
import {bendingDemand} from './rc-combined.js?v=0.36.0';
import {sectionFactors} from './rc-strength.js?v=0.36.0';

// The beam, material, actions and stirrup bar are fixed. Only reinforcement
// choices are variable. No changes propagate to the original exercise.
export const options={
 tSize:[19,22,25,29,32],outer:[2,3,4,5,6],gap:[25,30,40],
 oppSize:[16,19,22,25,29,32],opp:[2,3,4,5,6],sideSize:[13,16,19,22],sides:[1,2],
 spacing:Array.from({length:20},(_,i)=>60+i*10)
};
export function innerOptions(n){
 // Aligned and symmetric. Two bars use the outermost positions.
 return [0,...options.outer.filter(i=>i<=n&&(i===2||(n-i)%2===0))];
}
export function initialPlan(p){
 return {tSize:p.mainSize,outer:p.Mu<0?p.top:p.bottom,inner:0,gap:30,
  oppSize:p.mainSize,opp:p.Mu<0?p.bottom:p.top,sideSize:p.sideSize,sides:1,spacing:p.spacing};
}
export function designLayout(p,q){
 const {tSize,outer,inner,gap,oppSize,opp,sideSize,sides,spacing}=q;
 if(!innerOptions(outer).includes(inner)||!Object.entries(options).every(([key,list])=>list.includes(q[key])))
  throw Error('請選用題設號數、對齊排列及允許間距');
 const main=bars(outer+inner,tSize),back=bars(opp,oppSize),mid=bars(1,sideSize);
 const rows=[[outer,tSize]];
 if(inner)rows.push([inner,tSize]);
 const layout=beamSection(p.h,p.cover,p.tieSize,rows,inner?gap:0,p.Mu<0?'頂':'底');
 const inside=p.b-2*(p.cover+layout.tieDiameter);
 const fit=(n,db)=>({clear:(inside-n*db)/(n-1),min:Math.max(25,db,4*20/3)});
 const frontFit=fit(outer,main.diameter),backFit=fit(opp,back.diameter);
 const errors=[];
 for(const [label,z] of [['受拉外排',frontFit],['對面排',backFit]]){
  if(z.clear<z.min)errors.push(label+'水平淨距不足，請減少同排支數或縮小號數');
 }
 const {section:g,design:m}=interactionRequirements(p,layout);
 if(!m)return {layout,inside,frontFit,backFit,g,errors:[...errors,'剪扭斷面應力超限，調整有效深度後再驗']};
 const {bo,ho,ph,d,bw}=g;
 const density=m.al/ph,vertical=ho/(sides+1);
 const face=density*(bo+vertical),side=density*vertical;
 const quota=n=>{
  const pitch=bo/(n-1),corner=(pitch+vertical)*density/2,interior=n>2?pitch*density:0;
  return {pitch,corner,interior,peak:Math.max(corner,interior)};
 };
 const front=quota(outer),rear=quota(opp);
 const pitch=Math.max(vertical,front.pitch,rear.pitch),minDiam=Math.max(9.5,.042*spacing);
 const net=main.cm2-face,edge=outer*main.one-face,dt=(p.h-layout.layers[0].y)/10;
 const di=layout.inner/10;
 if(main.one<front.peak)errors.push('受拉外排單支無法分攤抗扭份額，須調整外排');
 if(errors.length)return {layout,inside,frontFit,backFit,g,m,errors,front};
 // Use all tension bars for d (shear and minimum reinforcement). Deduct
 // exactly the face quota at dt, then recompute the net bending centroid.
 const df=(edge*dt+inner*main.one*di)/net;
 const flex=bendingDemand(p,bw,df,d);
 const {fy,Mu}=p;
 const strain=area=>{
  const a=area*fy/flex.k;
  const r=sectionFactors(p,a,dt,'cm');
  const ei=.003*(di-r.c)/r.c;
  return {...r,a,ei,valid:r.zone==='拉力控制'&&ei>=r.ey};
 };
 const gross=strain(main.cm2),residual=strain(net);
 const capacity=residual.valid?residual.phi*net*fy*(df-residual.a/2)/1e5:null;
 const supply=20*g.tie.one/spacing,available=(supply-m.av)/2;
 const issues=[];
 if(!gross.valid||!residual.valid)issues.push('整排或扣筋後未滿足拉力控制及各層降伏，請調整鋼筋量或排列');
 if(net<flex.as||capacity!==null&&capacity<Math.abs(Mu))issues.push('受拉面扣除抗扭後彎曲鋼筋不足');
 if(back.one<rear.peak)issues.push('對面角筋或中間筋抗扭份額不足');
 if(mid.one<side)issues.push('側面縱筋不足，請加大號數或增加每側支數');
 if(pitch>30||Math.min(main.diameter,back.diameter,mid.diameter)<minDiam)issues.push('周邊縱筋間距或直徑不符');
 if(!g.ok||m.av<m.minRate)issues.push('剪扭斷面或最小剪力配箍假設不符');
 if(supply<m.rate)issues.push('雙肢箍筋用量不足');
 if(spacing>10*m.shearMax)issues.push('剪力構造間距超限');
 if(spacing>10*g.sMax)issues.push('扭力構造間距超限');
 if(bo>m.crossMax)issues.push('橫跨梁寬的肢距超限');
 return {layout,inside,frontFit,backFit,g,m,errors,main,back,mid,front,rear,side,face,vertical,pitch,minDiam,
  net,edge,dt,di,df,flex,gross,residual,capacity,supply,available,issues,ok:!issues.length};
}
