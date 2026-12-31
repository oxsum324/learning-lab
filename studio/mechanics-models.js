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
  ?`軸力已觸及${spiral?'螺箍筋 0.85 P₀':'橫箍筋 0.80 P₀'} 最小偏心上限，設計軸力截平於 φPn,max = ${phiPnMax.toFixed(1)} tf。`
  :current.zone==='compression'
   ?`εt = ${current.epsT.toFixed(5)} ≤ εty (${ety.toFixed(5)})，混凝土先壓碎而拉力筋未降伏，屬脆性壓控，φ 鎖定 ${phiC.toFixed(2)}。`
   :current.zone==='transition'
    ?`εt 介於 εty (${ety.toFixed(5)}) 與 112 規範拉控門檻 εty+0.003 (${etLimit.toFixed(5)}) 之間，φ 線性內插為 ${current.phi.toFixed(3)}。`
    :`εt = ${current.epsT.toFixed(5)} ≥ εty+0.003 (${etLimit.toFixed(5)})，拉力筋充分降伏延展性佳，φ 達最大值 0.90。`;

 return {
  b,h,d,dp,fc,fy,rhoPct,spiral,Ag,Ast,b1,ety,etLimit,phiC,alphaMax,ec112,ec100,
  P0,PnMax,phiPnMax,cBal,cTension,balanced,tensionBoundary,current,eCm,curve,modeNote
 };
}

// 2. RC Slender Column P-δ Moment Magnification (112 vs 100 Code Ec Impact)
export function computeRcSlender(p={}){
 const h=Number(p.h??40),klu=Number(p.klu??480),fc=Number(p.fc??280);
 const betaDns=Number(p.betaDns??0.6),mRatio=Number(p.mRatio??0.6);
 const codeYear=Number(p.codeYear??112);
 const Ig=Math.pow(h,4)/12; // cm^4
 const r=0.3*h;
 const slenderness=klu/r;
 const limit=Math.min(40,34-12*mRatio);
 const isSlender=slenderness>limit;
 const Cm=Math.max(0.4,0.6+0.4*mRatio);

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
 const zoneLabel=!isSlender?'短柱（免考慮長細效應）':utilization>=0.75?'高軸力失穩警戒（逼近 0.75 Pc）':deltaActive>1.0?'長細柱（須放大彎矩）':'長細柱（受下限 1.0 控制）';
 const modeNote=!isSlender
  ?`細長比 klu/r = ${slenderness.toFixed(1)} ≤ 門檻 ${limit.toFixed(1)}，依規範可忽略二階效應（δns = 1.00）。`
  :`細長比 ${slenderness.toFixed(1)} > ${limit.toFixed(1)}；112 新版 Ec 下修 20% 使 Pc 由 ${c100.Pc.toFixed(1)} 降至 ${c112.Pc.toFixed(1)} tf，同軸力下 δns ${Number.isFinite(diffPct)?`提高 ${diffPct.toFixed(1)}%`:'已突破穩定上限'}。`;

 return {
  h,klu,fc,betaDns,mRatio,codeYear,Ig,r,slenderness,limit,isSlender,Cm,Pu,PuMaxPlot,
  c112,c100,active,deltaActive,delta112,delta100,utilization,unstable,diffPct,
  curve112,curve100,zone,zoneLabel,modeNote
 };
}

