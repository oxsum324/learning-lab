// Calculation models for nine of the parameter experiments. No drawing here.
import {STEEL_SECTIONS,beta1Code,rcPhi112} from '../mechanics-models.js?v=0.72.0';

const num=(v,fallback)=>Number(v??fallback),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const E_STEEL=2040,ES=2.04e6,G=981;
const range=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));

// Two axles crossing a simple span, read through the influence line of one section.
export function computeMovingLoad(p={}){
 const L=num(p.L,12),ratio=num(p.ratio,.4),P1=num(p.P1,8),P2=num(p.P2,16),s=num(p.s,4),shear=num(p.kind,0)>=1;
 const a=ratio*L,x=clamp(num(p.x,6),0,L+s),on=z=>z>=0&&z<=L;
 const eta=(z,left=false)=>!on(z)?0:shear?(z<a||left&&z===a?-z/L:1-z/L):z<=a?z*(L-a)/L:a*(L-z)/L;
 const effect=(z,left)=>P1*eta(z,left)+P2*eta(z-s,left);
 const axles=[{P:P1,x,eta:eta(x)},{P:P2,x:x-s,eta:eta(x-s)}].map(w=>({...w,on:on(w.x)}));
 const stops=[...new Set([...range(120,t=>t*(L+s)),a,a+s,s,L])].sort((u,v)=>u-v);
 const history=stops.flatMap(z=>shear&&(z===a||z===a+s)?[{x:z,v:effect(z,true)},{x:z,v:effect(z)}]:[{x:z,v:effect(z)}]);
 const most=history.reduce((m,h)=>h.v>m.v+1e-9?h:m),least=history.reduce((m,h)=>h.v<m.v-1e-9?h:m);
 const RB=axles.reduce((sum,w)=>sum+(w.on?w.P*w.x/L:0),0),RA=axles.reduce((sum,w)=>sum+(w.on?w.P*(1-w.x/L):0),0);
 const moment=z=>axles.reduce((sum,w)=>sum+(w.on?w.P*(z<=w.x?z*(L-w.x)/L:w.x*(L-z)/L):0),0);
 const bending=[...new Set([0,L,a,...axles.filter(w=>w.on).map(w=>w.x)])].sort((u,v)=>u-v).map(z=>({x:z,M:moment(z)}));
 // Largest moment anywhere: the critical axle and the resultant straddle midspan.
 const R=P1+P2,single=Math.max(P1,P2)*L/4,pair=[P2*s/R,P1*s/R].map((d,i)=>({M:R*(L/2-d/2)**2/L,at:i?L/2-d/2:L/2+d/2,ok:s<=L/2+d/2}));
 const best=pair.filter(c=>c.ok&&c.M>single).sort((u,v)=>v.M-u.M)[0]??{M:single,at:L/2};
 const value=effect(x),peak=Math.abs(least.v)>most.v?least:most,share=peak.v?value/peak.v:0;
 const zone=!axles.some(w=>w.on)?'off':share>.985?'peak':share>.75?'near':'normal',unit=shear?'tf':'tf·m',name=shear?'V':'M';
 return {L,a,ratio,P1,P2,s,shear,x,axles,eta,history,peak,most,least,value,share,RA,RB,bending,moment,absolute:best,unit,name,zone,
  zoneLabel:{off:'車輛已離開橋面',peak:'最不利位置：本截面達最大值',near:'接近最不利位置',normal:'車輛行進中'}[zone],
  modeNote:zone==='peak'
   ?`前軸走到 x＝${x.toFixed(2)} m，本截面 ${name}＝${value.toFixed(2)} ${unit}。這時有一個輪軸正好壓在影響線的尖點（截面 C）。`
   :`把每個輪重乘上它腳下的影響線縱距再相加，就是截面 C 此刻的 ${shear?'剪力':'彎矩'}：${value.toFixed(2)} ${unit}。最大值 ${peak.v.toFixed(2)} ${unit} 發生在前軸 x＝${peak.x.toFixed(2)} m。`};
}

