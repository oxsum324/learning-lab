// Structural dynamics: experiments built around past-paper topics.
import {C,board,axes,reader,samples,fix,niceMax,px,set,pathOf} from './stage.js?v=0.73.0';
import {num,clamp,signed,ease,cubic,title,right,table} from './parts.js?v=0.73.0';
import {allowable,reduction} from '../seismic-table.js?v=0.73.0';

const range=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));

// Undamped oscillator under one pulse; time in natural periods, displacement in p0/k.
export const PULSES={sine:'半正弦波',box:'矩形波',tri:'對稱三角波'};
const pulseForce=(kind,u)=>u<0||u>1?0:kind==='box'?1:kind==='tri'?1-Math.abs(2*u-1):Math.sin(Math.PI*u);
function during(kind,r,t){
 const w=2*Math.PI,one=1-Math.cos(w*t);
 if(kind==='box')return [one,w*Math.sin(w*t)];
 if(kind==='tri'){
  // Ramp up, then a ramp of twice the slope downward from half way.
  const g=2/r,ramp=s=>s>0?[s-Math.sin(w*s)/w,1-Math.cos(w*s)]:[0,0],a=ramp(t),b=ramp(t-r/2);return [g*(a[0]-2*b[0]),g*(a[1]-2*b[1])];
 }
 const beta=.5/r;if(Math.abs(beta-1)<1e-6)return [(Math.sin(w*t)-w*t*Math.cos(w*t))/2,w*w*t*Math.sin(w*t)/2];
 return [(Math.sin(beta*w*t)-beta*Math.sin(w*t))/(1-beta*beta),beta*w*(Math.cos(beta*w*t)-Math.cos(w*t))/(1-beta*beta)];
}
export function pulseAt(kind,r,t){
 if(t<=r)return during(kind,r,Math.max(0,t))[0];
 const [u,v]=during(kind,r,r),w=2*Math.PI;return u*Math.cos(w*(t-r))+v/w*Math.sin(w*(t-r));
}
export function pulsePeak(kind,r){
 const n=Math.ceil(240*Math.max(r,.2));let inside=0;for(let i=0;i<=n;i++)inside=Math.max(inside,Math.abs(during(kind,r,r*i/n)[0]));
 const [u,v]=during(kind,r,r),after=Math.hypot(u,v/(2*Math.PI));return {inside,after,peak:Math.max(inside,after)};
}
const shock={};
const shockCurve=kind=>shock[kind]??=range(120,t=>{const x=.02+2.98*t;return {x,v:pulsePeak(kind,x).peak};});
export function computePulse(p={}){
 const kind=PULSES[p.kind]?p.kind:'sine',ratio=num(p.ratio,.5),T=num(p.T,.6),k=2000,p0=num(p.p0,100),area={sine:2/Math.PI,box:1,tri:.5}[kind],now=pulsePeak(kind,ratio),impulse=2*Math.PI*ratio*area,later=now.after>now.inside+1e-6,zone=ratio<.25?'impulse':later?'after':'during',ust=1000*p0/k;
 return {kind,ratio,T,td:ratio*T,p0,k,area,...now,impulse,later,zone,ust,umax:now.peak*ust,force:now.peak*p0,span:Math.max(2.5,ratio+1.2),curve:shockCurve(kind),
  zoneLabel:{impulse:'衝量控制：波形幾乎不影響',after:'最大值出現在外力結束以後',during:'最大值出現在外力作用期間'}[zone],
  modeNote:`td／T＝${fix(ratio,2)}，動力放大係數 ${fix(now.peak,3)}，最大位移 ${fix(now.peak*ust)} mm。${zone==='impulse'?`外力很短，可以只算衝量：u＝I／(mω)，得到 ${fix(impulse,3)}，誤差 ${fix(100*Math.abs(impulse/now.peak-1),0)}%。`:later?'外力結束時結構還在往外走，要用結束瞬間的位移和速度當初始條件，算自由振動振幅。':'外力作用時間夠長，最大值在外力還在的時候就發生。'}`};
}
const pulse={
 compute:computePulse,
 tone:r=>({impulse:'info',after:'warn',during:'safe'})[r.zone],
 kpis:r=>[['動力放大係數',fix(r.peak,3),''],['最大位移',fix(r.umax),'mm'],['最大彈性力',fix(r.force),'kN'],['作用期間最大',fix(r.inside,3),''],['結束後振幅',fix(r.after,3),''],['衝量近似值',fix(r.impulse,3),'']],
 draw(r){
  const k=board('受脈衝外力的單自由度結構'),x0=240,y0=214,H=108,amp=46/Math.max(r.peak,1);
  title(k,`${PULSES[r.kind]}，歷時 ${fix(r.td,2)} s`);const said=right(k,'');k.ground(x0-56,y0,40);k.ground(x0+56,y0,40);for(const s of [-1,1])k.line(x0+s*56,y0,x0+s*56,y0-H,C.faint,1.2,'5 5');
  const legs=[0,1].map(()=>k.glow('M0 0',C.blue,5)),mass=k.rect(0,y0-H-34,144,34,{fill:C.body,stroke:C.edge,width:2,r:4}),force=k.arrow(C.red,6),name=k.text(0,y0-H-12,'m',{at:'middle',weight:700});
  k.line(x0-120,y0+30,x0+120,y0+30,C.line,1.2);for(const v of [-1,1]){k.line(x0+72+v*r.peak*amp,y0+24,x0+72+v*r.peak*amp,y0+36,C.amber,2.4);}const mark=k.circle(x0+72,y0+30,5,{fill:C.blue});k.text(x0+72,y0+56,`最大 ${fix(r.umax)} mm`,{at:'middle',size:13.5});
  k.text(16,302,`靜位移 p₀／k ${fix(r.ust)} mm`,{size:13.5,fill:C.soft});k.text(464,302,`T ${fix(r.T,2)} s`,{at:'end',size:13.5,fill:C.soft});
  const p=board('位移歷時與震譜'),m=axes(p,{box:[52,36,408,108],x:[0,r.span,''],y:[-2,2,'位移／靜位移'],yt:[-2,-1,0,1,2],nx:5}),line=samples(160,u=>({x:u*r.span,v:pulseAt(r.kind,r.ratio,u*r.span)}));
  p.text(460,23,'橫軸 t／T',{at:'end',size:13,fill:C.soft});m.area([{x:0,v:0},...samples(60,u=>({x:u*r.ratio,v:pulseForce(r.kind,u)})),{x:r.ratio,v:0}],C.red,.32);m.vline(r.ratio,C.faint);m.curve(line,C.blue,2.4);
  const g=axes(p,{box:[52,196,408,92],x:[0,3,'脈衝歷時／週期 td／T'],y:[0,2.4,'最大動力放大係數'],yt:[0,1,2],nx:6});g.curve(shockCurve('box'),r.kind==='box'?C.blue:C.faint,r.kind==='box'?2.4:1.5);g.curve(shockCurve('tri'),r.kind==='tri'?C.blue:C.faint,r.kind==='tri'?2.4:1.5);g.curve(shockCurve('sine'),r.kind==='sine'?C.blue:C.faint,r.kind==='sine'?2.4:1.5);g.g.path(pathOf([[g.X(0),g.Y(0)],[g.X(.6),g.Y(2*Math.PI*.6*r.area)]]),{stroke:C.amber,width:1.8,dash:'6 5'});
  const dot=p.dot(g.X(r.ratio),g.Y(r.peak),C.blue,5.5),run=p.dot(m.X(0),m.Y(0),C.blue,4.5),a=reader(p,m,[{name:'u',color:C.blue,points:line,unit:'',d:2}],'t／T','',2),b=reader(p,g,[{name:PULSES[r.kind],color:C.blue,points:r.curve,unit:'',d:2}],'td／T','',2);
  return {scene:k.svg,chart:p.svg,legend:[[C.blue,`${PULSES[r.kind]}反應`],[C.red,'外力'],[C.amber,'衝量近似','dash'],[C.faint,'另外兩種波形']],probe(x,y){a(x,y);b(x,y);},tick(t){
   const now=(t*.42)%(r.span+.35),u=now>r.span?0:pulseAt(r.kind,r.ratio,now),f=now>r.span?0:pulseForce(r.kind,now/r.ratio),d=u*amp;
   legs.forEach((g,i)=>{const x=x0+(i?56:-56);g.d(samples(16,v=>[x+cubic(v,0,d,0,0),y0-H*v]));});set(mass,{x:px(x0-72+d)});set(name,{x:px(x0+d)});force.to(x0-78+d-52*f,y0-H-17,x0-76+d,y0-H-17);set(mark,{cx:px(x0+72+d)});said.textContent=now>r.span?'':now<=r.ratio?'外力作用中':'自由振動';run.to(m.X(Math.min(now,r.span)),m.Y(u));dot.pulse(t);
  }};
 }
};

