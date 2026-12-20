// Independent control calculation. Global stations in mm, tensile
// stresses in kgf/mm². No imports from the learning application.
import {independentSleeves} from './recalc-couplers.mjs';
import {independentBatches} from './recalc-batches.mjs';
import {branches,nominal,separateDetail} from './recalc-bars.mjs';
const cert={M1:[28,240,60],M2:[36,260,62],MX:[38,240,64]};
const score=b=>b?1:2;

function anchorage(p,width,mode,fc,inside=false){
 const available=inside?(width-60)/2:width-40;
 const force=.042*p.area;
 const v={available,force,cover:350-p.y.at(-1)-p.db/2,pitch:p.pitch};
 if(mode==='straight')return {...v,required:p.ld,ok:p.ld<=available};
 if(mode!=='hook'){
  const [tf,required,pitch]=cert[mode];
  return {...v,required,ok:mode!=='MX'&&tf>=force&&available>=required&&p.pitch>=pitch&&v.cover>=65};
 }
 const d=p.db;
 const ath=15.888,ahs=p.area*p.y.length/100;
 const r=ath/ahs<.4&&p.pitch/d<6?1.6:1,o=v.cover<Math.min(65,6*d)?1.25:1;
 const c=(Math.min(420,fc)+630)/1050;
 const raw=4200/23*r*o*c*d*Math.sqrt(d/(10*fc));
 const required=Math.max(150,8*d,raw);
 const bend=d*(p.size>=29?8:6),tail=d*12;
 const height=12.5*d+bend/2,room=p.s.h-p.u-70-p.tie-p.opp;
 return {...v,ath,ahs,r,o,c,raw,required,bend,tail,height,room,
  ok:Math.max(required,d+bend/2)<=available&&height<=room};
}

function lap(tc,ref,axis,grid,i,link,top){
 const j=['left','batchLeft'].includes(link.mode)?i:i+1;
 const start=link.rods?link.start:link.batches?link.batches[0].start:link.start;
 const length=link.rods?link.length:link.batches?Math.max(...link.batches.map(p=>(p.start-start)*1000+p.length)):link.length;
 const h=grid[j],other=grid[i+i+1-j],big=Math.max(h.db,other.db),small=Math.min(h.db,other.db);
 const finish=start+length*.001;
 const largest=big/(big<20?4.4:3.5),smallest=small/(small<20?4.4:3.5);
 const k=(top?5460:4200)/Math.sqrt(tc.fc);
 const ld=largest*k,st=smallest*k*1.3,required=Math.max(ld,st,300);
 const shift=Math.max(0,other.db-h.db)*.5,dz=shift?Math.sqrt(h.db*other.db):.5*(h.db+other.db);
 const clear=h.pitch-2*shift-big;
 const reach=h.y.length===other.y.length&&h.y.every((y,index)=>{
  if(link.rods&&link.rods[index].kind!=='lap')return Math.hypot(y-other.y[index],h.z-other.z)<=tc.supports[i+1]/6+1e-8;
  const delta=Math.abs(y)<1e-8?0:Math.abs(y)-shift-Math.abs(other.y[index]);
  return delta**2+(h.z-other.z+(top?dz:-dz))**2<=(tc.supports[i+1]/6)**2+1e-7;
 });
 const x=start*1000-axis[j],end=x+length;
 const fit=x>=h.a-1e-7&&end<=h.b+1e-7&&
  (!h.cut||(i===j?x>h.points[1]*1000+1e-5:end<h.points[0]*1000-1e-5));
 const clamp=p=>Math.min(h.b,Math.max(h.a,p))/1000;
 const lo=i===j?clamp(x):h.a/1000,hi=i===j?h.b/1000:clamp(end);
 const envelope=ref.cases.map(c=>{
  const {point}=branches(tc,h.s,j,c);
  const middle=(lo+hi)/2,l=point(lo),r=point(hi);
  // Quadratic interpolation of V=0 from the interval endpoints.
  if(top||l.V*r.V>=0)return (top?l.M<r.M:l.M>r.M)?l:r;
  return point(middle+(hi-lo)*(l.V+r.V)/(2*(l.V-r.V)));
 });
 const demand=Math.max(0,...envelope.map(t=>top?-t.M:t.M));
 const d=h.s.h-h.u-(link.rods&&!link.batches.length?0:.5*(big+small));
 const net=h.y.length*Math.min(h.area,other.area)-100*h.F;
 const a=net*42/(.0085*tc.fc*h.s.b);
 const minimum=Math.max(.8*Math.sqrt(tc.fc),14)*h.s.b*d/4200;
 const c=a/({280:.85,350:.8,420:.75})[tc.fc];
 const cap=net>=minimum&&.003*(d/c-1)>=.003+42/20400 ? .9*net*42*(d-a/2)/1e6:0;
 const ok=fit&&reach&&(link.rods?link.ok:clear>=Math.max(big,80/3))&&(link.batches||length>=required-1e-8)&&cap>0&&cap+1e-8>=demand&&h.quota<=other.area+1e-7;
 return {i:j,ld,st,required,clear,shift,dz,start,finish,ok,zone:{envelope,d:d/10,a:a/10,net:net/100,minimum:minimum/100,demand,cap,lo,hi}};
}

