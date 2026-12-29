// Rebuild the numerical checkpoints from the published prompt, not from the exercise seed.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {assess} from '../site/core.js';
import {focusCases,dayCase,focusRetest} from '../site/studio/focus-bank.js';
import {topicStats} from '../site/studio/exam-statistics.js';

const {PI,sqrt,hypot,sin,atan2,exp}=Math;
function near(a,b,where='residual'){
 assert.ok(Number.isFinite(a)&&Math.abs(a-b)<=2e-7*Math.max(1,Math.abs(b)),`${where}: ${a} vs ${b}`);
}
function solve(M,p){
 // Pivoted elimination, separate from the hand condensation printed in the lessons.
 const A=M.map((row,i)=>[...row,p[i]]);
 for(let k=0;k<A.length;k++){
  for(let j=k+1;j<A.length;j++)if(Math.abs(A[j][k])>Math.abs(A[k][k]))[A[k],A[j]]=[A[j],A[k]];
  assert.ok(Math.abs(A[k][k])>1e-10);
  const pivot=A[k][k];
  A[k]=A[k].map(x=>x/pivot);
  A.forEach((row,i)=>{if(i!==k)A[i]=row.map((x,j)=>x-row[k]*A[k][j]);});
 }
 const v=A.map(r=>r.at(-1));
 M.forEach((row,i)=>near(row.reduce((s,x,j)=>s+x*v[j],0),p[i]));
 return v;
}
function root(fn,l,h){
 assert.ok(fn(l)*fn(h)<0);
 for(let i=0;i<75;i++){const x=(l+h)/2;if(fn(x)*fn(l)>0)l=x;else h=x;}
 return (l+h)/2;
}

