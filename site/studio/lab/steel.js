import {computeSteelLtb} from '../mechanics-models.js?v=0.73.0';
import {computeSteelColumn,computeBoltGroup} from './models.js?v=0.73.0';
import {C,TONE,board,axes,reader,samples,fix,niceMax,px,set,pathOf} from './stage.js?v=0.73.0';

const ltb={
 compute:computeSteelLtb,
 tone:r=>r.current.zone==='plastic'?'safe':r.current.zone==='inelastic'?'warn':'danger',
 label:r=>r.current.zoneLabel,
 kpis:r=>[['設計彎矩 φbMn',fix(r.phiMn),'tf·m'],['標稱彎矩 Mn',fix(r.current.Mn),'tf·m'],['全塑性彎矩 Mp',fix(r.Mp),'tf·m'],['塑性界限 Lp',fix(r.Lp,0),'cm'],['彈性界限 Lr',fix(r.Lr,0),'cm'],['Cb 增加的強度',fix(r.current.Mn-r.baseline.Mn),'tf·m']],
 draw(r){
  const k=board('H 型鋼梁側扭挫屈立體圖'),col=TONE[ltb.tone(r)],deep=88,wide=58,span=190+110*Math.min(1,r.Lb/r.maxLb),x0=(480-span*.98-40)/2,y0=236;
  const reach=r.Lb<=r.Lp?.07:Math.min(1,.2+.8*(r.Lb-r.Lp)/(1.25*r.Lr-r.Lp));
  k.text(16,26,'受壓翼板側移並扭轉（放大）',{size:15,weight:700});
  // x along the beam, y sideways, z up.
  const P=(x,y,z)=>[x0+20+x*span*.98+y*.62,y0-x*72+y*.36-z];
  const N=22,faces=['M0 0','M0 0','M0 0'].map((d,i)=>k.path(d,{fill:[C.body,'#2f5188','#3a64a4'][i],stroke:C.edge,width:1.2}));
  const ribs=samples(6,()=>k.path('M0 0',{stroke:C.edge,width:1.1,opacity:.55})),middle=k.glow('M0 0',col,3.2),ends=[0,1].map(x=>k.path([P(x,-wide/2,0),P(x,wide/2,0)],{stroke:C.ink,width:2.6}));
  const shape=(x,s)=>{const w=Math.sin(Math.PI*x)*s*reach,u=30*w,b=.42*w,turn=(y,z)=>P(x,u+y*Math.cos(b)+(z-deep/2)*Math.sin(b),deep/2+(z-deep/2)*Math.cos(b)-y*Math.sin(b));
   return {tl:turn(-wide/2,deep),tr:turn(wide/2,deep),bl:turn(-wide/2,0),br:turn(wide/2,0),tm:turn(0,deep),bm:turn(0,0)};};
  const outline=q=>pathOf([q.tl,q.tr])+pathOf([q.tm,q.bm])+pathOf([q.bl,q.br]);
  // Compression arrows on the top flange and braces at both ends.
  const [ax,ay]=P(0,0,deep),[bx,by]=P(1,0,deep);k.arrow(C.red,3.4).to(ax-46,ay+11,ax-10,ay+3);k.arrow(C.red,3.4).to(bx+46,by-11,bx+10,by-3);
  k.text(ax-30,ay+30,'壓力',{at:'middle',size:13.5});k.text(P(0,0,0)[0],P(0,0,0)[1]+30,'側撐',{at:'middle',size:13.5});k.text(P(1,0,0)[0]+12,P(1,0,0)[1]+32,'側撐',{at:'middle',size:13.5});
  k.text(240,306,`無支撐長度 Lb ${r.Lb} cm`,{at:'middle',size:15,weight:600});

  const p=board('無支撐長度與標稱彎矩強度'),my=niceMax(r.Mp*1.08),g=axes(p,{x:[0,r.maxLb,'無支撐長度 Lb（cm）'],y:[0,my,'標稱彎矩 Mn（tf·m）'],nx:6}),pts=c=>c.map(q=>({x:q.Lb,v:q.Mn}));
  g.band(0,r.Lp,C.teal,'塑性');g.band(r.Lp,Math.min(r.Lr,r.maxLb),C.amber,'非彈性');g.band(Math.min(r.Lr,r.maxLb),r.maxLb,C.red,'彈性');
  g.vline(r.Lp,C.teal);g.vline(r.Lr,C.red);g.curve(pts(r.curveBase),C.edge,1.8,'6 4');g.curve(pts(r.curveCb),C.blue,3);
  const dot=p.dot(g.X(r.Lb),g.Y(r.current.Mn),col,6.5),read=reader(p,g,[{name:'Mn',color:C.blue,points:pts(r.curveCb),d:1,unit:'tf·m'},{name:'Cb＝1',color:C.edge,points:pts(r.curveBase),d:1,unit:'tf·m'}],'Lb','cm',0);
  return {scene:k.svg,chart:p.svg,legend:[[C.blue,'Mn（目前 Cb）'],[C.edge,'Cb＝1','dash']],probe:read,tick(t){
   const s=Math.sin(t*1.9),q=samples(N,x=>shape(x,s)),strip=(a,b)=>pathOf([...q.map(v=>v[a]),...q.map(v=>v[b]).reverse()])+'Z';
   faces[0].setAttribute('d',strip('bl','br'));faces[1].setAttribute('d',strip('bm','tm'));faces[2].setAttribute('d',strip('tl','tr'));
   ribs.forEach((l,i)=>l.setAttribute('d',outline(shape(i/6,s))));ends.forEach((l,i)=>l.setAttribute('d',outline(shape(i,0))));middle.d(outline(shape(.5,s)));dot.pulse(t);
  }};
 }
};

