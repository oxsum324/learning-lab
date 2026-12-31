// Pure structural engineering physics models for the interactive parameter laboratory.
// All units follow Taiwan structural practice (kgf/cm², tf, tf·m, cm, m, kN, kN·m, rad/s).

const ES_RC=2.04e6; // kgf/cm²
const E_STEEL=2040; // tf/cm²

export function beta1Code(fc){
 if(fc<=280)return 0.85;
 return Math.max(0.65,0.85-0.05*(fc-280)/70);
}

export function rcPhi112(et,ety,spiral=false){
 const phiC=spiral?0.75:0.65;
 const etTension=ety+0.003;
 if(et<=ety)return {phi:phiC,zone:'compression',zoneLabel:'壓力控制區'};
 if(et>=etTension)return {phi:0.9,zone:'tension',zoneLabel:'拉力控制區'};
 const ratio=(et-ety)/(etTension-ety);
 return {phi:phiC+(0.9-phiC)*ratio,zone:'transition',zoneLabel:'過渡控制區'};
}

// 1. RC Rectangular Column P-M Interaction (Taiwan 112 Code / ACI 318-19)
export function computeRcPm(p={}){
 const b=Number(p.b??40),h=Number(p.h??50),fc=Number(p.fc??280),fy=Number(p.fy??4200);
 const rhoPct=Number(p.rho??2.0),spiral=Boolean(p.spiral??false);
 const cover=6.5,d=Math.max(h-cover,h*0.75),dp=Math.min(cover,h*0.25);
 const Ag=b*h,Ast=(rhoPct/100)*Ag,As=Ast/2,Asp=Ast/2;
 const b1=beta1Code(fc),ety=fy/ES_RC,etLimit=ety+0.003;
 const phiC=spiral?0.75:0.65,alphaMax=spiral?0.85:0.80;
 const ec112=12000*Math.sqrt(fc),ec100=15000*Math.sqrt(fc);

 const P0=(0.85*fc*(Ag-Ast)+fy*Ast)/1000; // tf
 const PnMax=alphaMax*P0;
 const phiPnMax=phiC*PnMax;

 function evalAtC(cVal){
  const a=Math.min(b1*cVal,h);
  const epsT=0.003*(d-cVal)/cVal;
  const epsSp=0.003*(cVal-dp)/cVal;
  const fs=Math.max(-fy,Math.min(fy,epsT*ES_RC)); // positive = tension
  const fsp=Math.max(-fy,Math.min(fy,epsSp*ES_RC)); // positive = compression
  const Cc=0.85*fc*b*a; // kgf
  const Cs=Asp*(fsp-(a>=dp?0.85*fc:0)); // kgf
  const T=As*fs; // kgf
  const Pn=(Cc+Cs-T)/1000; // tf
  const Mn=(Cc*(h/2-a/2)+Cs*(h/2-dp)+T*(d-h/2))/1e5; // tf·m
  const {phi,zone,zoneLabel}=rcPhi112(epsT,ety,spiral);
  const phiPnRaw=phi*Pn;
  const phiPn=Math.min(phiPnMax,phiPnRaw);
  const phiMn=phi*Math.max(0,Mn);
  const capped=phiPnRaw>phiPnMax;
  return {c:cVal,a,epsT,epsSp,fs,fsp,Pn,Mn:Math.max(0,Mn),phi,zone,zoneLabel,phiPn,phiMn,capped};
 }

 const cBal=(0.003/(0.003+ety))*d;
 const cTension=(0.003/(0.003+etLimit))*d;
 const balanced=evalAtC(cBal);
 const tensionBoundary=evalAtC(cTension);
 const cOp=Math.max(0.12*d,Math.min(1.45*h,Number(p.c??cBal)));
 const current=evalAtC(cOp);
 const eCm=current.Pn>0.5?(current.Mn*100)/current.Pn:Infinity;

 const curve=[];
 curve.push({c:Infinity,Pn:P0,Mn:0,phiPn:phiPnMax,phiMn:0,zone:'compression'});
 const samples=64;
 for(let i=0;i<=samples;i++){
  const t=i/samples;
  const cVal=h*1.45*Math.pow((0.10*d)/(h*1.45),t);
  curve.push(evalAtC(cVal));
 }
 const pureTensionPn=-(fy*Ast)/1000;
 curve.push({c:0,Pn:pureTensionPn,Mn:0,phiPn:0.9*pureTensionPn,phiMn:0,zone:'tension'});

 const modeNote=current.capped
  ?`軸力到達上限（${spiral?'螺箍筋 0.85 P₀':'橫箍筋 0.80 P₀'}），設計軸力最多取 φPn,max＝${phiPnMax.toFixed(1)} tf，所以曲線頂端是平的。`
  :current.zone==='compression'
   ?`εt＝${current.epsT.toFixed(5)}，沒有超過降伏應變 ${ety.toFixed(5)}。混凝土壓碎時拉力筋還沒降伏，破壞前沒有預警，φ 取 ${phiC.toFixed(2)}。`
   :current.zone==='transition'
    ?`εt＝${current.epsT.toFixed(5)}，在 εty＝${ety.toFixed(5)} 與 εty＋0.003＝${etLimit.toFixed(5)} 之間，φ 用線性內插，得 ${current.phi.toFixed(3)}。`
    :`εt＝${current.epsT.toFixed(5)}，已達 εty＋0.003＝${etLimit.toFixed(5)}。拉力筋充分降伏，破壞前有明顯變形，φ 取 0.90。`;

 return {
  b,h,d,dp,fc,fy,rhoPct,spiral,Ag,Ast,b1,ety,etLimit,phiC,alphaMax,ec112,ec100,
  P0,PnMax,phiPnMax,cBal,cTension,balanced,tensionBoundary,current,eCm,curve,modeNote
 };
}

