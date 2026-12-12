import {test} from 'node:test';
import assert from 'node:assert/strict';
import {EXAM_CASES} from '../site/studio/exam-bank.js';
import {examLink} from '../site/studio/advanced-trends.js';
import {TREND_CASES,trendNumber} from '../site/studio/trends.js';
import {TOPICS} from '../site/topics.js';
import {assess} from '../site/core.js';

const cases=Object.values(EXAM_CASES).flat();
const sum=a=>a.reduce((x,y)=>x+y,0);
const close=(a,b,context)=>assert.ok(Math.abs(a-b)<2e-6*Math.max(1,Math.abs(b)),context+' '+a+' vs '+b);
const check=(id,...numbers)=>{
 const c=cases.find(c=>c.id===id);
 assert.equal(c.fields.length,numbers.length,id);
 c.fields.forEach((f,i)=>close(f.value,numbers[i],id+' '+f.label));
};
function zero(f,lo,hi){
 assert.ok(f(lo)*f(hi)<=0);
 for(let i=0;i<60;i++){
  const mid=(lo+hi)/2;
  if(f(lo)*f(mid)<=0)hi=mid;else lo=mid;
 }
 return (lo+hi)/2;
}

test('exam bank covers the five subjects with original, sourced, multi-part 25-point problems',()=>{
 const ids=new Set(Object.values(TREND_CASES).flat().map(c=>c.id));
 const codes={
  'structural-analysis':{113:'0310',114:'0310'},'reinforced-concrete':{112:'0307',113:'0307',114:'0307'},
  'steel-structures':{106:'0314',110:'0308',112:'0309',114:'0309'},
  'structural-dynamics':{110:'0309',111:'0309',113:'0308',114:'0308'},
  'soil-foundations':{112:'0311',114:'0311'}
 };
 for(const topic of Object.keys(TOPICS)){
  const list=EXAM_CASES[topic];
  assert.ok(list.length>=5&&list.length<=10);
  for(const c of list){
   assert.ok(!ids.has(c.id));ids.add(c.id);
   assert.equal(c.parts.length,3);
   assert.equal(sum(c.parts.map(p=>p.points)),25);
   assert.ok(c.check.length>18&&c.relatedDays.every(d=>d>=1&&d<=30));
   assert.doesNotMatch(JSON.stringify(c),['reinforced-concrete','steel-structures'].includes(topic)?/\b(?:MPa|kN)\b/:/\b(?:kgf|tf)\b/);
   const [[year,q]]=c.exams;
   const url=new URL(examLink(topic,year));
   assert.equal(url.hostname,'wwwq.moex.gov.tw');
   assert.equal(url.searchParams.get('s'),codes[topic][year]);
   assert.equal(url.searchParams.get('code'),String(year)+([112,113].includes(year)?'190':'180'));
   assert.ok(q>=1&&q<=4);
   const vals={};
   for(const [i,p] of c.parts.entries()){
    assert.ok(p.ask&&p.steps.length>=4&&p.steps.every(Boolean),c.id);
    assert.ok(p.steps.some(s=>s.startsWith('>')),c.id);
    assert.ok(c.fields.filter(f=>f.part===i).length>=2);
    for(const step of p.steps){
     const chunks=step.split('@');
     assert.equal(chunks.length%2,1);
     for(let j=1;j<chunks.length;j+=2){
      const rows=chunks[j].split(';').map(r=>r.split(','));
      assert.ok(rows.every(r=>r.length===rows[0].length&&r.every(Boolean)),c.id);
     }
    }
   }
   for(const f of c.fields){
    assert.ok(Number.isFinite(f.value)&&f.label&&!(f.id in vals));
    if(f.integer)assert.ok(Number.isInteger(f.value));
    vals[f.id]=trendNumber(f.value.toFixed(6));
   }
   assert.equal(assess(c.fields,vals).correct,c.fields.length,c.id);
  }
 }
});