const column={
 compute:computeSteelColumn,
 tone:r=>r.zone==='stocky'?'safe':r.zone==='inelastic'?'warn':'danger',
 kpis:r=>[['設計軸壓 φcPn',fix(r.phiPn),'tf'],['臨界應力 Fcr',fix(r.Fcr,3),'tf/cm²'],['有效長度係數 K',r.K.toFixed(2),''],['細長比 KL/r',fix(r.slender),''],['λc',r.lambda.toFixed(3),''],['Euler 應力 Fe',fix(r.Fe,3),'tf/cm²']],
 draw(r){
  const k=board('壓桿挫屈形狀與反曲點'),col=TONE[column.tone(r)],top=74,bot=286,H=bot-top,cx=150,free=r.end==='cantilever',[a,b]=r.ends.inflections;
  k.text(464,26,r.ends.name,{at:'end',size:15,weight:700});
  k.line(cx,top,cx,bot,C.faint,1.4,'5 5');
  const base=()=>r.end==='pinned'?k.pin(cx,bot):k.ground(cx,bot,56);base();
  if(r.end==='fixed'){k.line(cx-28,top,cx+28,top,C.edge,2.5);for(let i=0;i<7;i++)k.line(cx-27+i*8,top-7,cx-21+i*8,top-1,C.line,1.2);}
  else if(!free){for(const s of [-1,1]){k.circle(cx+s*13,top,4,{fill:C.body,stroke:C.edge});k.line(cx+s*18,top-10,cx+s*18,top+10,C.edge,2);}}
  const shaft=k.glow('M0 0',col,6.5),marks=[0,1].map(()=>k.dot(0,0,C.teal,4.6)),load=k.arrow(C.red,4.4),name=k.text(cx+16,40,'P',{size:16,weight:700});
  // Effective length measured between points of zero moment.
  const x=238,y1=bot-H*a,y2=bot-H*b;k.line(x-8,y1,x+8,y1,C.teal,2);k.line(x-8,y2,x+8,y2,C.teal,2);k.line(x,y1,x,y2,C.teal,2);
  k.text(x+14,(y1+y2)/2-5,free?'相當於半個波':'反曲點間距',{size:13.5});k.text(x+14,(y1+y2)/2+14,free?'理論 KL＝2.0L':`理論 KL＝${r.ends.theory.toFixed(1)}L`,{size:13.5,fill:C.soft});
  // Section, buckling about its weak axis.
  const sx=402,sy=96;k.line(sx,sy-46,sx,sy+46,C.teal,1.4,'5 4');for(const s of [-1,1])k.rect(sx-26,sy+s*32-4,52,8,{fill:C.body,stroke:C.edge});k.rect(sx-3,sy-28,6,56,{fill:C.body,stroke:C.edge});
  k.text(sx,sy+66,'弱軸彎曲',{at:'middle',size:13.5,fill:C.soft});k.text(sx,sy+86,`r ${r.sec.ry.toFixed(2)} cm`,{at:'middle',size:13.5});k.text(sx,250,`設計 K ${r.K.toFixed(2)}`,{at:'middle',size:15,weight:600});k.text(sx,272,`KL ${fix(r.K*r.L,2)} m`,{at:'middle',size:15,weight:600});
  k.text(cx,bot+32,`L ${r.L.toFixed(1)} m`,{at:'middle',size:14});

  const p=board('柱強度曲線'),g=axes(p,{x:[0,r.maxX,'細長比 KL/r'],y:[0,niceMax(r.Fy*1.3),'臨界應力 Fcr（tf/cm²）']});
  g.band(0,r.limit,C.amber,'非彈性');g.band(r.limit,r.maxX,C.red,'彈性');g.vline(r.limit,C.red);g.curve(r.euler,C.edge,1.8,'6 4');g.curve(r.curve,C.blue,3);g.hline(r.Fy,C.faint);p.text(456,g.Y(r.Fy)-8,`Fy ${r.Fy.toFixed(1)}`,{at:'end',size:13});
  const dot=p.dot(g.X(r.slender),g.Y(r.Fcr),col,6.5),read=reader(p,g,[{name:'Fcr',color:C.blue,points:r.curve,unit:'tf/cm²'},{name:'Euler',color:C.edge,points:r.euler,unit:'tf/cm²'}],'KL/r','',0);
  const amp=free?64:46;
  return {scene:k.svg,chart:p.svg,legend:[[C.blue,'規範柱強度'],[C.edge,'Euler 曲線','dash']],probe:read,tick(t){
   const s=amp*Math.sin(t*1.7),at=u=>[cx+s*r.ends.shape(u),bot-H*u];shaft.d(samples(40,at));
   marks[0].to(...at(a));marks[1].to(...at(b));const [hx]=at(1);load.to(hx,top-36,hx,top-6);set(name,{x:px(hx+13)});dot.pulse(t);
  }};
 }
};