// 2. RC Slender Column P-δ Moment Magnification (112 vs 100 Code Ec Impact)
export function computeRcSlender(p={}){
 const h=Number(p.h??40),klu=Number(p.klu??480),fc=Number(p.fc??280);
 const betaDns=Number(p.betaDns??0.6),mRatio=Number(p.mRatio??-0.6); // 112 sign: single curvature is negative
 const codeYear=Number(p.codeYear??112);
 const Ig=Math.pow(h,4)/12; // cm^4
 const r=0.3*h;
 const slenderness=klu/r;
 const limit=Math.min(40,34+12*mRatio);
 const isSlender=slenderness>limit;
 const Cm=0.6-0.4*mRatio;

 function calcCode(year){
  const coeff=year===112?12000:15000;
  const Ec=coeff*Math.sqrt(fc); // kgf/cm²
  const EIeff=(0.4*Ec*Ig)/(1+betaDns); // kgf·cm²
  const Pc=(Math.PI*Math.PI*EIeff)/(klu*klu)/1000; // tf
  const pCap=0.75*Pc;
  return {coeff,Ec,EIeff,Pc,pCap};
 }
 const c112=calcCode(112),c100=calcCode(100);
 const active=codeYear===112?c112:c100;
 const PuMaxPlot=active.pCap*0.92;
 const Pu=Math.max(10,Math.min(active.pCap*0.94,Number(p.Pu??180)));

 const deltaAt=(sys,puVal)=>{
  if(puVal>=sys.pCap)return Infinity;
  const raw=Cm/(1-puVal/sys.pCap);
  return Math.max(1.0,raw);
 };
 const deltaActive=isSlender?deltaAt(active,Pu):1.0;
 const delta112=isSlender?deltaAt(c112,Pu):1.0;
 const delta100=isSlender?deltaAt(c100,Pu):1.0;
 const utilization=Pu/active.pCap;
 const unstable=Pu>=active.pCap*0.98;
 const diffPct=Number.isFinite(delta112)&&Number.isFinite(delta100)?((delta112-delta100)/delta100)*100:Infinity;

 const curve112=[],curve100=[];
 const maxX=Math.max(c100.pCap*0.92,Pu*1.05);
 for(let i=0;i<=50;i++){
  const x=(maxX*i)/50;
  if(x<c112.pCap*0.94)curve112.push({Pu:x,delta:deltaAt(c112,x)});
  if(x<c100.pCap*0.94)curve100.push({Pu:x,delta:deltaAt(c100,x)});
 }

 const zone=!isSlender?'short':utilization>=0.75?'critical':deltaActive>1.0?'magnified':'floor';
 const zoneLabel=!isSlender?'短柱：可忽略長細效應':utilization>=0.75?'軸力接近 0.75Pc，彎矩急速放大':deltaActive>1.0?'長細柱：須放大彎矩':'長細柱：放大係數取下限 1.0';
 const modeNote=!isSlender
  ?`細長比 klu/r＝${slenderness.toFixed(1)}，沒有超過門檻 ${limit.toFixed(1)}，可忽略二階效應，δ＝1.00。`
  :`細長比 ${slenderness.toFixed(1)} 超過門檻 ${limit.toFixed(1)}。112 年規範的 Ec 比 100 年低 20%，Pc 由 ${c100.Pc.toFixed(1)} 降為 ${c112.Pc.toFixed(1)} tf，同樣的軸力下 δ ${Number.isFinite(diffPct)?`增加 ${diffPct.toFixed(1)}%`:'已無法計算（軸力超過 0.75Pc）'}。`;

 return {
  h,klu,fc,betaDns,mRatio,codeYear,Ig,r,slenderness,limit,isSlender,Cm,Pu,PuMaxPlot,
  c112,c100,active,deltaActive,delta112,delta100,utilization,unstable,diffPct,
  curve112,curve100,zone,zoneLabel,modeNote
 };
}