// Reconstruct the checks from equilibrium, compatibility or an independent numerical model.
test('structural analysis — reaction equilibrium, flexibility, moving loads and plastic work',()=>{
 const k=[[9,-6,-12],[-6,32,8],[-12,8,48]];
 const [d,b,c]=EXAM_CASES['structural-analysis'][0].fields.slice(3,6).map(f=>f.value);
 for(const [i,row] of k.entries())close(sum(row.map((v,j)=>v*[d,b,c][j])),[126,0,0][i],'portal equilibrium');
 const left=3*d-6*b,ma=left*4-16*b-8*c,md=(126-left)*4-16*c-8*b;
 check('sa-e1',9,-12,126/d,d,b,c,left,ma,md,(126*4-ma-md)/6);
 const diag=-60*5/4,chord=60*3/4,ext=6000*chord/90000;
 const x=10.5-ext/2,y=-9.75-((5000*diag/150000)-0.6*ext/2)/.8;
 const error=.6*x+.8*y,heat=x-(.8*(y+10))/.6;
 check('sa-e2',diag,ext,error,ext+heat,heat/(6000*1e-5),x,y);
 // Moment equilibrium for every 0.01 m of travel, including entry and exit.
 function bridge(front){
  const axles=[[front,40],[front-2,80]].filter(([x])=>x>=0&&x<=14);
  const D=sum(axles.map(([x,p])=>p*Math.max(0,x-8)/6));
  const B=(sum(axles.map(([x,p])=>x*p))-14*D)/6;
  const A=sum(axles.map(([,p])=>p))-B-D;
  const M=3*A-sum(axles.map(([x,p])=>p*Math.max(0,3-x)));
  return {front,A,B,D,M};
 }
 const all=Array.from({length:1601},(_,i)=>bridge(i/100)).sort((a,b)=>a.M-b.M);
 const min=all[0],max=all.at(-1);
 check('sa-e3',-2/6,-1,max.M,max.front,min.M,min.front,min.A,min.B,min.D);
 // Simpson quadrature of the compliance kernel along the two segments.
 const flex=n=>sum([0,2].map(s=>(s**n+4*(s+1)**n+(s+2)**n)/3/(s?8000:4000)));
 const a=flex(2),g=flex(1),r=flex(0),stiff=1/(a-g*g/r),v=41/(400+stiff),Q=v*stiff,M=-Q*g/r;
 check('sa-e4',a*1000,g*1000,stiff,-stiff*g/r,1000*v,37-Q,M,-4*Q-M);
 const load=d=>Math.min(3*d,30+.75*(d-10),45)+Math.min(6*d,120);
 const work=sum(Array.from({length:30},(_,i)=>load(i+.5)))/1000;
 check('sa-e5',load(1),60/6,load(10),load(12)-load(11),load(20),10+(120-60)/3,load(30),load(30)-120,work);
});

