// Independent reference from the educational test sheets. mm, kgf/mm²,
// absolute ordinates. No application code or specimen classifier imports.
const sheets={
 P:[72,14,54.6,1],Q:[78,18,58.1,2],R:[80,20,60.3,3],X:[74,16,59.7,0]
};

export function independentSleeves(axis,grid,i,choice,values,id,top){
 const {mode,rods,profile,critical,rule}=choice;
 const j=mode==='mixLeft'?i:i+1,h=grid[j],other=grid[2*i+1-j];
 const left=axis[j]+h.a,right=axis[j]+h.b;
 const design=profile==='special'||profile==='precast';
 const limit=Math.min((h.s.h-h.u)/4,100);
 const db=Math.max(h.db,other.db),area=Math.min(h.area,other.area);
 const allow=Math.max(db,80/3);
 let ok=true;
 const batches=[];
 const items=rods.map((p,k)=>{
  const center=p.x*1000;
  let zone=true;
  if(p.integrity){
   const loc=center+(p.kind==='lap'?p.length/2:0);
   const dist=Math.min(loc-left,right-loc);
   zone=top?dist>=(right-left)/3-1e-7:dist<=(right-left)/4+1e-7;
   values[id+'mallpos'+(k+1)]=100*(loc-left)/(right-left);
   values[id+'mallplace'+(k+1)]=zone?1:2;
   ok=ok&&zone;
  }
  if(p.kind==='lap'){
   const end=center+p.length;
   const clone=batches.find(b=>b.start===p.x&&b.length===p.length&&b.integrity===!!p.integrity);
   if(clone)clone.count++;
   else batches.push({count:1,start:p.x,length:p.length,integrity:!!p.integrity});
   const inZone=center-left<=2*h.s.h+1e-7||right-end<=2*h.s.h+1e-7||
    (critical!=null&&1000*critical>=center-2*h.s.h-1e-7&&1000*critical<=end+2*h.s.h+1e-7);
   if(design&&(inZone||h.s.spacing>limit+1e-7))ok=false;
   return {start:center,end,width:db+Math.max(other.db-h.db,0)};
  }
  const [length,add,stress,grade]=sheets[p.kind];
  const D=db+add,start=center-length/2,end=center+length/2;
  const face=Math.min(start-left,right-end);
  const y=critical!=null&&design?Math.max(0,Math.abs(center-1000*critical)-length/2):null;
  const min=design&&(face<=2*h.s.h+1e-7||y!=null&&y<=2*h.s.h+1e-7)?3:profile==='full'?2:1;
  const clear0=profile==='precast'?h.s.h/2:0;
  const dist=Math.abs(((center-left)%h.s.spacing+h.s.spacing)%h.s.spacing-h.s.spacing/2);
  const tie=dist-(h.tie+length)/2;
  const cover=Math.min(h.z,h.s.h-h.z,h.s.b/2+h.y[k],h.s.b/2-h.y[k])-D/2;
  const pass=zone&&face+1e-7>=clear0&&grade>=min&&tie>=2-1e-7&&cover>=40-1e-7&&
   other.db<=h.db&&Math.abs(h.size-other.size)<=4;
  ok=ok&&pass;
  const key=id+'m'+(k+1);
  for(const [name,value] of Object.entries({face,tie,cover,grade:grade+1,min,force:area*(min===1?52.5:56)/1000,yield:y,ok:pass?1:2}))values[key+name]=value;
  return {start,end,center,width:D,length,rated:area*stress/1000};
 });
 const sleeves=items.filter(p=>p.length);
 let peak=0;
 for(const p of sleeves)peak=Math.max(peak,sleeves.filter(q=>q.start<=p.end+1e-7&&q.end>=p.end-1e-7).length);
 const gaps=[];
 for(let k=1;k<items.length;k++){
  const a=items[k-1],b=items[k],pitch=h.y[k]-h.y[k-1];
  let occupied=a.width+b.width;
  if(a.length&&b.length){
   const offset=Math.abs(a.center-b.center);
   const fits=2*pitch+2e-7>=occupied+2*allow;
   const split=10+(a.length+b.length)/2;
   const need=rule==='stagger'?500:fits?0:split;
   if(offset+1e-7<need)ok=false;
   if(Math.max(a.start,b.start)-Math.min(a.end,b.end)>=10-1e-7)occupied=db+Math.max(a.width,b.width);
   values[id+'mn'+k+'off']=offset;
   values[id+'mn'+k+'need']=need;
  }
  gaps.push(pitch-occupied/2);
 }
 if(Math.min(...gaps)<allow-1e-7||rule==='stagger'&&peak*2>items.length)ok=false;
 for(const [key,x] of Object.entries({total:100*sleeves.length/items.length,pct:100*peak/items.length,limit,gap:Math.min(...gaps)}))
  values[id+'mall'+key]=x;
 batches.sort((a,b)=>a.start-b.start||a.length-b.length);
 const start=Math.min(...items.map(p=>p.start)),end=Math.max(...items.map(p=>p.end));
 return {...choice,mode:i===j?'left':'right',batches,start:start/1000,length:end-start,ok,sleeves,peak};
}
