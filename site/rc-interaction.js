import {beamSection} from './beam-depth.js?v=0.59.6';
import {closedSection} from './rc-torsion.js?v=0.59.6';
import {bars} from './rebar.js?v=0.59.6';

// 112 年版，常重實心非預力矩形梁，無軸力。圖面尺寸 mm，內部 kgf、cm。
// 這組練習採表 22.5.5.1(a)。選定間距後須回驗最小量、周邊縱筋與肢距。
const phi=.75;
export function interactionSection(p,layout){
 const {b,h,cover,tieSize,mainSize,fc,fy,Vu,Tu}=p;
 if(![Vu,Tu].every(x=>Number.isFinite(x)&&(x>0||p.continuous&&x===0))||![2800,4200].includes(fy))throw Error('剪扭題材料或載重超出範圍');
 const g=closedSection(p),section=layout??beamSection(h,cover,tieSize,[[(p.Mu<0?p.top:p.bottom)??4,mainSize]],0,p.Mu<0?'頂':'底');
 const d=section.d/10,bw=b/10,root=Math.sqrt(fc),area=bw*d;
 const Vc=.53*root*area,V=Vu*1000,T=Tu*1e5;
 const shear=V/area,torsion=T*g.ph/(1.7*g.Aoh**2);
 const demand=Math.hypot(shear,torsion),limit=phi*(Vc/area+2.12*root);
 // Do not return a permissible spacing for a section that fails the crushing limit.
 return {...g,bw,d,section,V,T,Vc,shear,torsion,demand,limit,ok:demand<=limit};
}

export function interactionRequirements(p,layout,redesign=false){
 const g=interactionSection(p,layout);
 if(!redesign&&p.Tu<g.threshold)throw Error('本組限須考慮扭力的區段，低於門檻應另採剪力設計');
 if(!g.ok)return {section:g,design:null};
 const {fy,fc}=p,{V,T,Vc,d,bw,Ao,ph,tie,Acp}=g;
 const Vs=Math.max(0,V/phi-Vc);
 const av=Vs/(fy*d),at=T/(phi*2*Ao*fy);
 const minRate=Math.max(.2*Math.sqrt(fc),3.5)*bw/fy;
 // For resized beams the exercise retains the full equilibrium torque and
 // separately reserves minimum shear steel for the chosen Vc expression.
 const legs=redesign?p.legs:2;
 const shearRate=redesign?Math.max(av,minRate):av;
 const rate=Math.max(shearRate+2*at,minRate);
 const high=Vs>1.06*Math.sqrt(fc)*bw*d;
 const shearMax=high?Math.min(d/4,30):Math.min(d/2,60);
 const crossMax=high?Math.min(d/2,30):Math.min(d,60);
 // Interior legs can carry shear only. Both the complete set and each
 // outer wall must have enough area per length.
 const totalMax=legs*tie.one/rate,wallMax=at>0?tie.one/at:Infinity;
 const quantityMax=Math.min(totalMax,wallMax),detailMax=Math.min(shearMax,g.sMax);
 const ceiling=Math.min(quantityMax,detailMax);
 const control=ceiling===quantityMax?'quantity':ceiling===shearMax?'shear':'torsion';
 // Largest whole cm allowed by the three bounds. Never round the raw limit up.
 const s=Math.floor(ceiling),supply=s>0?legs*tie.one/s:0;
 const al0=1.33*Math.sqrt(fc)*Acp/fy;
 const alMin=al0-Math.max(at,1.75*bw/fy)*ph;
 const al=Math.max(at*ph,alMin);
 return {section:g,design:{Vs,av,at,minRate,shearRate,rate,legs,totalMax,wallMax,high,shearMax,crossMax,quantityMax,detailMax,
  ceiling,control,s,supply,al0,alMin,al}};
}

export function designInteraction(p){
 const result=interactionRequirements(p),{section:g,design:m}=result;
 if(!m)return result;
 const {supply,av,at,s,al,rate,crossMax}=m,{tie,Ao,ph}=g,{fy,mainSize}=p;
 const provided=bars(6,mainSize);
 // Reserve the required two-leg shear area first. Only the remaining area
 // can be split between the two walls for resistance to torsion.
 const residual=(supply-av)/2;
 const capacity=phi*2*Ao*fy*Math.min(residual,provided.cm2/ph)/1e5;
 // Corner bars on the top and bottom faces, one intermediate bar on each side.
 const inset=(tie.diameter+provided.diameter)/10;
 const longitudinalPitch=Math.max(g.bo-inset,(g.ho-inset)/2);
 const minDiameter=Math.max(.95,.042*s);
 const valid=s>0&&supply>=rate&&residual>=at&&provided.cm2>=al&&
  g.bo<=crossMax&&longitudinalPitch<=30&&provided.diameter/10>=minDiameter&&capacity>=p.Tu;
 return {section:g,design:{...m,provided,residual,capacity,longitudinalPitch,minDiameter,valid}};
}
