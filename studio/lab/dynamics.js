import {computeSdfResonance,harmonicAt} from '../mechanics-models.js?v=0.73.0';
import {computeFreeVibration,computeTwoStorey} from './models.js?v=0.73.0';
import {C,board,axes,reader,samples,fix,niceMax,px,set,pathOf} from './stage.js?v=0.73.0';

// A leg of a shear frame: clamped top and bottom, moved sideways at the top.
const leg=(x0,x1,y0,y1)=>samples(14,u=>[x0+(x1-x0)*(3*u*u-2*u**3),y0+(y1-y0)*u]);

const resonance={
 compute:computeSdfResonance,
 tone:r=>r.zone==='isolation'?'safe':r.zone==='resonance'?'danger':'info',
 kpis:r=>[['動力放大 Rd',fix(r.current.Rd,2),'倍'],['傳遞率 TR',fix(r.current.TR,2),'倍'],['相位角 φ',fix(r.current.phaseDeg),'°'],['共振時 Rd',fix(r.peakRd),'倍'],['隔震門檻 r','1.414',''],[r.current.TR<1?'反應減少':'反應增加',fix(100*Math.abs(1-r.current.TR),0),'%']],
 draw(r){
  const k=board('地盤振動與結構絕對位移'),TR=r.current.TR,ground=Math.min(17,60/Math.max(TR,.4)),mass=ground*TR,w=2*Math.PI*r.r/1.6,z=r.zeta,lag=Math.atan2(2*z*r.r**3,1-r.r**2+(2*z*r.r)**2),cx=96;
  k.text(16,26,'地盤搖動與質量反應',{size:15,weight:700});
  const soil=k.group({});soil.rect(cx-66,268,132,14,{fill:C.body,stroke:C.edge,r:2});for(let i=0;i<9;i++)soil.line(cx-58+i*15,283,cx-66+i*15,293,C.line,1.4);
  const legs=[-1,1].map(()=>k.path('M0 0',{stroke:C.edge,width:5})),block=k.group({});block.rect(cx-52,104,104,40,{fill:'#24508c',stroke:C.blue,width:2.4,r:4});block.text(cx,130,'m',{at:'middle',size:18,weight:700,halo:false});
  // Recorder: the newest reading is at the left edge and the past moves right.
  const x0=200,x1=462,top=124,low=274,span=4.2;
  for(const [y,n] of [[top,'質量絕對位移'],[low,'地盤位移']]){k.line(x0,y,x1,y,C.grid,1.2);k.text(x1,y===top?46:low+42,n,{at:'end',size:13.5,fill:C.soft});}
  const paths=[k.glow('M0 0',C.teal,2.6),k.glow('M0 0',C.amber,2.4)],pens=[k.dot(0,0,C.teal,4.5),k.dot(0,0,C.amber,4.5)];
  k.text(x0,46,`${fix(TR,2)} 倍`,{size:17,weight:700});

  const p=board('頻率比與放大倍率'),g=axes(p,{x:[0,3.5,'頻率比 r＝ω／ωn'],y:[0,6,'放大倍率'],nx:7,ny:6}),dense=samples(260,t=>harmonicAt(.02+3.48*t,r.zeta));
  const rd=dense.map(q=>({x:q.r,v:q.Rd})),tr=dense.map(q=>({x:q.r,v:q.TR}));
  g.band(.7,Math.SQRT2,C.red,'放大');g.band(Math.SQRT2,3.5,C.teal,'隔震有效',{top:true});g.hline(1,C.faint);g.curve(rd,C.blue,5);g.curve(tr,C.teal,2);
  g.g.circle(g.X(Math.SQRT2),g.Y(1),4.8,{fill:C.back,stroke:C.ink,width:2});p.text(g.X(Math.SQRT2)+10,g.Y(1)-9,'不論阻尼，都通過 (√2, 1)',{size:13});
  const dots=[p.dot(g.X(r.r),g.Y(Math.min(6,r.current.Rd)),C.blue,5.5),p.dot(g.X(r.r),g.Y(Math.min(6,TR)),C.teal,5.5)];if(Math.max(r.current.Rd,TR)>6)p.text(g.X(r.r)+(r.r>.9?12:-12),g.y0+38,`超出圖面 ${fix(Math.max(r.current.Rd,TR))}`,{size:13,at:r.r>.9?'start':'end'});
  const read=reader(p,g,[{name:'Rd',color:C.blue,points:rd},{name:'TR',color:C.teal,points:tr}],'r','',2);
  return {scene:k.svg,chart:p.svg,legend:[[C.teal,'傳遞率 TR（質量）'],[C.blue,'動力放大 Rd'],[C.amber,'地盤']],probe:read,tick(t){
   const ug=s=>ground*Math.sin(w*s),um=s=>mass*Math.sin(w*s-lag),a=ug(t),b=um(t);
   soil.root.setAttribute('transform',`translate(${px(a)} 0)`);block.root.setAttribute('transform',`translate(${px(b)} 0)`);legs.forEach((l,i)=>l.setAttribute('d',pathOf(leg(cx+(i?38:-38)+a,cx+(i?38:-38)+b,268,144))));
   [[um,top],[ug,low]].forEach(([f,y],i)=>{paths[i].d(samples(150,u=>[x0+u*(x1-x0),y-f(t-u*span)*(i?1:1)]));pens[i].to(x0,y-f(t));});dots[1].pulse(t);
  }};
 }
};