// Two modal peaks combined by the absolute sum, SRSS and CQC.
export const cqcFactor=(r,z)=>8*z*z*(1+r)*r**1.5/((1-r*r)**2+4*z*z*r*(1+r)**2);
export function computeModalCombination(p={}){
 const ratio=num(p.ratio,.85),z=num(p.zeta,5)/100,r1=num(p.r1,40),r2=num(p.r2,25)*(num(p.sign,1)<0?-1:1),at=x=>{const rho=cqcFactor(x,z);return {rho,cqc:Math.sqrt(Math.max(0,r1*r1+r2*r2+2*rho*r1*r2))};},now=at(ratio),srss=Math.hypot(r1,r2),abs=Math.abs(r1)+Math.abs(r2),gap=now.cqc/srss-1,zone=Math.abs(gap)<.03?'apart':gap>0?'more':'less';
 return {ratio,z,r1,r2,...now,srss,abs,gap,zone,angle:Math.acos(clamp(now.rho*Math.sign(r2),-1,1))*180/Math.PI,curve:range(100,t=>({x:.3+.7*t,v:at(.3+.7*t).cqc})),rho3:range(100,t=>({x:.3+.7*t,v:at(.3+.7*t).rho})),
  zoneLabel:{apart:'週期分得開：SRSS 可用',more:'週期接近、同號：SRSS 低估',less:'週期接近、反號：SRSS 高估'}[zone],
  modeNote:`相關係數 ρ＝${fix(now.rho,3)}。CQC＝√(${fix(r1,0)}²＋${fix(Math.abs(r2),0)}²${r2<0?'−':'＋'}2×${fix(now.rho,3)}×${fix(r1,0)}×${fix(Math.abs(r2),0)})＝${fix(now.cqc)}，SRSS＝${fix(srss)}，相差 ${signed(100*gap,0)}%。${zone==='apart'?'兩個振態幾乎獨立，交叉項可以不計。':'兩個振態會同時接近最大值，交叉項不能省。'}`};
}
const combine={
 compute:computeModalCombination,
 tone:r=>({apart:'safe',more:'danger',less:'warn'})[r.zone],
 kpis:r=>[['相關係數 ρ₁₂',fix(r.rho,3),''],['CQC',fix(r.cqc),'mm'],['SRSS',fix(r.srss),'mm'],['絕對值相加',fix(r.abs),'mm'],['CQC 比 SRSS',signed(100*r.gap),'%'],['向量夾角',fix(r.angle,0),'度']],
 draw(r){
  const k=board('兩個振態的振動與向量合成'),box={x:16,w:448},T1=2.2,wave=(i,t)=>Math.cos(2*Math.PI*t/(T1*(i?r.ratio:1)));
  title(k,'兩個振態的時間歷程');const lanes=[[70,C.blue,r.r1,0,'第一振態'],[126,C.amber,r.r2,1,'第二振態']],top=Math.max(Math.abs(r.r1),Math.abs(r.r2),1),paths=lanes.map(([y,color,,,name])=>{k.line(96,y,464,y,C.grid,1.4);k.text(16,y+5,name,{size:13.5,fill:C.soft});return k.glow('M0 0',color,2.4);});
  k.text(16,176,'把 ρ 當成夾角的餘弦，合力長度就是 CQC',{size:13.5,fill:C.soft});
  const s=Math.min(190/Math.max(r.abs,1),96/Math.max(Math.abs(r.r2)*Math.sin(r.angle*Math.PI/180),1)),ox=r.angle>95?150:60,oy=306,th=r.angle*Math.PI/180,p1=[ox+s*r.r1,oy],p2=[p1[0]+s*Math.abs(r.r2)*Math.cos(th),oy-s*Math.abs(r.r2)*Math.sin(th)];
  k.arrow(C.blue,4).to(ox,oy,...p1);k.arrow(C.amber,4).to(...p1,...p2);const sum=k.arrow(C.teal,5);k.path(samples(30,u=>[ox+s*r.srss*Math.cos(u*1.45),oy-s*r.srss*Math.sin(u*1.45)]),{stroke:C.faint,width:1.6,dash:'5 5'});
  table(k,336,464,206,25,[['絕對值',fix(r.abs)],['CQC',fix(r.cqc),C.teal],['SRSS',fix(r.srss),C.faint],['夾角',fix(r.angle,0)+'°']]);
  const p=board('週期比、組合反應與相關係數'),hi=niceMax(r.abs*1.08),m=axes(p,{box:[52,36,408,132],x:[.3,1,''],y:[0,hi,'最大反應（mm）'],xText:false,nx:7});m.hline(r.abs,C.amber);m.hline(r.srss,C.edge,'6 5');m.curve(r.curve,C.teal);
  const g=axes(p,{box:[52,200,408,88],x:[.3,1,'週期比 T₂／T₁'],y:[0,1,'相關係數 ρ'],yt:[0,.5,1],nx:7});g.curve(r.rho3,C.blue);const d1=p.dot(m.X(r.ratio),m.Y(r.cqc),C.teal,5.5),d2=p.dot(g.X(r.ratio),g.Y(r.rho),C.blue,5),a=reader(p,m,[{name:'CQC',color:C.teal,points:r.curve,unit:'mm',d:1}],'T₂／T₁','',2),b=reader(p,g,[{name:'ρ',color:C.blue,points:r.rho3,unit:'',d:3}],'T₂／T₁','',2);
  return {scene:k.svg,chart:p.svg,legend:[[C.teal,'CQC'],[C.edge,'SRSS','dash'],[C.amber,'絕對值相加','dash'],[C.blue,'相關係數']],probe(x,y){a(x,y);b(x,y);},tick(t){
   lanes.forEach(([y,,v,i],n)=>paths[n].d(samples(110,u=>[96+368*u,y-22*v/top*wave(i,t-5*(1-u))])));sum.to(ox,oy,ox+(p2[0]-ox)*(.94+.06*Math.sin(t*2)),oy+(p2[1]-oy)*(.94+.06*Math.sin(t*2)));d1.pulse(t);d2.pulse(t);
  }};
 }
};