// 3. Steel H-Beam Lateral-Torsional Buckling (AISC 360 / Taiwan Steel LRFD)
export const STEEL_SECTIONS={
 'H400x200':{name:'H 400×200×8×13',A:84.1,Zx:1330,Sx:1190,ry:4.54,rts:5.30,J:38.2,h0:38.7},
 'H500x200':{name:'H 500×200×10×16',A:114.2,Zx:2200,Sx:1910,ry:4.33,rts:5.15,J:71.1,h0:48.4},
 'H600x300':{name:'H 600×300×12×20',A:187.2,Zx:4421,Sx:3951,ry:6.94,rts:8.13,J:193.4,h0:58.0}
};

export function computeSteelLtb(p={}){
 const secKey=STEEL_SECTIONS[p.section]?p.section:'H500x200';
 const sec=STEEL_SECTIONS[secKey];
 const Fy=Number(p.Fy??3.5); // tf/cm²
 const Cb=Number(p.Cb??1.0);
 const Lb=Number(p.Lb??450); // cm
 const {Zx,Sx,ry,rts,J,h0}=sec;

 const Mp=(Fy*Zx)/100; // tf·m
 const Mr=(0.7*Fy*Sx)/100; // tf·m
 const Lp=1.76*ry*Math.sqrt(E_STEEL/Fy); // cm
 const term=J/(Sx*h0);
 const Lr=1.95*rts*(E_STEEL/(0.7*Fy))*Math.sqrt(term+Math.sqrt(term*term+6.76*Math.pow(0.7*Fy/E_STEEL,2)));

 function evalAtLb(lbVal,cbVal){
  if(lbVal<=Lp)return {Mn:Mp,zone:'plastic',zoneLabel:'塑性區：不會側扭挫屈',cappedByMp:true};
  if(lbVal<=Lr){
   const raw=cbVal*(Mp-(Mp-Mr)*((lbVal-Lp)/(Lr-Lp)));
   const cappedByMp=raw>=Mp;
   return {Mn:Math.min(Mp,raw),zone:'inelastic',zoneLabel:cappedByMp?'非彈性區：乘 Cb 後達 Mp 上限':'非彈性側扭挫屈',cappedByMp};
  }
  const sl=lbVal/rts;
  const Fcr=(cbVal*Math.PI*Math.PI*E_STEEL)/(sl*sl)*Math.sqrt(1+0.078*term*sl*sl);
  const raw=(Fcr*Sx)/100;
  const cappedByMp=raw>=Mp;
  return {Mn:Math.min(Mp,raw),zone:'elastic',zoneLabel:cappedByMp?'彈性區：乘 Cb 後達 Mp 上限':'彈性側扭挫屈',cappedByMp};
 }

 const current=evalAtLb(Lb,Cb);
 const baseline=evalAtLb(Lb,1.0);
 const phiMn=0.9*current.Mn;
 const maxLb=Math.max(1200,Math.ceil(Lr*1.5/100)*100);
 const curveCb=[],curveBase=[];
 for(let i=0;i<=60;i++){
  const x=(maxLb*i)/60;
  curveCb.push({Lb:x,Mn:evalAtLb(Math.max(1,x),Cb).Mn});
  curveBase.push({Lb:x,Mn:evalAtLb(Math.max(1,x),1.0).Mn});
 }

 const modeNote=current.zone==='plastic'
  ?`側撐間距 Lb＝${Lb.toFixed(0)} cm，沒有超過 Lp＝${Lp.toFixed(0)} cm，斷面可達到全塑性彎矩 Mp＝${Mp.toFixed(1)} tf·m。`
  :current.zone==='inelastic'
   ?`Lb 在 Lp＝${Lp.toFixed(0)} cm 與 Lr＝${Lr.toFixed(0)} cm 之間，挫屈前翼板已部分降伏。Cb＝${Cb.toFixed(2)} 使 Mn 由 ${baseline.Mn.toFixed(1)} 變為 ${current.Mn.toFixed(1)} tf·m，但不能超過 Mp。`
   :`Lb＝${Lb.toFixed(0)} cm 超過 Lr＝${Lr.toFixed(0)} cm，還沒降伏就側扭挫屈，換高強度鋼材沒有幫助。增設側撐、縮短 Lb 才有效。`;

 return {
  secKey,sec,Fy,Cb,Lb,Mp,Mr,Lp,Lr,maxLb,current,baseline,phiMn,curveCb,curveBase,modeNote
 };
}