// One-storey portal frame pushed sideways at the beam. gamma is beam to column stiffness.
export function computePortal(p={}){
 const gamma=num(p.gamma,1),fixed=num(p.base,1)>=1,H=num(p.H,60),h=num(p.h,4),L=6,EIc=30000,kc=EIc/h;
 const ratioAt=(g,fix)=>fix?(1+6*g)/(4+6*g):g/(2*(1+2*g));
 const rigid=24*EIc/h**3,ratio=ratioAt(gamma,fixed),K=rigid*ratio,delta=H/K,psi=delta/h;
 const theta=fixed?3*psi/(2+3*gamma):psi/(1+2*gamma);
 const Mbottom=fixed?2*kc*(3*psi-theta):0,Mtop=fixed?2*kc*(3*psi-2*theta):3*kc*(psi-theta),y0=h*Mbottom/(Mbottom+Mtop);
 const curve=fix=>range(80,t=>({x:.05+7.95*t,v:ratioAt(.05+7.95*t,fix)}));
 const zone=gamma<.4?'weak':gamma>4?'rigid':'mid';
 return {gamma,fixed,H,h,L,EIc,EIb:gamma*EIc*L/h,K,rigid,ratio,delta,psi,theta,Mbottom,Mtop,y0,axial:H*h/L-2*Mbottom/L,fixedCurve:curve(true),pinnedCurve:curve(false),zone,
  zoneLabel:{weak:'梁太柔：柱頂幾乎可自由轉動',mid:'梁柱共同抵抗側移',rigid:'梁很剛：接近剪力屋架'}[zone],
  modeNote:fixed
   ?`反曲點在柱底以上 ${y0.toFixed(2)} m（${(100*y0/h).toFixed(0)}% 柱高）。梁越剛，反曲點越接近柱中點，側移越小。`
   :`鉸接柱底沒有彎矩，全部由柱頂承擔 ${Mtop.toFixed(0)} kN·m。即使梁無限剛，側向勁度也只有固定端剪力屋架的 1/4。`};
}