const bolts={
 compute:computeBoltGroup,
 tone:r=>r.zone==='over'?'danger':r.zone==='near'?'warn':'safe',
 kpis:r=>[['最大螺栓剪力',fix(r.Rmax,2),'tf'],['強度使用率',fix(100*r.use,0),'%'],['直接剪力 P/n',fix(r.direct,2),'tf'],['群心扭矩 Pe',fix(r.M,0),'tf·cm'],['Σr²',fix(r.J,0),'cm²'],['可承受 P',fix(r.allow),'tf']],
 draw(r){
  const k=board('螺栓群受力向量'),tall=(r.rows-1)*r.pitch,s=Math.min(5.6,190/Math.max(tall,1)),cx=158,cy=172,reach=Math.max(r.gage/2+4,r.e+3)*s,X=x=>cx+x*s,Y=y=>cy-y*s,most=Math.max(...r.bolts.map(q=>q.R)),unit=52/most;
  k.text(16,26,'每支螺栓的剪力',{size:15,weight:700});
  k.rect(cx-r.gage*s/2-26,48,r.gage*s+52,250,{fill:'#142a4d',stroke:C.faint,r:3});
  const h=tall*s/2+22,left=-r.gage*s/2-20,g=k.group({}),arm=Math.min(300,reach);
  g.path([[cx+left,cy-h],[cx+r.gage*s/2+20,cy-h],[cx+arm+14,cy-26],[cx+arm+14,cy+26],[cx+r.gage*s/2+20,cy+h],[cx+left,cy+h]].concat([[cx+left,cy-h]]),{fill:C.body,stroke:C.edge,width:2});
  g.arrow(C.red,5).to(X(r.e),cy-20-r.P*.7,X(r.e),cy+4);
  k.line(cx,cy-9,cx,cy+9,C.ink,1.4);k.line(cx-9,cy,cx+9,cy,C.ink,1.4);
  const spin=X(r.center),see=spin>20;
  const label=k.text(Math.min(440,X(r.e)+(r.e<8?14:0)),r.e<8?Math.max(64,cy-28-r.P*.7):cy-30-r.P*.7,`P ${r.P} tf`,{at:r.e<8?'start':'middle',size:14.5,weight:600});
  const parts=r.bolts.map(q=>({q,hole:k.circle(X(q.x),Y(q.y),7,{fill:'#0b1424',stroke:C.ink,width:2}),direct:k.arrow(C.blue,2.4),twist:k.arrow(C.amber,2.4),sum:k.arrow(C.red,3.4)}));
  if(see){const tag=cx-r.gage*s/2-36;if(spin>tag+8)k.line(tag+3,cy,spin-5,cy,C.teal,1.4,'3 3');k.circle(spin,cy,5,{fill:C.back,stroke:C.teal,width:2.4});if(spin>tag+8)k.text(tag,cy+5,'瞬心',{at:'end',size:13.5});else k.text(spin,cy+22,'瞬心',{at:'middle',size:13.5});}
  const worst=r.bolts.find(q=>Math.abs(q.R-most)<1e-9&&q.x>0)??r.bolts[0],ring=k.circle(X(worst.x),Y(worst.y),13,{fill:'none',stroke:C.red,width:2});
  k.text(464,298,`最大 ${fix(r.Rmax,2)} tf`,{at:'end',size:16,weight:700});k.text(464,318,r.e?`e ${fix(r.e)} cm`:'無偏心',{at:'end',size:13.5,fill:C.soft});

  const p=board('偏心距與最大螺栓剪力'),my=niceMax(Math.max(r.curve.at(-1).v,r.cap)*1.05),a=axes(p,{x:[0,r.maxE,'偏心距 e（cm）'],y:[0,my,'最大螺栓剪力（tf）']});
  a.hline(r.direct,C.teal);a.hline(r.cap,C.amber);a.curve(r.curve,C.blue,3);p.text(456,a.Y(r.cap)-8,`設計強度 ${r.cap} tf`,{at:'end',size:13});p.text(456,a.Y(r.direct)+(a.Y(r.direct)>262?-8:18),`直接剪力 ${fix(r.direct,2)}`,{at:'end',size:13});
  const dot=p.dot(a.X(r.e),a.Y(r.Rmax),TONE[bolts.tone(r)],6.5),read=reader(p,a,[{name:'最大',color:C.blue,points:r.curve,unit:'tf'}],'e','cm',1);
  return {scene:k.svg,chart:p.svg,legend:[[C.blue,'直接剪力'],[C.amber,'扭轉剪力'],[C.red,'合力']],probe:read,tick(t){
   const u=.55+.45*Math.sin(t*1.6-Math.PI/2),v=u*unit,pivot=Math.max(-900,Number.isFinite(r.center)?spin:-900),turn=r.e?Math.min(3.2,.5+.09*r.e)*u:0;
   g.root.setAttribute('transform',r.e?`rotate(${turn.toFixed(3)} ${px(Math.max(pivot,cx-120))} ${cy})`:`translate(0 ${px(5*u)})`);
   for(const {q,direct,twist,sum} of parts){const x=X(q.x),y=Y(q.y);direct.to(x,y,x,y+q.direct*v);twist.to(x,y,x+q.tx*v,y-q.ty*v);sum.to(x,y,x+q.fx*v,y-q.fy*v);}
   ring.setAttribute('r',px(13+2*Math.sin(t*4)));dot.pulse(t);
  }};
 }
};
export default {'steel-ltb':ltb,'steel-column':column,'steel-bolts':bolts};
