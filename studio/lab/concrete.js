import {computeRcPm,computeRcSlender} from '../mechanics-models.js?v=0.72.0';
import {computeMomentCurvature} from './models.js?v=0.72.0';
import {C,TONE,board,axes,reader,samples,fix,niceMax,mix,px,set} from './stage.js?v=0.72.0';

const zoneColor={compression:C.red,transition:C.amber,tension:C.blue};
const interaction={
 compute:computeRcPm,
 limits:v=>({c:[8,Math.round(v.h*1.4)]}),
 tone:r=>r.current.capped||r.current.zone==='compression'?'danger':r.current.zone==='transition'?'warn':'safe',
 label:r=>r.current.capped?'觸及軸壓上限 φPn,max':r.current.zoneLabel,
 kpis:r=>[['設計軸力 φPn',fix(r.current.phiPn),'tf'],['設計彎矩 φMn',fix(r.current.phiMn),'tf·m'],['拉筋應變 εt',r.current.epsT.toFixed(5),''],['強度折減係數 φ',r.current.phi.toFixed(3),''],['偏心距 e',Number.isFinite(r.eCm)?r.eCm.toFixed(1):'純彎',Number.isFinite(r.eCm)?'cm':''],['軸壓上限 φPn,max',fix(r.phiPnMax),'tf']],
 draw(r){
  const k=board('柱斷面、應變與內力'),op=r.current,y0=62,H=222,s=H/r.h,w=Math.min(112,r.b*s),x0=66,Y=v=>y0+Math.min(r.h,Math.max(0,v))*s,col=zoneColor[op.zone];
  for(const [x,t] of [[x0+w/2,'斷面'],[264,'應變'],[400,'內力']])k.text(x,28,t,{at:'middle',size:15,weight:700});
  k.rect(x0,y0,w,H,{fill:C.body,stroke:C.edge,width:2,r:3});k.rect(x0+1.5,y0+1.5,w-3,Y(op.a)-y0-1.5,{fill:C.red,opacity:.34});
  for(const [depth,c] of [[r.dp,C.edge],[r.d,col]])for(const u of [.18,.5,.82])k.circle(x0+w*u,Y(depth),6,{fill:c,stroke:C.ink,width:1.4});
  k.text(x0+w/2,y0+H+22,`${r.b} × ${r.h} cm`,{at:'middle',size:13.5,fill:C.soft});
  if(op.c<r.h){k.line(x0-14,Y(op.c),452,Y(op.c),C.ink,1.4,'6 4');k.text(x0-8,Y(op.c)-7,`c ${op.c.toFixed(1)}`,{at:'end',size:13.5});}
  else k.text(330,y0+H+22,'中性軸在斷面外，全斷面受壓',{at:'middle',size:13.5,fill:C.soft});
  // Strain: compression to the left of the axis, tension to the right.
  const ax=264,scale=52/.003,et=Math.max(-.003,Math.min(.0068,op.epsT));
  k.line(ax,y0,ax,y0+H,C.line,1.6);k.path([[ax,y0],[ax-52,y0],[ax+et*scale*.72,Y(r.d)],[ax,Y(r.d)]],{fill:col,opacity:.24});k.glow([[ax-52,y0],[ax+et*scale*.72,Y(r.d)]],col,2.6);
  k.text(ax-52,y0-9,'0.003',{at:'middle',size:13.5});if(op.c<r.h)k.text(Math.min(312,ax+et*scale*.72),Y(r.d)+19,`εt ${op.epsT.toFixed(4)}`,{at:'middle',size:13.5});
  // Resultants, all to one scale.
  const Cc=.85*r.fc*r.b*op.a/1000,Cs=r.Ast/2*(op.fsp-(op.a>=r.dp?.85*r.fc:0))/1000,T=r.Ast/2*op.fs/1000,unit=84/Math.max(Cc,Math.abs(Cs),Math.abs(T),1),fx=366;
  k.line(fx,y0,fx,y0+H,C.line,1.6);
  const pull=(v,y,c,n,up)=>{k.arrow(c,4).to(v>=0?fx+v*unit:fx,y,v>=0?fx:fx-v*unit,y);k.text(fx+8,y+(up?-9:20),`${n} ${fix(Math.abs(v),0)} tf`,{size:13.5});};
  const near=Math.abs(op.a/2-r.dp)*s<30;pull(Cs,Y(r.dp),C.edge,'Cs',true);pull(Cc,near?Math.max(Y(op.a/2),Y(r.dp)+14):Y(op.a/2),C.red,'Cc',false);
  k.arrow(T>=0?C.blue:C.red,4).to(T>=0?fx:fx-T*unit,Y(r.d),T>=0?fx+T*unit:fx,Y(r.d));k.text(fx+8,Y(r.d)+(20),`${T>=0?'T':'C'} ${fix(Math.abs(T),0)} tf`,{size:13.5});

  const p=board('柱設計強度互制曲線'),mx=niceMax(Math.max(...r.curve.map(q=>q.Mn))*1.05),hi=niceMax(r.P0*1.02),lo=-niceMax(-r.curve.at(-1).Pn*1.02),g=axes(p,{x:[0,mx,'彎矩（tf·m）'],y:[lo,hi,'軸力（tf），壓力為正'],ny:5});
  g.curve(r.curve.map(q=>[q.Mn,q.Pn]),C.faint,1.8,'6 4');
  for(const zone of ['compression','transition','tension']){const pts=[];r.curve.forEach((q,i)=>{if(q.zone===zone)pts.push([q.phiMn,q.phiPn]);else if(pts.length&&r.curve[i-1].zone===zone)pts.push([q.phiMn,q.phiPn]);});if(pts.length>1)g.curve(pts,zoneColor[zone],3);}
  g.g.line(g.X(0),g.Y(0),g.X(op.phiMn),g.Y(op.phiPn),C.soft,1.3,'3 4');
  g.g.circle(g.X(r.balanced.phiMn),g.Y(r.balanced.phiPn),4.5,{fill:C.back,stroke:C.ink,width:1.8});g.g.circle(g.X(r.tensionBoundary.phiMn),g.Y(r.tensionBoundary.phiPn),4.5,{fill:C.back,stroke:C.ink,width:1.8});
  p.text(g.X(r.balanced.phiMn)-10,g.Y(r.balanced.phiPn)+5,'平衡點',{at:'end',size:13});p.text(Math.min(g.X(r.tensionBoundary.phiMn),g.X(r.balanced.phiMn))-10,Math.max(g.Y(r.tensionBoundary.phiPn),g.Y(r.balanced.phiPn)+18)+5,'εt＝εty＋0.003',{at:'end',size:13});
  const dot=p.dot(g.X(op.phiMn),g.Y(op.phiPn),col,6.5),tag=p.group({visibility:'hidden'}),ring=tag.circle(0,0,5,{fill:'none',stroke:C.ink,width:2}),said=[0,1].map(()=>tag.text(0,0,'',{size:13}));
  return {scene:k.svg,chart:p.svg,legend:[[C.red,'壓力控制 φ '+r.phiC.toFixed(2)],[C.amber,'過渡區'],[C.blue,'拉力控制 φ 0.90'],[C.faint,'標稱強度','dash']],tick(t){dot.pulse(t);},probe(x,y){
   let best=null,far=40;if(x!==null)for(const q of r.curve){const d=Math.hypot(g.X(q.phiMn)-x,g.Y(q.phiPn)-y);if(d<far){far=d;best=q;}}
   tag.root.setAttribute('visibility',best?'visible':'hidden');if(!best)return;
   const cx=g.X(best.phiMn),cy=g.Y(best.phiPn),right=cx>330;set(ring,{cx:px(cx),cy:px(cy)});
   [`φPn ${best.phiPn.toFixed(1)} tf`,`φMn ${best.phiMn.toFixed(1)} tf·m`].forEach((s,i)=>{said[i].textContent=s;set(said[i],{x:px(cx+(right?-12:12)),y:px(cy-12+i*18),'text-anchor':right?'end':'start'});});
  }};
 }
};

