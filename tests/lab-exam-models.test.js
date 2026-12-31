// Independent checks for the exam experiments: every result is reached again by another method.
import test from 'node:test';
import assert from 'node:assert/strict';
import {computeSpringBeam,computeHingedInfluence,computeUnevenPortal,computeBracedPanel} from '../site/studio/lab/exam-structural.js';
import {computePrestressRange,computeTBeam,computeCapacityShear,computeFootingShear} from '../site/studio/lab/exam-concrete.js';
import {computePlasticBeam,computeBeamColumn,computeBlockShear,computeFrameColumn,computeWeldGroup,effectiveLength} from '../site/studio/lab/exam-steel.js';
import {computePulse,pulseAt,computeModalCombination,cqcFactor,computeDuctility,computeFrictionPendulum} from '../site/studio/lab/exam-dynamics.js';
import {computeSeepage,computeElogp,computeGravityWall,computePile,computeCompaction} from '../site/studio/lab/exam-soil.js';

const near=(a,b,tol,what='')=>assert.ok(Math.abs(a-b)<=tol,`${what} ${a} ≈ ${b}（±${tol}）`);
const close=(a,b,rel=1e-3,what='')=>near(a,b,rel*Math.max(1e-9,Math.abs(b)),what);
// Midpoint rule.
const area=(f,a,b,n=4000)=>{const h=(b-a)/n;let s=0;for(let i=0;i<n;i++)s+=f(a+(i+.5)*h);return s*h;};
function solve(A,b){
 const n=b.length,m=A.map((r,i)=>[...r,b[i]]);
 for(let i=0;i<n;i++){let p=i;for(let j=i;j<n;j++)if(Math.abs(m[j][i])>Math.abs(m[p][i]))p=j;[m[i],m[p]]=[m[p],m[i]];for(let j=0;j<n;j++)if(j!==i&&m[j][i]){const f=m[j][i]/m[i][i];for(let k=i;k<=n;k++)m[j][k]-=f*m[i][k];}}
 return m.map((r,i)=>r[n]/r[i]);
}
// Beam element: deflection down, rotation clockwise.
const beamK=(EI,L)=>[[12,6*L,-12,6*L],[6*L,4*L*L,-6*L,2*L*L],[-12,-6*L,12,-6*L],[6*L,2*L*L,-6*L,4*L*L]].map(r=>r.map(v=>v*EI/L**3));

test('彈簧支承：與梁元素加彈簧的勁度解相同',()=>{
 for(const p of [{kappa:3,q:20,L:6,gap:0},{kappa:.3,q:35,L:7.5,gap:0},{kappa:12,q:20,L:6,gap:15},{kappa:3,q:10,L:5,gap:30}]){
  const r=computeSpringBeam(p),{q,L}=p,EI=80000,k=p.kappa*3*EI/L**3,g=p.gap/1000,K=beamK(EI,L).slice(2).map(x=>x.slice(2)),F=[q*L/2,-q*L*L/12];
  let u=solve(K,F);if(u[0]>g)u=solve([[K[0][0]+k,K[0][1]],K[1]],[F[0]+k*g,F[1]]);
  const R=Math.max(0,k*(u[0]-g));near(r.R,R,1e-6,'反力');near(r.tip,u[0],1e-9,'端位移');near(r.MA,R*L-q*L*L/2,1e-6,'固定端彎矩');
 }
});

