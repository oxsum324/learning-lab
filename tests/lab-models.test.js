// Independent checks: each result is reached again by another method.
import test from 'node:test';
import assert from 'node:assert/strict';
import {computeContinuousBeam,computeRankineWall} from '../site/studio/mechanics-models.js';
import {computeMovingLoad,computePortal,computeMomentCurvature,computeSteelColumn,COLUMN_ENDS,computeBoltGroup,computeFreeVibration,computeTwoStorey,consolidationAt,consolidationDegree,computeConsolidation,computeMohr} from '../site/studio/lab/models.js';

const near=(a,b,tol,what='')=>assert.ok(Math.abs(a-b)<=tol,`${what} ${a} ≈ ${b}（±${tol}）`);
function solve(A,b){
 const n=b.length,m=A.map((r,i)=>[...r,b[i]]);
 for(let i=0;i<n;i++){let p=i;for(let j=i;j<n;j++)if(Math.abs(m[j][i])>Math.abs(m[p][i]))p=j;[m[i],m[p]]=[m[p],m[i]];for(let j=0;j<n;j++)if(j!==i){const f=m[j][i]/m[i][i];for(let k=i;k<=n;k++)m[j][k]-=f*m[i][k];}}
 return m.map((r,i)=>r[n]/r[i]);
}

test('連續梁變形：支承位移正確、中支承斜率連續、曲率等於 M/EI',()=>{
 for(const p of [{L:6,q1:20,q2:20,stiffnessRatio:1,settlement:0},{L:8,q1:36,q2:4,stiffnessRatio:2.5,settlement:18},{L:5,q1:0,q2:30,stiffnessRatio:.6,settlement:9}]){
  const r=computeContinuousBeam(p),d=r.deflection,h=1e-3;
  near(d(0),0,1e-6);near(d(r.L),p.settlement,1e-6,'沉陷');near(d(2*r.L),0,1e-6);
  near((d(r.L)-d(r.L-h))/h,(d(r.L+h)-d(r.L))/h,.02,'斜率');
  // y is in mm and downwards, so EI·y″ = −M.
  const x=.4*r.L,curve=(d(x+.01)-2*d(x)+d(x-.01))/.01**2/1000,M=r.RA*x-r.q1*x*x/2;near(curve*60000,-M,.05*Math.max(1,Math.abs(M)),'曲率');
 }
});

test('移動載重：逐點掃描全梁，不超過公式的絕對最大彎矩，且能到達',()=>{
 for(const p of [{L:12,ratio:.4,P1:8,P2:16,s:4},{L:9,ratio:.5,P1:12,P2:12,s:2.5},{L:15,ratio:.3,P1:4,P2:20,s:8}]){
  let most=0;
  for(let x=0;x<=p.L+p.s;x+=.02){
   const W=[[p.P1,x],[p.P2,x-p.s]].filter(([,z])=>z>=0&&z<=p.L),RA=W.reduce((s,[P,z])=>s+P*(1-z/p.L),0);
   for(const [,z] of W)most=Math.max(most,RA*z-W.reduce((s,[P,u])=>s+(u<z?P*(z-u):0),0));
  }
  const r=computeMovingLoad({...p,kind:0,x:6});near(r.absolute.M,most,.01,'絕對最大彎矩');assert.ok(r.peak.v<=most+1e-6);
  const W=r.axles.filter(w=>w.on),a=r.a;near(r.value,r.RA*a-W.reduce((s,w)=>s+(w.x<a?w.P*(a-w.x):0),0),1e-9,'截面彎矩');near(r.RA+r.RB,W.reduce((s,w)=>s+w.P,0),1e-9);
 }
 const v=computeMovingLoad({L:12,ratio:.4,P1:8,P2:16,s:4,kind:1,x:6});near(v.value,v.RA-v.axles.reduce((s,w)=>s+(w.on&&w.x<v.a?w.P:0),0),1e-9,'截面剪力');
});

test('門型構架：與勁度矩陣解相同',()=>{
 for(const base of [0,1])for(const gamma of [.2,1,3.7,8]){
  const r=computePortal({gamma,base,H:60,h:4}),c=r.EIc,h=r.h,b=r.EIb/r.L,far=base?1:.25;
  const kd=2*12*c/h**3*far,kt=base?-6*c/h**2:-3*c/h**2,kk=base?4*c/h:3*c/h;
  const [delta,theta]=solve([[kd,kt,kt],[kt,kk+4*b,2*b],[kt,2*b,kk+4*b]],[r.H,0,0]);
  near(r.delta,delta,1e-9,'側移');near(Math.abs(r.theta),Math.abs(theta),1e-9,'轉角');near(2*(r.Mbottom+r.Mtop)/h,r.H,1e-6,'層剪力平衡');near(r.Mtop,6*b*Math.abs(theta),1e-6,'節點平衡');
 }
});

