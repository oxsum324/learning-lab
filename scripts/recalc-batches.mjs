// Independent check in mm and kgf. Sweep starts/ends one bar group at
// a time, then invert the moment equilibrium by bisection in steel area.
import {branches} from './recalc-bars.mjs';

function sweep(batches,left,h,other){
 if(!batches.length)return [];
 const events=batches.flatMap((b,i)=>[[b.x,i,true],[b.last,i,false]]).sort((a,b)=>a[0]-b[0]);
 const active=new Set(),result=[];
 const count=batches.reduce((a,b)=>a+b.count,0);
 const fixed=(h.y.length-count)*Math.min(h.area,other.area);
 let previous=events[0][0],n0=count,n1=0;
 const first=left?h.area:other.area,second=left?other.area:h.area;
 for(const [x,i,enter] of events){
  if(x-previous>1e-6&&active.size){
   const joined=(count-n0-n1)*Math.min(first,second);
   const area=n0*first+n1*second+joined+fixed;
   result.push({start:previous,end:x,indices:[...active],provided:area/100,pct:100*joined/area});
  }
  previous=x;
  if(enter){n0-=batches[i].count;active.add(i);}
  else{n1+=batches[i].count;active.delete(i);}
 }
 return result;
}

function checkSection(tc,h,other,ref,base,top,s){
 const x=(s.start-base)/1000,y=(s.end-base)/1000;
 const envelope=[];
 for(const c of ref.cases){
  const {point}=branches(tc,h.s,h.i,c);
  const a=point(x),b=point(y);
  envelope.push(a.M,b.M);
  if(a.V>0&&b.V<0)envelope.push(a.M+a.V*a.V*(y-x)/(2*(a.V-b.V)));
 }
 const moment=top?-Math.min(0,...envelope):Math.max(0,...envelope);
 const d=h.s.h-h.u-(other.db+h.db)/2,k=.0085*tc.fc*h.s.b;
 const required=moment*1e6/.9;
 const failed=required>=k*d*d/2;
 let lo=0,hi=k*d/42;
 for(let n=0;n<70;n++){
  const trial=(lo+hi)/2,force=42*trial;
  if(force*(d-force/(2*k))>=required)hi=trial;else lo=trial;
 }
 const minArea=h.s.b*d*Math.max(.8*Math.sqrt(tc.fc),14)/4200;
 const need=failed?0:Math.max(minArea,hi)/100+h.F;
 return {...s,lo:s.start/1000,hi:s.end/1000,moment,need,ratio:failed?0:s.provided/need,
  calc:failed?0:hi/100,block:failed?0:hi*4.2/k};
}

export function independentBatches(tc,ref,axis,grid,j,top,link,id,values,lap){
 const left=link.mode==='batchLeft',h=grid[lap.i],other=grid[2*j+1-lap.i];
 const batches=link.batches.map(b=>({...b,x:1000*b.start,last:1000*b.start+b.length}));
 const sections=sweep(batches,left,h,other).map(s=>checkSection(tc,h,other,ref,axis[h.i],top,s));
 sections.forEach((s,k)=>{
  for(const name of ['provided','need','moment','pct'])values[id+'s'+k+name]=s[name];
 });
 const pick=(list,k)=>list.filter(s=>s.indices.includes(k));
 const results=batches.map((b,i)=>{
  const rows=pick(sections,i);
  const min=Math.min(...rows.map(r=>r.ratio));
  const critical=rows.find(r=>Math.abs(r.ratio-min)<1e-9);
  const pct=Math.max(...rows.map(r=>r.pct));
  return {pct,critical,grade:b.integrity||min<2-1e-9||pct>50+1e-9?2:1};
 });
 // Independently propagate a deficient overlap by updating one candidate
 // at a time. A complete pass with no promotions is the fixed point.
 const required=k=>Math.max(300,lap.ld,results[k].grade===1?lap.st/1.3:lap.st);
 for(let round=0;round<=batches.length;round++){
  let unchanged=true;
  for(const [k,q] of results.entries()){
   const intervals=batches.map((b,i)=>({...b,last:b.x+Math.max(b.length,required(i))}));
   q.window=Math.max(...pick(sweep(intervals,left,h,other),k).map(s=>s.pct));
   if(q.window>50+1e-9&&q.grade===1){q.grade=2;unchanged=false;}
  }
  if(unchanged)break;
 }
 for(const [k,q] of results.entries()){
  const key=id+'p'+k,b=batches[k],p=batches[k-1];
  const {critical:c}=q;
  for(const [name,value] of Object.entries({provided:c.provided,need:c.need,ratio:c.ratio,
   finish:b.last/1000,grade:q.grade,pct:q.pct,window:q.window,required:required(k),
   ok:b.length+1e-9>=required(k)?1:2}))values[key+name]=value;
  if(p){
   values[key+'offset']=b.x-p.x;
   values[key+'position']=b.x/1000;
   values[key+'gap']=b.x-p.last;
  }
  if(values[key+'ok']!==1||c.ratio<1-1e-9)lap.ok=false;
 }
 lap.sections=sections;
}