// Moment and curvature of a rectangular beam, loaded from zero to concrete crushing.
export function computeMomentCurvature(p={}){
 const b=40,h=60,d=53.5,dp=6.5,As=num(p.As,25),Asp=num(p.Asp,5),fc=num(p.fc,280),fy=num(p.fy,4200),load=clamp(num(p.load,60),0,100);
 const fcp=.85*fc,e0=.002,ecu=.003,ey=fy/ES,Ec=12000*Math.sqrt(fc),fr=2*Math.sqrt(fc),Ig=b*h**3/12;
 const Mcr=fr*Ig/(h/2)/1e5,kcr=fr/Ec/(h/2);
 const steel=e=>clamp(ES*e,-fy,fy),block=e=>e<=0?0:e>=e0?fcp:fcp*(2*e/e0-(e/e0)**2);
 function at(k,c){
  const z0=e0/k,z=Math.min(c,z0),r=z/z0;
  const Cc=fcp*b*(z0*(r*r-r**3/3)+Math.max(0,c-z0)),Mc=fcp*b*(z0*z0*(2*r**3/3-r**4/4)+Math.max(0,c*c-z0*z0)/2);
  const es=k*(d-c),esp=k*(c-dp),T=As*steel(es),Cs=Asp*(steel(esp)-block(esp));
  return {k,c,Cc,Cs,T,es,esp,fs:steel(es),N:Cc+Cs-T,M:(Mc+Cs*(c-dp)+T*(d-c))/1e5,top:k*c};
 }
 // The neutral axis is where the forces balance.
 function solve(of){let lo=.2,hi=h;for(let i=0;i<50;i++){const c=(lo+hi)/2;if(at(of(c),c).N>0)hi=c;else lo=c;}const c=(lo+hi)/2;return at(of(c),c);}
 const ultimate=solve(c=>ecu/c),yields=ultimate.es>=ey,first=yields?solve(c=>ey/Math.max(.5,d-c)):null;
 const ku=ultimate.k,state=k=>{
  if(k<=kcr)return {k,M:Mcr*k/kcr,c:h/2,es:k*(d-h/2),esp:k*(h/2-dp),top:k*h/2,cracked:false};
  const s=solve(()=>k);return {...s,cracked:true,M:Math.max(s.M,Math.min(Mcr,ultimate.M)),plateau:s.M<Mcr};
 };
 const marks=[kcr,first?.k].filter(k=>k>0&&k<ku),curve=[{k:0,M:0},...[...new Set([...range(60,t=>ku*(.004+.996*t*t)),...marks])].sort((u,v)=>u-v).map(k=>{const s=state(k);return {k,M:s.M};})];
 const k=ku*load/100,current=k>0?state(k):{k:0,M:0,c:h/2,es:0,esp:0,top:0,cracked:false};
 // Code strength from the equivalent rectangular block.
 const b1=beta1Code(fc);let lo=.2,hi=h;
 const code=c=>{const a=b1*c,es=ecu*(d-c)/c,esp=ecu*(c-dp)/c,Cs=Asp*(steel(esp)-(a>=dp?fcp:0));return {a,c,es,N:fcp*b*a+Cs-As*steel(es),M:(fcp*b*a*(d-a/2)+Cs*(d-dp))/1e5};};
 for(let i=0;i<50;i++){const c=(lo+hi)/2;if(code(c).N>0)hi=c;else lo=c;}
 const nominal=code((lo+hi)/2),{phi,zone:control,zoneLabel:controlLabel}=rcPhi112(nominal.es,ey);
 const brittle=nominal.M<Mcr,stage=!current.cracked?'uncracked':load>=99.5?'crushed':first&&k>=first.k?'yielded':'cracked';
 const zone=brittle&&current.cracked||stage==='crushed'?'danger':stage==='yielded'?'warn':stage==='cracked'?'info':'safe';
 return {b,h,d,dp,As,Asp,fc,fy,ey,ecu,load,Mcr,kcr,first,ultimate,yields,curve,current,nominal,phi,control,controlLabel,ductility:first?ku/first.k:null,ku,brittle,stage,zone,b1,
  zoneLabel:{uncracked:'未開裂：全斷面有效',cracked:'已開裂：鋼筋仍在彈性範圍',yielded:'鋼筋降伏：曲率快速增加',crushed:'混凝土壓碎（εcu＝0.003）'}[stage],
  modeNote:brittle?`配筋太少，Mn＝${nominal.M.toFixed(1)} tf·m 小於開裂彎矩 ${Mcr.toFixed(1)} tf·m，一開裂就可能破壞。`
   :!yields?'鋼筋太多，混凝土壓碎時拉筋還沒降伏，曲線沒有平台，破壞前沒有預警。'
   :`鋼筋降伏後彎矩只增加一點，曲率卻可達降伏時的 ${(ku/first.k).toFixed(1)} 倍。這段平台就是延展性。`};
}

export const COLUMN_ENDS={
 pinned:{name:'兩端鉸接',theory:1,design:1,shape:t=>Math.sin(Math.PI*t),inflections:[0,1]},
 propped:{name:'一端固定、一端鉸接',theory:.7,design:.8,shape:t=>{const m=4.493409458;return (m*(1-Math.cos(m*t))-(m*t-Math.sin(m*t)))/6.2832;},inflections:[.3008,1]},
 fixed:{name:'兩端固定',theory:.5,design:.65,shape:t=>(1-Math.cos(2*Math.PI*t))/2,inflections:[.25,.75]},
 cantilever:{name:'下端固定、上端自由',theory:2,design:2.1,shape:t=>1-Math.cos(Math.PI*t/2),inflections:[0,1]}
};
export function computeSteelColumn(p={}){
 const secKey=STEEL_SECTIONS[p.section]?p.section:'H400x200',end=COLUMN_ENDS[p.end]?p.end:'pinned',sec=STEEL_SECTIONS[secKey],ends=COLUMN_ENDS[end];
 const L=num(p.L,5),Fy=num(p.Fy,2.5),K=ends.design,slender=K*L*100/sec.ry,toLambda=v=>v/Math.PI*Math.sqrt(Fy/E_STEEL);
 const stress=v=>{const l=toLambda(v);return l<=1.5?Fy*Math.exp(-.419*l*l):.877*Fy/(l*l);},euler=v=>Math.PI**2*E_STEEL/(v*v);
 const lambda=toLambda(slender),Fcr=stress(slender),Fe=euler(slender),limit=1.5*Math.PI*Math.sqrt(E_STEEL/Fy),Pn=Fcr*sec.A,maxX=Math.max(250,Math.ceil(slender/50)*50);
 const zone=slender>200?'over':lambda>1.5?'elastic':lambda>.5?'inelastic':'stocky';
 return {secKey,sec,end,ends,L,Fy,K,slender,lambda,Fcr,Fe,limit,Pn,phiPn:.85*Pn,maxX,zone,curve:range(100,t=>({x:1+(maxX-1)*t,v:stress(1+(maxX-1)*t)})),euler:range(100,t=>1+(maxX-1)*t).filter(x=>euler(x)<=1.35*Fy).map(x=>({x,v:euler(x)})),
  zoneLabel:{over:'KL/r 超過 200，過於細長',elastic:'彈性挫屈（λc ＞ 1.5）',inelastic:'非彈性挫屈（λc ≤ 1.5）',stocky:'短柱：接近全斷面降伏'}[zone],
  modeNote:zone==='elastic'||zone==='over'
   ?'彈性挫屈段的強度只看 E 和 KL/r，換高強度鋼材沒有幫助。縮短有效長度或加大 r 才有效。'
   :`有效長度 KL＝${(K*L).toFixed(2)} m，λc＝${lambda.toFixed(3)}，臨界應力是降伏應力的 ${(100*Fcr/Fy).toFixed(0)}%。殘餘應力和初始彎曲使實際強度低於 Euler 曲線。`};
}