test('concrete — strain compatibility, actual compression areas, stresses and discrete detailing',()=>{
 const q=.85*280,stress=(c,y)=>Math.max(-4200,Math.min(4200,6300*(1-y/c)));
 const force=c=>q*(640+30*(.85*c-8)-16)+16*stress(c,7);
 const c=zero(x=>force(x)-46*4200,8/.85,21);
 const h=.85*c-8,cs=16*(stress(c,7)-q);
 const mn=(q*(640*50+30*h*(46-h/2))+cs*47)/1e5;
 check('rc-e1',force(8/.85)/1000,7/(1-4200/6300),c,stress(c,7),3*(54/c-1),cs/1000,mn);
 function point(c){
  const block=.85*c,loads=[[block/2,q*40*block]];
  for(const [y,A] of [[5,16],[25,8],[45,16]])loads.push([y,A*(stress(c,y)-(y<block?q:0))]);
  const p=sum(loads.map(([,f])=>f));
  return [p/1000,(25*p-sum(loads.map(([y,f])=>y*f)))/1e5];
 }
 const cb=45/(1+4200/6300),[p1,m1]=point(cb),[p2,m2]=point(18);
 const slope=(m1-m2)/(p1-p2),P=(m1-p1*slope)/(.32-slope);
 check('rc-e2',cb,p1,m1,8*stress(18,25)/1000,p2,m2,P,.32*P);
 const beam=A=>{const T=5.25*A;return T*(.55-T/(2*.238*40*100));};
 const V=(beam(32)+beam(20)+6*6*3)/6,cap=s=>.75*2.54*2.8*55/s;
 const maxS=cap(1)/V,s=Math.floor(maxS*2)/2;
 check('rc-e3',beam(32),beam(20),V,36-V,V,maxS,s,cap(s));
 assert.ok(cap(s+.5)<V);
 const fibre=(r,e,M,y)=>240000*r/4000+(M*1e5-240000*r*e)*y/(40*100**3/12);
 const ratio=zero(r=>fibre(r,26,80,-50),0,1);
 check('rc-e4',fibre(1,0,24,50),fibre(.8,0,80,-50),zero(e=>fibre(.8,e,80,-50),15,32),
  zero(e=>fibre(1,e,24,50),15,32),fibre(.8,26,80,-50),ratio,100*(1-ratio));
 const net=216/9,one=d=>net*(130-d)/100,two=d=>net*(9-((40+d)/100)**2);
 const vc=d=>.75*16.8*4*(40+d)*d/1000;
 const chosen=[40,45,50].find(d=>vc(d)>=two(d)&&.75*8.4*d/10>=one(d));
 const factored=net*1.3**2/2;
 const strength=A=>.9*4200*A*(chosen-4200*A/(2*100*q))/1e5;
 const need=zero(A=>strength(A)-factored,1,50);
 check('rc-e5',net,one(40),.75*8.4*4,two(45),vc(45),chosen,factored,need,[30,25,20,15].find(s=>287/s>=Math.max(10,need)));
});

test('steel — elastic and inelastic branches, competing strength paths and weld group',()=>{
 const lambda=s=>s*Math.sqrt(2.5/2040)/Math.PI;
 const design=s=>.85*120*(lambda(s)>1.5?.877*Math.PI**2*2040/s**2:2.5*Math.exp(-.419*lambda(s)**2));
 const required=1.2*45+1.6*50;
 const h=zero(x=>design(Math.max(90,x/4))-required,360,720);
 check('st-e1',lambda(180),design(180),zero(x=>lambda(x/4)-1.5,360,720),design(90),(design(90)-54)/1.6,720-h,h);
 const gross=.9*2.5*24*1.2,net=.75*4.1*(24-2*2.2)*1.2;
 function block(e){
  const gv=2*(e+6)*1.2,nv=gv-3*2.2*1.2,nt=9.8*1.2;
  const shear=.6*4.1*nv,tension=4.1*nt;
  const nominal=shear<tension?1.5*gv+tension:shear+2.5*12*1.2;
  return .75*Math.min(nominal,shear+tension);
 }
 const e=zero(x=>block(x)-64,4,5),detailing=Math.ceil(2*e)/2;
 check('st-e2',gross,net,2*(4+6-3.3)*1.2,(12-2.2)*1.2,block(4),e,detailing,Math.min(gross,net,block(detailing)));
 // Slice the four plates into 0.1 cm strips and integrate about the two different neutral axes.
 const slices=Array.from({length:420},(_,i)=>[(i+.5)/10,.1*(i<20?30:i<380?1:20)]);
 const area=sum(slices.map(([,a])=>a)),yc=sum(slices.map(([y,a])=>a*y))/area;
 const Ix=sum(slices.map(([y,a])=>a*((y-yc)**2+.1**2/12)));
 let acc=0,yp=0;
 for(const [y,a] of slices){acc+=a;if(acc>=area/2-1e-9){yp=y+.05;break;}}
 const z=sum(slices.map(([y,a])=>a*Math.abs(y-yp)));
 const my=2.5*Ix/Math.max(yc,42-yc)/100,mp=2.5*z/100;
 check('st-e3',yc,Ix,my,yp,z,mp,mp/my,.9*mp,65/(.9*mp));
 function beam(len){
  const m=f=>5*f*len-(len*f)**2/2;
  const cb=12.5*12.5/(2.5*12.5+3*m(.25)+4*m(.5)+3*m(.75));
  const raw=cb*(120*(12-len)+66*(len-3))/9;
  const limit=.9*Math.min(raw,120);
  return [cb,raw,limit,(8*limit/100-1.2*2)/1.6];
 }
 const p=beam(10),r=beam(5);
 check('st-e4',...p.slice(0,3),...r.slice(0,3),p[3],r[3],(1.2*2+1.6*3)*100/8);
 const j=2*24*(8**2+24**2/12),R=.75*.6*4.9*.707;
 function demand(P,e){
  return Math.max(...[-8,8].flatMap(x=>[-12,12].map(y=>Math.hypot(P*e*y/j,P/48+P*e*x/j))));
 }
 check('st-e5',j,24/48,24**2,576*12/j,-.5-576*8/j,demand(24,24),Math.ceil(10*demand(24,24)/R),
  zero(P=>demand(P,24)-R,0,24),zero(e=>demand(24,e)-R,0,24));
});

