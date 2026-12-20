// Independent reference calculations from the printed givens, in field order.
import assert from 'node:assert/strict';
import {extraPaper,papers} from '../site/studio/past-papers.js';
import {assess} from '../site/core.js';
import {close} from './recalc-models.mjs';

const {PI,abs,sqrt}=Math;
function solve(K,F){
 const a=K.map((row,i)=>[...row,F[i]]);
 for(let i=0;i<a.length;i++){
  let p=i;
  for(let j=i+1;j<a.length;j++)if(abs(a[j][i])>abs(a[p][i]))p=j;
  [a[i],a[p]]=[a[p],a[i]];
  const d=a[i][i];assert.ok(abs(d)>1e-12);
  a[i]=a[i].map(x=>x/d);
  for(let j=0;j<a.length;j++)if(j!==i)a[j]=a[j].map((x,k)=>x-a[j][i]*a[i][k]);
 }
 const u=a.map(r=>r.at(-1));
 K.forEach((r,i)=>close(r.reduce((s,x,j)=>s+x*u[j],0),F[i],'residual'));
 return u;
}
// Independent Euler beam mesh. Downward translations, clockwise rotations.
function beam(lengths,rigidities,known,load={}){
 const n=(lengths.length+1)*2,indices=Array.from({length:n},(_,i)=>i);
 const K=indices.map(()=>Array(n).fill(0));
 lengths.forEach((L,i)=>{
  const k=[[12,6*L,-12,6*L],[6*L,4*L*L,-6*L,2*L*L],[-12,-6*L,12,-6*L],[6*L,2*L*L,-6*L,4*L*L]];
  k.forEach((r,j)=>r.forEach((v,h)=>K[2*i+j][2*i+h]+=rigidities[i]*v/L**3));
 });
 const free=indices.filter(i=>!(i in known));
 const u=solve(free.map(i=>free.map(j=>K[i][j])),free.map(i=>K[i].reduce((s,v,j)=>s-v*(known[j]??0),load[i]??0)));
 const d=indices.map(i=>known[i]??u[free.indexOf(i)]);
 return {d,r:K.map((row,i)=>row.reduce((s,v,j)=>s+v*d[j],-(load[i]??0)))};
}

