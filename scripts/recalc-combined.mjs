import assert from 'node:assert/strict';

// Read the student-facing question only. Work in mm and kgf, integrate the
// rectangular stress block by force equilibrium and bisect the steel area.
export function solvePrintedCombined(stem){
 const read=re=>Number(stem.match(re)[1]);
 const b=read(/梁寬 b＝(\d+)/),h=read(/梁深 h＝(\d+)/),c=read(/保護層 (\d+)/);
 const nominal={13:[12.7,126.7],16:[15.9,198.6],19:[19.1,286.5],22:[22.2,387.1],25:[25.4,506.7]};
 const [ds,Ab]=nominal[read(/封閉箍筋 D(\d+)/)],s=read(/原間距 (\d+)/);
 const [,nt,dt,nb,db]=stem.match(/頂排 (\d+)-D(\d+)、底排 (\d+)-D(\d+)/).map(Number);
 assert.equal(dt,db);
 const [diam,A]=nominal[dt],[dm,Am]=nominal[read(/中點各一支 D(\d+)/)];
 const fc=read(/f′c＝(\d+)/),F=read(/fyt＝(\d+)/),E=read(/Es＝(\d+)/),r=Math.sqrt(fc);
 const M=read(/Mu＝(-?[\d.]+)/)*1e6,V=read(/Vu＝([\d.]+)/)*1000,T=read(/Tu＝([\d.]+)/)*1e6;
 const d=h-c-ds-diam/2,gross=A*(M<0?nt:nb);
 const depth=area=>area*F/(.85*fc*b);
 const moment=area=>.9*area*F/100*(d-depth(area)/2);
 let lo=0,hi=.85*fc*b*d/F;
 assert.ok(moment(hi)>Math.abs(M));
 for(let j=0;j<70;j++){
  const mid=(lo+hi)/2;
  if(moment(mid)<Math.abs(M))lo=mid;
  else hi=mid;
 }
 const as=Math.max(hi,14*b*d/F,.8*r*b*d/F);
 const beta=({210:.85,280:.85,350:.8,420:.75})[fc];
 const et=area=>.003*(d*beta/depth(area)-1);
 assert.ok(et(Math.max(as,gross))>=F/E+.003);

 const w=b-2*c-ds,y=h-2*c-ds,area=w*y,per=2*w+2*y;
 const threshold=.75*.265*r*(b*h)**2/(2*(b+h)*100);
 assert.ok(T>=threshold);
 const stress=100*Math.sqrt((V/(b*d))**2+(T*per/(1.7*area**2))**2);
 assert.ok(stress<=.75*2.65*r);
 const vc=.0053*r*b*d,vs=V*4/3-vc;
 const av=100*vs/(F*d),at=100*T/(.75*1.7*area*F);
 const min=b*Math.max(3.5,.2*r)/F;
 assert.ok(av>=min);
 const rate=Math.max(av+2*at,min);
 const base=1.33*r*b*h/F;
 const al=Math.max(at*per,Math.min(base-at*per,base-1.75*b*per/F));
 // Walk clockwise from the upper left. Sum each bar's tributary segments
 // to recover the two face allocations without a closed-form face formula.
 const lengths=[...Array(nt-1).fill(w/(nt-1)),y/2,y/2,...Array(nb-1).fill(w/(nb-1)),y/2,y/2];
 const quotas=lengths.map((len,j)=>al*(len+lengths.at(j-1))/(2*per));
 assert.ok(Math.abs(quotas.reduce((a,b)=>a+b)-al)<1e-8);
 const top=quotas.slice(0,nt),bottom=quotas.slice(nt+1,-1);
 const face=(M<0?top:bottom).reduce((a,b)=>a+b),side=quotas[nt],net=gross-face;
 assert.ok(Math.max(...top,...bottom)<=A&&Math.max(...lengths)<=300);
 assert.ok(Math.min(dm,diam)>=Math.max(9.5,.042*s));
 const long=moment(net)<Math.abs(M)||net<as?2:Am<side?3:1;
 const shear=vs>2*vc?Math.min(d/4,300):Math.min(d/2,600);
 const detail=Math.min(shear,300,per/8);
 assert.ok(w<=(vs>2*vc?Math.min(d/2,300):Math.min(d,600)));
 const amount=dist=>2*Ab>=rate*dist;
 let spacing=0;
 for(let j=10;j<=detail;j+=10)if(amount(j))spacing=j;
 assert.ok(spacing>0&&Math.min(dm,diam)>=Math.max(9.5,.042*spacing));
 const ties=amount(s)?s<=detail?1:3:s<=detail?2:4;
 const result=long===1&&ties===1?1:2;
 const values={tension:M<0?1:2,d:d/10,as:as/100,stress,av:av/10,at:at/10,rate:rate/10,
  al:al/100,face:face/100,side:side/100,spacing,need:(as+face)/100,net:net/100,original:2*Ab/s/10,long,ties,result};
 return {values,calc:hi/100,capacity:moment(net)/1e6,et:et(as),grossEt:et(gross),vc:vc/1000,detail,quantity:2*Ab/rate};
}