test('內鉸梁影響線：與逐點加載的有限元素解相同',()=>{
 for(const [L,a,hinge] of [[10,2.5,1],[8,1,1],[10,2.5,0],[12,4,1]]){
  const h=.5,n=2*L/h,jh=hinge?(L+a)/h:-1,N=2*(n+1)+1,EI=1000,K=Array.from({length:N},()=>Array(N).fill(0)),k=beamK(EI,h);
  const dof=e=>[2*e,e===jh?N-1:2*e+1,2*e+2,2*e+3];
  for(let e=0;e<n;e++){const d=dof(e);for(let i=0;i<4;i++)for(let j=0;j<4;j++)K[d[i]][d[j]]+=k[i][j];}
  if(!hinge)K[N-1][N-1]=1;const fixed=[0,2*(L/h),2*n];for(const s of fixed)for(let j=0;j<N;j++)K[s][j]=s===j?1:0;
  const picked={};for(const want of ['RA','RB','MB','MD'])picked[want]=computeHingedInfluence({L,a,hinge,want});
  for(let i=1;i<n;i+=3){
   const F=Array(N).fill(0);if(!fixed.includes(2*i))F[2*i]=1;const u=solve(K,F),end=e=>k.map(row=>dof(e).reduce((s,d,j)=>s+row[j]*u[d],0)),x=i*h;
   const at=(node)=>end(node)[1],RA=-end(0)[0],RB=-(end(L/h-1)[2]+end(L/h)[0]);
   if(fixed.includes(2*i))continue;
   near(picked.RA.at(x),RA,1e-6,`RA x=${x}`);near(picked.RB.at(x),RB,1e-6,`RB x=${x}`);near(picked.MB.at(x),at(L/h),1e-6,`MB x=${x}`);near(picked.MD.at(x),at(L/2/h),1e-6,`MD x=${x}`);
  }
 }
});

test('不等高門架：平衡，且柱頂位移與梁端轉角由彎矩積分得到相同值',()=>{
 for(const p of [{h2:2.5,gamma:2,base:1,H:60},{h2:2,gamma:.4,base:0,H:90},{h2:5.5,gamma:6,base:1,H:40},{h2:1.5,gamma:1,base:0,H:60}]){
  const r=computeUnevenPortal(p),EI=30000,EIb=p.gamma*EI/4*6;near(r.V1+r.V2,p.H,1e-6);
  const col=(h,low,top)=>({turn:area(y=>low-(low+top)*y/h,0,h)/EI,move:area(y=>(low-(low+top)*y/h)*(h-y),0,h)/EI});
  const left=col(4,r.low1,r.top1);near(left.move,r.D,1e-6,'左柱側移');near(left.turn,r.B,1e-6,'左節點轉角');
  if(p.base){const right=col(p.h2,r.low2,r.top2);near(right.move,r.D,1e-6,'右柱側移');near(right.turn,r.Q,1e-6,'右節點轉角');}
  else near(r.Q*p.h2+r.top2*p.h2**2/(3*EI),r.D,1e-6,'鉸接柱側移');
  // Beam end rotations from the two end moments, simple-beam formulae.
  near(r.B,(2*r.top1-r.top2)*6/(6*EIb),1e-6,'梁左端');near(r.Q,(2*r.top2-r.top1)*6/(6*EIb),1e-6,'梁右端');
 }
});

test('交叉斜桿：切斷 BC 的力法，內力與節點平衡相符；製造誤差也包含在內',()=>{
 for(const p of [{H:80,fit:0,Pcr:260,ratio:2},{H:60,fit:3,Pcr:260,ratio:1},{H:0,fit:2,Pcr:120,ratio:2},{H:120,fit:1,Pcr:200,ratio:5}]){
  const r=computeBracedPanel(p),E=2e8,A=1e-3,H=p.H,bars={AD:[1.25*H,1,5,A,-p.fit/1000],BC:[0,1,5,A,0],AC:[0,-.6,3,p.ratio*A,0],BD:[-.75*H,-.6,3,p.ratio*A,0],CD:[-H,-.8,4,p.ratio*A,0]};
  let d0=0,d1=0;for(const [N0,n,L,a,e] of Object.values(bars)){d0+=n*(N0*L/(E*a)+e);d1+=n*n*L/(E*a);}const X=-d0/d1;
  for(const [k,[N0,n]] of Object.entries(bars))near(r.N[k],N0+X*n,1e-6,k);near(.8*(r.N.AD-r.N.BC),H,1e-6,'水平平衡');
 }
 const r=computeBracedPanel({H:150,fit:0,Pcr:60,ratio:2});assert.equal(r.lost,true);near(r.N.AD,187.5,1e-6);near(r.N.BC,0,1e-9);near(computeBracedPanel({H:r.Hcr*.999999,fit:0,Pcr:60,ratio:2}).N.BC,-60,1e-3,'挫屈瞬間');
});