const slender={
 compute:computeRcSlender,
 limits:v=>({Pu:[20,Math.max(40,Math.floor(computeRcSlender(v).active.pCap*.92/5)*5)]}),
 tone:r=>r.zone==='short'?'safe':r.zone==='critical'||r.deltaActive>1.4?'danger':r.zone==='floor'?'info':'warn',
 kpis:r=>[['彎矩放大係數 δ',fix(r.deltaActive,3),''],['細長比 klu/r',fix(r.slenderness),''],['可忽略門檻',fix(r.limit),''],['臨界載重 Pc',fix(r.active.Pc),'tf'],['112 年與 100 年 δ',`${fix(r.delta112,2)}／${fix(r.delta100,2)}`,''],['Cm',r.Cm.toFixed(2),'']],
 draw(r){
  const k=board('長細柱的側撓與彎矩圖'),top=66,bot=284,H=bot-top,cx=130,mx=330,m1=-r.mRatio,col=TONE[slender.tone(r)],d=Math.min(8,r.deltaActive);
  k.text(cx,28,'側撓',{at:'middle',size:15,weight:700});k.text(mx+34,28,'彎矩圖（M₂＝1）',{at:'middle',size:15,weight:700});
  const first=u=>m1+(1-m1)*u,own=u=>u*(1-u)/6*(m1*(2-u)+(1+u))*8;
  let extra=0;if(d>1){let lo=0,hi=12;for(let i=0;i<40;i++){extra=(lo+hi)/2;if(Math.max(...samples(40,u=>first(u)+extra*Math.sin(Math.PI*u)))>d)hi=extra;else lo=extra;}}
  const bulge=54*extra/(1+extra),side=samples(40,u=>[cx+13*own(u)+bulge*Math.sin(Math.PI*u),bot-H*u]);
  k.line(cx,top,cx,bot,C.faint,1.4,'5 5');k.pin(cx,bot);k.line(cx-20,top-1,cx+20,top-1,C.edge,3);k.glow(side,col,6);
  k.arrow(C.red,4.4).to(cx,top-32,cx,top-4);k.text(cx+14,top-16,`Pu ${fix(r.Pu,0)} tf`);
  k.text(cx,bot+36,r.mRatio<=0?'單曲率':'雙曲率',{at:'middle',size:13.5,fill:C.soft});
  const s=Math.min(46,92/Math.max(d,1)),M=v=>mx+v*s;k.line(mx,top,mx,bot,C.line,1.6);
  k.path([[mx,bot],...samples(40,u=>[M(first(u)+extra*Math.sin(Math.PI*u)),bot-H*u]),[mx,top]],{fill:col,opacity:.22});k.glow(samples(40,u=>[M(first(u)+extra*Math.sin(Math.PI*u)),bot-H*u]),col,2.6);k.path([[M(m1),bot],[M(1),top]],{stroke:C.ink,width:1.6,dash:'5 4'});
  k.text(mx+34,bot+22,r.isSlender?`最大彎矩 ${fix(r.deltaActive,2)} M₂`:'不需放大',{at:'middle'});k.text(mx+34,bot+40,r.isSlender?`klu/r ${fix(r.slenderness)} ＞ ${fix(r.limit)}`:`klu/r ${fix(r.slenderness)} ≤ ${fix(r.limit)}`,{at:'middle',size:13,fill:C.soft});

  const p=board('軸壓力與彎矩放大係數'),maxX=niceMax(r.c100.pCap*1.02),ax=axes(p,{x:[0,maxX,'軸壓力 Pu（tf）'],y:[1,4,'彎矩放大係數 δ'],ny:6}),pts=c=>c.filter(q=>q.delta<=6).map(q=>({x:q.Pu,v:q.delta}));
  ax.hline(1.4,C.red);p.text(ax.x0+8,ax.Y(1.4)-8,'二階彎矩上限 1.4 倍',{size:13,fill:C.soft});
  ax.vline(r.c112.pCap,C.blue);ax.vline(r.c100.pCap,C.amber);ax.curve(pts(r.curve100),C.amber,r.codeYear===112?1.8:3);ax.curve(pts(r.curve112),C.blue,r.codeYear===112?3:1.8);
  const narrow=ax.X(r.c100.pCap)-ax.X(r.c112.pCap)<64;p.text(ax.X(r.c112.pCap)-6,ax.y0+18,'0.75Pc',{at:'end',size:13});if(!narrow)p.text(ax.X(r.c100.pCap)-6,ax.y0+18,'0.75Pc',{at:'end',size:13});
  const dot=p.dot(ax.X(r.Pu),ax.Y(Math.min(4,r.deltaActive)),col),read=reader(p,ax,[{name:'112 年',color:C.blue,points:pts(r.curve112)},{name:'100 年',color:C.amber,points:pts(r.curve100)}],'Pu','tf',0);
  return {scene:k.svg,chart:p.svg,legend:[[C.blue,'112 年 Ec'],[C.amber,'100 年 Ec'],[C.red,'1.4 倍上限','dash']],probe:read,tick(t){dot.pulse(t);}};
 }
};