const dot=(a,b)=>sum(a.map((v,i)=>v*b[i]));
const project=(A,x)=>A.map(row=>dot(row,x));
test('dynamics — eigenvectors, modal sums, dynamic stiffness, base shear and coupled damping',()=>{
 const det=w2=>(30000-200*w2)*(10000-100*w2)-10000**2;
 const w1=Math.sqrt(zero(det,0,100)),w2=Math.sqrt(zero(det,100,300));
 const r1=1/(1-w1*w1/100),r2=1/(1-w2*w2/100),t=Math.PI/Math.sqrt(200);
 const a=(6-12*r2)/(r1-r2),b=12-a,u=a*Math.cos(w1*t)+b*Math.cos(w2*t);
 check('sd-e1',-10000,w1,w2,r1,r2,200+100*r1*r1,a,u,r1*a*Math.cos(w1*t)+r2*b*Math.cos(w2*t),20*u);
 const modes=[[1,2,2],[2,1,-2],[2,-2,1]].map((v,i)=>{
  const gamma=sum(v)/dot(v,v),sa=[2.5,5,4][i],sd=1000*sa/[5,10,20][i]**2;
  const forces=v.map(x=>100*gamma*sa*x);
  return {gamma,sd,base:sum(forces),mass:sum(forces)/sa,delta:gamma*sd*(v[1]-v[0])};
 });
 const V=Math.hypot(...modes.map(m=>m.base)),drift=Math.hypot(...modes.map(m=>m.delta)),scale=850/V;
 check('sd-e2',modes[0].gamma,modes[1].gamma,modes[0].mass/3,V,scale,modes[0].sd,drift,scale*drift,scale*drift/35);
 // Solve for the damping coefficient by equating the two stiffness estimates.
 const c=zero(c=>72+Math.sqrt(16960-(6*c)**2)-(288-Math.sqrt(10048-(12*c)**2)),0,8);
 const k=72+Math.sqrt(16960-(6*c)**2),wn=Math.sqrt(k/2),ratio=c/(4*wn);
 const resp=w=>1e4/Math.hypot(k-2*w*w,c*w),peak=wn*Math.sqrt(1-2*ratio**2);
 check('sd-e3',k,c,ratio*100,resp(12),Math.atan2(12*c,k-288)*180/Math.PI,peak,resp(peak),resp(wn));
 const weights=[1800,1800,1800,1800,1200],heights=[4,7,10,13,16],base=sum(weights)*1.2*.63/(1.4*1.5*2.5);
 const roof=.07*.9*base;
 const F=weights.map((w,i)=>(base-roof)*w*heights[i]/dot(weights,heights)+(i===4?roof:0));
 const shears=heights.map((_,i)=>sum(F.slice(i))),story=shears[2],moment=dot(shears,[4,3,3,3,3]);
 check('sd-e4',base,roof,F[4],story,moment,moment/base,1.5*story,story/4+1.5*story/12,story/2);
 const alpha=(.05/5-.04/10)*2/(1/25-1/100),beta=(.8-alpha)/100;
 const C=[[alpha*200+beta*15000+12,-5000*beta-12],[-5000*beta-12,alpha*100+beta*5000+12]];
 const v=[1,2],mult=project(C,v),dt=2*Math.PI/10/200;
 const energy=sum(Array.from({length:200},(_,i)=>12*(.3*Math.cos(10*i*dt))**2*dt));
 check('sd-e5',alpha,beta,C[0][0]-12,C[0][1],C[1][1],dot(v,mult),dot([1,-1],mult),energy);
});

