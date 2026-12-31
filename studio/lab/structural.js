import {computeContinuousBeam} from '../mechanics-models.js?v=0.72.0';
import {computeMovingLoad,computePortal} from './models.js?v=0.72.0';
import {C,board,axes,reader,samples,fix,niceMax,mix,px} from './stage.js?v=0.72.0';

const signed=(v,d=1)=>(v>0?'＋':'')+fix(v,d);
const beam={
 compute:computeContinuousBeam,
 tone:r=>r.reversed?'danger':r.uplift?'warn':'safe',
 kpis:r=>[['中支承彎矩 MB',signed(r.Mb),'kN·m'],['左跨最大正彎矩',fix(r.M1Max),'kN·m'],['右跨最大正彎矩',fix(r.M2Max),'kN·m'],['反力 RA',fix(r.RA),'kN'],['反力 RB',fix(r.RB),'kN'],['反力 RC',fix(r.RC),'kN']],
 draw(r){
  const all=2*r.L,k=board('兩跨連續梁的載重、變形與反力'),X=x=>44+x/all*392,y0=156,most=Math.max(.01,...samples(60,t=>Math.abs(r.deflection(all*t)))),scale=Math.min(1.1,44/most),Yd=x=>y0+scale*r.deflection(x);
  k.text(16,26,'變形與反力',{size:15,weight:700});
  k.line(X(0),y0,X(all),y0,C.faint,1.2,'5 5');
  const load=(q,from)=>{
   if(!q)return k.text(X(from+r.L/2),y0-34,'無載重',{at:'middle',size:13,fill:C.soft});
   const len=18+q*1.1,top=y0-16-len;k.line(X(from)+6,top,X(from+r.L)-6,top,C.blue,2);
   for(let i=0;i<=8;i++){const x=mix(X(from)+6,X(from+r.L)-6,i/8);k.arrow(C.blue,1.8).to(x,top,x,y0-14);}
   k.text(X(from+r.L/2),top-9,`q＝${q} kN/m`,{at:'middle'});
  };
  load(r.q1,0);load(r.q2,r.L);
  k.glow(samples(80,t=>[X(all*t),Yd(all*t)]),r.reversed?C.red:C.teal,6);
  const top=Math.max(...[r.RA,r.RB,r.RC].map(Math.abs),1);
  for(const [x,v,n] of [[0,r.RA,'RA'],[r.L,r.RB,'RB'],[all,r.RC,'RC']]){
   const y=Yd(x),len=14+52*Math.abs(v)/top,a=k.arrow(v<0?C.red:C.amber,4.2);k.pin(X(x),y+3);
   if(v>=0)a.to(X(x),y+24+len,X(x),y+22);else a.to(X(x),y+22,X(x),y+24+len);
   k.text(Math.min(440,Math.max(40,X(x))),y+44+len,`${n} ${fix(v)} kN`,{at:'middle',size:13.5});
  }
  if(r.deltaMm)k.text(X(r.L)+17,Yd(r.L)+16,`沉陷 ${r.deltaMm} mm`,{size:13,fill:C.soft});
  const cut=k.line(0,y0-16,0,y0+16,C.ink,1.6),ball=k.dot(0,0,C.amber,5),said=k.text(464,26,'',{at:'end',size:14.5,weight:600});

  const p=board('剪力圖與彎矩圖'),vm=niceMax(Math.max(1,...r.stations.map(s=>Math.abs(s.V)))),mm=niceMax(Math.max(1,...r.stations.map(s=>Math.abs(s.M))));
  const v=axes(p,{box:[52,36,408,104],x:[0,all],y:[-vm,vm,'剪力 V（kN）'],yt:[-vm,0,vm],xText:false}),m=axes(p,{box:[52,176,408,110],x:[0,all,'距左支承 x（m）'],y:[-mm,mm,'彎矩 M（kN·m），畫在受拉側'],down:true,yt:[-mm,0,mm]});
  const shear=r.stations.map(s=>({x:s.x,v:s.V})),bend=r.stations.map(s=>({x:s.x,v:s.M})),closed=pts=>[{x:0,v:0},...pts,{x:all,v:0}];
  v.area(closed(shear),C.blue);v.curve(shear,C.blue);m.area(closed(bend),C.amber);m.curve(bend,C.amber);v.vline(r.L,C.faint);m.vline(r.L,C.faint);
  const cv=v.g.line(0,v.y0,0,v.y0+v.h,C.ink,1.2),cm=m.g.line(0,m.y0,0,m.y0+m.h,C.ink,1.2),dv=p.dot(0,0,C.blue,4.5),dm=p.dot(0,0,C.amber,4.5);
  const pv=reader(p,v,[{name:'V',color:C.blue,points:shear,unit:'kN',d:1}],'x','m',2),pm=reader(p,m,[{name:'M',color:C.amber,points:bend,unit:'kN·m',d:1}],'x','m',2);
  return {scene:k.svg,chart:p.svg,legend:[[C.blue,'剪力 V'],[C.amber,'彎矩 M']],probe(x,y){pv(x,y);pm(x,y);},tick(t){
   const u=(t/9)%2,x=all*(u<1?u:2-u),left=x<=r.L,z=left?x:x-r.L,V=left?r.RA-r.q1*z:r.VbRight-r.q2*z,M=left?r.RA*z-r.q1*z*z/2:r.Mb+r.VbRight*z-r.q2*z*z/2,sx=px(X(x)),cx=px(v.X(x));
   cut.setAttribute('x1',sx);cut.setAttribute('x2',sx);cut.setAttribute('y1',px(Yd(x)-20));cut.setAttribute('y2',px(Yd(x)+20));ball.to(X(x),Yd(x));
   for(const l of [cv,cm]){l.setAttribute('x1',cx);l.setAttribute('x2',cx);}dv.to(cx,v.Y(V));dm.to(cx,m.Y(M));
   said.textContent=`x ${x.toFixed(2)} m　V ${signed(V)}　M ${signed(M)}`;
  }};
 }
};