// 4. Two-Span Continuous Beam with Stiffness Ratio & Center Settlement
export function computeContinuousBeam(p={}){
 const L=Number(p.L??6.0); // m per span
 const q1=Number(p.q1??20.0); // kN/m left span
 const q2=Number(p.q2??20.0); // kN/m right span
 const ratio=Number(p.stiffnessRatio??1.0); // I2 / I1
 const deltaMm=Number(p.settlement??0.0); // mm downward at center support B
 const EI1=60000; // kN·m² typical cracked RC girder flexural rigidity (≈0.35 EcIg)
 const EI2=EI1*ratio;
 const delta=deltaMm/1000; // m

 // Slope-deflection with hinged outer ends A & C:
 // M_BA = (3*EI1/L)*(thetaB - delta/L) + q1*L^2/8
 // M_BC = (3*EI2/L)*(thetaB + delta/L) - q2*L^2/8
 // Equilibrium M_BA + M_BC = 0
 const k1=(3*EI1)/L,k2=(3*EI2)/L;
 const fem1=(q1*L*L)/8,fem2=(q2*L*L)/8;
 const thetaB=((k1-k2)*(delta/L)+(fem2-fem1))/(k1+k2);
 const Mba=k1*(thetaB-delta/L)+fem1; // clockwise on member end B-A; sagging M(L) = -Mba
 const Mb=-Mba; // Engineering bending moment at B: negative = hogging (tension on top)

 // Reactions (upward positive):
 // Left span AB: sum M_B = 0 -> RA*L - q1*L^2/2 - Mb = 0 -> RA = q1*L/2 + Mb/L
 const RA=(q1*L)/2+Mb/L;
 const VbLeft=RA-q1*L;
 // Right span BC: sum M_B = 0 -> -RC*L + q2*L^2/2 - Mb = 0 -> RC = q2*L/2 + Mb/L
 const RC=(q2*L)/2+Mb/L;
 const VbRight=q2*L-RC;
 const RB=VbRight-VbLeft;

 // Deflection in mm, downward positive, by integrating M/EI from each outer end
 const side=(R,q,EI)=>{const f=x=>(R*x**3/6-q*x**4/24)/EI,C=(delta+f(L))/L;return x=>1000*(C*x-f(x));};
 const leftSide=side(RA,q1,EI1),rightSide=side(RC,q2,EI2),deflection=x=>x<=L?leftSide(x):rightSide(2*L-x);

 // Max positive moments on each span
 const x1Peak=q1>0?Math.max(0,Math.min(L,RA/q1)):L/2;
 const M1Max=RA*x1Peak-0.5*q1*x1Peak*x1Peak;
 const x2FromC=q2>0?Math.max(0,Math.min(L,RC/q2)):L/2;
 const M2Max=RC*x2FromC-0.5*q2*x2FromC*x2FromC;

 const stations=[];
 const n=40;
 for(let i=0;i<=n;i++){
  const x=(L*i)/n;
  stations.push({x,V:RA-q1*x,M:RA*x-0.5*q1*x*x});
 }
 for(let i=0;i<=n;i++){
  const xr=(L*i)/n;
  stations.push({x:L+xr,V:VbRight-q2*xr,M:Mb+VbRight*xr-0.5*q2*xr*xr});
 }

 const reversed=Mb>0;
 const uplift=RA<0||RC<0;
 const zone=reversed?'reversed':uplift?'uplift':'normal';
 const zoneLabel=reversed?'中支承彎矩反轉：底部受拉':uplift?'端支承反力向下：梁端會上揚':'中支承為負彎矩';
 const modeNote=reversed
  ?`中支承沉陷 ${deltaMm.toFixed(0)} mm，B 點彎矩由負轉正，MB＝＋${Mb.toFixed(1)} kN·m。原本上緣受拉的位置變成下緣受拉。`
  :uplift
   ?`兩跨載重差太多，載重小的那一端反力變成 ${Math.min(RA,RC).toFixed(1).replace('-','−')} kN，支承必須能向下拉住梁端。`
   :`中支承彎矩 MB＝${Mb.toFixed(1).replace('-','−')} kN·m，上緣受拉。左跨最大正彎矩 ${M1Max.toFixed(1)}、右跨 ${M2Max.toFixed(1)} kN·m，出現在剪力為零的位置。`;

 return {
  L,q1,q2,ratio,deltaMm,EI1,EI2,thetaB,Mb,RA,RB,RC,VbLeft,VbRight,M1Max,M2Max,
  stations,deflection,reversed,uplift,zone,zoneLabel,modeNote
 };
}