// Eccentric shear on a bolt group, elastic vector method.
export function computeBoltGroup(p={}){
 const P=num(p.P,20),e=num(p.e,15),rows=num(p.rows,3),pitch=num(p.pitch,8),gage=num(p.gage,10),cap=num(p.cap,10);
 const bolts=[];for(let i=0;i<rows;i++)for(const side of [-1,1])bolts.push({x:side*gage/2,y:(rows-1)*pitch/2-i*pitch});
 const n=bolts.length,J=bolts.reduce((s,q)=>s+q.x**2+q.y**2,0);
 const worst=ecc=>Math.max(...bolts.map(q=>Math.hypot(P*ecc*q.y/J,P/n+P*ecc*q.x/J)));
 for(const q of bolts)Object.assign(q,{direct:P/n,tx:P*e*q.y/J,ty:-P*e*q.x/J},{fx:P*e*q.y/J,fy:-P/n-P*e*q.x/J},{r:Math.hypot(q.x,q.y)});
 for(const q of bolts)q.R=Math.hypot(q.fx,q.fy);
 const Rmax=Math.max(...bolts.map(q=>q.R)),use=Rmax/cap,maxE=40,zone=use>1?'over':use>.85?'near':'ok';
 return {P,e,rows,pitch,gage,cap,bolts,n,J,M:P*e,direct:P/n,Rmax,use,allow:P/use,center:e>0?-J/(n*e):-Infinity,maxE,curve:range(60,t=>({x:maxE*t,v:worst(maxE*t)})),zone,
  zoneLabel:{over:'最外側螺栓超過設計強度',near:'接近設計強度',ok:'強度足夠'}[zone],
  modeNote:e===0?`載重通過群心，${n} 支螺栓平均分攤，每支 ${(P/n).toFixed(2)} tf。`
   :`右側角落的螺栓最吃力：直接剪力和扭轉剪力同方向，合力 ${Rmax.toFixed(2)} tf，是平均值的 ${(Rmax*n/P).toFixed(1)} 倍。`};
}