test('彎矩曲率：開裂、標稱強度與手算相符，內力平衡',()=>{
 const r=computeMomentCurvature({As:20.28,Asp:0,fc:280,fy:4200,load:100});
 // a = 20.28·4200/(0.85·280·40) = 8.947 cm, Mn = As·fy·(d − a/2).
 near(r.nominal.a,8.947,.002);near(r.nominal.M,20.28*4200*(53.5-8.947/2)/1e5,.01,'Mn');near(r.Mcr,2*Math.sqrt(280)*40*60*60/6/1e5,1e-9,'Mcr');
 for(const [As,Asp] of [[10,0],[25,5],[40,15],[46,0]]){
  const q=computeMomentCurvature({As,Asp,fc:280,fy:4200,load:100});near(q.current.Cc+q.current.Cs-q.current.T,0,1,'合力');
  near(q.ultimate.M/q.nominal.M,1,.035,'纖維分析與等值矩形塊');near(q.ultimate.top,.003,1e-9);
  // Slice the concrete into 4000 layers as a second way of integrating.
  let N=0,M=0;const {k,c}=q.ultimate,n=4000;for(let i=0;i<n;i++){const y=c*(i+.5)/n,e=k*y,s=e>=.002?238:238*(2*e/.002-(e/.002)**2);N+=s*40*c/n;M+=s*40*c/n*y;}
  near(q.ultimate.Cc/N,1,1e-5,'混凝土合力');
 }
});

test('鋼柱：理論挫屈形狀的反曲點間距等於 KL，λc＝1.5 兩式相接',()=>{
 for(const [key,e] of Object.entries(COLUMN_ENDS)){
  const [a,b]=e.inflections,h=1e-3,bend=t=>(e.shape(t+h)-2*e.shape(t)+e.shape(t-h))/h**2,scale=Math.max(...Array.from({length:99},(_,i)=>Math.abs(bend((i+1)/100))));
  if(key!=='cantilever'){near(b-a,e.theory,.005,key);for(const t of [a,b])if(t>.01&&t<.99)near(bend(t)/scale,0,.02,key+' 反曲點');near(e.shape(1),0,1e-6);}
  near(e.shape(0),0,1e-9);near(Math.max(...Array.from({length:101},(_,i)=>Math.abs(e.shape(i/100)))),1,.001,key+' 振幅');assert.ok(e.design>=e.theory);
 }
 near(Math.exp(-.419*2.25),.877/2.25,.0005);
 const r=computeSteelColumn({section:'H400x200',end:'pinned',L:5,Fy:2.5}),l=500/r.sec.ry/Math.PI*Math.sqrt(2.5/2040);near(r.lambda,l,1e-9);near(r.phiPn,.85*r.sec.A*2.5*Math.exp(-.419*l*l),1e-6);
});

test('螺栓群：各螺栓受力之和與外力、外力矩平衡，瞬心處合力為零',()=>{
 for(const p of [{P:20,e:15,rows:3,pitch:8,gage:10},{P:35,e:32,rows:5,pitch:7,gage:12},{P:12,e:0,rows:2,pitch:9,gage:8}]){
  const r=computeBoltGroup({...p,cap:10}),sum=f=>r.bolts.reduce((s,q)=>s+f(q),0);
  near(sum(q=>q.fx),0,1e-9);near(sum(q=>q.fy),-p.P,1e-9);near(sum(q=>q.x*q.fy-q.y*q.fx),-p.P*p.e,1e-6,'力矩');near(r.Rmax,Math.max(...r.bolts.map(q=>Math.hypot(q.fx,q.fy))),1e-12);
  near(r.allow*r.Rmax/p.P,10,1e-9);if(p.e)near(-p.P/r.n-p.P*p.e*r.center/r.J,0,1e-9,'瞬心');
 }
});