const influence={
 compute:computeMovingLoad,
 limits:v=>({x:[0,v.L+v.s]}),
 tone:r=>r.zone==='peak'?'danger':r.zone==='near'?'warn':r.zone==='off'?'info':'safe',
 kpis:r=>[[r.shear?'此刻截面剪力':'此刻截面彎矩',signed(r.value,2),r.unit],['本截面最大值',signed(r.peak.v,2),r.unit],['發生時前軸位置',fix(r.peak.x,2),'m'],['反力 RA',fix(r.RA,2),'tf'],['反力 RB',fix(r.RB,2),'tf'],['全梁絕對最大彎矩',fix(r.absolute.M,2),'tf·m']],
 draw(r){
  const k=board('兩軸車輛通過簡支梁'),X=x=>70+x/r.L*340,y=150,ppm=340/r.L,[front,rear]=r.axles;
  k.text(16,26,'車輛過橋與當下彎矩圖',{size:15,weight:700});
  k.rect(0,y,70,8,{fill:C.body});k.rect(410,y,70,8,{fill:C.body});k.rect(70,y,340,12,{fill:C.body,stroke:C.edge,r:2});
  k.pin(70,y+13);k.pin(410,y+13,{roller:true});
  const deep=78/Math.max(1,r.absolute.M),base=y+48,pts=r.bending.map(q=>[X(q.x),base+q.M*deep]);
  k.line(X(0),base,X(r.L),base,C.line,1.2);k.path([[X(0),base],...pts,[X(r.L),base]],{fill:C.amber,opacity:.2});k.glow(pts,C.amber,2.2);
  k.line(X(r.a),y-8,X(r.a),base+r.moment(r.a)*deep,C.ink,1.5,'4 3');k.text(X(r.a),y+30,'C',{at:'middle',weight:700,size:15});
  k.dot(X(r.a),base+r.moment(r.a)*deep,C.amber,5);k.text(X(r.a)+(r.ratio>.6?-12:12),base+r.moment(r.a)*deep+20,`M ${fix(r.moment(r.a))} tf·m`,{at:r.ratio>.6?'end':'start'});
  const xf=X(front.x),xr=X(rear.x),cab=Math.min(34,ppm*r.s*.45),wheels=[];
  k.path(`M${px(xr-16)} ${y-16}V${y-54}H${px(xf-cab)}V${y-16}z`,{fill:'#24508c',stroke:C.edge});k.path(`M${px(xf-cab+3)} ${y-16}V${y-46}H${px(xf+2)}l12 14V${y-16}z`,{fill:'#1d6f88',stroke:C.edge});
  for(const [x,w,n] of [[xr,rear,'P₂'],[xf,front,'P₁']]){
   const g=k.group({});g.circle(x,y-10,10,{fill:'#0b1424',stroke:C.ink,width:2.4});wheels.push([g.line(x-6,y-10,x+6,y-10,C.soft,1.6),x]);
   if(w.P&&x>30&&x<452){k.arrow(w.on?C.blue:C.faint,3.6).to(x,y-68-w.P,x,y-58);k.text(x,y-74-w.P,`${n} ${w.P} tf`,{at:xf-xr>80?'middle':w===rear?'end':'start',size:13.5});}
  }
  k.text(58,y+34,`RA ${fix(r.RA)}`,{at:'end',size:13.5});k.text(424,y+34,`RB ${fix(r.RB)}`,{size:13.5});
  const roll=r.x*ppm/10;for(const [l,x] of wheels){const a=roll,c=6*Math.cos(a),s=6*Math.sin(a);l.setAttribute('x1',px(x-c));l.setAttribute('x2',px(x+c));l.setAttribute('y1',px(y-10-s));l.setAttribute('y2',px(y-10+s));}

  const p=board('影響線與截面反應歷程'),end=r.L+r.s,top=r.shear?1:niceMax(r.a*(r.L-r.a)/r.L),low=r.shear?-1:0;
  const line=r.shear?[{x:0,v:0},{x:r.a,v:-r.ratio},{x:r.a,v:1-r.ratio},{x:r.L,v:0}]:[{x:0,v:0},{x:r.a,v:r.a*(r.L-r.a)/r.L},{x:r.L,v:0}];
  const a=axes(p,{box:[52,36,408,100],x:[0,end],y:[low,top,r.shear?'剪力影響線 η':'彎矩影響線 η（m）'],yt:r.shear?[-1,0,1]:[0,top/2,top],xText:false});
  a.area([{x:0,v:0},...line],C.teal,.22);a.curve(line,C.teal);
  r.axles.forEach((w,i)=>{if(!w.on)return;a.g.line(a.X(w.x),a.Y(0),a.X(w.x),a.Y(w.eta),C.blue,3);const d=p.dot(a.X(w.x),a.Y(w.eta),C.blue,5);d.halo.setAttribute('r',9);});
  const hi=niceMax(Math.max(.01,r.most.v)),lo=r.least.v<-.01?-niceMax(-r.least.v):0;
  const b=axes(p,{box:[52,178,408,108],x:[0,end,'前軸位置 x（m）'],y:[lo,hi,r.shear?'截面剪力 V（tf）':'截面彎矩 M（tf·m）'],ny:2});
  b.curve(r.history,C.faint,1.6,'4 4');const done=r.history.filter(h=>h.x<r.x);b.curve([...done,{x:r.x,v:r.value}],C.amber);
  b.g.circle(b.X(r.peak.x),b.Y(r.peak.v),5,{fill:C.back,stroke:C.red,width:2.4});b.vline(r.x,C.faint);
  const dot=p.dot(b.X(r.x),b.Y(r.value),C.amber,5.5),pa=reader(p,a,[{name:'η',color:C.teal,points:line,d:2}],'x','m',2),pb=reader(p,b,[{name:r.name,color:C.amber,points:r.history,unit:r.unit}],'x','m',2);
  return {scene:k.svg,chart:p.svg,legend:[[C.teal,'影響線'],[C.blue,'輪軸處縱距'],[C.amber,'截面反應'],[C.red,'最大值','ring']],probe(x,y){pa(x,y);pb(x,y);},tick(t){dot.pulse(t);}};
 }
};