// 3. Steel H-Beam Lateral-Torsional Buckling (AISC 360 / Taiwan Steel LRFD)
export const STEEL_SECTIONS={
 'H400x200':{name:'H 400×200×8×13',Zx:1330,Sx:1190,ry:4.54,rts:5.30,J:38.2,h0:38.7},
 'H500x200':{name:'H 500×200×10×16',Zx:2200,Sx:1910,ry:4.33,rts:5.15,J:71.1,h0:48.4},
 'H600x300':{name:'H 600×300×12×20',Zx:4340,Sx:3840,ry:6.85,rts:7.92,J:193.0,h0:58.0}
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
  if(lbVal<=Lp)return {Mn:Mp,zone:'plastic',zoneLabel:'塑性降伏區（無側扭挫屈）',cappedByMp:true};
  if(lbVal<=Lr){
   const raw=cbVal*(Mp-(Mp-Mr)*((lbVal-Lp)/(Lr-Lp)));
   const cappedByMp=raw>=Mp;
   return {Mn:Math.min(Mp,raw),zone:'inelastic',zoneLabel:cappedByMp?'非彈性區（經 Cb 提昇達 Mp 上限）':'非彈性側扭挫屈區',cappedByMp};
  }
  const sl=lbVal/rts;
  const Fcr=(cbVal*Math.PI*Math.PI*E_STEEL)/(sl*sl)*Math.sqrt(1+0.078*term*sl*sl);
  const raw=(Fcr*Sx)/100;
  const cappedByMp=raw>=Mp;
  return {Mn:Math.min(Mp,raw),zone:'elastic',zoneLabel:cappedByMp?'彈性區（經 Cb 提昇達 Mp 上限）':'彈性側扭挫屈區',cappedByMp};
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
  ?`側撐間距 Lb = ${Lb} cm ≤ Lp (${Lp.toFixed(0)} cm)，斷面可完整發展全塑性彎矩 Mp = ${Mp.toFixed(1)} tf·m。`
  :current.zone==='inelastic'
   ?`Lb 落於 Lp (${Lp.toFixed(0)} cm) 與 Lr (${Lr.toFixed(0)} cm) 之間，屬非彈性側扭挫屈；Cb = ${Cb.toFixed(2)} 使 Mn 由 ${baseline.Mn.toFixed(1)} 提昇至 ${current.Mn.toFixed(1)} tf·m（上限 Mp）。`
   :`Lb = ${Lb} cm > Lr (${Lr.toFixed(0)} cm)，受彈性挫屈控制，強度隨 Lb² 急遽下降；增設側撐或減小 Lb 效益最大。`;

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
 const zoneLabel=reversed?'中支承彎矩反轉（下拉正彎矩！）':uplift?'端支承發生上揚反力':'標準連續梁負彎矩配置';
 const modeNote=reversed
  ?`中支承沉陷 ${deltaMm.toFixed(0)} mm 已使 B 點彎矩由負轉正（M_B = +${Mb.toFixed(1)} kN·m），底層筋需檢核反轉受拉！`
  :uplift
   ?`載重極度不平衡導致輕載側支承反力轉負（${Math.min(RA,RC).toFixed(1)} kN），支承需檢核抗上揚錨定。`
   :`B 支承負彎矩 M_B = ${Mb.toFixed(1)} kN·m，跨中最大正彎矩左跨 ${M1Max.toFixed(1)}、右跨 ${M2Max.toFixed(1)} kN·m。`;

 return {
  L,q1,q2,ratio,deltaMm,EI1,EI2,thetaB,Mb,RA,RB,RC,VbLeft,VbRight,M1Max,M2Max,
  stations,reversed,uplift,zone,zoneLabel,modeNote
 };
}