// Elastic demand against an elastoplastic frame: equal displacement or equal energy.
export function computeDuctility(p={}){
 const x=num(p.x,1.2),R=num(p.R,4),basin=num(p.basin,0)>=1,SaD=num(p.SaD,.6),Ra=allowable(R,basin),at=v=>reduction(Ra,v),Fu=at(x),Vy=1/Fu,energy=Math.sqrt(2*Ra-1),zone=x>=1?'long':x>.6?'mix':x>=.2?'short':'rigid',mu=Ra;
 return {x,R,basin,SaD,Ra,Fu,Vy,energy,zone,mu,dy:1/Fu,du:mu/Fu,coefficient:SaD/Fu,curve:range(120,t=>({x:2*t,v:at(2*t)})),
  zoneLabel:{long:'長週期：等位移法則',mix:'過渡段：兩個法則之間內插',short:'短週期：等能量法則',rigid:'極短週期：折減效果遞減到 1'}[zone],
  modeNote:{long:`週期夠長時，降伏後的最大位移和彈性時差不多，所以力可以除以容許韌性 Ra＝${fix(Ra,2)}。`,mix:`週期在 0.6T₀～T₀ 之間，Fu 由 √(2Ra−1)＝${fix(energy,2)} 直線增加到 Ra＝${fix(Ra,2)}。`,short:`短週期結構降伏後位移會變大。讓兩塊面積相等，得到 Fu＝√(2Ra−1)＝${fix(energy,2)}，比 Ra 小。`,rigid:`週期接近零時，結構跟著地面動，降伏也減少不了地震力，Fu 逐漸降到 1。`}[zone]+`Fu＝${fix(Fu,2)}，設計力係數由 ${fix(SaD,2)} 降為 ${fix(SaD/Fu,3)}。`};
}
const ductility={
 compute:computeDuctility,
 tone:r=>({long:'safe',mix:'info',short:'warn',rigid:'danger'})[r.zone],
 kpis:r=>[['折減係數 Fu',fix(r.Fu,3),''],['容許韌性 Ra',fix(r.Ra,2),''],['週期比 T／T₀',fix(r.x,2),''],['最大位移／彈性位移',fix(r.du,2),''],['韌性需求 μ',fix(r.mu,2),''],['SaD／Fu',fix(r.coefficient,3),'g']],
 draw(r){
  const k=board('降伏後的構架與相同週期的彈性構架'),y0=246,H=132,xs=[96,232],lim=52/Math.max(1,r.du);
  title(k,'彈性（虛影）與降伏構架');const said=right(k,'');for(const x of xs)k.ground(x,y0,40);
  const ghost=k.path('M0 0',{stroke:C.faint,width:2.4,dash:'7 5'}),frame=k.glow('M0 0',C.blue,5.5),joints=[0,1,2,3].map(()=>k.circle(0,0,7,{fill:C.amber})),push=k.arrow(C.red,5);
  k.text(16,296,'橘點：塑性鉸轉動',{size:13.5,fill:C.soft});const bx=344,bh=150,scale=bh/1.15;for(const [i,name,v,color] of [[0,'彈性',1,C.faint],[1,'設計',r.Vy,C.blue]]){k.rect(bx+i*62,y0-v*scale,40,v*scale,{fill:color,opacity:.85,r:3});k.text(bx+20+i*62,y0+20,name,{at:'middle',size:13.5});k.text(bx+20+i*62,y0-v*scale-8,fix(v*r.SaD,2)+' g',{at:'middle',size:13.5});}
  k.text(bx+51,y0+44,'水平力係數',{at:'middle',size:13.5,fill:C.soft});
  const p=board('力與位移、折減係數與週期'),xm=niceMax(Math.max(1.25,r.du*1.12)),m=axes(p,{box:[52,36,408,108],x:[0,xm,''],y:[0,1.15,'水平力／彈性需求'],yt:[0,.5,1],nx:5});p.text(460,23,'橫軸 位移／彈性位移',{at:'end',size:13,fill:C.soft});
  if(r.zone==='short'){m.area([{x:0,v:0},{x:1,v:1},{x:1,v:0}],C.faint,.45);m.area([{x:0,v:0},{x:r.dy,v:r.Vy},{x:r.du,v:r.Vy},{x:r.du,v:0}],C.teal,.4);}else if(r.zone==='long')m.vline(1,C.amber);
  m.curve([{x:0,v:0},{x:1,v:1}],C.edge,2,'6 5');m.curve([{x:0,v:0},{x:r.dy,v:r.Vy},{x:r.du,v:r.Vy}],C.blue);
  const top=Math.max(2,Math.ceil(r.Ra+.3)),g=axes(p,{box:[52,196,408,92],x:[0,2,'週期比 T／T₀'],y:[0,top,'折減係數 Fu'],yt:[0,1,top],nx:10});g.hline(r.energy,C.teal);for(const v of [.2,.6,1])g.vline(v,C.grid,'none');g.curve(r.curve,C.blue);
  const dot=p.dot(g.X(r.x),g.Y(r.Fu),C.blue,5.5),run=p.dot(m.X(0),m.Y(0),C.blue,4.5),b=reader(p,g,[{name:'Fu',color:C.blue,points:r.curve,unit:'',d:2}],'T／T₀','',2);
  return {scene:k.svg,chart:p.svg,legend:[[C.blue,'設計結構'],[C.edge,'永遠彈性','dash'],...(r.zone==='long'?[[C.amber,'位移相等','dash']]:[]),[C.teal,'等能量 √(2Ra−1)','dash']],probe:b,tick(t){
   const c=t%5.2,u=c<3?ease(c/3):c<4.2?1:1-ease((c-4.2)/1),d=u*r.du,f=Math.min(d/r.dy,1)*r.Vy,s=v=>v*lim,line=(e,x)=>samples(18,v=>[x+cubic(v,0,e,0,0),y0-H*v]);
   ghost.setAttribute('d',pathOf(line(s(u),xs[0]))+pathOf([[xs[0]+s(u),y0-H],[xs[1]+s(u),y0-H]])+pathOf(line(s(u),xs[1])));
   const e=s(d),el=s(Math.min(d,r.dy)),leg=x=>samples(18,v=>[x+cubic(v,0,el,0,0)+(e-el)*v,y0-H*v]);frame.d(pathOf(leg(xs[0]))+pathOf([[xs[0]+e,y0-H],[xs[1]+e,y0-H]])+pathOf(leg(xs[1])));
   joints.forEach((j,i)=>set(j,{cx:px(xs[i%2]+(i>1?e:0)),cy:px(i>1?y0-H+9:y0-9),opacity:d>r.dy*1.001?Math.min(1,.35+(d-r.dy)):0}));push.to(xs[0]+e-66-26*f,y0-H,xs[0]+e-10,y0-H);said.textContent=d>r.dy*1.001?'已降伏':'彈性';run.to(m.X(d),m.Y(f));dot.pulse(t);
  }};
 }
};