const flexure={
 compute:computeMomentCurvature,
 tone:r=>r.zone,
 kpis:r=>[['目前彎矩 M',fix(r.current.M),'tf·m'],['開裂彎矩 Mcr',fix(r.Mcr),'tf·m'],['降伏彎矩 My',r.first?fix(r.first.M):'未降伏',r.first?'tf·m':''],['規範標稱強度 Mn',fix(r.nominal.M),'tf·m'],['曲率延展比 μ',r.ductility?fix(r.ductility):'—',''],['設計強度 φMn',`${fix(r.phi*r.nominal.M)}（φ ${r.phi.toFixed(2)}）`,'tf·m']],
 draw(r){
  const k=board('梁段彎曲、裂縫與斷面應變'),now=r.current,share=r.load/100,cx=176,y0=96,half=104,D=100,rise=27*share,s=D/r.h,col=TONE[r.zone];
  const at=(u,depth)=>{const a=2*rise*u/half;return [cx+u*half+depth*s*Math.sin(a),y0-rise*u*u+depth*s*Math.cos(a)+rise*.4];},edge=depth=>samples(30,u=>at(2*u-1,depth));
  k.text(16,28,'梁段（變形放大）',{size:15,weight:700});k.text(404,28,'斷面應變',{at:'middle',size:15,weight:700});
  k.path([...edge(0),...edge(r.h).reverse()],{fill:C.body,stroke:C.edge,width:2});
  if(now.top>0)k.path([...edge(0),...edge(now.c).reverse()],{fill:C.red,opacity:Math.min(.6,.1+.5*now.top/r.ecu)});
  k.path(edge(now.c),{stroke:C.ink,width:1.4,dash:'6 4'});
  if(r.Asp)k.path(edge(r.dp),{stroke:C.edge,width:2.4});k.glow(edge(r.d),now.es>=r.ey?C.amber:C.teal,3.6);
  if(now.cracked){const depth=r.h-(r.h-now.c)*.94;for(let i=-4;i<=4;i++){const u=i*.21,wide=1+4.4*share,[bx,by]=at(u,r.h),[tx,ty]=at(u,i%2?mix(depth,r.h,.22):depth),[mx,my]=at(u+.012,(r.h+depth)/2);k.path(`M${px(bx-wide/2)} ${px(by)}L${px(mx)} ${px(my)}L${px(tx)} ${px(ty)}L${px(mx+wide/2)} ${px(my)}L${px(bx+wide/2)} ${px(by)}Z`,{fill:C.back,stroke:C.back,width:.8});}}
  const crush=r.stage==='crushed'?[-.3,-.12,.06,.24].map(u=>{const [x,y]=at(u,3);return k.path(`M${px(x-7)} ${px(y+3)}l5-8 4 6 5-7 5 9z`,{fill:C.red});}):[];
  // Moment arrows at both ends.
  const force=8+34*Math.min(1,now.M/Math.max(1,r.nominal.M));for(const side of [-1,1]){const [x,y]=at(side,r.h/2);k.path(`M${px(x+side*20)} ${px(y+force)}Q${px(x+side*40)} ${px(y)} ${px(x+side*20)} ${px(y-force)}`,{stroke:C.blue,width:3});const h=k.arrow(C.blue,3);h.to(x+side*27,y-force+9,x+side*17,y-force-3);}
  k.text(cx,y0+D+72,`M ${fix(now.M)} tf·m`,{at:'middle',size:17,weight:700});k.text(cx,y0+D+93,`曲率 ${fix(now.k*1e5,1)} ×10⁻³/m`,{at:'middle',size:13.5,fill:C.soft});
  // Strain profile beside the beam.
  const Y=v=>74+v/r.h*190,ax=404,unit=38/.003,bottom=Math.min(.0062,now.es),right=ax+bottom*unit;
  k.line(ax,Y(0),ax,Y(r.h),C.line,1.6);k.path([[ax,Y(0)],[ax-now.top*unit,Y(0)],[ax,Y(now.c)]],{fill:C.red,opacity:.34});k.path([[ax,Y(now.c)],[right,Y(r.d)],[ax,Y(r.d)]],{fill:C.teal,opacity:.26});k.path([[ax-now.top*unit,Y(0)],[ax,Y(now.c)],[right,Y(r.d)]],{stroke:col,width:2.6});
  k.line(362,Y(now.c),472,Y(now.c),C.ink,1.2,'5 4');k.text(472,Y(now.c)-7,`c ${fix(now.c)}`,{at:'end',size:13.5});k.text(ax-now.top*unit,Y(0)-8,`εc ${now.top.toFixed(4)}`,{at:'middle',size:13});k.text(410,Y(r.d)+22,`εs ${now.es.toFixed(4)}`,{at:'middle',size:13});k.text(410,Y(r.d)+42,now.es>=r.ey?'鋼筋已降伏':'鋼筋未降伏',{at:'middle',size:13,fill:C.soft});

  const p=board('彎矩與曲率關係'),K=1e5,mx=niceMax(r.ku*K*1.04),my=niceMax(Math.max(r.Mcr,r.nominal.M,...r.curve.map(q=>q.M))*1.08),over=r.ultimate.M>r.nominal.M,g=axes(p,{x:[0,mx,'曲率 κ（10⁻³/m）'],y:[0,my,'彎矩 M（tf·m）']}),line=r.curve.map(q=>({x:q.k*K,v:q.M}));
  g.curve(line,C.faint,2,'5 4');g.hline(r.nominal.M,C.amber);p.text(456,g.Y(r.nominal.M)+(over?19:-8),`規範 Mn ${fix(r.nominal.M)}`,{at:'end',size:13});
  g.curve([...line.filter(q=>q.x<now.k*K),{x:now.k*K,v:now.M}],C.blue,3);
  const mark=(q,n,dx,dy,at)=>{g.g.circle(g.X(q.k*K),g.Y(q.M),4.6,{fill:C.back,stroke:C.ink,width:1.8});p.text(g.X(q.k*K)+dx,g.Y(q.M)+dy,n,{size:13,at});};
  mark({k:r.kcr,M:Math.min(r.Mcr,my)},'開裂',10,5);if(r.first)mark(r.first,'降伏',8,22);mark(r.ultimate,'壓碎',0,over?-11:24,'end');
  const dot=p.dot(g.X(now.k*K),g.Y(now.M),col,6.5),read=reader(p,g,[{name:'M',color:C.blue,points:line,unit:'tf·m',d:1}],'κ','',1);
  return {scene:k.svg,chart:p.svg,legend:[[C.blue,'加載路徑'],[C.amber,'規範 Mn','dash']],probe:read,tick(t){dot.pulse(t);crush.forEach((c,i)=>c.setAttribute('opacity',px(.65+.35*Math.sin(t*7+i))));}};
 }
};
export default {'rc-pm':interaction,'rc-slender':slender,'rc-mphi':flexure};