test('自由振動：與逐步積分相同，相鄰峰值比等於 e^(−δ)',()=>{
 for(const [zeta,v0] of [[0,0],[5,0],[20,30],[70,-10],[100,20],[150,0]]){
  const r=computeFreeVibration({zeta,T:1,u0:4,v0}),w=2*Math.PI,z=zeta/100,h=5e-4;let u=4,v=v0;const f=(u,v)=>-2*z*w*v-w*w*u;
  for(let i=1;i<=4000;i++){const k1=[v,f(u,v)],k2=[v+h/2*k1[1],f(u+h/2*k1[0],v+h/2*k1[1])],k3=[v+h/2*k2[1],f(u+h/2*k2[0],v+h/2*k2[1])],k4=[v+h*k3[1],f(u+h*k3[0],v+h*k3[1])];u+=h/6*(k1[0]+2*k2[0]+2*k3[0]+k4[0]);v+=h/6*(k1[1]+2*k2[1]+2*k3[1]+k4[1]);if(i%500===0)near(r.at(i*h),u,1e-5,`ζ${zeta} t${i*h}`);}
  if(r.peaks.length>1){near(r.peaks[1].u/r.peaks[0].u,Math.exp(-r.delta),1e-6);const t=r.peaks[1].t;near((r.at(t+1e-4)-r.at(t-1e-4))/2e-4,0,2e-2,'峰值斜率');}
 }
});

test('兩層屋架：滿足 Kφ＝ω²Mφ、振態正交、有效質量合計 100%',()=>{
 for(const [rk,rm] of [[1,1],[.1,.5],[3,2],[.4,.3]]){
  const r=computeTwoStorey({rk,rm,W1:100,k1:100,mode:3}),[a,b]=r.modes;
  for(const m of r.modes){const [x,y]=m.shape,w2=m.w**2;near((r.k1+0)*x+r.k2*(x-y)-w2*r.m1*x,0,1e-6*r.k1);near(r.k2*(y-x)-w2*r.m2*y,0,1e-6*r.k1);}
  near(r.m1*a.shape[0]*b.shape[0]+r.m2,0,1e-9,'正交');near(a.mass+b.mass,1,1e-9,'質量');for(const i of [0,1])near(r.at(0)[i],1,1e-9,'起始位移');assert.ok(a.w<b.w);
 }
});

test('壓密：級數解與差分法相同，U＝50%、90% 的 Tv 與查表值相符',()=>{
 near(consolidationDegree(.197),.5,.002);near(consolidationDegree(.848),.9,.002);near(consolidationDegree(.0099),consolidationDegree(.0101),.002);
 const n=50,a=.25;let u=Array(n+1).fill(1);u[0]=0;let T=0;
 for(let s=1;T<.6;s++){const q=[...u];for(let i=1;i<n;i++)u[i]=q[i]+a*(q[i+1]-2*q[i]+q[i-1]);u[n]=q[n]+2*a*(q[n-1]-q[n]);T=s*a/n**2;if(s%2000===0){near(u[n],consolidationAt(1,T),.004,'不透水面 T'+T);near(u[n/2],consolidationAt(.5,T),.004);const mean=u.reduce((x,y)=>x+y,0)-u[0]/2-u[n]/2;near(1-mean/n,consolidationDegree(T),.004,'U');}}
 const two=computeConsolidation({drain:2,H:6,cv:2,q:10,mv:.004,t:1}),one=computeConsolidation({drain:1,H:6,cv:2,q:10,mv:.004,t:1});near(one.t50/two.t50,4,1e-9);near(two.final,24,1e-9);
});

test('莫爾圓：破壞時與包絡線相切，未破壞時不碰線',()=>{
 for(const p of [{s3:10,phi:30,c:0,A:0},{s3:12,phi:25,c:2,A:.7},{s3:5,phi:38,c:1,A:.3}]){
  const slope=Math.tan(p.phi*Math.PI/180),gap=r=>(p.c+r.now.center*slope)/Math.hypot(1,slope)-r.now.radius;
  near(gap(computeMohr({...p,load:100})),0,1e-9,'相切');assert.ok(gap(computeMohr({...p,load:60}))>.1);
  const r=computeMohr({...p,load:100});near(r.tau,r.strength,1e-9);near(r.now.s1-r.now.u,r.now.high,1e-9);near(Math.hypot(r.sigma-r.now.center,r.tau),r.now.radius,1e-9);
 }
});

test('擋土牆：壓力分布逐層積分等於總推力與彎矩',()=>{
 const r=computeRankineWall({H:6,phi:30,c:0,zw:3,q:1});let P=0,M=0;
 for(let i=1;i<r.profile.length;i++){const a=r.profile[i-1],b=r.profile[i],h=b.z-a.z;P+=(a.total+b.total)/2*h;M+=h*(a.total*(r.H-a.z)+b.total*(r.H-b.z))/2-h**2*0;}
 near(P,r.Ptotal,.02);near(M,r.Mtotal,.15);
 // Ka=1/3; γ 1.8 above water, submerged below: hand calculation of the base pressure.
 const base=r.profile.at(-1);near(base.pa,(1+r.gamma*3+r.gammaSub*3)/3,1e-6);near(base.u,3,1e-9);
});
