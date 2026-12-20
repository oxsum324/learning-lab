// Independent reference, kgf and mm. Read the printed question and selected
// arrangement. Resolve every individual bar's force and moment at its depth.
const nominal={10:[9.53,71.33],13:[12.7,126.7],16:[15.9,198.6],19:[19.1,286.5],22:[22.2,387.1],25:[25.4,506.7],29:[28.7,646.9],32:[32.2,814.3]};
export function solvePrintedPlan(stem,label,sectionOnly=false,actions=null){
 const num=re=>Number(stem.match(re)[1]);
 const c=num(/保護層 (\d+)/);
 const fc=num(/f′c＝(\d+)/),fy=num(/fyt＝(\d+)/),Es=num(/Es＝(\d+)/);
 const M=(actions?.Mu??num(/Mu＝(-?[\d.]+)/))*1e6,V=(actions?.Vu??num(/Vu＝([\d.]+)/))*1000,T=(actions?.Tu??num(/Tu＝([\d.]+)/))*1e6;
 if(label==null){
  const tension=M<0?'頂':'底',opposite=M<0?'底':'頂';
  const mark=key=>stem.match(new RegExp(key+'排 (\\d+-D\\d+)'))[1];
  label=num(/梁寬 b＝(\d+)/)+' × '+num(/梁深 h＝(\d+)/)+' mm，'+tension+'筋 '+mark(tension)+
   ' 單排，對面 '+mark(opposite)+'，每側 1-D'+num(/中點各一支 D(\d+)/)+'，2 肢 D'+num(/封閉箍筋 D(\d+)/)+' @ '+num(/原間距 (\d+)/)+' mm';
 }
 const [,b,h,face,n,bar,ext,int,gap,no,other,ns,side,legs,tie,s]=label.match(/^(\d+) × (\d+) mm，(頂|底)筋 (\d+)-D(\d+)(?: 單排|（外 (\d+)、內 (\d+)，淨距 (\d+) mm）)，對面 (\d+)-D(\d+)，每側 (\d+)-D(\d+)，(\d+) 肢 D(\d+) @ (\d+) mm$/).map((v,i)=>i===3?v:Number(v??0));
 const N=ext||n;
 if(N+int!==n||face!==(M<0||actions?.zeroTop?'頂':'底'))throw Error('選配標示與原題不符');
 const [dt,Ab]=nominal[tie],[db,A]=nominal[bar],[doBar,Ao]=nominal[other],[ds,As]=nominal[side];
 const w=b-2*c-dt,y=h-2*c-dt,P=2*(w+y),K=w*y;
 const fits=(count,diam)=>count*diam+(count-1)*Math.max(80/3,diam)<=w-dt;
 const d1=h-c-dt-db/2,d2=int?d1-db-gap:d1;
 const d=(N*d1+int*d2)/n,r=Math.sqrt(fc);
 const vc=.0053*r*b*d,vs=Math.max(0,V/.75-vc);
 const av=100*vs/(fy*d),at=T*100/(.75*1.7*K*fy);
 const minimum=b*Math.max(3.5,.2*r)/fy,rate=Math.max(minimum,av)+2*at;
 const base=1.33*r*b*h/fy;
 const al=Math.max(at*P,Math.min(base-at*P,base-1.75*b*P/fy));
 const stress=100*Math.hypot(V/(b*d),T*P/(1.7*K**2));
 const vlim=.75*2.65*r;
 if(sectionOnly)return {d:d/10,aoh:K/100,ph:P/10,stress,vlim,section:stress<=vlim?1:2};
 if(stress>vlim||!fits(N,db)||!fits(no,doBar)||int&&gap<25)return null;
 const firstSide=c+dt/2+y/(ns+1);
 if(firstSide-ds/2-(h-d2+db/2)<25)return null;
 const spans=[...Array(N-1).fill(w/(N-1)),...Array(ns+1).fill(y/(ns+1)),
  ...Array(no-1).fill(w/(no-1)),...Array(ns+1).fill(y/(ns+1))];
 const quotas=spans.map((len,j)=>al*(len+spans.at(j-1))/(2*P));
 const outer=quotas.slice(0,N).map(a=>A-a);
 if(Math.min(...outer)<0)return null;
 const depths=[...Array(N).fill(d1),...Array(int).fill(d2)];
 const flexBars=outer.concat(Array(int).fill(A));
 const net=flexBars.reduce((sum,x)=>sum+x,0);
 const centroid=flexBars.reduce((sum,x,j)=>sum+x*depths[j],0)/net;
 const a=area=>area*fy/(.85*fc*b);
 const strain=(area,z)=>3*(z*({210:.85,280:.85,350:.8,420:.75})[fc]/a(area)-1);
 const valid=area=>strain(area,d1)>=1000*fy/Es+3&&strain(area,d2)>=1000*fy/Es;
 // Find demand by bisection, then directly sum moments of available bars.
 let lo=0,hi=centroid*b*.85*fc/fy;
 for(let j=0;j<65;j++){
  const mid=(lo+hi)/2;
  if(.009*mid*fy*(centroid-a(mid)/2)<Math.abs(M))lo=mid;
  else hi=mid;
 }
 const required=Math.max(hi,.8*r*b*d/fy,14*b*d/fy);
 const cap=flexBars.reduce((sum,x,j)=>sum+.009*x*fy*(depths[j]-a(net)/2),0);
 const high=vs>2*vc;
 const limit=Math.min(legs*Ab/rate,Ab/at,high?d/4:d/2,300,P/8);
 const u=Ab/s;
 const wall=Math.min(u,(legs*u-Math.max(minimum,av))/2);
 const cross=w/(legs-1);
 const ok=quotas.slice(N,N+ns).every(v=>v<=As)&&quotas.slice(N+ns,N+ns+no).every(v=>v<=Ao)&&
  Math.max(...spans)<=300&&Math.min(db,doBar,ds)>=Math.max(9.5,.042*s)&&valid(n*A)&&valid(net)&&
  net>=required&&cap>=Math.abs(M)&&wall>=at&&s<=(high?d/4:d/2)&&s<=Math.min(P/8,300)&&cross<=(high?Math.min(d/2,300):Math.min(d,600));
 const values={area:n*A/100,d:d/10,net:net/100,...(int?{df:centroid/10}:{}),as:required/100,
  et:strain(n*A,d1),rate:rate/10,limit,supply:legs*u/10,...(legs>2?{wall:wall/10,cross:cross/10}:{}),ok:ok?1:2};
 return {values,capacity:valid(net)?cap/1e6:null,al:al/100,stress,vc:vc/1000};
}