test('預力梁：斷面應力積分回到 P 與彎矩；可行範圍的兩端剛好用滿一項容許應力',()=>{
 for(const p of [{P:150,e:24,w:2.5,L:12,loss:20},{P:260,e:0,w:1.5,L:12,loss:20},{P:120,e:18,w:1,L:10,loss:15}]){
  const r=computePrestressRange(p),b=40,h=80;
  for(const [s,N,M] of [[r.initial,p.P,.04*.8*0+.768*p.L**2/8],[r.service,p.P*(1-p.loss/100),(.768+p.w)*p.L**2/8]]){
   const f=y=>s.bottom+(s.top-s.bottom)*y/h;close(area(y=>f(y)*b,0,h)/1000,N,1e-6,'合力');near(area(y=>f(y)*b*(y-h/2),0,h)/1e5,M-N*p.e/100,1e-3,'彎矩');
  }
  if(r.Pmin<r.Pmax)for(const [P,out] of [[r.Pmin,-1],[r.Pmax,1]]){const on=computePrestressRange({...p,P}).worst;near(on[2]/on[3],1,1e-6);assert.equal(computePrestressRange({...p,P:P+out}).zone==='ok',false);assert.equal(computePrestressRange({...p,P:P-out}).zone,'ok');}
 }
});

test('T 梁：把壓力塊切成薄片，合力等於拉力、力矩等於 Mn',()=>{
 for(const p of [{As:40,bf:100,hf:12,bw:35,d:60,fc:280},{As:75,bf:80,hf:12,bw:35,d:60,fc:280},{As:125,bf:80,hf:12,bw:35,d:60,fc:280},{As:90,bf:120,hf:8,bw:30,d:55,fc:350}]){
  const r=computeTBeam(p),b1=p.fc<=280?.85:.85-.05*(p.fc-280)/70,wide=y=>y<p.hf?p.bf:p.bw,f=.85*p.fc/1000,force=c=>area(y=>f*wide(y),0,b1*c),steel=c=>p.As*Math.min(4200,2.04e6*.003*(p.d-c)/c)/1000;
  let lo=.5,hi=p.d;for(let i=0;i<50;i++){const c=(lo+hi)/2;if(force(c)>steel(c))hi=c;else lo=c;}
  close(r.c,lo,2e-3,'中性軸');close(r.Mn,area(y=>f*wide(y)*(p.d-y),0,b1*lo)/100,2e-3,'Mn');
  const et=.003*(p.d-lo)/lo,ety=4200/2.04e6;near(r.phi,Math.min(.9,Math.max(.65,.65+.25*(et-ety)/.003)),2e-3,'φ');
 }
});

test('耐震梁：Mpr 由切片求得、剪力由整根梁平衡求得、箍筋剛好補足剪力強度',()=>{
 for(const p of [{ln:6,top:6,bottom:4,wu:3,legs:4},{ln:3,top:7,bottom:6,wu:3,legs:4},{ln:10,top:4,bottom:3,wu:9,legs:4}]){
  const r=computeCapacityShear(p),mpr=(n,n2)=>{const at=c=>{const a=.85*c,Cc=area(()=>.238*40,0,a,50),e=.003*(c-7)/c,Cs=n2*5.07*(Math.max(-5.25,Math.min(5.25,2040*e))-(a>7?.238:0));return {sum:Cc+Cs-n*5.07*5.25,M:(Cc*(63-a/2)+Cs*56)/100};};let lo=1,hi=60;for(let i=0;i<60;i++){const c=(lo+hi)/2;if(at(c).sum>0)hi=c;else lo=c;}return at(lo).M;};
  const M1=mpr(p.top,p.bottom),M2=mpr(p.bottom,p.top);close(r.neg.M,M1,1e-4);close(r.pos.M,M2,1e-4);
  // Moments about the far support: R·ln = Mpr1 + Mpr2 + wu·ln·ln/2.
  const Ve=(M1+M2+p.wu*p.ln*p.ln/2)/p.ln;close(r.Ve,Ve,1e-4);assert.equal(r.zero,(M1+M2)/p.ln>=.5*Ve);
  if(r.need<Infinity)close(.75*(r.Vc+r.Av*4.2*63/r.need),Ve,1e-4,'φVn');near(r.cap,Math.min(63/4,15,6*2.54),1e-9);
 }
});

