import {bars} from './rebar.js?v=0.46.0';

// Scope: normal weight, nonprestressed rectangular beams without axial force
// or torsion. Geometry in mm, stress in kgf/cm², forces in tf.
export const shearAssumptions='常重非預力矩形梁，底筋受拉，垂直箍筋，無軸力、扭力或耐震例外。依 112 版表 9.6.3.4 判斷最小量。表 22.5.5.1 有兩式可選時採 (a)，未達最小量依 (c)。自行查定 φ，另檢查沿梁長間距與斷面尺度。';
export const shearRule='常重非預力梁，無軸力及扭力。用 cm、kgf/cm²。Av＝有效肢數×單肢面積，Av,min＝max(0.2√f′c,3.5)bw s/fyt。達最小量時本題用 (a) Vc＝0.53√f′c bw d。未達時用 (c) Vc＝2.12λs ρw^(1/3)√f′c bw d，ρw＝As/(bw d)，λs＝min(1,√[2/(1＋0.04d)])。Vc 不超過 1.33√f′c bw d。垂直箍筋 Vs＝Av fyt d/s。先把兩項 kgf 各除以 1000，再算 φVn＝φ(Vc＋Vs)。';
export const shearChange='箍筋間距改為原來的兩倍，肢數及其他條件不變。重新判定 Vc 分支，試算強度並指出配置限制。';
const fmt=x=>Number(x.toPrecision(8));
export function beamShear(p,changed=false){
 const bw=p.b/10,d=p.d/10,s=p.s*(changed?2:1)/10,av=p.Av/100,fy=p.fy,fc=p.fc;
 if(![av,bw,d,s,fy,fc].every(x=>Number.isFinite(x)&&x>0)||fy>4200||![210,280,350,420].includes(fc))throw Error('超出梁剪力題設範圍');
 const root=Math.sqrt(fc),area=bw*d,minStress=Math.max(.2*root,3.5);
 const avMin=minStress*bw*s/fy,adequate=av>=avMin-1e-12;
 if(p.barCount&&(p.barSize!==p.tieSize||bars(p.barCount,p.barSize).mm2!==p.Av))throw Error('箍筋有效肢數、號數與 Av 不一致');
 const as=bars(p.outerCount??4,p.mainSize??25).cm2,rho=as/area;
 const size=Math.min(1,Math.sqrt(2/(1+.04*d)));
 const base=root*area/1000;
 const vc=Math.min(adequate?.53:2.12*size*Math.cbrt(rho),1.33)*base;
 const vs=av*fy*d/s/1000,phi=.75,design=phi*(vc+vs);
 const high=vs>1.06*base,sMax=high?Math.min(d/4,30):Math.min(d/2,60);
 const cap=phi*(vc+2.12*base),trigger=phi*.265*base;
 return {bw,d,s,av,fy,fc,minStress,avMin,adequate,as,rho,size,base,vc,vs,phi,design,high,sMax,cap,trigger};
}

export function shearResults(p,changed=false){
 const r=beamShear(p,changed);
 return [
  ['剪力餘裕 φVn−Vu','tf',r.design-p.Vu,'ΔV＝φVn−Vu'],
  ['每組有效箍筋面積 Av','mm²',p.Av,'Av＝有效肢數×單肢面積'],
  ['混凝土剪力貢獻 Vc','tf',r.vc,'Vc 依最小量選式，kgf 換算 tf'],
  ['箍筋剪力貢獻 Vs','tf',r.vs,'Vs＝Av fyt d/s，cm²、kgf 換算 tf'],
  ['設計剪力強度 φVn','tf',r.design,'φVn＝φ(Vc＋Vs)']
 ].map(([label,unit,value,formula])=>({label,unit,value,formula}));
}