const free={
 compute:computeFreeVibration,
 tone:r=>r.zone==='none'?'danger':r.zone==='light'?'warn':r.zone==='heavy'?'info':'safe',
 kpis:r=>[['對數遞減 δ',r.delta===null?'—':fix(r.delta,4),''],['阻尼週期 TD',r.TD===null?'不往復':fix(r.TD,3),r.TD===null?'':'s'],['自然頻率 ωn',fix(r.w,2),'rad/s'],['一週後剩餘振幅',r.delta===null?'—':fix(100*Math.exp(-r.delta)),r.delta===null?'':'%'],['振幅減半所需',r.half===null||!r.delta?'—':fix(r.half),!r.delta?'':'週'],['最大位移',fix(Math.max(...r.curve.map(q=>Math.abs(q.v))),2),'cm']],
 draw(r){
  const k=board('單自由度自由振動與能量'),most=Math.max(...r.curve.map(q=>Math.abs(q.v))),s=58/most,cx=118,top=100,bot=276;
  k.text(16,26,'推開後放手',{size:15,weight:700});k.ground(cx,bot,132);k.line(cx,64,cx,top-6,C.faint,1.4,'4 4');
  const legs=[-1,1].map(()=>k.path('M0 0',{stroke:C.edge,width:5})),rod=k.line(0,0,0,0,C.amber,3),pot=k.rect(0,0,30,14,{fill:C.back,stroke:C.amber,width:2.2,r:2}),block=k.group({});
  block.rect(cx-52,top,104,40,{fill:'#24508c',stroke:C.blue,width:2.4,r:4});block.text(cx,top+26,'m',{at:'middle',size:18,weight:700,halo:false});
  const move=k.arrow(C.teal,3),said=k.text(cx,54,'',{at:'middle',size:15,weight:600});k.text(cx,bot+30,`阻尼比 ${fix(100*r.zeta,0)}%`,{at:'middle',size:14,fill:C.soft});
  // Energy, as a share of what the system had at release.
  const E0=(r.w*r.u0)**2+r.v0**2,x=262,w=186,bars=[['動能',C.blue],['彈性能',C.teal],['阻尼已消耗',C.amber]].map(([n,c],i)=>{const y=92+i*62;k.text(x,y,n,{size:14});k.rect(x,y+9,w,16,{fill:'#12233f',r:4});return {bar:k.rect(x,y+9,0,16,{fill:c,r:4}),value:k.text(x+w,y,'',{at:'end',size:14,weight:600})};});
  k.text(x,54,'能量分配',{size:15,weight:700});

  const p=board('位移歷時'),m=niceMax(most*1.05),g=axes(p,{x:[0,r.end,'時間 t（s）'],y:[-m,m,'位移 u（cm）'],nx:8});
  if(r.envelope){g.curve(r.envelope,C.amber,1.8,'6 4');g.curve(r.envelope.map(q=>({x:q.x,v:-q.v})),C.amber,1.8,'6 4');}
  g.curve(r.curve,C.faint,1.6);const trace=g.g.path('M0 0',{stroke:C.blue,width:2.8}),past=r.curve.map(q=>[g.X(q.x),g.Y(q.v)]);
  r.peaks.slice(0,2).forEach((q,i)=>{g.g.circle(g.X(q.t),g.Y(q.u),5,{fill:C.back,stroke:C.ink,width:2});if(r.zeta>0)p.text(g.X(q.t)+9,g.Y(q.u)-(i?8:2),`u${'₁₂'[i]} ${fix(q.u,2)}`,{size:13});});
  const dot=p.dot(0,0,C.blue,6),read=reader(p,g,[{name:'u',color:C.blue,points:r.curve,unit:'cm'}],'t','s',2);
  return {scene:k.svg,chart:p.svg,legend:[[C.blue,'位移'],...(r.envelope?[[C.amber,'衰減包絡線','dash']]:[])],probe:read,tick(t){
   const now=Math.min(1,(t%15)/14)*r.end,u=r.at(now),h=r.T/2000,v=now?(r.at(now+h)-r.at(Math.max(0,now-h)))/(now<h?now+h:2*h):r.v0,X=cx+u*s;
   block.root.setAttribute('transform',`translate(${px(u*s)} 0)`);legs.forEach((l,i)=>l.setAttribute('d',pathOf(leg(cx+(i?38:-38),X+(i?38:-38),bot,top+40))));
   set(rod,{x1:cx-34,y1:bot-10,x2:px(X+34),y2:top+44});const mx=(cx-34+X+34)/2,my=(bot-10+top+44)/2;set(pot,{x:px(mx-15),y:px(my-7),transform:`rotate(${px(Math.atan2(top+54-bot,X+68-cx)*57.3)} ${px(mx)} ${px(my)})`});
   move.to(cx,72,X,72);said.textContent=`u ${fix(u,2)} cm`;
   const kinetic=Math.min(1,v*v/E0),spring=Math.min(1,(r.w*u)**2/E0),lost=Math.max(0,1-kinetic-spring);
   [kinetic,spring,r.zeta?lost:0].forEach((e,i)=>{bars[i].bar.setAttribute('width',px(w*e));bars[i].value.textContent=fix(100*e,0)+'%';});
   const n=Math.max(1,Math.round(now/r.end*(past.length-1)));trace.setAttribute('d',pathOf([...past.slice(0,n),[g.X(now),g.Y(u)]]));dot.to(g.X(now),g.Y(u));
  }};
 }
};

