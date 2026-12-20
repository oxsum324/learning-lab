// Independent check in kgf and mm. Evaluate sections from the right end
// of the three-moment solution. Isolate roots by bisection on each branch.
import {independentBar,independentCuts} from './recalc-continuous.mjs';
export const nominal={10:[9.53,71.33],13:[12.7,126.7],16:[15.9,198.6],19:[19.1,286.5],22:[22.2,387.1],25:[25.4,506.7],29:[28.7,646.9],32:[32.2,814.3]};

export function branches(tc,s,i,c){
 const a=tc.supports[i]*.0005,b=s.L-tc.supports[i+1]*.0005;
 const {w,m}=c.loads[i],right=c.cuts[i*3+2];
 const point=x=>{
  const y=s.L-x;
  return {x,V:right.V+w*y,T:right.T+m*y,M:right.M-right.V*y-w*y*y/2};
 };
 const vertex=s.L+right.V/w;
 const edges=vertex>a&&vertex<b?[a,vertex,b]:[a,b];
 function roots(level){
  const result=[];
  for(let k=1;k<edges.length;k++){
   let start=edges[k-1],end=edges[k];
   const va=point(start).M-level,vb=point(end).M-level;
   if(va*vb>=0||Math.min(Math.abs(va),Math.abs(vb))<1e-11)continue;
   for(let step=0;step<62;step++){
    const mid=(start+end)/2;
    if((point(mid).M-level)*va>0)start=mid;else end=mid;
   }
   result.push((start+end)/2);
  }
  return result;
 }
 const peak=edges.map(point).reduce((p,q)=>p.M>q.M?p:q);
 const ips=roots(0).map(point);
 return {c,a,b,ips,roots,point,peak,disc:2*w*point(vertex).M};
}

