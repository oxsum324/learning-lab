import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {
 beta1Code,rcPhi112,computeRcPm,computeRcSlender,computeSteelLtb,
 computeContinuousBeam,computeSdfResonance,computeRankineWall,LAB_MODULES
} from '../site/studio/mechanics-models.js';

const near=(a,b,tol=1e-2)=>assert.ok(Math.abs(a-b)<=tol,`expected ${a} ≈ ${b} (±${tol})`);

test('RC P-M model enforces Taiwan 112 concrete code beta1, Ec=12000*sqrt(fc) and phi transition at ety+0.003',()=>{
 near(beta1Code(280),0.85,1e-6);
 near(beta1Code(350),0.80,1e-6);
 near(beta1Code(420),0.75,1e-6);
 near(beta1Code(700),0.65,1e-6);

 const ety=4200/2.04e6;
 assert.equal(rcPhi112(0.0018,ety,false).phi,0.65);
 assert.equal(rcPhi112(0.0018,ety,true).phi,0.75);
 // Under 112 code, SD420W tension-controlled threshold is ety + 0.003 ≈ 0.005059 (> 0.005)
 const at005=rcPhi112(0.005,ety,false);
 assert.equal(at005.zone,'transition');
 assert.ok(at005.phi<0.9&&at005.phi>0.89);
 assert.equal(rcPhi112(0.0052,ety,false).phi,0.9);

 const pm=computeRcPm({b:40,h:50,fc:280,fy:4200,rho:2.0,spiral:0,c:25.8});
 near(pm.ec112,12000*Math.sqrt(280),1e-3);
 near(pm.ec100,15000*Math.sqrt(280),1e-3);
 assert.ok(pm.curve.length>60);
 assert.ok(pm.phiPnMax<pm.P0&&pm.balanced.Mn>0);
});

test('RC slender column model distinguishes short vs slender and shows 20% Pc drop from 100 to 112 code',()=>{
 const shortCol=computeRcSlender({h:45,klu:360,fc:280,betaDns:0.6,mRatio:-0.8,codeYear:112,Pu:150});
 assert.equal(shortCol.isSlender,false);
 assert.equal(shortCol.deltaActive,1.0);

 const slender=computeRcSlender({h:40,klu:480,fc:280,betaDns:0.6,mRatio:0.6,codeYear:112,Pu:180});
 assert.equal(slender.isSlender,true);
 near(slender.c112.Pc/slender.c100.Pc,0.8,1e-6);
 assert.ok(slender.delta112>slender.delta100);
});

test('Steel H-beam LTB transitions across plastic, inelastic and elastic zones with Mp cap under Cb',()=>{
 const plastic=computeSteelLtb({section:'H500x200',Fy:3.5,Cb:1.0,Lb:120});
 assert.equal(plastic.current.zone,'plastic');
 near(plastic.current.Mn,plastic.Mp,1e-6);

 const inelBase=computeSteelLtb({section:'H500x200',Fy:3.5,Cb:1.0,Lb:420});
 const inelCb=computeSteelLtb({section:'H500x200',Fy:3.5,Cb:1.8,Lb:420});
 assert.equal(inelBase.current.zone,'inelastic');
 assert.ok(inelCb.current.Mn>=inelBase.current.Mn);
 assert.ok(inelCb.current.Mn<=inelCb.Mp+1e-9);

 const elastic1=computeSteelLtb({section:'H500x200',Fy:3.5,Cb:1.0,Lb:850});
 const elastic2=computeSteelLtb({section:'H500x200',Fy:3.5,Cb:1.0,Lb:1100});
 assert.equal(elastic1.current.zone,'elastic');
 assert.ok(elastic2.current.Mn<elastic1.current.Mn);
});

test('Two-span continuous beam matches exact closed-form -qL^2/8 and reverses MB under settlement while preserving equilibrium',()=>{
 const sym=computeContinuousBeam({L:6,q1:20,q2:20,stiffnessRatio:1.0,settlement:0});
 near(sym.Mb,-90.0,1e-4);
 near(sym.RA,45.0,1e-4);
 near(sym.RB,150.0,1e-4);
 near(sym.RC,45.0,1e-4);
 near(sym.RA+sym.RB+sym.RC,240.0,1e-6);

 const settled=computeContinuousBeam({L:6,q1:20,q2:20,stiffnessRatio:1.0,settlement:24});
 assert.equal(settled.reversed,true);
 assert.ok(settled.Mb>0);
 near(settled.RA+settled.RB+settled.RC,240.0,1e-6);
});

test('SDOF harmonic response satisfies resonance peak 1/(2*zeta), invariant crossover (sqrt(2), 1) and isolation damping trade-off',()=>{
 const res=computeSdfResonance({r:1.0,zeta:5.0});
 near(res.current.Rd,10.0,1e-6);

 const isoLowZ=computeSdfResonance({r:Math.SQRT2,zeta:2.0});
 const isoHighZ=computeSdfResonance({r:Math.SQRT2,zeta:25.0});
 near(isoLowZ.current.TR,1.0,1e-6);
 near(isoHighZ.current.TR,1.0,1e-6);

 const farLowZ=computeSdfResonance({r:2.5,zeta:5.0});
 const farHighZ=computeSdfResonance({r:2.5,zeta:25.0});
 assert.ok(farLowZ.current.TR<1&&farHighZ.current.TR<1);
 assert.ok(farHighZ.current.TR>farLowZ.current.TR);
});

test('Rankine retaining wall matches exact dry sand Ka=1/3, Pa=10.8 tf/m, yBar=H/3 and hydrostatic surge at full water table',()=>{
 const dry=computeRankineWall({H:6,phi:30,c:0,zw:6,q:0});
 near(dry.Ka,1/3,1e-6);
 near(dry.Kp,3.0,1e-6);
 near(dry.Pa,10.8,0.05);
 near(dry.Pw,0.0,1e-6);
 near(dry.yBar,2.0,0.02);

 const fullWater=computeRankineWall({H:6,phi:30,c:0,zw:0,q:0});
 near(fullWater.Pw,18.0,0.05);
 assert.ok(fullWater.Ptotal>dry.Ptotal*2);

 const clay=computeRankineWall({H:6,phi:24,c:1.5,zw:6,q:0});
 assert.ok(clay.zc>2.0);
});

test('Mechanics lab wiring covers all 6 modules without innerHTML',()=>{
 assert.equal(LAB_MODULES.length,6);
 const html=readFileSync(new URL('../site/studio/index.html',import.meta.url),'utf8');
 const ui=readFileSync(new URL('../site/studio/mechanics-lab.js',import.meta.url),'utf8');
 assert.match(html,/id="lab"/);
 assert.match(html,/data-view="lab"/);
 assert.match(html,/id="mechanics-lab-root"/);
 assert.doesNotMatch(ui,/innerHTML/);
});