export function separateWhole(tc,plans,ref,input){
 const axis=[0],n=plans.length;
 for(const s of plans)axis.push(axis.at(-1)+s.L*1000);
 const groups=[],values={};
 for(const face of ['top','bottom']){
  const tag=face[0],top=face==='top';
  const {cuts,links,ends:modes}=input[face];
  const grid=plans.map((s,i)=>{
   const {cut,points}=cuts[i];
   const count=s[face],size=s[face+'Size'],[db,area]=nominal[size];
   const tie=nominal[s.tieSize][0],u=40+tie+db/2;
   const keep=count-cut;
   const kept=Array.from({length:keep},(_,k)=>Math.floor(k*(count-1)/(keep-1)+.5));
   const pos=top?Array.from({length:count},(_,j)=>j):kept;
   const y=pos.map(p=>(s.b/2-u)*(2*p/(count-1)-1));
   const pitch=Math.min(...y.slice(1).map((q,j)=>q-y[j]));
   const {values:{F,ld},quota}=separateDetail(tc,s,i,ref,top,cut,points);
   return {s,i,cut,points,size,db,area,tie,u,z:top?u:s.h-u,opp:nominal[top?s.bottomSize:s.topSize][0],
    a:tc.supports[i]/2,b:s.L*1000-tc.supports[i+1]/2,y,kept,pos,pitch,F,ld,quota};
  });
  const ends=modes.map((mode,k)=>{
   const id=tag+'e'+k,p=grid[k*(n-1)];
   const v=anchorage(p,tc.supports[k*n],mode,tc.fc);
   if(mode==='hook'&&input[top?'bottom':'top'].ends[k]==='hook')v.ok=false;
   values[id+'ld']=p.ld;
   values[id+'force']=v.force;
   values[id+'dh']=v.required;
   values[id+'bend']=v.bend;
   values[id+'tail']=v.tail;
   values[id]=score(v.ok);
   return v;
  });
  const joints=links.map((l,i)=>{
   const id=tag+'j'+i,a=grid[i],b=grid[i+1];
   if(l.mode==='split'){
    const anchors=[a,b].map((p,k)=>{
     const v=anchorage(p,tc.supports[i+1],'M2',tc.fc,true);
     values[id+'f'+k]=v.force;
     return v;
    });
    return {anchors,ok:anchors.every(v=>v.ok)};
   }
   if(l.mode==='through'){
    const same=a.y.length===b.y.length;
    const gap=same?Math.max(...a.y.map((y,j)=>Math.sqrt((y-b.y[j])**2+(a.z-b.z)**2))):null;
    values[id+'gap']=gap;
    return {ok:same&&gap<1e-8&&a.size===b.size};
   }
   if(l.rods)l=independentSleeves(axis,grid,i,l,values,id,top);
   const v=lap(tc,ref,axis,grid,i,l,top);
   if(l.rods)v.mix=l;
   if(l.batches)independentBatches(tc,ref,axis,grid,i,top,l,id,values,v);
   values[id+'len']=v.required;
   values[id+'end']=v.finish;
   values[id+'cap']=v.zone.cap;
   values[id+'mu']=v.zone.demand;
   return v;
  });
  if(joints[0].i===1&&joints[1]?.i===1&&joints[0].finish>=joints[1].start-1e-8)
   for(const v of joints)v.ok=false;
  joints.forEach((v,i)=>values[tag+'j'+i]=score(v.ok));

  // Enumerate *all* possible discontinuities in absolute coordinates,
  // then choose the nearest one for each outgoing slot independently.
  const rows=grid.map((p,i)=>{
   const anchored=[],ext=[],full=[];
   for(const k of [0,1]){
    const j=i+k,dir=k?1:-1,origin=axis[i]+(k?p.b:p.a);
    const terminal=j===0||j===n?ends[k]:joints[j-1].anchors?.[1-k];
    anchored.push(!!terminal?.ok&&(j!==0&&j!==n||modes[k]!=='straight'));
    const distances=p.pos.map((slot,index)=>{
     const candidates=[axis[n*k]+dir*(tc.supports[n*k]/2-40)];
     joints.forEach((v,h)=>{
      if((h<i)===!!k)return;
      if(v.anchors)candidates.push(axis[h+1]-dir*30);
      else if(!v.ok)candidates.push(axis[h+1]-dir*tc.supports[h+1]/2);
     });
     if(top)for(const q of grid){
      if((q.i-i)*dir>0&&q.cut&&index<q.pos.length&&!q.kept.includes(index))candidates.push(axis[q.i]+1000*q.points[1-k]);
     }
     return Math.min(...candidates.map(x=>(x-origin)*dir));
    });
    full.push(distances);
    ext.push(Math.min(...distances.filter((_,idx)=>p.kept.includes(p.pos[idx]))));
   }
   if(i>0)values[tag+'j'+(i-1)+'r']=ext[0];
   if(i<n-1)values[tag+'j'+i+'l']=ext[1];
   const face=full.map(a=>Math.min(...a));
   const {values:v}=separateDetail(tc,p.s,i,ref,top,p.cut,p.points,{ext,face,anchored});
   values[tag+i+'row']=v.ok;
   for(const k of [0,1])values[tag+i+'v'+k]=v['ratio'+k];
   return {slots:full,ok:v.ok===1};
  });
  groups.push({rows,ends,joints});
 }
 values.whole=score(groups.every(g=>[...g.ends,...g.joints,...g.rows].every(v=>v.ok)));
 return {groups,values};
}
