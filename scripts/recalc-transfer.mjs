// Verification uses only the numbers printed in the question, in reading order.
// Where possible invert equilibrium, integrate the distribution or solve the residual.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {extensions,extendedCase} from '../site/studio/transfer-cases.js';
import {auditFocus} from './recalc-focus.mjs';
import {assess} from '../site/core.js';

const {sqrt,PI,cos,sin,tan,hypot}=Math;
function solve(fn,l=0,h=1e5){
 assert.ok(fn(l)*fn(h)<=0);
 for(let i=0;i<90;i++){
  const x=(l+h)/2;
  if(fn(x)*fn(l)>0)l=x;else h=x;
 }
 return (l+h)/2;
}
const units={
 'structural-analysis':{L:'m kN·m/rad mm mrad kN kN',P:'mrad mrad kN - kN kN'},
 'reinforced-concrete':{T:'cm² cm kgf/cm tf·m cm² tf·m',W:'cm cm cm⁴ kgf/cm² kgf/cm² tf·m'},
 'steel-structures':{L:'tf·cm tf/cm² - cm tf tf',S:'MPa MPa - % mm J',B:'tf cm² tf tf tf tf',P:'cm² cm cm³ tf·m tf/m tf'},
 'structural-dynamics':{B:'kN kN kN/m s kN·m %',V:'kN kN kN kN·m kN ‰',L:'t kN/m rad/s km/h s mm',P:'s kN mm kN kN kN·m'},
 'soil-foundations':{B:'m kPa kPa kPa kN/m m',G:'kPa kPa - m m m',P:'kN kN kN kN kN m',S:'kN kN kN - kN kN',V:'kPa kPa kPa - kN kPa'}
};
const refs={
 'structural-analysis':{
  L:([a,b,c,k,j,m,P,x])=>{
   const A=k+j+m,B=j*b+m*c,C=j*b*b+m*c*c;
   const t=(P*x*A-P*B)/(A*C-B*B),u=(P-B*t)/A;
   return [B/A,C-B*B/A,(u+B*t/A)*1000,t*1000,k*u,m*(u+c*t)];
  },
  P:([L,a,Q,M])=>{
   const P=solve(p=>p*a*(1-a/L)-M*2);
   return [1/a,1/(L-a),P,P/Q,P*(1-a/L),P*a/L];
  }
 },
 'reinforced-concrete':{
  T:([b,h,c,,s,N,,fy,,pct])=>{
   const x=b-2*(c+.635),y=h-b+x,A=x*y,p=2*(x+y),t=1.267*fy/s;
   const moment=q=>pct/100*(x*q*y+y*q*x)/1e5;
   return [A,p,t,moment(t),p*t/fy,moment(Math.min(t,N*2.865*fy/p))];
  },
  W:([b,h,N,,,c,M,m,,lim])=>{
   const A=N*5.067,d=h-c-2*1.27,y=solve(y=>b*y*y/2-m*A*(d-y),0,d);
   const T=M*1e5/(d-y/3),fc=2*T/(b*y);
   return [d,y,M*1e5*y/fc,fc,T/A,lim*A*(d-y/3)/1e5];
  }
 },
 'steel-structures':{
  L:([b,t,k,E,F,v])=>{
   const D=E*t**3/(12-12*v*v),buckling=w=>k*PI**2*D/w**2;
   const w=solve(x=>F*t-buckling(x),.01);
   return [D,buckling(b)/t,w/t,b*t/w,Math.min(buckling(b),F*t)*b,Math.min(buckling(b/2),F*t)*b];
  },
  S:([A,L,P,U,end,E])=>{
   const d=P*L/(100*A*E);
   return [1000*E*d/L,U*10/A,P/U,100*(end/L-1),d,P*d/2];
  },
  B:([a,b,e,P,F])=>{
   const bolts=[[-a,-b],[-a,b],[a,-b],[a,b]];
   const j=bolts.reduce((s,[x,y])=>s+x*x+y*y,0);
   const r=bolts.map(([x,y])=>[P*e*y/j,P*e*x/j+P/4]),max=Math.max(...r.map(v=>hypot(...v)));
   return [P/4,j,...r[3],max,P/(max/F)];
  },
  P:([b,t,w,h,F,L])=>{
   const area=y=>Math.min(y,t)*b+Math.max(0,y-t)*w,A=area(h+t);
   const y=solve(x=>area(x)-A/2,0,t+h);
   const first=x=>b*Math.min(x,t)**2/2+w*Math.max(x*x-t*t,0)/2;
   const Z=first(h+t)-2*first(y),M=F*Z/100,r=solve(R=>R*L/4-2*M);
   return [A,y,Z,M,2*r/L,r];
  }
 },
 'structural-dynamics':{
  B:([W,R,u,d,g])=>{
   const D=d/1000,k=W/R,F=u*W,K=k+F/D,loop=(k*D+F-(k*D-F))*2*D;
   return [F,D*K,K,2*PI/sqrt(g*K/W),loop,100*loop/(2*PI*K*D*D)];
  },
  V:([h,a,b,c,V,e,r,k])=>{
   const coeff=V/((a+2*b+3*c)*h),fa=coeff*a*h,s=V-fa,q=s*(e+r)/(2*r);
   return [2*b*h*coeff,s-2*b*h*coeff,s,s*e,q,q/k/h];
  },
  L:([L,m,E,P])=>{
   let M=0,K=0;
   for(let i=0;i<100;i++){
    const y=sin(PI*(i+.5)/100);
    M+=m*y*y*L/100;K+=E*(y*PI**2/L**2)**2*L/100;
   }
   const w=sqrt(K/M),t=PI/w;
   let x=0;
   for(let j=0;j<200;j++)x+=P*sin(w*t*j/200)*sin(w*t*(1-j/200))*t/(200*M*w);
   return [M,K,w,3.6*L/t,t,x*1000];
  },
  P:([m,k,d,u,r])=>{
   const y=d/1000/u,b=y*k,s=r*k/100,v=d/1000-y;
   return [2*PI*sqrt(m/k),k*d/1000,y*1000,b,b+s*v,b*(y/2+v)+s*v*v/2];
  }
 },
 'soil-foundations':{
  B:([B,P,M,c,N,F])=>{
   const e=M/P,w=B-e*2,R=N*c/F;
   return [e,(P*B-6*M)/B**2,P/w,R*F,w*R,solve(b=>R*(b-2*e)-P)];
  },
  G:([H,D,a,w,z,F])=>{
   const u=h=>w*(H+h-z),drop=solve(x=>D*a-F*(u(D)-w*x));
   return [u(D),D*a-u(D),D*a/u(D),H-z-drop,drop,solve(x=>x*a-F*u(x))];
  },
  P:([d,H,s,L,p,t,F,Q])=>{
   const r=d/200,C=2*PI*r,T=t*PI*r*r,A=s*C*H,allow=l=>(C*l*p+T)/F-A;
   return [A,Q+A,L*p*C,T,allow(L),solve(l=>allow(l)-Q)];
  },
  S:([W,L,a,c,phi,U,f])=>{
   const N=W*cos(a*PI/180),D=W*sin(a*PI/180),R=u=>L*c+(N-u)*tan(phi*PI/180);
   return [N-U,D,R(U),R(U)/D,solve(u=>R(u)-D*f),solve(s=>R(U)+s-D*f)];
  },
  V:([a,P,z,s,u])=>{
   const g=r=>3*z**3/(2*PI*hypot(r,z)**5),A=P*g(0),B=P*g(a);
   const add=solve(x=>s+A+(P+x)*g(a)-u);
   return [A,B,s+A+B,solve(x=>s+(A+B)*x-u),add,(2*P+add)*g(a/2)];
  }
 }
};
export function auditTransfer(){
 const focus=auditFocus(undefined,true),rows=[focus.ledger.trimEnd()];
 let cards=focus.cards,fields=focus.fields;
 for(const topic of Object.keys(extensions))for(const code of Object.keys(extensions[topic])){
  const seen=new Set();
  for(let n=0;n<7;n++){
   const q=extendedCase(topic,code,n),values=refs[topic][code](q.prompt.match(/\d+(?:\.\d+)?/g).map(Number));
   assert.ok(!seen.has(q.prompt));seen.add(q.prompt);
   assert.equal(q.fields.length,6);assert.equal(values.length,6);
   assert.equal(q.parts.length,3);
   assert.equal(q.fields.map(field=>field.unit||'-').join(' '),units[topic][code],q.id);
   const inputs={};
   q.fields.forEach((field,i)=>{
    const {value,label,unit,part,id}=field,x=values[i];
    const shown=q.parts[part].steps.at(-1).slice(1).split('，')[i%2];
    assert.ok(shown.startsWith(label+'＝')&&shown.endsWith(unit));
    const answer=Number(shown.split('＝')[1].split(' ')[0].replace('×10^','e'));
    for(const y of [value,answer])assert.ok(Math.abs(x-y)<=1e-7*Math.max(1,Math.abs(x)),q.id+' '+label+' '+x+' '+y);
    inputs[id]=Number(x.toPrecision(6));
    rows.push([q.id,part+1,label,unit||'—',value,x,Math.abs(x-value)].join('\t'));
    fields++;
   });
   assert.equal(assess(q.fields,inputs).correct,6);
   cards++;
  }
 }
 return {cards,fields,ledger:rows.join('\n')+'\n'};
}
if(import.meta.main){
 const {ledger,...stats}=auditTransfer();
 if(process.argv[2])writeFileSync(process.argv[2],'\ufeff'+ledger);
 console.log(stats);
}
