// Uniform loads in tf/m. Use metres for I, J and stiffness. All spans
// share E and G and the same respective effective stiffness modifiers.
export const name=i=>'ABCD'[i];
export const spanName=i=>name(i)+name(i+1);
export const fmt=x=>Number(x.toPrecision(9));
const clean=x=>Math.abs(x)<1e-10?0:x;
const sum=a=>a.reduce((s,x)=>s+x,0);
const vector=n=>Array(n).fill(0);
export function geometry(spans){
 const properties=spans.map(s=>{
  const b=s.b/1000,h=s.h/1000,k=b/h;
  if(!(h>=b&&b>0&&s.L>0))throw Error('本題限梁深不小於梁寬的矩形梁');
  const I=b*h**3/12,J=h*b**3*(1/3-.21*k*(1-k**4/12));
  return {...s,g:2.4*b*h,I,J};
 });
 return properties.map(s=>({...s,r:(s.I/s.L)/(properties[0].I/properties[0].L)}));
}
export function loadPatterns(n){
 return ['A',...Array.from({length:2**n},(_,i)=>'B'+i.toString(2).padStart(n,'0'))];
}

// No pivot swaps needed for this positive-definite rotational stiffness.
// Retain the row operations for the worked answer, never round in-place.
function solve(K,F){
 const a=K.map((row,i)=>[...row,F[i]]),n=a.length;
 const elimination=[],u=vector(n);
 for(let i=0;i<n-1;i++){
  const factor=a[i+1][i]/a[i][i];
  a[i+1]=a[i+1].map((x,j)=>j<=i?0:x-factor*a[i][j]);
  elimination.push({factor,row:[...a[i+1]]});
 }
 for(let i=n-1;i>=0;i--)u[i]=(a[i][n]-(i<n-1?a[i][i+1]*u[i+1]:0))/a[i][i];
 return {K,F,elimination,a,u:u.map(clean)};
}

export function atSection(c,i,x,label,kind){
 const {ML,VL}=c.ends[i],{w,m,cum}=c.loads[i];
 return {i,x,label,kind,code:c.code,M:clean(ML+VL*x-w*x*x/2),V:clean(VL-w*x),T:clean(c.TA-cum-m*x)};
}

export function analyse(spans,code){
 const n=spans.length+1;
 if(!loadPatterns(n-1).includes(code))throw Error('載重配置不符');
 const K=vector(n).map(()=>vector(n)),F=vector(n);
 let cum=0;
 const D=code==='A'?1.4:1.2;
 const loads=spans.map(({g,L,r,dead,live,e,J},i)=>{
  const l=code[i+1]==='1'?1.6:0;
  const w=D*(dead+g)+l*live,m=(D*dead+l*live)*e/100,f=w*L**2/12;
  K[i][i]+=2*r; K[i+1][i+1]+=2*r;
  K[i][i+1]=K[i+1][i]=r;
  F[i]+=f; F[i+1]-=f;
  const load={D,l,w,m,f,cum,weight:L/J};
  cum+=m*L;
  return load;
 });
 const system=solve(K,F),{u}=system;
 const TA=clean(sum(loads.map((p,i)=>p.weight*(p.cum+p.m*spans[i].L/2)))/sum(loads.map(p=>p.weight)));
 const reactions=vector(n);
 const ends=spans.map(({r,L},i)=>{
  const {w,f}=loads[i];
  const ML=clean(r*(2*u[i]+u[i+1])-f),MR=clean(-r*(u[i]+2*u[i+1])-f);
  const VL=w*L/2+(MR-ML)/L;
  reactions[i]+=VL;
  reactions[i+1]+=w*L-VL;
  return {ML,MR,VL};
 });
 const result={code,system,loads,TA,reactions,ends};
 result.cuts=spans.flatMap(({L},i)=>[
  atSection(result,i,0,name(i)+' 右側','leftAxis'),
  atSection(result,i,L/2,spanName(i)+' 跨中','middle'),
  atSection(result,i,L,name(i+1)+' 左側','rightAxis')
 ]);
 return result;
}

export const units={M:'tf·m',V:'tf',T:'tf·m'};
export function analyseBeam(plans){
 const spans=geometry(plans);
 const cases=loadPatterns(spans.length).map(code=>analyse(spans,code));
 const stations=cases[0].cuts.map(({i,x,label},k)=>{
  const rows=cases.map(({cuts,code})=>({...cuts[k],code}));
  const bounds={};
  for(const key of Object.keys(units)){
   const values=rows.map(r=>r[key]),min=Math.min(...values),max=Math.max(...values);
   const peak=Math.max(Math.abs(min),Math.abs(max));
   const match=fn=>rows.filter(r=>Math.abs(fn(r[key]))<1e-9).map(r=>r.code);
   bounds[key]={min,max,low:match(v=>v-min),high:match(v=>v-max),controls:match(v=>Math.abs(v)-peak)};
  }
  return {i,x,label,rows,bounds,exterior:k===0||k===cases[0].cuts.length-1};
 });
 return {spans,cases,stations};
}