test('基腳：需求由土壓力逐格相加，強度換成磅制原式核對',()=>{
 for(const p of [{d:50,Pu:216,B:300,c1:40,fc:280,rho:.33},{d:50,Pu:320,B:350,c1:160,fc:280,rho:.33},{d:45,Pu:260,B:220,c1:40,fc:280,rho:1},{d:30,Pu:300,B:400,c1:60,fc:210,rho:.6}]){
  const r=computeFootingShear(p),n=800,s=p.B/n,q=p.Pu/p.B**2;let out=0,strip=0;
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=Math.abs((i+.5)*s-p.B/2),y=Math.abs((j+.5)*s-p.B/2);if(x>(p.c1+p.d)/2||y>(40+p.d)/2)out+=q*s*s;if((j+.5)*s-p.B/2>20+p.d)strip+=q*s*s;}
  close(r.Vp,out,6e-3,'穿孔需求');close(r.Vb,strip,1.5e-2,'單向需求');
  const psi=14.2233,f=Math.sqrt(p.fc*psi)/psi,bo=2*(p.c1+40+2*p.d),beta=p.c1/40,v=Math.min(4,2+4/beta,2+40*p.d/bo)*f,w=8*Math.cbrt(p.rho/100)*f;
  close(r.punch,.75*v*bo*p.d/1000,2e-3,'穿孔強度');close(r.way,.75*w*p.B*p.d/1000,2e-3,'單向強度');
 }
});

test('塑性梁：崩塌載重等於機構虛功解，變位等於彎矩圖積分',()=>{
 for(const p of [{ratio:.35,ends:2,L:8,Fy:2.5},{ratio:.5,ends:1,L:8,Fy:2.5},{ratio:.7,ends:2,L:6,Fy:3.5},{ratio:.25,ends:1,L:10,Fy:2.5}]){
  const r=computePlasticBeam({...p,section:'H400x200',P:0}),{a,b,L,Mp}=r;close(r.Pu,p.ends===2?2*Mp*L/(a*b):Mp*(L+b)/(a*b),1e-9,'Pu');
  for(const f of [.4,.8,.93,.99]){
   const s=computePlasticBeam({...p,section:'H400x200',P:f*r.Pu}),M=x=>x<a?-s.MA+(s.MC+s.MA)*x/a:s.MC-(s.MC+s.MB)*(x-a)/b;for(const m of [s.MA,s.MB,s.MC])assert.ok(m<=Mp+1e-6);
   near((s.MC+s.MA)/a+(s.MC+s.MB)/b,s.P,1e-6,'載重點平衡');
   // Unit load on a simple beam while the load point is elastic; on a cantilever from the elastic end once it has yielded.
   const d=!s.hinges.has('C')?area(x=>M(x)*(x<a?b*x/L:a*(L-x)/L),0,L):!s.hinges.has('A')?area(x=>-M(x)*(a-x),0,a):area(x=>-M(x)*(x-a),a,L);close(s.delta,d/s.EI,1e-4,`變位 ${f}`);
  }
 }
});

test('梁柱：放大係數等於二階微分方程的差分解；互制線端點與最大軸力一致',()=>{
 for(const [L,Pu] of [[9,110],[6,60],[12,80]]){
  const r=computeBeamColumn({Pu,M0:12,L,Ly:3,Cm:1,section:'H400x200',Fy:3.5}),n=200,h=100*L/n,EI=2040*r.sec.Ix,m=n-1,lo=Array(m).fill(EI/h**2),di=Array(m).fill(-2*EI/h**2+Pu),rhs=Array.from({length:m},(_,i)=>-1200*Math.sin(Math.PI*(i+1)/n));
  for(let i=1;i<m;i++){const w=lo[i]/di[i-1];di[i]-=w*lo[i];rhs[i]-=w*rhs[i-1];}const v=Array(m);v[m-1]=rhs[m-1]/di[m-1];for(let i=m-2;i>=0;i--)v[i]=(rhs[i]-lo[i]*v[i+1])/di[i];
  close(r.B1,(1200+Pu*v[n/2-1])/1200,1e-3,'B₁');
  const l=Math.max(100*L/r.sec.rx,300/r.sec.ry)/Math.PI*Math.sqrt(3.5/2040);close(r.phiPn,.85*r.sec.A*3.5*(l<=1.5?Math.exp(-.419*l*l):.877/l/l),1e-9);
  const top=computeBeamColumn({Pu:r.Pmax,M0:12,L,Ly:3,Cm:1,section:'H400x200',Fy:3.5});near(top.ratio,1,1e-6);
 }
 assert.equal(computeBeamColumn({Pu:110,M0:12,L:9,Ly:3,Cm:.2,section:'H400x200',Fy:3.5}).B1,1);
});