test('soil — principal stress fit, staged consolidation, pressure integration and pile sizing',()=>{
 function fit(a,b){
  const n=(b+440-a-200)/(b-a),intercept=200+a*(1-n);
  const angle=Math.asin((n-1)/(n+1));
  return {n,intercept,angle,c:intercept/2/Math.sqrt(n)};
 }
 const eff=fit(140-60,310-110),total=fit(140,310),ang=Math.PI/4+eff.angle/2;
 check('sf-e1',80+100,eff.angle*180/Math.PI,eff.c,180+100*Math.cos(2*ang),100*Math.sin(2*ang),180*ang/Math.PI,
  260-(330-eff.intercept)/(eff.n-1),total.angle*180/Math.PI,total.c,425*Math.sin(total.angle)+total.c*Math.cos(total.angle));
 const cv=.197*(20/2/1000)**2*365*24*60/5;
 const time=h=>5*(h/.01)**2*.848/.197/(365*24*60);
 const s1=3000*.08*Math.log(120/80)/Math.LN10,s2=3000*.36*Math.log(200/120)/Math.LN10;
 const S=s1*(1-8/Math.PI**2*Math.exp(-2*cv*Math.PI**2/36))+s2*2*Math.sqrt(cv/9/Math.PI);
 check('sf-e2',cv,time(3),time(6),s1,s2,s1+s2,S,s1+s2-S,S/(s1+s2)*100);
 // Sum the dry triangle, submerged trapezoid and water, without using a dry-baseline correction.
 function wall(h){
  const dry=6-h,top=(12+dry*18)/3;
  const P=4*dry+3*dry**2+top*h+(.5*10/3+5)*h**2;
  const M=4*dry*(6-dry/2)+3*dry**2*(6-2*dry/3)+top*h*h/2+(.5*10/3+5)*h**3/3;
  const N=480-20*h,x=(480*2.1-M-20*h*8/3)/N;
  return {P,M,N,x,fs:.55*N/P};
 }
 const {P,M,N,x,fs}=wall(3),crit=zero(h=>wall(h).fs-1.5,0,6);
 const contact=zero(h=>wall(h).x-4/3,0,6);
 assert.ok(contact<crit);
 check('sf-e3',P,M,N,fs,crit,contact,x,3*x,2*N/(3*x));
 const perimeter=.6*Math.PI;
 const sand=sum(Array.from({length:12},(_,i)=>.32*perimeter*(54+Math.min(9,i+.5)*10)));
 const drag=perimeter*3*15,mc=perimeter*45,tip=perimeter*.6/4*810;
 const service=l=>(tip+sand+mc*(l-15))/2.5-drag;
 const depth=zero(l=>service(l)-500,15,30),chosen=Math.ceil(depth*2)/2;
 assert.ok(service(chosen-.5)<500&&service(chosen)>=500);
 check('sf-e4',54+90,54+120,sand,drag,mc,tip,depth-15,chosen,service(chosen),.32*perimeter*12*(54+60)-sand);
 // Integrate the point load kernel with Simpson weights, independent of the rectangle formula.
 function integral(x1,x2,y1,y2){
  const n=80,dx=(x2-x1)/n,dy=(y2-y1)/n,w=i=>i===0||i===n?1:i%2?4:2;
  let s=0;
  for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){
   const r2=(x1+i*dx)**2+(y1+j*dy)**2+16;
   s+=w(i)*w(j)*3*4**3/(2*Math.PI*r2**2.5);
  }
  return s*dx*dy/9;
 }
 const f=integral(-6,6,2,6),web=integral(-2,2,-6,2),limit=(100-150*web)/f;
 check('sf-e5',12*4,4*8,2*4*8,integral(0,6,0,6),integral(0,6,0,2),web,200*f+150*web,limit,48*limit+32*150);
});
