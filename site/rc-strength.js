import {beamLayout} from './beam-depth.js?v=0.55.1';

// 表 22.2.2.4.3 的 kgf/cm² 欄。係數分界依題設單位，不能先轉為 MPa 再套另一欄。
export function concreteBeta1Kgf(fc){
 if(!Number.isFinite(fc)||fc<175)throw Error('混凝土強度須為至少 175 kgf/cm² 的有限數值');
 return fc<=280?.85:fc>560?.65:Number((.85-.05*(fc-280)/70).toPrecision(12));
}
export function betaDerivation(fc){
 const value=concreteBeta1Kgf(fc),beta=[210,280,350,420].includes(fc)?value.toFixed(2):String(value);
 const rule=fc<=280?'175 ≤ '+fc+' ≤ 280':fc>560?fc+' > 560':'280 < '+fc+' ≤ 560';
 const slope=fc>280&&fc<=560?'0.85−0.05×('+fc+'−280)/70＝':'';
 return '依表 22.2.2.4.3（kgf/cm²），'+rule+'，取 β₁＝'+slope+beta+'。';
}

export const betaRule='表 22.2.2.4.3（kgf/cm²）　175 ≤ f′c ≤ 280 時 β₁＝0.85。280 < f′c ≤ 560 時 β₁＝0.85−0.05(f′c−280)/70。更高強度取 0.65。壓力塊應力 0.85f′c 與深度 a＝β₁c 是兩個不同條件。';
export const phiRule='表 21.2.2　彎矩與軸力採最外排淨拉應變 εt＝εcu(dt−c)/c。dt 從壓緣量至最外排拉筋中心，d 則量至拉筋形心。竹節鋼筋本題用 εty＝fy/Es。εt ≤ εty 為壓力控制，φ₀ 取 0.65（合規螺箍取 0.75）。εt ≥ εty＋0.003 為拉力控制，φ＝0.90。其間 φ＝φ₀＋(0.90−φ₀)(εt−εty)/0.003。';
export const shearRule='表 21.2.1　一般剪力、扭力 φ＝0.75，與彎曲拉應變分開判定。抗震構材另查 §21.2.4。';
export const factorTask='用 112 版表 22.2.2.4.3 及表 21.2.2，依 f′c 求 β₁，再由最外排淨拉應變 εt 判別控制區、φ 及 φMn。取 εty＝fy/Es。';
const fmt=x=>Number(x.toPrecision(8));

// εt is a signed strain, positive in tension. Treat round-off at the two
// limits as equality, without rounding strains for the interpolation.
export function strainReduction(et,fy,Es,spiral=false){
 if(!Number.isFinite(et)||!Number.isFinite(fy)||!Number.isFinite(Es)||fy<=0||Es<=fy)throw Error('應變或材料參數無效');
 const ey=fy/Es,limit=ey+.003,lo=spiral?.75:.65;
 const zone=et<=ey+1e-14?'壓力控制':et>=limit-1e-14?'拉力控制':'過渡區';
 const phi=zone==='壓力控制'?lo:zone==='拉力控制'?.90:lo+(.90-lo)*(et-ey)/.003;
 const reason=zone==='壓力控制'?'εt ≤ εty':zone==='拉力控制'?'εt ≥ εty＋0.003':'εty < εt < εty＋0.003';
 const calc=zone==='過渡區'?'，線性內插 φ＝'+lo+'＋'+(.9-lo).toFixed(2)+'×('+fmt(et)+'−'+fmt(ey)+')/0.003 ≈ '+fmt(phi):'，φ＝'+phi.toFixed(2);
 const steps=['本題用 fy/Es 求 εty＝'+fy+'/'+Es+' ≈ '+fmt(ey)+'。拉力控制下限 εty＋0.003 ≈ '+fmt(limit)+'。',
  '表 21.2.2，'+(spiral?'合規螺箍':'一般箍筋或其他斷面')+'。'+reason+'，屬'+zone+calc+'。'];
 return {et,ey,limit,zone,phi,steps};
}

export function sectionFactors({fc,fy,Es,ecu=.003},a,dt,unit='mm'){
 if(!(Number.isFinite(a)&&a>0&&Number.isFinite(dt)&&dt>0))throw Error('壓力塊或最外排深度無效');
 const beta=concreteBeta1Kgf(fc),c=a/beta;
 const r=strainReduction(ecu*(dt-c)/c,fy,Es);
 const strain='平截面應變線性分布，εt＝'+ecu+'×('+fmt(dt)+'−'+fmt(c)+')/'+fmt(c)+' ≈ '+fmt(r.et)+'（'+fmt(r.et*1000)+'‰）。';
 return {...r,beta,c,strain,derivation:[betaDerivation(fc),'由 a＝β₁c 得 c＝'+fmt(a)+'/'+beta+' ≈ '+fmt(c)+' '+unit+'。最外排 dt＝'+fmt(dt)+' '+unit+'。',strain,...r.steps]};
}

export function beamFactors(p,a,mn){
 const g=beamLayout(p),edge=g.layers[0].y,dt=p.h-edge;
 const r=sectionFactors(p,a,dt);
 if(r.beta!==p.beta1||p.ecu*(g.inner-r.c)/r.c<r.ey-1e-14)throw Error('請重新核對 β₁ 及各排降伏條件');
 const design=r.phi*mn;
 const work=[(p.gap?'多排鋼筋取最外排，不能用形心深度 d 代替。':'單排拉筋，dt＝d。')+'dt＝'+p.h+'−'+edge+'＝'+fmt(dt)+' mm。',r.strain,...r.steps,
  '設計彎矩試算 φMn＝'+fmt(r.phi)+'×'+fmt(mn)+' ≈ '+fmt(design)+' tf·m。',
  r.zone==='拉力控制'?'純彎非預力梁符合 §9.3.3.1 的拉力控制要求，仍須另查其餘構造與強度限制。':'本純彎非預力梁未達 §9.3.3.1 拉力控制要求。即使拉筋已降伏，仍須調整斷面或配筋，折減結果僅供試算。'];
 return {...r,dt,design,work};
}