test('塊狀剪斷：沿撕裂路徑逐點量淨長，三條路徑取最小',()=>{
 for(const p of [{s:5.5,n:2,g:7,e1:3,e2:4,t:1.2,steel:'A36'},{s:5,n:2,g:12,e1:4,e2:2.5,t:1.2,steel:'A36'},{s:6,n:4,g:7,e1:4,e2:4,t:1,steel:'A572'}]){
  const r=computeBlockShear(p),[Fy,Fu]=p.steel==='A36'?[2.5,4.1]:[3.5,4.6],W=p.g+2*p.e2,Lv=p.e1+(p.n-1)*p.s,rows=[p.e2,p.e2+p.g],xs=Array.from({length:p.n},(_,i)=>p.e1+i*p.s);
  const solid=(x,y)=>!rows.some(ry=>xs.some(cx=>(x-cx)**2+(y-ry)**2<1.15**2)),shear=y=>area(x=>solid(x,y)?1:0,0,Lv,40000),pull=(a,b)=>area(y=>solid(Lv,y)?1:0,a,b,40000);
  const block=(sy,pulls)=>{const Agv=sy.length*Lv*p.t,Anv=sy.reduce((s,y)=>s+shear(y),0)*p.t,Agt=pulls.reduce((s,[a,b])=>s+b-a,0)*p.t,Ant=pulls.reduce((s,[a,b])=>s+pull(a,b),0)*p.t;return .75*Math.min(Fu*Ant>=.6*Fu*Anv?.6*Fy*Agv+Fu*Ant:.6*Fu*Anv+Fy*Agt,.6*Fu*Anv+Fu*Ant);};
  const all=[block(rows,[[rows[0],rows[1]]]),block(rows,[[0,rows[0]],[rows[1],W]]),block([rows[0]],[[rows[0],W]])];close(r.block.R,Math.min(...all),1e-3,'塊狀剪斷');
  close(r.net,.75*Fu*pull(0,W)*p.t,1e-3,'淨斷面');close(r.T,Math.min(.9*Fy*W*p.t,r.net,Math.min(...all)),1e-3);
 }
});

test('構架柱 K：與加旋轉彈簧的柱有限元素挫屈解相同',()=>{
 function buckling(GA,GB,sway){
  // EI = L = 1; joint springs 6/G for sway frames and 2/G for braced frames.
  const n=10,h=1/n,N=2*(n+1),k=beamK(1,h),g=[[36,3*h,-36,3*h],[3*h,4*h*h,-3*h,-h*h],[-36,-3*h,36,-3*h],[3*h,-h*h,-3*h,4*h*h]].map(r=>r.map(v=>v/(30*h))),held=sway?[0]:[0,2*n],free=[...Array(N).keys()].filter(i=>!held.includes(i)),spring=(sway?6:2);
  const negatives=P=>{const K=Array.from({length:N},()=>Array(N).fill(0));for(let e=0;e<n;e++)for(let i=0;i<4;i++)for(let j=0;j<4;j++)K[2*e+i][2*e+j]+=k[i][j]-P*g[i][j];K[1][1]+=spring/GB;K[N-1][N-1]+=spring/GA;const m=free.map(i=>free.map(j=>K[i][j]));let c=0;for(let i=0;i<m.length;i++){if(m[i][i]<0)c++;for(let j=i+1;j<m.length;j++){const f=m[j][i]/m[i][i];for(let q=i;q<m.length;q++)m[j][q]-=f*m[i][q];}}return c;};
  let lo=.01,hi=45;for(let i=0;i<50;i++){const P=(lo+hi)/2;if(negatives(P)>0)hi=P;else lo=P;}return Math.PI/Math.sqrt(lo);
 }
 for(const [GA,GB] of [[1,10],[1,1],[5,10],[.25,1],[10,10]])for(const sway of [true,false])close(effectiveLength(GA,GB,sway),buckling(GA,GB,sway),1e-3,`G ${GA}、${GB}、側移 ${sway}`);
 const r=computeFrameColumn({beta:1,sway:1,base:0,beams:1,L:5});assert.deepEqual([r.GA,r.GB],[1,10]);near(r.K,r.approx,.03);assert.equal(computeFrameColumn({beta:1,sway:1,base:0,beams:2,L:5}).GA,.5);
});

