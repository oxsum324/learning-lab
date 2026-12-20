// Independent material schedule. Work from clear spans, join the two
// cut ends at each support, and solve the curved length by angular bisection.
import {nominal} from './recalc-bars.mjs';

function allowance(w,dy,d){
 if(dy<1e-8)return 0;
 const diameter=(d>25.4?9:7)*d;
 let lo=0,hi=Math.PI/4;
 for(let i=0;i<65;i++){
  const t=(lo+hi)/2;
  const delta=diameter*(1-Math.cos(t))+(w-diameter*Math.sin(t))*Math.tan(t);
  if(delta>dy)hi=t;else lo=t;
 }
 return diameter*hi+(w-diameter*Math.sin(hi))/Math.cos(hi)-w;
}

// Independent minimum: exhaust possible contents of the first bar with the
// longest remaining item fixed, and solve for the remaining multiset.
export function minimum(lengths,limit){
 const cache=new Map();
 function solve(a){
  if(!a.length)return 0;
  const key=a.join();
  if(cache.has(key))return cache.get(key);
  if(a[0]>limit)return Infinity;
  const bound=Math.max(Math.ceil(a.reduce((s,x)=>s+x,0)/limit),a.filter(x=>x*2>limit).length);
  let best=a.length;
  function fill(room,start,rest){
   if(best===bound)return;
   let used=false;
   for(let i=start;i<rest.length;i++){
    if(rest[i]>room||i>start&&rest[i-1]===rest[i])continue;
    used=true;
    fill(room-rest[i],i,rest.slice(0,i).concat(rest.slice(i+1)));
   }
   if(!used)best=Math.min(best,1+solve(rest));
  }
  fill(limit-a[0],0,a.slice(1));
  cache.set(key,best);
  return best;
 }
 return solve([...lengths].sort((a,b)=>b-a));
}

export function independentStock(tc,plans,input,limit){
 const w=tc.supports,n=plans.length,axis=[0],items=[];
 const counts={lap:0,P:0,Q:0,R:0,anchor:0,bend:0,tap:0};
 for(const s of plans)axis.push(axis.at(-1)+1000*s.L);
 const tag=i=>'ABCD'.slice(i,i+2);
 function add(size,length,route){
  const p={size,raw:length,route,threads:0};
  items.push(p);return p;
 }
 for(const side of ['top','bottom']){
  const top=side==='top',cfg=input[side];
  const span=plans.map((s,i)=>{
   const {cut,points}=cfg.cuts[i],count=s[side],size=s[side+'Size'],db=nominal[size][0];
   const keep=count-cut,depth=40+nominal[s.tieSize][0]+db/2;
   const left=[],right=[],y=[];
   const a=w[i]/2,b=1000*s.L-w[i+1]/2;
   for(let j=0;j<count;j++){
    const id=tag(i)+(top?'頂':'底')+(j+1);
    const full=Array.from({length:keep},(_,k)=>Math.floor(.5+k*(count-1)/(keep-1))).includes(j);
    if(full||top)y.push((j/(count-1)-.5)*(s.b-2*depth));
    if(full){
     const p=add(size,b-a,id);
     left.push(p);right.push(p);
    }else if(top){
     left.push(add(size,1000*points[0]-a,id+'左'));
     right.push(add(size,b-1000*points[1],id+'右'));
    }else add(size,1000*(points[1]-points[0]),id+'中');
   }
   return {db,y,z:top?depth:s.h-depth,left,right};
  });
  for(const end of [0,1]){
   const r=span[end?n-1:0];
   const d=r.db,diameter=(d>25.4?9:7)*d;
   let arm=w[end*n]-40;
   if(cfg.ends[end]==='hook')arm+=d*11.5+diameter*(Math.PI/4-.5);
   for(const piece of end?r.right:r.left){
    piece.raw+=arm;
    if(cfg.ends[end]==='hook')counts.bend++;
    else if(cfg.ends[end]!=='straight')counts.anchor++;
   }
  }
  // Process joints right to left, so the right-hand tail is already complete.
  for(let h=n-1;h>0;h--){
   const c=cfg.links[h-1],l=span[h-1],r=span[h],width=w[h];
   if(c.mode==='split'){
    counts.anchor+=l.right.length+r.left.length;
    for(const p of [...l.right,...r.left])p.raw+=width/2-30;
    continue;
   }
   const hostLeft=/left$/i.test(c.mode);
   const host=hostLeft?l:r,source=hostLeft?r:l;
   const batch=[];
   if(c.batches)for(let round=0;batch.length<host.y.length;round++)
    for(const q of c.batches)if(round<q.count)batch.push(q);
   l.right.forEach((a,j)=>{
    const b=r.left[j];
    if(c.mode==='through'){
     a.threads+=b.threads;
     a.raw+=width+b.raw;a.route+='→'+b.route;
     items.splice(items.indexOf(b),1);return;
    }
    const q=c.rods?.[j]??batch[j]??c;
    const contact=!q.kind||q.kind==='lap';
    if(contact)counts.lap++;
    else{counts[q.kind]++;counts.tap+=2;a.threads++;b.threads++;}
    const x=(q.x??q.start)*1000-axis[h];
    a.raw+=x+width/2+(contact?q.length:0);
    b.raw+=width/2-x;
    const shift=contact?Math.max(0,(source.db-host.db)/2):0;
    let dy=host.y[j]-source.y[j];
    if(Math.abs(host.y[j])>1e-8)dy-=Math.sign(host.y[j])*shift;
    const dz=contact?(shift?Math.sqrt(host.db*source.db):(host.db+source.db)/2):0;
    const offset=Math.hypot(dy,host.z-source.z+(top?dz:-dz));
    if(offset>1e-8)counts.bend+=2;
    (hostLeft?b:a).raw+=allowance(width,offset,source.db);
   });
  }
 }
 for(const [i,s] of plans.entries()){
  counts.anchor+=4*s.sides;
  const length=s.L*1000+(i?-30:w[0]/2-40)+(i===n-1?w[n]/2-40:-30);
  for(let j=1;j<=s.sides;j++)for(const face of ['左','右'])add(s.sideSize,length,tag(i)+face+'側'+j);
 }
 const bySize=new Map(),values={};
 for(const p of items){
  const mm=Math.ceil(p.raw-1e-7);
  if(!bySize.has(p.size))bySize.set(p.size,[]);
  bySize.get(p.size).push(mm);
  p.mm=mm;
 }
 if(limit==null)return {counts,items};
 values.fit=items.some(p=>p.mm>limit)?2:1;
 if(values.fit===2)return {items,values};
 let total=0,waste=0,volume=0,unused=0;
 for(const [d,lengths] of bySize){
  const prefix='D'+d;
  const count=minimum(lengths,limit),bought=limit*count;
  const net=lengths.reduce((a,b)=>a+b,0);
  values[prefix+'net']=net;
  values[prefix+'count']=count;
  values[prefix+'rest']=bought-net;
  values[prefix+'loss']=100*(1-net/bought);
  total+=count;waste+=bought-net;
  volume+=bought*nominal[d][1];unused+=(bought-net)*nominal[d][1];
 }
 values.count=total;values.loss=waste*100/limit/total;values.mass=unused*100/volume;
 return {items,values,boughtMass:volume*7.85e-6,netMass:(volume-unused)*7.85e-6};
}