const storeys={
 compute:computeTwoStorey,
 tone:r=>r.zone==='normal'?'safe':'warn',
 kpis:r=>[['第一週期 T₁',fix(r.modes[0].T,3),'s'],['第二週期 T₂',fix(r.modes[1].T,3),'s'],['第一振態 φ₁₁',fix(r.modes[0].shape[0],3),''],['第二振態 φ₁₂',fix(r.modes[1].shape[0],3),''],['第一有效質量',fix(100*r.modes[0].mass),'%'],['第二有效質量',fix(100*r.modes[1].mass),'%']],
 draw(r){
  const k=board('兩層剪力屋架振動'),cx=128,Y=[282,184,86],shown=r.mode===3?null:r.modes[r.mode-1],peak=r.mode===3?Math.max(...[0,1].map(i=>r.modes.reduce((s,m)=>s+Math.abs(m.gamma*m.shape[i]),0))):Math.max(1,Math.abs(shown.shape[0])),s=54/peak,rate=2*Math.PI/2.4/r.modes[0].w;
  k.text(16,26,['','第一振態','第二振態','兩振態疊加'][r.mode],{size:15,weight:700});k.ground(cx,Y[0],150);
  for(const x of [-46,46])k.line(cx+x,Y[0],cx+x,Y[2],C.faint,1.4,'5 5');
  const legs=[0,1,2,3].map(i=>k.path('M0 0',{stroke:i<2?C.edge:'#7f9cc2',width:i<2?5:4})),floors=[1,2].map(i=>{const g=k.group({}),h=i===1?18:Math.max(10,Math.min(26,18*Math.sqrt(r.rm)));g.rect(cx-58,Y[i]-h/2,116,h,{fill:'#24508c',stroke:C.blue,width:2.2,r:3});return g;});
  const tags=[1,2].map(i=>k.text(0,Y[i]-20,'',{size:13.5,weight:600,at:'middle'}));
  // Shapes of both modes, with the roof taken as 1.
  const x0=364,big=Math.max(1,...r.modes.map(m=>Math.abs(m.shape[0]))),u=58/big;k.text(x0,54,'振態形狀',{at:'middle',size:15,weight:700});k.line(x0,Y[2],x0,Y[0],C.line,1.6);for(const i of [1,2])k.line(x0-64,Y[i],x0+64,Y[i],C.grid,1);
  r.modes.forEach((m,j)=>{const on=r.mode===3||r.mode===j+1,c=j?C.amber:C.blue,pts=[[x0,Y[0]],[x0+m.shape[0]*u,Y[1]],[x0+m.shape[1]*u,Y[2]]];if(on)k.glow(pts,c,2.8);else k.path(pts,{stroke:c,width:1.6,dash:'5 4',opacity:.7});for(const q of pts.slice(1))k.circle(q[0],q[1],on?4.6:3.4,{fill:c});});
  k.text(x0,Y[0]+26,'屋頂取 1',{at:'middle',size:13,fill:C.soft});

  const p=board('勁度比與兩個自然頻率'),top=niceMax(r.second.at(-1).v*1.02),g=axes(p,{x:[0,3,'勁度比 k₂／k₁'],y:[0,top,'頻率比 ω／√(k₁/m₁)'],nx:6});
  g.curve(r.first,C.blue,r.mode===2?1.8:2.8);g.curve(r.second,C.amber,r.mode===1?1.8:2.8);g.vline(r.rk,C.faint);
  const dots=r.modes.map((m,j)=>p.dot(g.X(r.rk),g.Y(m.w/r.w0),j?C.amber:C.blue,5.5)),read=reader(p,g,[{name:'ω₂',color:C.amber,points:r.second},{name:'ω₁',color:C.blue,points:r.first}],'k₂/k₁','',2);
  return {scene:k.svg,chart:p.svg,legend:[[C.blue,'第一振態'],[C.amber,'第二振態']],probe:read,tick(t){
   const v=r.at(t*rate),x=[0,v[0]*s,v[1]*s];floors.forEach((f,i)=>f.root.setAttribute('transform',`translate(${px(x[i+1])} 0)`));
   legs.forEach((l,i)=>{const f=i>>1,side=i%2?46:-46;l.setAttribute('d',pathOf(leg(cx+side+x[f],cx+side+x[f+1],Y[f],Y[f+1])));});
   tags.forEach((l,i)=>{l.textContent=fix(v[i],2);l.setAttribute('x',px(cx+x[i+1]));});dots.forEach((d,j)=>{if(r.mode===3||r.mode===j+1)d.pulse(t);});
  }};
 }
};
export default {'dyn-resonance':resonance,'dyn-free':free,'dyn-modes':storeys};