test('偏心銲道：切成小段後，合力等於載重、合力矩等於扭矩',()=>{
 for(const layout of ['C','H','V']){
  const p={ex:15,P:12,b:10,d:20,a:8,layout},r=computeWeldGroup(p),n=2000;let Lw=0,Sx=0,Ip=0,Fx=0,Fy=0,T=0;const bits=[];
  for(const [x1,y1,x2,y2] of r.lines){const L=Math.hypot(x2-x1,y2-y1);for(let i=0;i<n;i++){const u=(i+.5)/n;bits.push([x1+(x2-x1)*u,y1+(y2-y1)*u,L/n]);}}
  for(const [x,,l] of bits){Lw+=l;Sx+=l*x;}const xb=Sx/Lw;for(const [x,y,l] of bits)Ip+=l*((x-xb)**2+y*y);close(r.xb,xb,1e-6);close(r.Ip,Ip,1e-5);
  let most=0;for(const [x,y,l] of bits){const f=r.force(x,y);Fx+=f.fx*l;Fy+=f.fy*l;T+=(f.fy*(x-xb)+f.fx*y)*l;most=Math.max(most,Math.hypot(f.fx,f.fy));}
  near(Fx,0,1e-6);close(Fy,12,1e-6);close(T,12*(15+10-xb),1e-5,'扭矩');close(r.worst.f,most,2e-3,'最大單位力');near(computeWeldGroup({...p,a:r.need}).ratio,1,1e-9);
 }
 near(computeWeldGroup({ex:15,P:12,b:10,d:20,a:8,layout:'C'}).xb,10*10/(2*10+20),1e-9);
});

test('脈衝反應：與逐步數值積分相同',()=>{
 const shape={sine:u=>Math.sin(Math.PI*u),box:()=>1,tri:u=>1-Math.abs(2*u-1)},w2=4*Math.PI**2;
 for(const kind of ['sine','box','tri'])for(const ratio of [.15,.5,.81,1,1.7]){
  // T = 1, static displacement 1; Runge–Kutta, with the end of the pulse on a step.
  const f=t=>t<ratio?shape[kind](t/ratio):0,h=ratio/Math.ceil(ratio*2000);let u=0,v=0,t=0,most=0;const seen=[];
  for(let i=0;t<ratio+1.2;i++){const inside=t<ratio-h/2,p=x=>inside?shape[kind](Math.min(1,x/ratio)):0,a=(x,y)=>w2*(p(x)-y),k1=v,l1=a(t,u),k2=v+h/2*l1,l2=a(t+h/2,u+h/2*k1),k3=v+h/2*l2,l3=a(t+h/2,u+h/2*k2),k4=v+h*l3,l4=a(t+h,u+h*k3);u+=h/6*(k1+2*k2+2*k3+k4);v+=h/6*(l1+2*l2+2*l3+l4);t+=h;most=Math.max(most,Math.abs(u));if(i%97===0)seen.push([t,u]);}
  for(const [x,y] of seen)near(pulseAt(kind,ratio,x),y,2e-3,`${kind} ${ratio} t=${x}`);close(computePulse({kind,ratio}).peak,most,2e-3,`${kind} ${ratio} 最大值`);assert.ok(f(0)>=0);
 }
 const short=computePulse({kind:'sine',ratio:.1});close(short.peak,short.impulse,.03,'短脈衝近似衝量');
});