export function computeFreeVibration(p={}){
 const zeta=num(p.zeta,5)/100,T=num(p.T,1),u0=num(p.u0,4),v0=num(p.v0,0),w=2*Math.PI/T,under=zeta<1,wd=under?w*Math.sqrt(1-zeta*zeta):0,end=8*T;
 function at(t){
  if(under)return Math.exp(-zeta*w*t)*(u0*Math.cos(wd*t)+(v0+zeta*w*u0)/wd*Math.sin(wd*t));
  if(zeta===1)return (u0+(v0+w*u0)*t)*Math.exp(-w*t);
  const q=w*Math.sqrt(zeta*zeta-1),s1=-zeta*w+q,s2=-zeta*w-q,A=(v0-s2*u0)/(s1-s2);return A*Math.exp(s1*t)+(u0-A)*Math.exp(s2*t);
 }
 const amp=under?Math.hypot(u0,(v0+zeta*w*u0)/wd):Math.max(Math.abs(u0),...range(200,t=>Math.abs(at(end*t)))),curve=range(480,t=>({x:end*t,v:at(end*t)}));
 const TD=under?2*Math.PI/wd:null,delta=under?2*Math.PI*zeta/Math.sqrt(1-zeta*zeta):null,peaks=[];
 if(under){const first=Math.atan2(v0,(zeta*w*v0+w*w*u0)/wd)/wd,start=first<-1e-9?first+TD:Math.max(0,first);for(let i=0,t=start;t<=end&&i<9;i++,t+=TD)if(at(t)>0)peaks.push({t,u:at(t)});}
 const zone=zeta===0?'none':zeta<.1?'light':under?'heavy':zeta===1?'critical':'over';
 return {zeta,T,u0,v0,w,wd,TD,delta,amp,end,at,curve,peaks,envelope:under?range(80,t=>({x:end*t,v:amp*Math.exp(-zeta*w*end*t)})):null,half:delta?Math.LN2/delta:null,zone,
  zoneLabel:{none:'無阻尼：振幅不變',light:'低阻尼：緩慢衰減',heavy:'高阻尼：很快停下',critical:'臨界阻尼：剛好不來回',over:'過阻尼：慢慢回到原位'}[zone],
  modeNote:zeta===0?'沒有阻尼時動能與彈性能不斷互換，振幅永遠不變。'
   :under?`每過一個週期，峰值乘上 e^(−δ)＝${Math.exp(-delta).toFixed(3)}。量兩個峰值就能反推阻尼比，這就是對數遞減法。`
   :`阻尼比 ${(100*zeta).toFixed(0)}% 已不會來回擺動。過阻尼反而比臨界阻尼更慢回到原位。`};
}

// Two-storey shear building. Mode shapes are scaled to 1 at the roof.
export function computeTwoStorey(p={}){
 const rk=num(p.rk,1),rm=num(p.rm,1),W1=num(p.W1,100),k1=num(p.k1,100),mode=Math.round(num(p.mode,1)),m1=W1/G,m2=rm*m1,w0=Math.sqrt(k1/m1);
 const roots=r=>{const a=rm,b=-(r+rm*(1+r)),q=Math.sqrt(b*b-4*a*r);return [(-b-q)/(2*a),(-b+q)/(2*a)];};
 const modes=roots(rk).map(l=>{
  const low=rk/(1+rk-l),shape=[low,1],Ln=m1*low+m2,Mn=m1*low*low+m2;
  return {lambda:l,w:w0*Math.sqrt(l),T:2*Math.PI/(w0*Math.sqrt(l)),shape,gamma:Ln/Mn,mass:Ln*Ln/Mn/(m1+m2)};
 });
 const at=t=>[0,1].map(i=>modes.reduce((s,n,j)=>mode===3||mode===j+1?s+(mode===3?n.gamma:1)*n.shape[i]*Math.cos(n.w*t):s,0));
 const curve=j=>range(80,t=>({x:.1+2.9*t,v:Math.sqrt(roots(.1+2.9*t)[j])})),whip=modes[0].shape[1]/Math.max(1e-6,modes[0].shape[0]);
 const zone=whip>3?'whip':modes[1].T/modes[0].T>.75?'close':'normal';
 return {rk,rm,W1,k1,m1,m2,k2:rk*k1,w0,mode,modes,at,first:curve(0),second:curve(1),whip,zone,
  zoneLabel:{whip:'上層太軟：頂部甩動明顯',close:'兩個週期接近：不宜用 SRSS',normal:'週期分離良好'}[zone],
  modeNote:mode===3?'兩層同時推移 1 單位後放開。看起來雜亂的運動，其實只是兩個振態各自以固定頻率擺動後相加。'
   :mode===2?'第二振態的兩層反向擺動，中間有一個不動的節點。週期短，有效質量也少。'
   :`第一振態兩層同向擺動，屋頂位移是一樓的 ${whip.toFixed(2)} 倍，有效質量占 ${(100*modes[0].mass).toFixed(1)}%。`};
}