// Friction pendulum: hysteresis loop, effective stiffness and re-centring.
export function computeFrictionPendulum(p={}){
 const D=num(p.D,20)/100,R=num(p.R,2),mu=num(p.mu,6)/100,g=9.81,k=1/R,keff=k+mu/D,Te=2*Math.PI/Math.sqrt(g*keff),T0=2*Math.PI*Math.sqrt(R/g),xi=2/Math.PI*mu/(mu+D/R),peak=mu+D/R,residual=mu*R,back=D/R>mu,area=4*mu*D,zone=!back?'stuck':xi>.3?'heavy':'ok',te=d=>2*Math.PI/Math.sqrt(g*(1/R+mu/d));
 return {D,R,mu,k,keff,Te,T0,xi,peak,residual,back,area,zone,period:range(90,t=>({x:3+42*t,v:te(.03+.42*t)})),
  zoneLabel:{stuck:'回復力小於摩擦力：可能回不來',heavy:'等效阻尼比超過 30%：等效線性化誤差大',ok:'回復力大於摩擦力'}[zone],
  modeNote:`位移 ${fix(100*D,0)} cm 時，曲面回復力 D／R＝${fix(D/R,3)}W，摩擦力 μ＝${fix(mu,3)}W。${back?`等效週期 ${fix(Te,2)} s，比滑動週期 ${fix(T0,2)} s 短，因為摩擦也提供割線勁度。`:`位移小於 μR＝${fix(100*residual)} cm，回復力推不動摩擦力，地震後可能停在偏離位置。`}`};
}
const pendulum={
 compute:computeFrictionPendulum,
 tone:r=>({stuck:'danger',heavy:'warn',ok:'safe'})[r.zone],
 kpis:r=>[['滑動週期 T₀',fix(r.T0,2),'s'],['等效週期 Te',fix(r.Te,2),'s'],['等效勁度 Ke／W',fix(r.keff,3),'1/m'],['等效阻尼比 ξe',fix(100*r.xi),'%'],['最大水平力／W',fix(r.peak,3),''],['可能殘留位移 μR',fix(100*r.residual),'cm']],
 draw(r){
  const k=board('摩擦單擺支承的滑動'),cx=240,yb=246,s=230,sag=x=>Math.min(70,x*x/(2*r.R)*s*2.2);
  title(k,'滑塊在曲面上來回');const said=right(k,'');const dish=samples(40,u=>[cx-150+300*u,yb-sag((-150+300*u)/s)]);k.path(pathOf([...dish,[cx+165,yb+34],[cx-165,yb+34]])+'Z',{fill:C.body,stroke:C.edge,width:2});k.ground(cx,yb+35,360);
  for(const v of [-1,1]){const x=cx+v*r.D*s;k.line(x,yb-sag(r.D)-52,x,yb-sag(r.D)+4,C.faint,1.4,'5 4');}k.text(cx-150,yb+27,`R ${fix(r.R,1)} m`,{size:13.5,fill:C.soft});
  const slider=k.group({});slider.path(pathOf([[-26,-20],[26,-20],[20,0],[-20,0]])+'Z',{fill:C.teal,stroke:C.ink,width:1.2});slider.rect(-58,-52,116,32,{fill:C.back,stroke:C.edge,width:2,r:4});slider.text(0,-31,'上部結構 W',{at:'middle',size:13.5,free:true});
  const restore=k.arrow(C.blue,5),friction=k.arrow(C.amber,5);k.rect(16,54,12,12,{fill:C.blue});k.text(34,65,`回復力 ${fix(r.D/r.R,3)}W`,{size:13.5});k.rect(16,78,12,12,{fill:C.amber});k.text(34,89,`摩擦力 ${fix(r.mu,3)}W`,{size:13.5});
  const p=board('遲滯迴圈與等效週期'),dm=1.25*100*r.D,fm=niceMax(r.peak*1.1),m=axes(p,{box:[52,36,408,130],x:[-dm,dm,''],y:[-fm,fm,'水平力／W'],yt:[-fm,0,fm],nx:6});p.text(460,23,'橫軸 位移 d（cm）',{at:'end',size:13,fill:C.soft});const d=100*r.D,a=r.D/r.R,loop=[[-d,-a+r.mu],[d,a+r.mu],[d,a-r.mu],[-d,-a-r.mu],[-d,-a+r.mu]];
  m.area(loop,C.amber,.22);m.curve(loop,C.blue);m.curve([[-d,-r.peak],[d,r.peak]],C.teal,2,'6 5');
  const g=axes(p,{box:[52,216,408,72],x:[3,45,'設計位移 D（cm）'],y:[0,niceMax(r.T0*1.08),'等效週期 Te（s）'],yt:[0,Math.floor(r.T0)],nx:7});g.hline(r.T0,C.faint);g.curve(r.period,C.teal);const dot=p.dot(g.X(100*r.D),g.Y(r.Te),C.teal,5.5),run=p.dot(m.X(0),m.Y(0),C.blue,4.5),b=reader(p,g,[{name:'Te',color:C.teal,points:r.period,unit:'s',d:2}],'D','cm',0);
  return {scene:k.svg,chart:p.svg,legend:[[C.blue,'遲滯迴圈'],[C.teal,'等效勁度與週期','dash'],[C.faint,'滑動週期 T₀','dash']],probe:b,tick(t){
   const w=1.5,x=r.D*Math.sin(w*t),v=Math.cos(w*t)>=0?1:-1,X=cx+x*s,Y=yb-sag(x),slope=Math.atan2(sag(x+.01)-sag(x-.01),.02*s);slider.root.setAttribute('transform',`translate(${px(X)} ${px(Y)}) rotate(${px(-slope*57.3*.25)})`);
   const n=Math.abs(x)/r.R/r.peak*88,f=r.mu/r.peak*88,dir=x>0?-1:1;restore.to(X+dir*62,Y-36,X+dir*(62+n),Y-36);friction.to(X-v*22,Y-8+18,X-v*(22+f),Y-8+18);said.textContent=v>0?'向右滑':'向左滑';run.to(m.X(100*x),m.Y(x/r.R+v*r.mu));dot.pulse(t);
  }};
 }
};
export default {'dyn-pulse':pulse,'dyn-combine':combine,'dyn-ductility':ductility,'dyn-pendulum':pendulum};
