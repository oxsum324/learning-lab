import assert from 'node:assert/strict';

// Independent solution from printed dimensions, in mm and kgf. No Studio
// case parameters, nominal bar lookup, geometry or solver are imported.
export function solvePrintedInteraction(stem){
 const number=re=>Number(stem.match(re)[1]);
 const b=number(/梁寬 b＝(\d+)/),h=number(/梁深 h＝(\d+)/),c=number(/保護層 (\d+)/);
 const [st,Ab]=({10:[9.53,71.33],13:[12.7,126.7],16:[15.9,198.6]})[number(/封閉箍筋 D(\d+)/)];
 const [db,As]=({22:[22.2,387.1],25:[25.4,506.7]})[number(/各 4-D(\d+)/)];
 const F=number(/fyt＝(\d+)/),root=Math.sqrt(number(/f′c＝(\d+)/));
 const V=number(/Vu＝([\d.]+)/)*1000,T=number(/Tu＝([\d.]+)/)*1e6;
 const d=h-c-st-.5*db,cut=2*c+st;
 function test(w){
  const a=(w-cut)*(h-cut),p=2*(w+h-2*cut);
  const threshold=.75*.265*root*(w*h)**2/(2*(w+h))/1e8;
  assert.ok(T/1e6>=threshold);
  const stress=100*Math.sqrt((V/(w*d))**2+(T*p/(1.7*a*a))**2);
  const limit=.75*2.65*root;
  return {w,a,p,stress,limit,threshold,passes:stress<=limit};
 }
 const orig=test(b);
 const selected=orig.passes?orig:test(b+number(/梁寬增加 (\d+)/));
 assert.ok(selected.passes);
 const {w,a,p}=selected;
 const vc=.0053*root*w*d,vs=V*4/3-vc;
 const av=100*vs/(F*d),at=100*T/(.75*1.7*a*F);
 const minimum=w*Math.max(3.5,.2*root)/F;
 assert.ok(av>=minimum);
 const rate=Math.max(minimum,av+2*at);
 const base=1.33*root*w*h/F;
 const al=Math.max(at*p,Math.min(base-at*p,base-1.75*w*p/F));
 const quantity=2*Ab/rate;
 const shear=vs>2*vc?Math.min(300,d*.25):Math.min(600,d*.5),torsion=Math.min(300,p*.125);
 const detail=Math.min(shear,torsion);
 const control=quantity<=detail?1:shear<=torsion?2:3;
 // Try allowed increments in increasing order, independent of floor rounding.
 let spacing=0;
 while(spacing+10<=detail&&2*Ab>=(spacing+10)*rate)spacing+=10;
 assert.ok(spacing>0&&6*As>=al);
 const supply=2*Ab/spacing;
 const phiT=.75*1.7*a*F/100*Math.min((supply-av)/2,6*As/p);
 assert.ok(phiT>=T);
 const values={d:d/10,aoh:orig.a/100,ph:orig.p/10,threshold:orig.threshold,stress:orig.stress,limit:orig.limit,
  section:orig.passes?1:2,vc:vc/1000,av:av/10,at:at/10,rate:rate/10,al:al/100,quantity,detail,control,spacing,supply:supply/10};
 return {values,selectedWidth:w,phiT:phiT/1e6,selectedStress:selected.stress};
}