// Terzaghi one-dimensional consolidation.
export function consolidationAt(Z,Tv){
 if(Tv<=0)return Z<=0?0:1;
 let u=0;for(let m=0;m<200;m++){const M=Math.PI*(2*m+1)/2,e=Math.exp(-M*M*Tv);u+=2/M*Math.sin(M*Z)*e;if(e<1e-9)break;}
 return clamp(u,0,1);
}
export function consolidationDegree(Tv){
 if(Tv<=0)return 0;if(Tv<.01)return Math.sqrt(4*Tv/Math.PI);
 let s=0;for(let m=0;m<200;m++){const M=Math.PI*(2*m+1)/2,e=Math.exp(-M*M*Tv);s+=2/(M*M)*e;if(e<1e-10)break;}
 return 1-s;
}
export function computeConsolidation(p={}){
 const H=num(p.H,6),cv=num(p.cv,2),q=num(p.q,10),mv=num(p.mv,.004),two=num(p.drain,2)>=2,Hd=two?H/2:H,span=1.2*Hd*Hd/cv,t=clamp(num(p.t,span*.2),0,span);
 const Tv=cv*t/(Hd*Hd),U=consolidationDegree(Tv),at=(z,T=Tv)=>q*consolidationAt((two&&z>H/2?H-z:z)/Hd,T);
 const profile=T=>range(60,k=>({z:H*k,u:at(H*k,T)})),S=mv*q*H*100,year=T=>T*Hd*Hd/cv;
 return {H,cv,q,mv,two,Hd,t,span,Tv,U,at,profile:profile(Tv),ghosts:[.02,.08,.2,.45,.85].map(T=>({T,points:profile(T)})),final:S,settled:S*U,t50:year(.197),t90:year(.848),
  curve:range(70,k=>({x:span*k,v:S*consolidationDegree(1.2*k)})),middle:at(two?H/2:H),zone:U<.5?'early':U<.9?'mid':'late',
  zoneLabel:U<.5?'壓密初期：水承擔大部分載重':U<.9?'壓密中：載重逐漸轉給土粒':'壓密完成 90% 以上',
  modeNote:`加載瞬間 ${q} tf/m² 全由孔隙水承擔。排到現在 U＝${(100*U).toFixed(0)}%，沉陷 ${(S*U).toFixed(1)} cm。${two?'雙向排水的最長路徑只有層厚一半，比單向快 4 倍。':'單向排水的最長路徑等於全層厚，時間是雙向的 4 倍。'}`};
}

// Triaxial compression. A = 0 is drained; A > 0 builds pore pressure as it is loaded.
export function computeMohr(p={}){
 const s3=num(p.s3,10),phi=num(p.phi,30),c=num(p.c,0),A=num(p.A,0),load=clamp(num(p.load,60),0,100)/100,r=phi*Math.PI/180;
 const Kp=Math.tan(Math.PI/4+r/2)**2,qf=(s3*(Kp-1)+2*c*Math.sqrt(Kp))/(1+A*(Kp-1)),state=k=>{
  const q=k*qf,u=A*q,low=s3-u,high=low+q;return {q,u,s1:s3+q,low,high,center:(low+high)/2,radius:q/2};
 };
 const now=state(load),fail=state(1),angle=45+phi/2,sigma=now.center-now.radius*Math.sin(r),tau=now.radius*Math.cos(r),strength=c+sigma*Math.tan(r);
 const use=strength>0?tau/strength:0,zone=load>=.995?'fail':load>.8?'near':'ok';
 return {s3,phi,c,A,load,Kp,qf,now,fail,angle,sigma,tau,strength,use,maxX:Math.max(fail.s1,fail.high)*1.08,zone,
  zoneLabel:{fail:'破壞：圓與破壞包絡線相切',near:'接近破壞',ok:'穩定：圓在包絡線下方'}[zone],
  modeNote:A>0?`不排水加載時孔隙水壓 u＝${now.u.toFixed(2)} tf/m²，有效應力圓整個向左移，更早碰到包絡線。圓的大小不變，因為水不能承受剪力。`
   :`排水試驗沒有孔隙水壓，總應力圓等於有效應力圓。破壞面與最大主應力面夾 45°＋φ′/2＝${angle.toFixed(1)}°，不是剪應力最大的 45°。`};
}