const units={
 'structural-analysis':['mm mm kN mm kN·m m kN·m','- m m m kN·m kN kN','kN·m kN·m mrad kN·m kN·m kN','kN·m kN kN/m kN/m mm mrad kN·m kN','kN kN mm mm mm mm'],
 'reinforced-concrete':['cm² cm cm cm cm cm ‰ ‰ tf·m','cm cm ‰ tf tf·m tf tf·m cm','cm tf tf·m tf tf tf -','kgf/cm² kgf/cm² tf·m tf·m kgf/cm² tf·m','cm tf/m² tf·m tf tf tf'],
 'steel-structures':['cm² cm² tf tf - tf','- - - tf/cm² tf tf %','tf·m - tf·m tf tf·m -','cm³ tf/cm tf/cm tf/cm tf/cm² tf','tf tf tf tf tf tf·m'],
 'structural-dynamics':['rad/s kN·s/m - ° mm m/s²','rad/s rad/s - - t mm mm','s g - - mm ‰','kg·m kg·m² N·m/rad kg²·m² m/s² rad/s²','1/s s % % rad/s %'],
 'soil-foundations':['- % g % m %','mm mm 天 mm 天 天','- kPa kPa kPa kPa -','kN/m kN/m - kN·m/m m kPa','kPa kPa ° kPa kPa °']
};
const reference={
 'structural-analysis':[
  ([a,b,k,E,w])=>{
   const free=L=>w*L**4/(8*E),K=L=>3*E/L**3;
   const [u,v]=solve([[K(a)+k,-k],[-k,K(b)+k]],[K(a)*free(a),K(b)*free(b)]);
   const R=k*(u-v),V=w*a-R,x=V/w,M=R*a-w*a*a/2;
   return [free(a)*1000,free(b)*1000,R,u*1000,M,x,M+V*x-w*x*x/2];
  },
  ([a,b,P])=>{
   // Three-moment equation with a point load at distance d from B.
   const y=(L,d)=>-(L-d)*d*(2*L-d)/(2*L*(a+b));
   const dist=L=>root(d=>2*L*L-6*L*d+3*d*d,0,L);
   const M=P*y(b,dist(b)),A=M/a;
   const C=(P*dist(b)+A*a)/b;
   return [a/(a+b),y(a,dist(a)),dist(a),dist(b),M,A,C];
  },
  ([a,b,E,w,q],prompt)=>{
   const F=w*a*a/12,G=q*b*b/12;
   if(prompt.includes('C 固定')){
    const B=(G-F)*a*b/(4*E*(a+b));
    const M=F+4*E*B/a;
    near(M,G-4*E*B/b);
    return [F,-G,B*1000,M,(M-3*F)/2,q*b/2+6*E*B/b**2];
   }
   const [B,C]=solve([[4*E*(1/a+1/b),2*E/b],[2*E/b,4*E/b]],[G-F,-G]);
   const BA=F+4*E*B/a,BC=-G+2*E*(2*B+C)/b;
   near(BA+BC,0);
   return [F,-1.5*G,B*1000,BA,-F+2*E*B/a,q*b/2+BC/b];
  },
  ([h,E,L,B,P])=>{
   const a=4*(E/h+B/L),b=2*B/L,c=-6*E/h**2,d=24*E/h**3;
   const [u,x,y]=solve([[d,c,c],[c,a,b],[c,b,a]],[P,0,0]);
   near(x,y);
   const top=(4*x+2*y)*B/L,base=P*h/2-top;
   return [b,c,d,P/u,1000*u,1000*x,base,2*top/L];
  },
  ([h,a,E,P,H,T])=>{
   const L=hypot(h,a),i=a/L,j=h/L;
   const [p,q]=solve([[i,-i],[j,j]],[H,-P]);
   const dl=L*1000*(p/E+T*.000012),dr=L*1000*q/E;
   return [p,q,dl,dr,...solve([[i,j],[-i,j]],[dl,dr])];
  }
 ],
 'reinforced-concrete':[
  ([b,bw,t,h,N,,s,,cover,fc,fy,Es])=>{
   const A=2*N*5.067,dt=h-cover-1.27-1.27,d=dt-s/2,F=fy*A;
   const area=x=>bw*x+(b-bw)*Math.min(x,t);
   const a=root(x=>.85*fc*area(x)-F,0,h),z=Math.min(a,t);
   const y=(bw*a*a+(b-bw)*z*z)/(2*area(a)),c=a/(.85-(fc-280)/1400);
   const e=x=>3*(x/c-1);
   assert.ok(e(dt-s)>1000*fy/Es&&e(dt)>=1000*fy/Es+3);
   return [A,d,dt,a,c,y,e(dt-s),e(dt),.9*(F*d-.85*fc*area(a)*y)/1e5];
  },
  ([b,h,N,,,cover,fc,fy,Es,ec,et])=>{
   const z=cover+2.54,depth=h-z,c=depth/(1+et/ec),a=.85*c,strain=y=>ec*(1-y/c);
   const stress=y=>Math.min(fy,Math.max(-fy,strain(y)*Es/1000));
   assert.ok(a>z&&stress(z)===fy&&stress(depth)===-fy);
   const forces=[[a/2,.85*fc*b*a],[z,N*5.067*(stress(z)-.85*fc)],[depth,N*5.067*stress(depth)]];
   const P=forces.reduce((v,[,F])=>v+F,0)/1000;
   const M=forces.reduce((v,[y,F])=>v+F*(h/2-y),0)/1e5;
   const phi=Math.min(.9,(.65*(5-et)+.9*(et-2))/3);
   return [c,a,strain(z),P,M,P*phi,M*phi,M*100/P];
  },
  ([B,h,N,,,cover,fc,fy,H,k,r,g])=>{
   const d=h-cover-1.27-3.22/2,T=N*8.143*k*fy/1000,M=T*d*r/100;
   const V=2*T*(H-r*d/100)/H,C=.85*g*sqrt(fc)*B*B/1000;
   return [d,T,M,2*T-V,V,C,V/C];
  },
  ([b,h,A,z,P,fc,fu])=>{
   const I=b*h**3/12,S=I/(h/2),m=P*(h/2-z),avg=1000*P/(b*h),d=h-z;
   assert.ok(P*1000/A>=fu/2);
   const T=fu*A*(1-.35*fu*A/(fc*b*d)),a=T/(.85*fc*b);
   return [avg-1000*m/S,avg+1000*m/S,(P*h/6+m)/100,(P*h/6+m)/100+2*sqrt(fc)*S/1e5,T/A,T*(d-a/2)/1e5];
  },
  ([B,h,c,P,,cover,v])=>{
   const d=(h-cover-2.54)/100,arm=(B-c)/2,q=P/B**2,area=B**2-(c+d)**2;
   return [d*100,q,arm*q*arm/2,(arm-d)*q,q*area,.75*v*10*4*(c+d)*d/area*B**2];
  }
 ],
 'steel-structures':[
  ([b,t,h,s,g,U,Fy,Fu,D,L])=>{
   const x=b*t-2*h*t,y=x+t*(s*s/(2*g)-h);
   const G=.9*Fy*b*t,F=.75*Fu*U*Math.min(x,y),R=Math.min(G,F),P=1.2*D+1.6*L;
   return [x,y,G,F,P/R,(R-P)/1.6];
  },
  ([L,A,x,y,k,v,F,E])=>{
   const sx=k*L/x,sy=v*L/y;
   const stress=r=>{const Fe=PI**2*E/r**2;return F/Fe>2.25?.877*Fe:F*exp(-.419*F/Fe);};
   const a=Math.min(stress(sx),stress(sy)),b=Math.min(stress(sx),stress(sy/2));
   return [sx,sy,Math.max(sx,sy)*sqrt(F/E)/PI,a,.85*A*a,.85*A*b,100*(b-a)/a];
  },
  ([L,w,P,C,I,E,k,l,r,Mp,Mr])=>{
   const at=t=>w*L**2*t*(1-t)/2,m=at(.5),cb=12.5*m/(2.5*m+3*at(.25)+4*m+3*at(.75));
   assert.ok(l<L*100&&r>L*100);
   // RH488x300x11x18, Fy 3.3 tf/cm2, weak axis ry 7.14 cm governs the given column strength.
   const lam=100*L*k/7.14/PI*sqrt(3.3/E);
   assert.equal(C,Math.round(.85*159*3.3*(lam>1.5?.877/lam**2:exp(-.419*lam*lam))));
   const strength=.9*Math.min(Mp,cb*((r-L*100)*Mp+(L*100-l)*Mr)/(r-l));
   const Pe=PI**2*E*I/(100*L*k)**2,Mu=m*Pe/(Pe-P);
   return [m,cb,strength,Pe,Mu,P<C/5?P/(2*C)+Mu/strength:P/C+8*Mu/(9*strength)];
  },
  ([b,h,s,e,P,F])=>{
   const r=y=>b*b/4+y*y,J=h*(2*r(h/2)+4*r(0))/3;
   const avg=P/(2*h),x=P*e*h/(2*J),y=avg+P*e*b/(2*J),tau=hypot(x,y)*10*sqrt(2)/s;
   return [J,avg,x,y,tau,P*F/tau];
  },
  ([H,L,A,B,F,w,b])=>{
   const S=H/hypot(H,L/2),T=B*F*w,C=b*T;
   const M=(A+B)*F*w*(1+b)*sqrt(1-S*S)*H;
   return [T,C,(T-C)*S/2,M/L-A*F*w*b*S,M/L,M];
  }
 ],
 'structural-dynamics':[
  ([m,k,percent,Y,w])=>{
   const c=2*percent*sqrt(k*m)/100,x=k-m*w*w,y=c*w,D=hypot(x,y),TR=hypot(k,y)/D;
   return [sqrt(k/m),c,TR,(atan2(y,x)-atan2(y,k))*180/PI,Y*m*w*w/D,TR*Y*w*w/1000];
  },
  ([m,a,b,P,w])=>{
   const det=x=>(a+b-m*x)*(b-m*x)-b*b;
   const u=root(det,0,b/m),v=root(det,b/m,(a+3*b)/m);
   const x=b/(b-m*u),y=b/(b-m*v);
   const [p,q]=solve([[a+b-m*w*w,-b],[-b,b-m*w*w]],[1000*P,0]);
   const [A]=solve([[sqrt(u),sqrt(v)],[x*sqrt(u),y*sqrt(v)]],[-w*p,-w*q]);
   return [sqrt(u),sqrt(v),x,y,m*(1+x*x),q,A];
  },
  ([,x,,,y,T,U,S,,D,h,g])=>{
   const [a,b]=solve([[1,1],[x,-1/y]],[1,1]);
   const sd=t=>g*1000*Math.min(S,D/t)*(t/(2*PI))**2;
   const d=hypot((x-1)*a*sd(T),(-1/y-1)*b*sd(U));
   return [D/S,Math.min(S,D/T),a,b,d,d/h];
  },
  ([M,,L,m,P,g])=>{
   const a=M+m,b=m*L,c=b*L;
   return [b,c,g*b,a*c-b*b,...solve([[a,b],[b,c]],[P,0])];
  },
  ([x,y,a,b,w])=>{
   const [A,B]=solve([[50/x,50*x],[50/y,50*y]],[a,b]);
   const z=t=>50*(A/t+B*t),min=root(t=>B-A/t**2,.01,100);
   return [A,B,z(w),50*A/w,min,z(min)];
  }
 ],
 'soil-foundations':[
  ([V,M,D,G,,H,d])=>{
   const voids=V-D/G,W=M-D;
   return [G*V/D-1,100*W/voids,voids-W,100*voids/D,D*H/(V*d),100*W/(D/d-D/G)];
  },
  ([H,e,Cs,Cc,Cv,p,c,delta],prompt)=>{
   const a=Cs*Math.log(c/p),b=Cc*Math.log((p+delta)/c),K=1000*H/(1+e)/Math.LN10;
   const t=H**2/(Cv*.0001*86400),single=prompt.includes('底岩盤');
   assert.ok(single||prompt.includes('上下雙面排水'));
   return [a*K,b*K,PI*t/(single?16:64),(a+b)*K/2,.848*t/(single?1:4),.848*t/(single?4:1)];
  },
  ([G,w,S,H,h,dh,g])=>{
   const e=w*G/S,z=H-h,original=(G+e*S/100)*g*z/(1+e),sat=(G+e)*g*z/(1+e),effective=sat-g*z;
   return [e,original,effective,effective-original,sat-g*(z+dh),effective/(g*dh)];
  },
  ([H,phi,wet,sat,g,q,z,B,W,mu])=>{
   const s=sin(phi*PI/180),k=(1-s)/(1+s);
   const stress=y=>k*(q+wet*Math.min(y,H-z)+(sat-g)*Math.max(0,y-H+z));
   const total=y=>stress(y)+g*Math.max(0,y-H+z);
   let P=0,M=0;
   // Integrate both linear segments and their first moments exactly.
   for(const [l,r] of [[0,H-z],[H-z,H]]){
    const m=(l+r)/2;
    for(const [y,q] of [[l,1],[m,4],[r,1]]){
     const F=q*total(y)*(r-l)/6;P+=F;M+=F*(H-y);
    }
   }
   const e=M/W;
   assert.ok(e<B/2);
   return [P-g*z*z/2,g*z*z/2,mu*W/P,M,e,e>B/6?2*W/(3*(B/2-e)):W/B+6*M/B**2];
  },
  ([p,q,u,r,s,v,H])=>{
   const A=p-u+q,B=r-v+s;
   const [N,I]=solve([[p-u,1],[r-v,1]],[A,B]);
   const angle=atan2(sqrt(N),1)*180/PI;
   return [A,B,2*angle-90,I/(2*sqrt(N)),(N-1)*H+I,angle];
  }
 ]
};