test('CQC：相關係數等於兩個振態受白噪音的互相關積分',()=>{
 for(const [r,z] of [[.85,.05],[.95,.05],[.6,.1],[.7,.2]]){
  // Displacement response of oscillators at 1 and 1/r rad/s with equal damping.
  const w1=1,w2=1/r,H=(w,a)=>{const x=a*a-w*w,y=2*z*a*w,m=x*x+y*y;return [x/m,-y/m];},pair=(a,b)=>area(w=>{const p=H(w,a),q=H(w,b);return p[0]*q[0]+p[1]*q[1];},0,60,120000);
  close(cqcFactor(r,z),pair(w1,w2)/Math.sqrt(pair(w1,w1)*pair(w2,w2)),2e-3,`r=${r}`);
 }
 const same=computeModalCombination({ratio:1,sign:1,r1:40,r2:25,zeta:5});near(same.cqc,65,1e-9);near(computeModalCombination({ratio:1,sign:-1,r1:40,r2:25,zeta:5}).cqc,15,1e-9);
 const v=computeModalCombination({ratio:.85,sign:-1,r1:40,r2:25,zeta:5}),q=v.angle*Math.PI/180;near(v.cqc,Math.hypot(40+25*Math.cos(q),25*Math.sin(q)),1e-9,'向量合成');
});

test('韌性：短週期兩塊面積相等、長週期位移相等，Fu 在分段點連續',()=>{
 for(const [R,basin,Ra] of [[4,0,3],[4,1,2.5],[4.8,0,1+3.8/1.5]]){
  near(computeDuctility({x:1.2,R,basin}).Ra,Ra,1e-9);
  const s=computeDuctility({x:.4,R,basin});near(s.Vy*s.dy/2+s.Vy*(s.du-s.dy),.5,1e-9,'等能量');near(s.du/s.dy,Ra,1e-9);
  const l=computeDuctility({x:1.5,R,basin});near(l.du,1,1e-9,'等位移');
  for(const x of [.2,.6,1])near(computeDuctility({x:x-1e-7,R,basin}).Fu,computeDuctility({x:x+1e-7,R,basin}).Fu,1e-5,'連續');near(computeDuctility({x:0,R,basin}).Fu,1,1e-9);
 }
});

test('摩擦單擺：阻尼比等於迴圈面積，等效週期等於割線勁度的週期',()=>{
 for(const p of [{D:20,R:2,mu:6},{D:35,R:4,mu:5},{D:8,R:2,mu:6}]){
  const r=computeFrictionPendulum(p),D=p.D/100,mu=p.mu/100,n=20000;let W=0;for(let i=0;i<n;i++){const a=2*Math.PI*(i+.5)/n,x=D*Math.sin(a),v=Math.cos(a);W+=(x/p.R+mu*Math.sign(v))*D*v*2*Math.PI/n;}
  const secant=(D/p.R+mu)/D;close(r.xi,W/(2*Math.PI*secant*D*D),1e-4,'ξe');close(r.Te,2*Math.PI*Math.sqrt(1/(9.81*secant)),1e-9,'Te');assert.equal(r.back,D/p.R>mu);
 }
});

test('滲流：有效應力等於浮重減滲透力，臨界水頭差時底部為零',()=>{
 for(const p of [{h:.8,H:2,sat:2,q:0},{h:-1,H:3,sat:1.9,q:.5},{h:1.6,H:2,sat:1.85,q:1}]){
  const r=computeSeepage(p);for(const z of [.3*p.H,p.H]){
   // Head drops linearly: water pressure from total head, soil layer by layer for the body forces.
   const head=1+p.h*z/p.H,u=head+z;near(r.pore(z),u,1e-9);near(r.net(z),p.q+area(()=>p.sat-1-p.h/p.H,0,z,50),1e-9);near(r.total(z)-r.pore(z),r.net(z),1e-9);
  }
  near(computeSeepage({...p,h:r.hc}).bottom,0,1e-9);
 }
});

test('壓密沉陷：把加載分成小步累加孔隙比變化',()=>{
 for(const p of [{ds:16,s0:8,sp:14,Cc:.4,Cr:.06,H:4,e0:1},{ds:6,s0:8,sp:16,Cc:.4,Cr:.06,H:4,e0:1},{ds:30,s0:12,sp:12,Cc:.55,Cr:.05,H:6,e0:1.4}]){
  const r=computeElogp(p),de=area(s=>(s<p.sp?p.Cr:p.Cc)/(s*Math.LN10),p.s0,p.s0+p.ds,40000);close(r.S,100*p.H*de/(1+p.e0),1e-3);near(r.ef,p.e0-de,1e-3);near(r.S1+r.S2,r.S,1e-9);
 }
});