// 5. SDOF Harmonic Dynamic Amplification Rd & Base Isolation Transmissibility TR
export function computeSdfResonance(p={}){
 const zetaPct=Number(p.zeta??5.0); // %
 const zeta=Math.max(0.005,Math.min(0.5,zetaPct/100));
 const r=Math.max(0.05,Math.min(3.5,Number(p.r??1.0)));

 const evalAt=(rv,zv)=>{
  const den=Math.sqrt(Math.pow(1-rv*rv,2)+Math.pow(2*zv*rv,2));
  const Rd=1/den;
  const TR=Math.sqrt(1+Math.pow(2*zv*rv,2))/den;
  const phaseDeg=(Math.atan2(2*zv*rv,1-rv*rv)*180)/Math.PI;
  return {r:rv,Rd,TR,phaseDeg};
 };
 const current=evalAt(r,zeta);
 const peakRd=1/(2*zeta);
 const rIso=Math.SQRT2;
 const curve=[];
 for(let i=0;i<=80;i++){
  const rv=0.05+(3.45*i)/80;
  curve.push(evalAt(rv,zeta));
 }

 const zone=r<0.7?'stiffness':r<=rIso?'resonance':'isolation';
 const zoneLabel=zone==='stiffness'
  ?'準靜態勁度控制區（r < 0.7）'
  :zone==='resonance'
   ?'共振放大危險區（TR ≥ 1.0）'
   :'有效隔震區（r > √2，TR < 1.0）';
 const modeNote=zone==='isolation'
  ?`頻率比 r = ${r.toFixed(2)} > √2 (1.414)，隔震有效（傳遞力降至外力 ${(current.TR*100).toFixed(1)}%）；注意：在此區提高阻尼反而會讓 TR 上升！`
  :zone==='resonance'
   ?`位於共振放大區（TR = ${current.TR.toFixed(2)} ≥ 1），隔震墊反而越裝越震；r = 1 共振尖峰 Rd = 1/(2ζ) = ${peakRd.toFixed(1)} 倍。`
   :`外力頻率遠低於結構自然頻率（r = ${r.toFixed(2)}），反應幾乎由靜力勁度 k 控制，位相角僅 ${current.phaseDeg.toFixed(1)}°。`;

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
  ?'高水位水壓主導警戒（水壓占比 ≥ 45%）'
  :zone==='tension-crack'
   ?`含凝聚力張力裂縫區（zc = ${zc.toFixed(2)} m）`
   :'常態主動土壓力分布';
 const modeNote=waterRatio>=0.45
  ?`地下水位偏高（zw = ${zw.toFixed(1)} m），靜水壓推力 Pw = ${Pw.toFixed(1)} tf/m 占總推力 ${(waterRatio*100).toFixed(0)}%，較無水狀態暴增 ${waterIncreasePct.toFixed(0)}%，務必設置有效洩水孔！`
  :zc>0.05
   ?`凝聚力 c' = ${c.toFixed(1)} tf/m² 使頂部 ${zc.toFixed(2)} m 進入張力裂縫區（計推力時扣除張力）；總推力合力作用點距牆底 ${yBar.toFixed(2)} m。`
   :`主動係數 Ka = ${Ka.toFixed(3)}、被動係數 Kp = ${Kp.toFixed(2)}；總推力 ${Ptotal.toFixed(1)} tf/m（土壓 ${Pa.toFixed(1)} ＋ 水壓 ${Pw.toFixed(1)}），傾倒彎矩 ${Mtotal.toFixed(1)} tf·m/m。`;

 return {
  H,phiDeg,c,zw,q,gamma,gammaSat,gammaSub,Ka,Kp,zc,Pa,Pw,Ptotal,Mtotal,yBar,
  PaDry,waterIncreasePct,waterRatio,profile,zone,zoneLabel,modeNote
 };
}