// 5. SDOF Harmonic Dynamic Amplification Rd & Base Isolation Transmissibility TR
export function harmonicAt(rv,zv){
 const den=Math.sqrt(Math.pow(1-rv*rv,2)+Math.pow(2*zv*rv,2));
 return {r:rv,Rd:1/den,TR:Math.sqrt(1+Math.pow(2*zv*rv,2))/den,phaseDeg:(Math.atan2(2*zv*rv,1-rv*rv)*180)/Math.PI};
}
export function computeSdfResonance(p={}){
 const zetaPct=Number(p.zeta??5.0); // %
 const zeta=Math.max(0.005,Math.min(0.5,zetaPct/100));
 const r=Math.max(0.05,Math.min(3.5,Number(p.r??1.0)));

 const current=harmonicAt(r,zeta);
 const peakRd=1/(2*zeta);
 const rIso=Math.SQRT2;
 const curve=[];
 for(let i=0;i<=80;i++){
  const rv=0.05+(3.45*i)/80;
  curve.push(harmonicAt(rv,zeta));
 }

 const zone=r<0.7?'stiffness':r<=rIso?'resonance':'isolation';
 const zoneLabel=zone==='stiffness'
  ?'勁度控制：r ＜ 0.7'
  :zone==='resonance'
   ?'放大區：TR ≥ 1'
   :'隔震有效：r ＞ √2';
 const modeNote=zone==='isolation'
  ?`頻率比 r＝${r.toFixed(2)}，大於 √2，傳到上部的反應只剩 ${(current.TR*100).toFixed(1)}%。在這一區提高阻尼，TR 反而會上升。`
  :zone==='resonance'
   ?`上部反應是地盤的 ${current.TR.toFixed(2)} 倍，這時隔震墊會放大反應。r＝1 時 Rd＝1/(2ζ)＝${peakRd.toFixed(1)} 倍。`
   :`外力頻率遠低於自然頻率，r＝${r.toFixed(2)}，結構幾乎跟著地盤一起動，反應由勁度 k 控制，相位角只有 ${current.phaseDeg.toFixed(1)}°。`;

 return {zetaPct,zeta,r,current,peakRd,rIso,curve,zone,zoneLabel,modeNote};
}