export function shearSteps(p,changed=false){
 const r=beamShear(p,changed);
 const {bw,d,s,av,fy,fc,avMin,adequate,vc,vs,design,base,sMax}=r;
 return [
  '統一為 cm、kgf/cm²。bw＝'+bw+' cm，d＝'+fmt(d)+' cm，s＝'+p.s+(changed?'×2':'')+'/10＝'+fmt(s)+' cm。Av＝'+p.Av+'/100＝'+av+' cm²。',
  '箍筋是否足量影響斜裂縫開展與混凝土貢獻。表 9.6.3.4 取兩下限較大者。Av,min＝max(0.2√'+fc+', 3.5)×'+bw+'×'+fmt(s)+'/'+fy+' ≈ '+fmt(r.minStress)+'×'+bw+'×'+fmt(s)+'/'+fy+' ≈ '+fmt(avMin)+' cm²。',
  'Av '+(adequate?'≥':'<')+' Av,min。常重 λ＝1，Nu＝0。表 22.5.5.1 '+(adequate?'可選 (a) 或 (b)，本題統一採 (a)。':'須採 (c)，必須另算縱筋比和尺寸效應。'),
  ...(adequate?['Vc＝0.53×√'+fc+'×'+bw+'×'+fmt(d)+'/1000 ≈ '+fmt(vc)+' tf。']:[
   '底筋 '+p.outerCount+'-D'+p.mainSize+'，As＝'+p.outerCount+'×'+bars(1,p.mainSize).one+'＝'+r.as+' cm²。ρw＝As/(bw d)＝'+r.as+'/('+bw+'×'+fmt(d)+') ≈ '+fmt(r.rho)+'。',
   'd 用 cm。λs＝min(1,√[2/(1＋0.04×'+fmt(d)+')]) ≈ '+fmt(r.size)+'。',
   'Vc＝2.12×'+fmt(r.size)+'×∛'+fmt(r.rho)+'×√'+fc+'×'+bw+'×'+fmt(d)+'/1000 ≈ '+fmt(vc)+' tf。']),
  '混凝土上限 1.33√f′c bw d/1000 ≈ '+fmt(1.33*base)+' tf，本題未控制。',
  '垂直箍筋跨越斜裂縫，等效組數 d/s＝'+fmt(d)+'/'+fmt(s)+' ≈ '+fmt(d/s)+'。每組拉力 Av fyt＝'+av+'×'+fy+'＝'+fmt(av*fy)+' kgf。有效肢數已計入 Av。',
  '依式 22.5.8.5.3，Vs＝Av fyt d/s/1000＝'+fmt(av*fy)+'×'+fmt(d)+'/'+fmt(s)+'/1000 ≈ '+fmt(vs)+' tf。',
  '混凝土與箍筋共同抵抗剪力，Vn＝'+fmt(vc)+'＋'+fmt(vs)+' ≈ '+fmt(vc+vs)+' tf。表 21.2.1 一般剪力取 φ＝0.75，與彎曲控制區分開。φVn＝0.75×'+fmt(vc+vs)+' ≈ '+fmt(design)+' tf。',
  '強度餘裕＝'+fmt(design)+'−'+fmt(p.Vu)+' ≈ '+fmt(design-p.Vu)+' tf。'+(design>=p.Vu?'強度項足夠。':'強度不足。')+'依式 22.5.1.2，Vu '+(p.Vu<=r.cap?'≤':'＞')+' φ(Vc＋2.12√f′c bw d/1000) ≈ '+fmt(r.cap)+' tf。',
  '一般梁最小量檢核門檻 φ×0.265√f′c bw d/1000 ≈ '+fmt(r.trigger)+' tf。'+(p.Vu>r.trigger?'Vu 超過門檻，'+(adequate?'已達最小量。':'未達最小量，須調整配箍。'):'Vu 未超過門檻。'),
  '表 9.7.6.2.2 以實配 Vs 比較 1.06√f′c bw d/1000 ≈ '+fmt(1.06*base)+' tf。'+(r.high?'大於分界，取 min(d/4,30)':'未超過分界，取 min(d/2,60)')+'＝'+fmt(sMax)+' cm。實配 '+fmt(s)+' cm '+(s<=sMax?'未超限。':'超限，須縮小間距。')+'本題只檢查沿梁長間距，沿寬配置及錨定另核。'
 ];
}