export const LAB_MODULES=[
 {
  id:'rc-pm',
  topic:'reinforced-concrete',
  subjectLabel:'鋼筋混凝土',
  title:'RC 矩形柱 P–M 互制曲線與 112 規範 φ 區段',
  subtitle:'拖曳中性軸深度 c，即時觀察壓控／過渡／拉控切換與 εty + 0.003 新門檻',
  relatedDay:12,
  defaults:{b:40,h:50,fc:280,fy:4200,rho:2.0,spiral:0,c:24},
  controls:[
   {id:'c',label:'中性軸深度 c（操作點）',unit:'cm',min:8,max:70,step:0.5,highlight:true},
   {id:'fc',label:'混凝土強度 f′c',unit:'kgf/cm²',min:210,max:420,step:70},
   {id:'fy',label:'鋼筋降伏強度 fy',unit:'kgf/cm²',min:2800,max:4900,step:700},
   {id:'rho',label:'總配筋比 ρg',unit:'%',min:1.0,max:6.0,step:0.2},
   {id:'h',label:'柱斷面深度 h',unit:'cm',min:35,max:80,step:5},
   {id:'spiral',label:'橫箍筋(0) ／ 螺箍筋(1)',unit:'型式',min:0,max:1,step:1}
  ],
  presets:[
   {label:'純壓上限（0.80 P₀）',values:{c:62,fc:280,fy:4200,rho:2.0,h:50,spiral:0}},
   {label:'平衡破壞點（εt = εty）',values:{c:25.8,fc:280,fy:4200,rho:2.0,h:50,spiral:0}},
   {label:'112 拉控門檻（εty+0.003）',values:{c:16.0,fc:280,fy:4200,rho:2.0,h:50,spiral:0}},
   {label:'高強螺箍柱（420/4900）',values:{c:22,fc:420,fy:4900,rho:3.0,h:60,spiral:1}}
  ]
 },
 {
  id:'rc-slender',
  topic:'reinforced-concrete',
  subjectLabel:'鋼筋混凝土',
  title:'RC 長細柱 P–δ 彎矩放大與 112/100 Ec 差異',
  subtitle:'比對 112 新版 Ec = 12000√f′c 與 100 舊版 15000√f′c 對臨界載重 Pc 及 δns 之衝擊',
  relatedDay:15,
  defaults:{h:40,klu:480,fc:280,betaDns:0.6,mRatio:0.6,codeYear:112,Pu:180},
  controls:[
   {id:'Pu',label:'設計軸壓力 Pu（操作點）',unit:'tf',min:20,max:360,step:5,highlight:true},
   {id:'klu',label:'有效無支撐長度 k·lu',unit:'cm',min:240,max:760,step:20},
   {id:'h',label:'方柱邊長 h',unit:'cm',min:30,max:65,step:5},
   {id:'mRatio',label:'端彎矩比 M₁/M₂（負雙曲/正單曲）',unit:'比值',min:-1.0,max:1.0,step:0.1},
   {id:'betaDns',label:'持續軸載重比 βdns',unit:'比值',min:0.0,max:1.0,step:0.1},
   {id:'codeYear',label:'規範版本（100 舊版／112 新版）',unit:'年',min:100,max:112,step:12}
  ],
  presets:[
   {label:'短柱免放大（雙曲率）',values:{h:45,klu:360,fc:280,betaDns:0.6,mRatio:-0.8,codeYear:112,Pu:150}},
   {label:'標準長細柱（112 新版）',values:{h:40,klu:480,fc:280,betaDns:0.6,mRatio:0.6,codeYear:112,Pu:180}},
   {label:'同條件切換 100 舊版',values:{h:40,klu:480,fc:280,betaDns:0.6,mRatio:0.6,codeYear:100,Pu:180}},
   {label:'高軸力失穩逼近 0.75 Pc',values:{h:35,klu:540,fc:280,betaDns:0.8,mRatio:1.0,codeYear:112,Pu:140}}
  ]
 },
 {
  id:'steel-ltb',
  topic:'steel-structures',
  subjectLabel:'鋼結構',
  title:'H 型鋼梁側扭挫屈（LTB）三區段強度曲線',
  subtitle:'調整無支撐長度 Lb 與彎矩梯度 Cb，直觀掌握 Lp、Lr 門檻與 Mp 上限截平',
  relatedDay:9,
  defaults:{section:'H500x200',Fy:3.5,Cb:1.0,Lb:450},
  controls:[
   {id:'Lb',label:'側向無支撐長度 Lb（操作點）',unit:'cm',min:100,max:1200,step:10,highlight:true},
   {id:'Cb',label:'彎矩梯度修正係數 Cb',unit:'倍',min:1.0,max:2.3,step:0.05},
   {id:'Fy',label:'鋼材降伏應力 Fy',unit:'tf/cm²',min:2.5,max:4.2,step:0.1}
  ],
  sectionChoices:Object.entries(STEEL_SECTIONS).map(([k,v])=>({value:k,label:v.name})),
  presets:[
   {label:'塑性降伏區（Lb ≤ Lp）',values:{section:'H500x200',Fy:3.5,Cb:1.0,Lb:150}},
   {label:'非彈性側扭挫屈（Lp < Lb ≤ Lr）',values:{section:'H500x200',Fy:3.5,Cb:1.0,Lb:420}},
   {label:'Cb 提昇觸及 Mp 上限',values:{section:'H500x200',Fy:3.5,Cb:1.67,Lb:420}},
   {label:'彈性長跨挫屈（Lb > Lr）',values:{section:'H500x200',Fy:3.5,Cb:1.0,Lb:850}}
  ]
 },
 {
  id:'sa-beam',
  topic:'structural-analysis',
  subjectLabel:'結構學',
  title:'兩跨連續梁：剛度比、載重比與支承沉陷反轉',
  subtitle:'即時重繪剪力圖 V(x) 與彎矩圖 M(x)，觀察中支承沉陷如何使負彎矩反轉受拉',
  relatedDay:14,
  defaults:{L:6.0,q1:20,q2:20,stiffnessRatio:1.0,settlement:0},
  controls:[
   {id:'settlement',label:'中支承 B 沉陷量 ΔB（操作點）',unit:'mm',min:0,max:30,step:1,highlight:true},
   {id:'q1',label:'左跨均佈載重 q₁',unit:'kN/m',min:0,max:40,step:2},
   {id:'q2',label:'右跨均佈載重 q₂',unit:'kN/m',min:0,max:40,step:2},
   {id:'stiffnessRatio',label:'右左跨剛度比 I₂ / I₁',unit:'倍',min:0.5,max:3.0,step:0.1},
   {id:'L',label:'單跨跨度 L',unit:'m',min:4.0,max:10.0,step:0.5}
  ],
  presets:[
   {label:'對稱均佈標準解（-qL²/8）',values:{L:6.0,q1:20,q2:20,stiffnessRatio:1.0,settlement:0}},
   {label:'單跨活載偏心（端支承上揚）',values:{L:6.0,q1:36,q2:0,stiffnessRatio:1.0,settlement:0}},
   {label:'中支承沉陷 24 mm（彎矩反轉！）',values:{L:6.0,q1:20,q2:20,stiffnessRatio:1.0,settlement:24}},
   {label:'右跨剛度加倍（彎矩重分配）',values:{L:6.0,q1:20,q2:20,stiffnessRatio:2.5,settlement:0}}
  ]
 },
 {
  id:'dyn-resonance',
  topic:'structural-dynamics',
  subjectLabel:'結構動力與耐震',
  title:'單自由度共振放大 Rd 與基礎隔震傳遞率 TR',
  subtitle:'驗證所有阻尼曲線皆交於 (r = √2, TR = 1) 不動點，理解有效隔震區阻尼之反效果',
  relatedDay:6,
  defaults:{r:1.0,zeta:5.0},
  controls:[
   {id:'r',label:'頻率比 r = ω / ωn（操作點）',unit:'比值',min:0.05,max:3.5,step:0.05,highlight:true},
   {id:'zeta',label:'阻尼比 ζ',unit:'%',min:1.0,max:30.0,step:0.5}
  ],
  presets:[
   {label:'準靜態區（r = 0.3）',values:{r:0.3,zeta:5.0}},
   {label:'共振尖峰（r = 1.0, Rd = 10）',values:{r:1.0,zeta:5.0}},
   {label:'隔震臨界點（r = 1.414, TR = 1）',values:{r:1.4,zeta:5.0}},
   {label:'高效率隔震區（r = 2.5）',values:{r:2.5,zeta:5.0}}
  ]
 },
 {
  id:'soil-rankine',
  topic:'soil-foundations',
  subjectLabel:'大地工程',
  title:'朗肯擋土牆土壓力、張力裂縫與地下水位衝擊',
  subtitle:'上下拖曳地下水位 zw，親眼見證靜水壓力如何使擋土牆總推力瞬間暴增',
  relatedDay:18,
  defaults:{H:6.0,phi:30,c:0.0,zw:3.0,q:1.0},
  controls:[
   {id:'zw',label:'地下水位深度 zw（0 = 滿水位）',unit:'m',min:0.0,max:6.0,step:0.2,highlight:true},
   {id:'phi',label:'土壤有效內摩擦角 φ′',unit:'度',min:20,max:42,step:1},
   {id:'c',label:'土壤有效凝聚力 c′',unit:'tf/m²',min:0.0,max:2.5,step:0.1},
   {id:'q',label:'地表均佈超載 q',unit:'tf/m²',min:0.0,max:4.0,step:0.2},
   {id:'H',label:'擋土牆總高度 H',unit:'m',min:3.0,max:9.0,step:0.5}
  ],
  presets:[
   {label:'乾燥砂土基準（無水）',values:{H:6.0,phi:30,c:0.0,zw:6.0,q:1.0}},
   {label:'半高水位（zw = H/2）',values:{H:6.0,phi:30,c:0.0,zw:3.0,q:1.0}},
   {label:'暴雨滿水位（洩水孔阻塞！）',values:{H:6.0,phi:30,c:0.0,zw:0.0,q:1.0}},
   {label:'黏性土張力裂縫（c′ = 1.5）',values:{H:6.0,phi:24,c:1.5,zw:6.0,q:0.0}}
  ]
 }
];