export function auditFocus(record=()=>{},retest=false){
 const rows=[['題號','小題','計算量','單位','評分值','由題面重算','絕對差']];
 let cards=0,matrices=0;
 for(const topic of Object.keys(topicStats)){
  const original=focusCases(topic).concat(Array.from({length:30},(_,i)=>dayCase(topic,i+1)));
  const exercises=retest?Array.from({length:35},(_,i)=>focusRetest(topic,i%5,Math.floor(i/5))):original;
  assert.equal(new Set((retest?original.concat(exercises):original).map(c=>c.prompt)).size,retest?70:35);
  for(const q of exercises){
   const values=reference[topic][q.index](q.prompt.match(/\d+(?:\.\d+)?/g).map(Number),q.prompt);
   assert.equal(q.fields.length,values.length,q.id);
   assert.equal(q.fields.map(f=>f.unit||'-').join(' '),units[topic][q.index],q.id);
   const answers={};
   for(const [i,f] of q.fields.entries()){
    const v=values[i];
    near(f.value,v,q.id+' '+f.label);
    const shown=q.parts[f.part].steps.at(-1).slice(1).split('，').find(x=>x.startsWith(f.label+'＝'));
    assert.ok(shown&&shown.endsWith(f.unit));
    near(Number(shown.split('＝')[1].split(' ')[0].replace('×10^','e')),v,q.id+' solution '+f.label);
    answers[f.id]=Number(v.toPrecision(6));
    record(retest?'七日變式':q.day?'課程趨勢加練':'趨勢複合特訓',q.id+'-'+f.id,f,v,2e-7);
    rows.push([q.id,f.part+1,f.label,f.unit||'—',f.value,v,Math.abs(f.value-v)]);
   }
   for(const p of q.parts){
    const spans=p.steps.join('\n').split('@');
    assert.equal(spans.length%2,1);
    for(let i=1;i<spans.length;i+=2){
     const cells=spans[i].split(';').map(row=>row.split(','));
     assert.ok(cells.every(r=>r.length===cells[0].length&&r.every(Boolean)));
     matrices++;
    }
   }
   assert.equal(assess(q.fields,answers).correct,values.length,q.id);
   assert.equal(assess(q.fields,Object.fromEntries(q.fields.map(f=>[f.id,-answers[f.id]]))).correct,0,q.id);
   cards++;
  }
 }
 return {cards,fields:rows.length-1,matrices,ledger:rows.map(row=>row.join('\t')).join('\n')+'\n'};
}

if(import.meta.main){
 const {ledger,...summary}=auditFocus();
 if(process.argv[2])writeFileSync(process.argv[2],'\ufeff'+ledger);
 console.log(summary);
}