// 6. Rankine Retaining Wall Active Earth Pressure & Groundwater Table
export function computeRankineWall(p={}){
 const H=Number(p.H??6.0); // m
 const phiDeg=Number(p.phi??30.0); // degrees
 const c=Number(p.c??0.0); // tf/m²
 const zw=Math.max(0,Math.min(H,Number(p.zw??3.0))); // m depth from top
 const q=Number(p.q??1.0); // tf/m² surcharge
 const gamma=1.8,gammaSat=2.0,gammaW=1.0,gammaSub=gammaSat-gammaW;

 const phiRad=(phiDeg*Math.PI)/180;
 const Ka=Math.pow(Math.tan(Math.PI/4-phiRad/2),2);
 const Kp=Math.pow(Math.tan(Math.PI/4+phiRad/2),2);
 const sqrtKa=Math.sqrt(Ka);
 const cohesionTerm=2*c*sqrtKa;

 // Effective vertical stress at depth z
 const sigV=z=>q+(z<=zw?gamma*z:gamma*zw+gammaSub*(z-zw));
 // Active effective horizontal stress (tension cut-off >= 0)
 const sigA=z=>Math.max(0,Ka*sigV(z)-cohesionTerm);
 const uWater=z=>z>zw?gammaW*(z-zw):0;

 // Tension crack depth zc (where Ka*sigV(z) - 2*c*sqrt(Ka) = 0)
 let zc=0;
 if(Ka*q<cohesionTerm){
  const need=cohesionTerm/Ka-q;
  if(need<=gamma*zw)zc=need/gamma;
  else zc=Math.min(H,zw+(need-gamma*zw)/gammaSub);
 }

 // Exact piecewise numerical integration (200 steps) for Pa, Pw and overturning moment about toe
 const steps=200,dz=H/steps;
 let Pa=0,Ma=0,Pw=0,Mw=0;
 for(let i=0;i<steps;i++){
  const zMid=(i+0.5)*dz,arm=H-zMid;
  const pa=sigA(zMid),uw=uWater(zMid);
  Pa+=pa*dz;Ma+=pa*dz*arm;
  Pw+=uw*dz;Mw+=uw*dz*arm;
 }
 const Ptotal=Pa+Pw;
 const Mtotal=Ma+Mw;
 const yBar=Ptotal>0?Mtotal/Ptotal:H/3;

 // Dry reference (zw = H) for water-rise comparison
 let PaDry=0;
 for(let i=0;i<steps;i++){
  const zMid=(i+0.5)*dz;
  PaDry+=Math.max(0,Ka*(q+gamma*zMid)-cohesionTerm)*dz;
 }
 const waterIncreasePct=PaDry>0.01?((Ptotal-PaDry)/PaDry)*100:0;

 const profile=[];
 const zMarks=new Set([0,zc,zw,H]);
 for(let i=0;i<=24;i++)zMarks.add((H*i)/24);
 for(const z of [...zMarks].sort((a,b)=>a-b)){
  profile.push({z,pa:sigA(z),u:uWater(z),total:sigA(z)+uWater(z)});
 }

 const waterRatio=Ptotal>0?Pw/Ptotal:0;
 const zone=waterRatio>=0.45?'water-critical':zc>0.05?'tension-crack':'normal';
 const zoneLabel=zone==='water-critical'
  ?'水壓占總推力 45% 以上'
  :zone==='tension-crack'
   ?`牆頂有張力裂縫，深 ${zc.toFixed(2)} m`
   :'主動土壓力為主';
 const modeNote=waterRatio>=0.45
  ?`水位在牆頂下 ${zw.toFixed(1)} m，水壓推力 Pw＝${Pw.toFixed(1)} tf/m，占總推力 ${(waterRatio*100).toFixed(0)}%；總推力比無水時多 ${waterIncreasePct.toFixed(0)}%。牆背排水必須保持暢通。`
  :zc>0.05
   ?`凝聚力 c′＝${c.toFixed(1)} tf/m² 使牆頂 ${zc.toFixed(2)} m 內算出負的土壓。土不能拉住牆，計算推力時這一段取零。合力在牆底以上 ${yBar.toFixed(2)} m。`
   :`主動土壓係數 Ka＝${Ka.toFixed(3)}。總推力 ${Ptotal.toFixed(1)} tf/m，其中土壓 ${Pa.toFixed(1)}、水壓 ${Pw.toFixed(1)}，合力在牆底以上 ${yBar.toFixed(2)} m。`;

 return {
  H,phiDeg,c,zw,q,gamma,gammaSat,gammaSub,Ka,Kp,zc,Pa,Pw,Ptotal,Mtotal,yBar,
  PaDry,waterIncreasePct,waterRatio,profile,zone,zoneLabel,modeNote
 };
}
