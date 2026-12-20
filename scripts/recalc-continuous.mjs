// Independent solution by Clapeyron's three-moment equations. mm for
// section properties, tf and m for statics. No production solver imports.
import {solvePrintedPlan} from './recalc-redesign.mjs';

export function byThreeMoments(plans){
 const n=plans.length;
 const spans=plans.map(({b,h,L})=>{
  const I=b*h**3/12;
  const J=b**3*h/3-.21*b**4+.0175*b**8/h**4;
  return {g:24*b*h/1e7,I:I/1e12,J:J/1e12,L,S:L*1e12/I,C:L*1e12/J};
 });
 for(const s of spans)s.r=spans[0].S/s.S;
 const cases=[];
 for(let mask=-1;mask<2**n;mask++){
  const code=mask<0?'A':'B'+mask.toString(2).padStart(n,'0');
  const loads=plans.map(({dead,live,e,L},i)=>{
   const a=mask<0?1.4:1.2;
   const w=(mask>=0&&mask&(1<<(n-1-i))?1.6*live:0)+a*dead;
   return {w:w+a*spans[i].g,m:w*e*.01,L};
  });
  const [a,b,c]=spans.map(s=>s.S);
  const rhs=i=>-loads.slice(i,i+2).reduce((v,{w,L},j)=>v+w*L*L*spans[i+j].S/4,0);
  const d=2*(a+b),h=2*(b+c);
  const M=n===2?[0,rhs(0)/d,0]:[0,(h*rhs(0)-b*rhs(1))/(d*h-b*b),(d*rhs(1)-b*rhs(0))/(d*h-b*b),0];
  // Solve for the reaction at the right, integrating from right to left.
  let end=0,sum=0,flex=0;
  const tail=[];
  for(let i=n-1;i>=0;i--){
   const t=loads[i].m*loads[i].L;
   tail[i]=end;sum+=spans[i].C*(end+t/2);flex+=spans[i].C;end+=t;
  }
  const TR=-sum/flex,TA=end+TR,cuts=[],u=[],reactions=Array(n+1).fill(0);
  loads.forEach(({w,m,L},i)=>{
   const right=w*L/2+(M[i]-M[i+1])/L;
   reactions[i]+=w*L-right;reactions[i+1]+=right;
   // Integrate curvature relative to zero end displacements.
   u.push((2*M[i]+M[i+1]+w*L*L/4)*spans[i].S/(3*spans[0].S));
   if(i===n-1)u.push(-(M[i]+2*M[i+1]+w*L*L/4)*spans[i].S/(3*spans[0].S));
   for(const y of [L,L/2,0])cuts.push({i,M:M[i+1]+(M[i]-M[i+1])*y/L+w*y*(L-y)/2,V:w*y-right,T:TR+tail[i]+m*y});
  });
  cases.push({code,loads,cuts,reactions,TA,u});
 }
 return {spans,cases};
}

export function independentBar(tc,s,cut,zeroTop=false){
 const {M,V,T}=cut,top=M< -1e-10||zeroTop;
 const front=top?s.top+'-D'+s.topSize:s.bottom+'-D'+s.bottomSize;
 const rear=top?s.bottom+'-D'+s.bottomSize:s.top+'-D'+s.topSize;
 const label=`${s.b} × ${s.h} mm，${top?'頂':'底'}筋 ${front} 單排，對面 ${rear}，每側 ${s.sides}-D${s.sideSize}，${s.legs} 肢 D${s.tieSize} @ ${s.spacing} mm`;
 const actions={Mu:Math.abs(M)<1e-10?0:M,Vu:Math.abs(V),Tu:Math.abs(T),zeroTop};
 return {section:solvePrintedPlan(tc.materials,label,true,actions),design:solvePrintedPlan(tc.materials,label,false,actions)};
}
// Reconstruct the parabola from its centre-line moments and distance y
// measured from the RIGHT axis. Find its maximum by checking both faces
// plus the shear root if inside, rather than clamping the left coordinate.
const db={10:9.53,13:12.7,16:15.9,19:19.1,22:22.2,25:25.4,29:28.7,32:32.2};
export function independentCuts(tc,s,i,c){
 const {w,m,L}=c.loads[i];
 const a=c.cuts[3*i],b=c.cuts[3*i+2];
 const at=y=>({
  x:L-y,M:(y*a.M+(L-y)*b.M)/L+w*y*(L-y)/2,
  V:b.V+w*y,T:b.T+m*y
 });
 const start=L-tc.supports[i]*.0005,end=tc.supports[i+1]*.0005;
 const leftFace=at(start),rightFace=at(end);
 const candidates=[leftFace,rightFace],zero=-b.V/w;
 if(zero<=start&&zero>=end)candidates.push(at(zero));
 const peak=candidates.reduce((a,b)=>a.M>b.M?a:b);
 const depth=cut=>{
  const size=Math.abs(cut.M)<1e-10?Math.max(s.topSize,s.bottomSize):cut.M<0?s.topSize:s.bottomSize;
  return (2*s.h-80-2*db[s.tieSize]-db[size])/2000;
 };
 return {leftFace,leftD:at(start-depth(leftFace)),middle:at(L/2),peak,
  rightD:at(end+depth(rightFace)),rightFace};
}