function root(fn,low,high){
 assert.ok(fn(low)*fn(high)<0);
 for(let i=0;i<80;i++){
  const x=(low+high)/2;
  if(fn(x)*fn(low)>0)low=x;else high=x;
 }
 return (low+high)/2;
}
function probable(top,bottom){
 // mm and N, net concrete area. Solve force equilibrium by bisection.
 const k=.0980665,stress=280*k*.85,T=top*814*5250*k;
 const concrete=c=>stress*600*.85*c;
 const steel=c=>bottom*814*(Math.min(4200,6120*(c-90)/c)-238)*k;
 const c=root(x=>concrete(x)+steel(x)-T,110,350);
 assert.ok(.85*c>90&&6120*(760/c-1)>5250);
 return (T*760-steel(c)*90-concrete(c)*.425*c)/9806650;
}
function stress(){
 // Integrate the actual plan independently by composite Simpson quadrature.
 function integral(a,b,fn){
  const n=240,h=(b-a)/n;
  let s=fn(a)+fn(b);
  for(let i=1;i<n;i++)s+=(i%2?4:2)*fn(a+h*i);
  return h*s/3;
 }
 const area=(left,right,lo,hi)=>integral(left,right,x=>integral(lo,hi,y=>3*200*40**3/(2*PI*(x*x+y*y+1600)**2.5)));
 return area(-40,80,-40,0)+area(0,40,0,40);
}
export function auditPast(record){
 function check(q,expected,units=''){
  const dims=units?units.split(' ').map(v=>v==='-'?'':v):expected.map(()=>'');
  assert.deepEqual(q.fields.map(f=>f.unit),dims,q.id);
  assert.equal(q.fields.length,expected.length);
  const entry={};
  q.fields.forEach((field,i)=>{
   record('歷屆試題',q.id,field,expected[i],1e-9);
   entry[field.id]=expected[i];
  });
  assert.equal(assess(q.fields,entry).correct,expected.length);
 }
 const [portal,lines,stepped,grid]=papers['structural-analysis'];
 // Two column top shears, two joint moments, impose unit translation.
 const [s1,s2,r1]=solve([[1,0,6,0],[0,1,0,6],[0,0,8,2],[0,0,2,8]],[12,12,6,6]);
 check(portal,[r1,s1+s2]);
 // Vertical equilibrium, hinge moments, and global moment.
 const influence=x=>solve([[1,1,1,0],[0,0,4,0],[0,4,12,0],[0,8,16,1]],
  [1,Math.max(x-12,0),Math.max(x-4,0),x]);
 const [ra,rc,,ma]=influence(12);
 check(lines,[ra,rc,ma,influence(6)[0]-1,influence(6)[0]],'- - m - -');
 const end=(a,b,p)=>beam([1/3,1/6,1/6,1/3],[1,2,2,1],{0:0,1:a,8:0,9:b},{4:p}).r;
 const load=end(0,0,1);
 check(stepped,[end(1,0,0)[1],end(0,1,0)[1],load[1],load[9]]);
 const arm=beam([1],[1],{0:0,1:0},{2:.5}),GJ=.8;
 const [b,c]=solve([[4+GJ,2],[2,4+GJ]],[1/12,-1/12]);
 close(b,-c);
 check(grid,[arm.d[2],arm.d[3],b*(2+GJ),-arm.r[0],-arm.r[1]]);
 const {d,r}=beam([1,1,1],[1,1,1],{0:0,2:1,4:1,6:0});
 check(extraPaper[0],[d[1],d[3],r[0],-.1/r[0]]);

 const [foot,seismic,twist,pc]=papers['reinforced-concrete'];
 const net=(80*1.2+75*1.6)/9,block=50*4200/(.85*280*300);
 check(foot,[net,net*3*1.3*.65,.9*210*(.5-block/200),4*(40+50),216-net*.81,.75*1.06*sqrt(280)*18],
  'tf/m² tf·m tf·m cm tf tf');
 const neg=probable(8,6),pos=probable(6,8),V=(neg+pos+2*9*4.5)/9,ratio=V/(.75*2.8*76);
 check(seismic,[neg,pos,V,ratio,5.08/ratio],'tf·m tf·m tf cm²/cm cm');
 const x=400-2*(40+6.35),y=700-2*(40+6.35),flow=2*.85*x*y;
 const longitudinal=flow*(4*814+2*647)*42/(2*x+2*y)/1e6;
 check(twist,[x*y/100,flow/200,(x+y)/5,longitudinal,Math.min(longitudinal,flow*127*28/150/1e6)],'cm² cm² cm tf·m tf·m');
 const g=.48*2.4*6*3,total=g+6*1.5*3;
 const edge=(p,m,e)=>[1,-1].map(sign=>(p*1000+sign*(m*1e5-e*p*1000)/20)/4800);
 const lo=root(e=>edge(170,total,e)[1]+2*sqrt(420),-60,60);
 const hi=root(e=>edge(200,g,e)[0]+.8*sqrt(320),-60,60);
 for(const e of [lo,hi]){
  assert.ok(Math.max(...edge(200,g,e))<192&&Math.max(...edge(170,g,e))<189&&Math.max(...edge(170,total,e))<252);
 }
 check(pc,[g,total,lo,hi],'tf·m tf·m cm cm');

 const [h,weld,rolled]=papers['steel-structures'];
 const plastic=(B,H,tw,tf)=>(B*H**2-(B-tw)*(H-2*tf)**2)/4;
 const z=plastic(30,45,1.5,1.5),mp=plastic(30,70,1.3,2.4)*.035;
 check(h,[z,.025*z,.0225*z],'cm³ tf·m tf·m');
 const [L,P]=solve([[.6*2.5*2,-1],[.5*4.1,-1]],[0,-.3*4.1*6]);
 check(weld,[L,P],'cm tf');
 check(rolled,[mp,197000*3.5/3500,197000*2.8/3500,mp],'tf·m tf·m tf·m tf·m');

 const [quake,modal,rayleigh]=papers['structural-dynamics'];
 const base=8*20*1.25*.6/(1.4**2*2),roof=base*.07*.8;
 const forces=Array.from({length:8},(_,i)=>(i+1)*70*(base-roof)/2520);forces[7]+=roof;
 const shears=forces.map((_,i)=>forces.slice(i).reduce((s,v)=>s+v,0));
 check(quake,[shears[0],...forces,shears.reduce((s,v)=>s+3.5*v,0)],'kN kN kN kN kN kN kN kN kN kN·m');
 const char=w=>(3000-100*w*w)*(1500-100*w*w)-1500**2;
 const omega=[root(char,0,4),root(char,4,10)],shape=omega.map(w=>1500/(1500-100*w*w));
 const gamma=solve([[1,1],shape],[1,1]);
 check(modal,omega.flatMap((w,i)=>[w,2*PI/w,shape[i],gamma[i]]),'rad/s s - - rad/s s - -');
 const [a0,a1]=solve([14.5,46.2].map(w=>[.5/w,w/2]),[.05,.05]);
 check(rayleigh,[a0,a1,(a0+a1*31.1**2)/(2*31.1)],'s⁻¹ s -');

 const [time,triaxial,wall,plate]=papers['soil-foundations'];
 const t=3/1440*(10000/12.7)**2;
 check(time,[t*.848/(PI/16),t*(9/10)**2],'天 天');
 // Common external tangent to the two effective Mohr circles.
 const [sin,intercept]=solve([[60,1],[115,1]],[20,35]),angle=Math.asin(sin);
 check(triaxial,[angle*180/PI,intercept/Math.cos(angle),2*(intercept+200*sin)/(1-sin)],'度 kPa kPa');
 const ka=(1-Math.sin(PI/6))/(1+Math.sin(PI/6)),drive=7*17*ka*3.5;
 check(wall,[ka,drive,6*30/drive],'- kN/m -');
 check(plate,[stress()],'kPa');
}