test('重力牆：土壓與牆重逐條相加，基底壓力的合力與位置回到平衡',()=>{
 for(const p of [{B:3.8,clay:0,H:5,phi:32,q:1},{B:3,clay:1,H:5,phi:32,q:1},{B:2.5,clay:0,H:5,phi:36,q:2}]){
  const r=computeGravityWall(p),Ka=(1-Math.sin(p.phi*Math.PI/180))/(1+Math.sin(p.phi*Math.PI/180)),s=z=>Ka*(1.8*z+p.q),Pa=area(s,0,p.H),Mo=area(z=>s(z)*(p.H-z),0,p.H);close(r.Pa,Pa,1e-5);close(r.Mo,Mo,1e-5);
  // Vertical back, sloping face: height of the wall at distance x from the toe.
  const tall=x=>x>=p.B-.5?p.H:p.H*x/(p.B-.5),V=area(x=>2.4*tall(x),0,p.B),Mr=area(x=>2.4*tall(x)*x,0,p.B);close(r.V,V,1e-4);close(r.Mr,Mr,1e-4);
  close(r.turn,Mr/Mo,1e-4);close(r.slide,(p.clay?4*p.B:.5*V)/Pa,1e-4);
  const press=x=>x>r.contact?0:r.q1+(r.q2-r.q1)*x/r.contact;close(area(press,0,p.B),V,2e-3,'基底合力');close(area(x=>press(x)*x,0,p.B),Mr-Mo,3e-3,'基底力矩');
 }
});

test('單樁：摩擦力逐段相加，軸力由上往下平衡，容許載重符合規範式',()=>{
 for(const p of [{L:22,nsf:1,Q:60,Hc:10,cu:3,D:.6},{L:32,nsf:1,Q:20,Hc:16,cu:5,D:.6},{L:22,nsf:0,Q:60,Hc:10,cu:3,D:.6}]){
  const r=computePile(p),per=Math.PI*p.D,s=z=>{const y=Math.min(z,20*p.D);return .7*Math.min(y,p.Hc)+Math.max(0,y-p.Hc);},Qf=area(z=>per*.45*s(z),p.Hc,p.L),Qc=per*p.cu*p.Hc,Rp=Math.PI*p.D**2/4*40*s(p.L);
  close(r.Fs,Qf,1e-3);close(r.Fc,Qc,1e-9);close(r.Qp,Rp,1e-9);const normal=(Qf+Qc+Rp)/3;close(r.allow,p.nsf?Math.min(normal,(Rp+Qf)/1.2-Qc):normal,1e-3,'容許載重');
  if(p.nsf){near(r.axial(p.Hc),p.Q+Qc,1e-6);assert.ok(r.line.every(q=>q.x<=r.peak+1e-9));}else near(Math.max(...r.line.map(q=>q.x)),p.Q,1e-9);
  const z=.75*p.L;if(z>p.Hc)near(r.axial(z),Math.max(0,p.Q+(p.nsf?1:-1)*Qc>0?p.Q+(p.nsf?1:-1)*Qc-area(y=>per*.45*s(y),p.Hc,z):0),.05,'軸力');
 }
});

test('夯實：三相體積相加為 1、飽和線的飽和度為 100%、合格範圍兩端剛好等於規定值',()=>{
 for(const p of [{w:14,effort:1,target:95,wn:9,Gs:2.68},{w:12.5,effort:4.5,target:95,wn:9,Gs:2.68},{w:19,effort:2,target:92,wn:21,Gs:2.7}]){
  const r=computeCompaction(p),Vs=r.gd/p.Gs,Vw=r.gd*p.w/100;near(r.solid,Vs,1e-9);near(r.water,Vw,1e-9);near(r.air,1-Vs-Vw,1e-9);near(r.S,100*Vw/(1-Vs),1e-6);
  const z=r.full(p.w);near(z/p.Gs+z*p.w/100,1,1e-9,'零空氣孔隙');assert.ok(r.gd<z);for(const w of r.range)near(computeCompaction({...p,w}).RC,p.target/100,1e-9);near(r.add,1000*r.gd*(p.w-p.wn)/100,1e-9);
 }
});
