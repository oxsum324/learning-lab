// Two-dimensional small-displacement frame. DoFs are right, up, CCW.
// Each frame member has its own axial force unknown. The last row
// enforces extension = NL/EA without putting very large EA in K.
function solve(a){
 const n=a.length;
 for(let j=0;j<n;j++){
  let p=j;
  for(let i=j+1;i<n;i++)if(Math.abs(a[i][j])>Math.abs(a[p][j]))p=i;
  [a[j],a[p]]=[a[p],a[j]];
  const pivot=a[j][j];
  if(!pivot)throw Error('Unrestrained diagram degree of freedom '+j);
  for(let k=j;k<=n;k++)a[j][k]/=pivot;
  for(let i=0;i<n;i++)if(i!==j){
   const m=a[i][j];
   for(let k=j;k<=n;k++)a[i][k]-=m*a[j][k];
  }
 }
 return a.map(r=>r[n]);
}

const dot=(u,v)=>u.reduce((s,x,i)=>s+x*v[i],0);
export function analyze({nodes,members,loads={},EI=1,truss=false,reverse=false,EA,hinges={},springs={},links=[]}){
 const ids=Object.keys(nodes),base=ids.length*3;
 const extra=Object.keys(hinges),axial=base+extra.length,n=axial+members.length;
 const K=Array.from({length:n},()=>Array(n).fill(0)),F=Array(n).fill(0),fixed=new Map();
 const dof=id=>ids.indexOf(id)*3;
 for(const id of ids){
  const [,,rest='',dy=0]=nodes[id],i=dof(id);
  if(rest.includes('x'))fixed.set(i,0);
  if(rest.includes('y'))fixed.set(i+1,dy);
  if(rest.includes('r')||truss)fixed.set(i+2,0);
  (loads[id]||[]).forEach((v,j)=>F[i+j]=v);
  if(springs[id]){
   const [k,y=0]=springs[id];
   K[i+1][i+1]+=k;F[i+1]+=k*y;
  }
 }
 // Vertical spring joining two moving nodes. Its extension is relative.
 for(const [a,b,k] of links){
  const p=dof(a)+1,q=dof(b)+1;
  K[p][p]+=k;K[q][q]+=k;K[p][q]-=k;K[q][p]-=k;
 }
 extra.forEach((id,i)=>{
  // Separate rotations on either side of a hinge; zero stiffness = free.
  const p=dof(id)+2,q=base+i,k=hinges[id];
  K[p][p]+=k;K[q][q]+=k;K[p][q]-=k;K[q][p]-=k;
 });
 const parts=members.map(([a,b,w=0,factor=1],i)=>{
  const [x,y]=nodes[a],dx=nodes[b][0]-x,dy=nodes[b][1]-y,L=Math.hypot(dx,dy);
  const c=dx/L,s=dy/L,rigidity=EI*factor;
  const p=dof(a),q=dof(b),r=extra.includes(a)?base+extra.indexOf(a):p+2;
  const idx=[p,p+1,r,q,q+1,q+2],t=axial+i;
  const axis=[-c,-s,0,c,s,0];
  // Tiny axial compliance regularizes redundant constraints. Truss EA is exact.
  F[t]=members[i][4]??0; // prescribed change of free length
  K[t][t]=-L/(EA??EI*1e10);
  idx.forEach((j,k)=>K[t][j]=K[j][t]=axis[k]);
  const T=[[-s,c,0,0,0,0],[0,0,1,0,0,0],[0,0,0,-s,c,0],[0,0,0,0,0,1]];
  const h=6*L,d=2*L*L;
  const k=[[12,h,-12,h],[h,2*d,-h,d],[-12,-h,12,-h],[h,d,-h,2*d]]
   .map(row=>row.map(v=>truss?0:v*rigidity/L**3));
  const f=[-w*L/2,-w*L**2/12,-w*L/2,w*L**2/12];
  T.forEach((row,u)=>row.forEach((m,j)=>{
   if(!m)return;
   F[idx[j]]+=m*f[u];
   T.forEach((col,v)=>col.forEach((z,l)=>K[idx[j]][idx[l]]+=m*k[u][v]*z));
  }));
  return {a,b,x,y,w,L,c,s,rigidity,idx,t,T,k,f};
 });
 const U=solve(K.map((row,i)=>{
  if(!fixed.has(i))return [...row,F[i]];
  const r=Array(n+1).fill(0);r[i]=1;r[n]=fixed.get(i);return r;
 }));
 const joints=ids.map(id=>{
  const i=dof(id),[x,y,rest='']=nodes[id];
  const reactions=[0,1,2].map(j=>fixed.has(i+j)?dot(K[i+j],U)-F[i+j]:0);
  if(springs[id]){
   const [k,y0=0]=springs[id];
   reactions[1]+=k*(y0-U[i+1]);
  }
  let spring=!!springs[id];
  for(const [a,b,k] of links){
   if(id!==a&&id!==b)continue;
   reactions[1]+=k*(U[dof(id===a?b:a)+1]-U[i+1]);
   spring=true;
  }
  return {id,x,y,rest,hinge:hinges[id]===0,spring,reactions,loads:loads[id]||[],u:U.slice(i,i+3)};
 });
 const bars=parts.map(({a,b,x,y,w,L,c,s,rigidity,idx,t,T,k,f})=>{
  const u=idx.map(i=>U[i]),v=T.map(row=>dot(row,u));
  const end=k.map((row,j)=>dot(row,v)-f[j]);
  function at(z){
   const l=z/L;
   // Cubic Hermite end motion plus the exact fixed-end uniform-load quartic.
   const line=v[0]*(1-l)+v[2]*l;
   const bow=truss?0:l*(1-l)*((v[0]-v[2])*(1-2*l)+L*((1-l)*v[1]-l*v[3]))
    -w*z**2*(L-z)**2/(24*rigidity);
   const V=end[0]-w*z,M=-end[1]+end[0]*z-w*z*z/2;
   return {x:x+c*z,y:y+s*z,V:reverse?-V:V,M:reverse?-M:M,v:line+bow,
    ux:u[0]*(1-l)+u[3]*l-s*bow,uy:u[1]*(1-l)+u[4]*l+c*bow};
  }
  const peak=w?end[0]/w:null;
  return {a,b,c,s,L,w,N:U[t],at,peak:peak>0&&peak<L?peak:null};
 });
 return {joints,bars,truss};
}