export function separateDetail(tc,s,i,ref,top,cut,points,run){
 const n=s[top?'top':'bottom'],keep=n-cut,size=s[top?'topSize':'bottomSize'];
 const [db,area]=nominal[size],[tie,Ab]=nominal[s.tieSize],d=s.h-40-tie-db/2;
 const cb=Math.min(s.h-d,(s.b+2*(d-s.h))/(2*n-2));
 const ld=Math.max(300,1200*db*db*(top?1.3:1)*(size<=19?.8:1)/(Math.sqrt(tc.fc)*Math.min(cb,2.5*db)));
 const w=s.b-80-tie,h=s.h-80-tie,P=2*(w+h),H=h/(1+s.sides);
 const rate=T=>Math.abs(T)*1e8/(.75*1.7*w*h*4200);
 const spans=ref.cases.map(c=>branches(tc,s,i,c));
 const {a,b}=spans[0];
 const all=spans.flatMap(z=>[z.point(a),z.point(b)]);
 const density=Math.max(...all.map(r=>rate(r.T)),1.33*Math.sqrt(tc.fc)*s.b*s.h/4200/P-1.75*s.b/4200);
 const gaps=Array.from({length:keep},(_,j)=>Math.floor(.5+j*(n-1)/(keep-1))*w/(n-1)).slice(1)
  .map((x,j)=>x-Math.floor(.5+j*(n-1)/(keep-1))*w/(n-1));
 const charges=[H,...gaps].map((length,j)=>density*(length+(gaps[j]??H))/2);
 const F=charges.reduce((sum,v)=>sum+v,0),net=keep*area-F,extra=Math.max(d,12*db);
 function nominalM(num){
  const A=area*num-F;
  const block=A*4200/(.85*tc.fc*s.b),c=block/({280:.85,350:.8,420:.75})[tc.fc];
  if(A<=0||.003*(d-c)/c<.003+4200/2040000-1e-13)return 0;
  return A*4200*(d-.5*block)/1e8;
 }
 const Mn=nominalM(keep),cap=Mn*.9;
 const bounds=[[],[]],sign=top?-1:1;
 for(const {point,roots} of spans){
  const cuts=[a,...roots(sign*cap),b];
  for(let k=1;k<cuts.length;k++){
   const u=cuts[k-1],v=cuts[k];
   if(sign*point((u+v)/2).M<=cap+1e-9)continue;
   if(!top||u===a)bounds[0].push(top?v:u);
   if(!top||v===b)bounds[1].push(top?u:v);
  }
 }
 const bound=bounds.map((items,j)=>items.length?(top!==!!j?Math.max(...items):Math.min(...items)):null);
 const valid=spans.every(({c})=>Object.values(independentCuts(tc,s,i,c)).every(r=>
  independentBar(tc,s,r).design?.values.ok===1&&(Math.abs(r.M)>1e-10||independentBar(tc,s,r,true).design?.values.ok===1)));
 const demand=top?-Math.min(0,...all.map(r=>r.M)):Math.max(0,...spans.map(z=>z.peak.M));
 let ok=valid&&nominalM(n)>0&&.9*nominalM(n)+1e-8>=demand&&Mn>0&&
  net+1e-6>=Math.max(14,.8*Math.sqrt(tc.fc))*s.b*d/4200&&Math.max(...gaps,H)<=300+1e-8&&Math.max(...charges)<=area+1e-6;
 const simple=[i===0,i===ref.spans.length-1],ext=run?.ext??simple.map((v,j)=>tc.supports[i+j]+(v?-40:2400));
 const at=[a-ext[0]/1000,b+ext[1]/1000];
 const margins=[];
 for(const z of spans)for(const r of z.ips){
  const length=Math.abs(r.x-at[Number(top===(r.V>0))])*1000;
  margins.push(top?length-Math.max(extra,(b-a)*62.5):Mn*1000/Math.abs(r.V)+Math.min(extra,length)-ld);
 }
 const values={cb,ld,F:F/100,net:net/100,cap,ext:extra,bound0:bound[0]??0,bound1:bound[1]??0};
 const ends=[0,1].map(j=>{
  const side=j?b:a,dir=j?-1:1,loc=points[j],target=bound[j];
  const min=Math.ceil(n/(top||simple[j]?3:4));
  values['count'+j]=min;
  if(keep<min||(!top&&ext[j]<150))ok=false;
  if(cut&&target!=null){
   if(1000*dir*(top?loc-target:target-loc)+1e-8<extra)ok=false;
   if(1000*Math.abs(target-at[top?1-j:j])+1e-8<ld)ok=false;
  }
  const trials=[];
  for(const z of spans){
   if(!top&&simple[j]&&!run?.anchored[j]){
    const support=z.point(j?s.L:0);
    if(Math.abs(support.V)>=1e-8)margins.push(Mn/Math.abs(support.V)*1000+Math.abs(at[j]-support.x)*1000-ld);
   }
   const high=top?z.point(side):z.peak;
   const reach=top&&run?run.face[j]:1000*Math.abs(high.x-at[j]);
   if(!run?.anchored[j]&&high.M*sign>1e-10&&reach+1e-8<ld)ok=false;
   if(!cut)continue;
   if(high.M*sign>cap+1e-8&&1000*dir*(top?loc-side:high.x-loc)+1e-8<ld)ok=false;
   const r=z.point(loc);
   const flip=Math.abs(r.M)<1e-10&&s.topSize>s.bottomSize;
   const {section,design}=independentBar(tc,s,r,flip);
   const vc=.0053*Math.sqrt(tc.fc)*s.b*section.d*10;
   const vs=Math.min(4*vc,Math.max(0,s.legs*Ab/s.spacing-2*rate(r.T))*4200*section.d/10);
   const ratio=Math.abs(r.V)*1000/(.75*(vc+vs));
   if(design?.values.ok!==1||rate(r.T)>Ab/s.spacing+1e-9)ok=false;
   if(sign*r.M>1e-10&&ratio>2/3+1e-8&&(ratio>.75+1e-8||!design||net+1e-6<200*design.values.as))ok=false;
   trials.push({...r,ratio,strength:.75*(vc+vs)/1000});
  }
  if(cut){
   values['V'+j]=Math.max(...trials.map(r=>Math.abs(r.V)));
   values['ratio'+j]=Math.max(...trials.map(r=>r.ratio));
  }
  return trials;
 });
 values.margin=margins.length?Math.min(...margins):0;
 values.ok=ok&&values.margin>=-1e-8?1:2;
 return {values,ends,margins,quota:Math.max(...charges)};
}