const portal={
 compute:computePortal,
 tone:r=>r.zone==='weak'?'warn':r.zone==='rigid'?'safe':'info',
 kpis:r=>[['側移 Δ',fix(1000*r.delta,1),'mm'],['側向勁度 K',fix(r.K,0),'kN/m'],['占剪力屋架勁度',fix(100*r.ratio,0),'%'],['反曲點高度',r.fixed?fix(r.y0,2):'柱底',r.fixed?'m':''],['柱底彎矩',fix(r.Mbottom),'kN·m'],['柱頂彎矩',fix(r.Mtop),'kN·m']],
 draw(r){
  const k=board('門型構架側移與彎矩圖'),base=286,H=38*r.h,top=base-H,xl=128,xr=344,B=xr-xl,push=58*(1-Math.exp(-1000*r.delta/16)),turn=r.theta/r.delta*r.h,low=r.fixed?0:(3-turn)/2,big=Math.max(r.Mbottom,r.Mtop);
  k.text(16,26,'側移與彎矩圖',{size:15,weight:700});
  for(const x of [xl,xr])if(r.fixed)k.ground(x,base,54);else k.pin(x,base);
  k.path([[xl,base],[xl,top],[xr,top],[xr,base]],{stroke:C.faint,width:1.5,dash:'5 5'});
  const areas=[0,1,2].map(()=>k.path('M0 0',{fill:C.amber,stroke:C.amber,width:1.4,opacity:.42})),frame=k.glow('M0 0',C.blue,5),marks=[0,1,2].map(()=>k.dot(0,0,C.teal,4.5)),joints=[0,1].map(()=>k.circle(0,0,5,{fill:C.edge})),force=k.arrow(C.red,4),name=k.text(0,0,`H ${r.H} kN`,{at:'middle',weight:600});
  const note=k.text(464,26,'',{at:'end',size:14});
  k.text(xl+B/2,base+30,r.fixed?`反曲點高 ${r.y0.toFixed(2)} m`:'柱底鉸接，彎矩為零',{at:'middle',size:13.5,fill:C.soft});
  // Cubic between end offsets and end slopes, both in pixels.
  const cubic=(t,a,b,sa,sb)=>a*(1-3*t*t+2*t**3)+b*(3*t*t-2*t**3)+sa*(t-2*t*t+t**3)+sb*(t**3-t*t);

  const p=board('梁柱剛度比與側向勁度'),ax=axes(p,{x:[0,8,'梁柱剛度比 γ'],y:[0,1.05,'側向勁度／剪力屋架勁度'],nx:8,ny:5});
  ax.hline(1,C.faint);ax.hline(.25,C.faint);ax.curve(r.fixedCurve,C.blue,r.fixed?2.8:1.8);ax.curve(r.pinnedCurve,C.amber,r.fixed?1.8:2.8);ax.vline(r.gamma,C.faint);
  p.text(456,ax.Y(1)+18,'柱底固定的上限 1.0',{at:'end',size:13,fill:C.soft});p.text(456,ax.Y(.25)-9,'柱底鉸接的上限 0.25',{at:'end',size:13,fill:C.soft});
  const dot=p.dot(ax.X(r.gamma),ax.Y(r.ratio),r.fixed?C.blue:C.amber),read=reader(p,ax,[{name:'固定',color:C.blue,points:r.fixedCurve},{name:'鉸接',color:C.amber,points:r.pinnedCurve}],'γ','',1);
  return {scene:k.svg,chart:p.svg,legend:[[C.blue,'柱底固定'],[C.amber,'柱底鉸接']],probe:read,tick(t){
   const s=Math.sin(t*1.5),d=push*s,at=u=>cubic(u,0,d,low*d,turn*d),columns=[xl,xr].map(x=>samples(24,u=>[x+at(u),base-H*u]));
   const sag=turn*d*B/H,bend=u=>cubic(u,0,0,sag,sag),girder=samples(24,u=>[xl+d+B*u,top+bend(u)]);
   frame.d(columns.map(c=>c.map(([x,y],i)=>(i?'L':'M')+px(x)+' '+px(y)).join('')).join('')+girder.map(([x,y],i)=>(i?'L':'M')+px(x)+' '+px(y)).join(''));
   const m=u=>s*(-r.Mbottom+(r.Mbottom+r.Mtop)*u)/big*30;
   columns.forEach((c,i)=>areas[i].setAttribute('d',[...c,...samples(24,u=>[c[24-Math.round(24*u)][0]+m(1-u),c[24-Math.round(24*u)][1]])].map(([x,y],j)=>(j?'L':'M')+px(x)+' '+px(y)).join('')+'Z'));
   areas[2].setAttribute('d',[...girder,...samples(24,u=>[girder[24-Math.round(24*u)][0],girder[24-Math.round(24*u)][1]+s*30*r.Mtop/big*(2*u-1)])].map(([x,y],j)=>(j?'L':'M')+px(x)+' '+px(y)).join('')+'Z');
   const f=r.y0/r.h;marks[0].to(xl+at(f),base-H*f);marks[1].to(xr+at(f),base-H*f);marks[2].to(xl+d+B/2,top);
   joints[0].setAttribute('cx',px(xl+d));joints[0].setAttribute('cy',px(top));joints[1].setAttribute('cx',px(xr+d));joints[1].setAttribute('cy',px(top));
   const len=(18+r.H*.3)*s,hx=xl+d;if(s>=0)force.to(hx-10-len,top,hx-10,top);else force.to(hx-10,top,hx-10+len,top);
   name.setAttribute('x',px(Math.max(38,hx-44)));name.setAttribute('y',px(top-14));note.textContent=`Δ ${fix(1000*r.delta*s)} mm`;dot.pulse(t);
  }};
 }
};
export default {'sa-beam':beam,'sa-influence':influence,'sa-portal':portal};
