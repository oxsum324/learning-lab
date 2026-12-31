import {computeRankineWall} from '../mechanics-models.js?v=0.73.0';
import {computeConsolidation,computeMohr} from './models.js?v=0.73.0';
import {C,TONE,board,axes,reader,samples,fix,niceMax,px,set,pathOf} from './stage.js?v=0.73.0';

const earth='#5a4526',earthLine='#b08a4c',waterFill='#1f5fae';
const rankine={
 compute:computeRankineWall,
 limits:v=>({zw:[0,v.H]}),
 tone:r=>r.zone==='water-critical'?'danger':r.zone==='tension-crack'?'warn':'safe',
 kpis:r=>[['總推力',fix(r.Ptotal),'tf/m'],['有效土壓推力 Pa',fix(r.Pa),'tf/m'],['水壓推力 Pw',fix(r.Pw),'tf/m'],['對牆底傾倒彎矩',fix(r.Mtotal),'tf·m/m'],['合力高度',fix(r.yBar,2),'m'],['比無水時增加',fix(r.waterIncreasePct,0),'%']],
 draw(r){
  const k=board('擋土牆、破壞楔體與地下水'),top=74,bot=282,s=(bot-top)/r.H,x0=96,x1=452,Y=z=>top+z*s,wedge=Math.min(x1-x0,r.H*Math.tan(Math.PI/4-r.phiDeg*Math.PI/360)*s);
  k.text(16,26,'牆背土體與水位',{size:15,weight:700});
  k.rect(x0,top,x1-x0,bot-top,{fill:earth,opacity:.75});for(let i=0;i<46;i++)k.circle(x0+10+(i*.7548777%1)*(x1-x0-20),top+10+(i*.5698403%1)*(bot-top-20),1.5,{fill:earthLine});
  const slide=k.group({});slide.path(pathOf([[x0,top],[x0+wedge,top],[x0,bot]])+'Z',{fill:'#8a6a35',opacity:.55});slide.path([[x0+wedge,top],[x0,bot]],{stroke:C.amber,width:2.6,dash:'8 5'});
  const water=k.path('M0 0',{fill:waterFill,opacity:.5}),surface=k.path('M0 0',{stroke:'#7db8f5',width:2.4});
  k.path(pathOf([[x0-34,top-8],[x0,top-8],[x0,bot],[x0+40,bot],[x0+40,bot+20],[x0-74,bot+20],[x0-74,bot],[x0-50,bot]])+'Z',{fill:'#3b4b66',stroke:C.edge,width:2});
  if(r.q>0){const h=10+r.q*4;k.line(x0+8,top-h,x1,top-h,C.red,1.8);for(let i=0;i<9;i++)k.arrow(C.red,1.8).to(x0+14+i*42,top-h,x0+14+i*42,top-2);k.text(x1,top-h-8,`超載 q ${fix(r.q)} tf/m²`,{at:'end',size:13.5});}
  if(r.zc>.05){k.path([[x0+8,top],[x0+12,Y(r.zc*.5)],[x0+7,Y(r.zc)]],{stroke:C.back,width:4.5});k.text(x0+22,Math.max(top+34,Y(r.zc/2)+5),`張力裂縫 ${fix(r.zc,2)} m`,{size:13});}
  const yr=Y(r.H-r.yBar),push=k.arrow(C.red,5);k.text(x0+100,yr-13,`${fix(r.Ptotal)} tf/m`,{size:16,weight:700});
  k.text(x1-6,bot-10,`破壞面 ${fix(45+r.phiDeg/2)}°`,{at:'end',size:13.5});
  const level=k.text(x1-6,0,'',{at:'end',size:13.5});

  const p=board('側向壓力沿深度分布'),mx=niceMax(Math.max(2,r.profile.at(-1).total,...r.profile.map(q=>q.total))*1.04),g=axes(p,{x:[0,mx,'側向壓力（tf/m²）'],y:[0,r.H,'距牆頂深度（m）'],down:true,ny:6});
  const soil=r.profile.map(q=>[q.pa,q.z]),all=r.profile.map(q=>[q.total,q.z]);g.area([[0,0],...soil,[0,r.H]],C.amber,.4);g.area([...soil,...[...all].reverse()],C.blue,.42);g.curve(soil,C.amber,2.4);if(r.zw<r.H)g.curve(all.filter(q=>q[1]>=r.zw),C.blue,2.8);
  if(r.zw<r.H){g.hline(r.zw,C.blue);p.text(456,g.Y(r.zw)+(r.zw<.5?18:-8),`水位 ${fix(r.zw)} m`,{at:'end',size:13});}
  g.g.line(0,g.Y(r.H-r.yBar),999,g.Y(r.H-r.yBar),C.red,1.6,'3 4');
  const tag=p.group({visibility:'hidden'}),bar=tag.line(g.x0,0,g.x0+g.w,0,C.soft,1),said=[0,1].map(()=>tag.text(g.x0+g.w-6,0,'',{at:'end',size:13}));
  return {scene:k.svg,chart:p.svg,legend:[[C.amber,'有效土壓'],[C.blue,'水壓（疊加）'],[C.red,'合力位置','dash']],probe(x,y){
   const inside=x!==null&&x>=g.x0&&x<=g.x0+g.w&&y>=g.y0&&y<=g.y0+g.h;tag.root.setAttribute('visibility',inside?'visible':'hidden');if(!inside)return;
   const z=(y-g.y0)/g.h*r.H,i=Math.max(1,r.profile.findIndex(q=>q.z>=z)),a=r.profile[i-1],b=r.profile[i],f=b.z>a.z?(z-a.z)/(b.z-a.z):0,v=n=>a[n]+(b[n]-a[n])*f,up=y>g.y0+60;
   set(bar,{y1:px(y),y2:px(y)});said[0].textContent=`深度 ${z.toFixed(2)} m`;said[1].textContent=`土壓 ${fix(v('pa'),2)}＋水壓 ${fix(v('u'),2)}＝${fix(v('total'),2)}`;said.forEach((l,j)=>l.setAttribute('y',px(up?y-26+j*18:y+18+j*18)));
  },tick(t){
   const y=Y(r.zw),wave=samples(40,u=>[x0+u*(x1-x0),y+(r.zw>=r.H?0:2.2*Math.sin(u*26+t*2.6))]);
   water.setAttribute('d',r.zw>=r.H?'M0 0':pathOf([...wave,[x1,bot],[x0,bot]])+'Z');surface.setAttribute('d',r.zw>=r.H?'M0 0':pathOf(wave));
   level.setAttribute('y',px(Math.min(bot-34,Math.max(top+20,y-9))));level.textContent=r.zw>=r.H?'無地下水':`▽ 水位 ${fix(r.zw)} m`;
   const m=2.5+2.5*Math.sin(t*1.5);slide.root.setAttribute('transform',`translate(${px(-m*.5)} ${px(m)})`);push.to(x0+34+58+m,yr,x0+4,yr);
  }};
 }
};

const consolidation={
 compute:computeConsolidation,
 limits:v=>{const span=1.2*(v.drain>=2?v.H/2:v.H)**2/v.cv;return {t:[0,span]};},
 tone:r=>r.zone==='late'?'safe':r.zone==='mid'?'info':'warn',
 kpis:r=>[['平均壓密度 U',fix(100*r.U),'%'],['時間因數 Tv',r.Tv.toFixed(3),''],['目前沉陷',fix(r.settled),'cm'],['最終沉陷',fix(r.final),'cm'],['U＝50% 時間',fix(r.t50,2),'年'],['U＝90% 時間',fix(r.t90,2),'年']],
 draw(r){
  const k=board('黏土層排水與沉陷'),x0=34,x1=446,sink=26*r.settled/Math.max(r.final,.01),top=112+sink,bot=272,h=bot-top,Y=z=>top+z/r.H*h;
  k.text(16,26,'排水、水壓與沉陷',{size:15,weight:700});
  k.line(x0-12,112,x1+12,112,C.faint,1.2,'5 5');k.rect(x0,top-22,x1-x0,22,{fill:'#8a7a4e',stroke:earthLine});k.rect(x0,top-38,x1-x0,16,{fill:'#4a5a77',stroke:C.edge});for(let i=0;i<7;i++)k.arrow(C.red,2.2).to(x0+34+i*57,top-62,x0+34+i*57,top-40);
  // Darker blue means more of the load is still carried by water.
  const n=14;for(let i=0;i<n;i++){k.rect(x0,Y(r.H*i/n),x1-x0,h/n+.8,{fill:earth});k.rect(x0,Y(r.H*i/n),x1-x0,h/n+.8,{fill:C.blue,opacity:px(.9*r.at(r.H*(i+.5)/n)/r.q*10)/10});}
  k.rect(x0,top,x1-x0,h,{stroke:C.edge});
  if(r.two){k.rect(x0,bot,x1-x0,18,{fill:'#8a7a4e',stroke:earthLine});k.text((x0+x1)/2,bot+36,'砂層（可排水）',{at:'middle',size:13.5,fill:C.soft});}else{k.rect(x0,bot,x1-x0,18,{fill:'#333f55',stroke:C.line});k.text((x0+x1)/2,bot+36,'不透水層',{at:'middle',size:13.5,fill:C.soft});}
  // Piezometer tubes: height above the marked level is excess pressure.
  [[.25,'¼'],[.5,'½'],[.75,'¾']].forEach(([f],i)=>{const x=x0+92+i*112,y=Y(r.H*f),u=r.at(r.H*f)/r.q,high=54;k.circle(x,y,5,{fill:'#0b1424',stroke:C.ink,width:1.8});k.rect(x+12,y-high/2,13,high,{fill:'#0b1424',stroke:C.ink,width:1.4,r:3});k.rect(x+13.5,y+high/2-1.5-(high-3)*u,10,(high-3)*u,{fill:'#5aa5f0'});k.text(x+32,y+5,`${fix(100*u,0)}%`,{size:13.5});});
  k.text(464,26,`沉陷 ${fix(r.settled)} cm`,{at:'end',size:15,weight:600});
  const drops=[52,82,108,211,323,430].map(x=>({x,g:k.arrow('#7db8f5',2.4)}));

  const p=board('水壓等時線與沉陷歷時'),a=axes(p,{box:[48,40,190,238],x:[0,r.q,'超額水壓（tf/m²）'],y:[0,r.H,'深度（m）'],down:true,nx:2,ny:4}),b=axes(p,{box:[302,40,160,238],x:[0,r.span,'時間（年）'],y:[0,niceMax(r.final),'沉陷（cm）'],down:true,nx:3,ny:4,labelX:266});
  for(const g of r.ghosts)a.curve(g.points.map(q=>[q.u,q.z]),C.faint,1.4,'4 4');const line=r.profile.map(q=>[q.u,q.z]);a.area([[0,0],...line,[0,r.H]],C.blue,.2);a.curve(line,C.blue,2.8);
  b.curve(r.curve,C.faint,1.8,'5 4');b.curve([...r.curve.filter(q=>q.x<r.t),{x:r.t,v:r.settled}],C.amber,2.8);b.hline(r.final,C.faint);
  const dot=p.dot(b.X(r.t),b.Y(r.settled),C.amber,5.5),read=reader(p,b,[{name:'S',color:C.amber,points:r.curve,unit:'cm',d:1}],'t','年',2);
  return {scene:k.svg,chart:p.svg,legend:[[C.blue,'目前水壓'],[C.faint,'其他時刻','dash'],[C.amber,'沉陷']],probe:read,tick(t){
   const flow=Math.max(0,1-r.U);drops.forEach(({x,g},i)=>{const c=(t*.45+i*.29)%1,len=flow<.03?0:8+14*flow,down=r.two&&i%2,y=down?bot-34+c*34:top+34-c*40;g.to(x,y,x,down?y+len:y-len);});dot.pulse(t);
  }};
 }
};

const mohr={
 compute:computeMohr,
 tone:r=>r.zone==='fail'?'danger':r.zone==='near'?'warn':'safe',
 kpis:r=>[['目前軸差應力',fix(r.now.q),'tf/m²'],['破壞軸差應力',fix(r.qf),'tf/m²'],['孔隙水壓 u',fix(r.now.u,2),'tf/m²'],['破壞面剪應力 τ',fix(r.tau,2),'tf/m²'],['破壞面抗剪強度',fix(r.strength,2),'tf/m²'],['破壞面角度',fix(r.angle),'°']],
 draw(r){
  const k=board('三軸試體加載'),cx=150,base=270,press=30*r.load,high=166-press,top=base-high,half=38,fat=half+13*r.load,failed=r.zone==='fail',a=r.angle*Math.PI/180;
  k.text(16,26,'三軸試體',{size:15,weight:700});
  k.rect(48,58,204,226,{fill:waterFill,opacity:.22,r:8});k.rect(48,58,204,226,{stroke:C.edge,width:2,r:8});k.rect(cx-52,base,104,12,{fill:'#4a5a77',stroke:C.edge});
  const side=s=>samples(24,u=>[cx+s*(half+(fat-half)*4*u*(1-u)),base-high*u]),body=[...side(-1),...side(1).reverse()];
  const lower=k.group({}),upper=k.group({});
  if(!failed)k.path(pathOf(body)+'Z',{fill:earth,stroke:earthLine,width:2.2});
  else{
   // Two halves sliding along the plane at 45° + φ/2.
   const mid=base-high/2,dy=half*Math.tan(a),y1=Math.min(base-6,mid+dy),y2=Math.max(top+6,mid-dy),wide=half+7;
   lower.path(pathOf([[cx-wide,base],[cx+wide,base],[cx+wide,y2],[cx-wide,y1]])+'Z',{fill:earth,stroke:earthLine,width:2.2});upper.path(pathOf([[cx-wide,top],[cx+wide,top],[cx+wide,y2],[cx-wide,y1]])+'Z',{fill:'#6d5530',stroke:earthLine,width:2.2});upper.line(cx-wide,y1,cx+wide,y2,C.red,3.4);
  }
  k.rect(cx-52,top-12,104,12,{fill:'#4a5a77',stroke:C.edge});const load=k.arrow(C.red,5),cell=[0,1,2,3,4,5].map(()=>k.arrow(C.blue,2.6));
  const x=278;k.text(x,92,'垂直 σ₁',{size:14,fill:C.soft});k.text(464,92,`${fix(r.now.s1)}`,{at:'end',size:16,weight:700});k.text(x,122,'圍壓 σ₃',{size:14,fill:C.soft});k.text(464,122,`${fix(r.s3)}`,{at:'end',size:16,weight:700});k.text(x,152,'水壓 u',{size:14,fill:C.soft});k.text(464,152,`${fix(r.now.u)}`,{at:'end',size:16,weight:700});
  k.line(x,166,464,166,C.faint,1);k.text(x,190,'有效 σ₁′',{size:14,fill:C.soft});k.text(464,190,`${fix(r.now.high)}`,{at:'end',size:16,weight:700});k.text(x,220,'有效 σ₃′',{size:14,fill:C.soft});k.text(464,220,`${fix(r.now.low)}`,{at:'end',size:16,weight:700});k.text(464,246,'單位 tf/m²',{at:'end',size:13,fill:C.soft});k.text(cx,306,r.A>0?'不排水加載':'排水加載',{at:'middle',size:14,fill:C.soft});

  const box=[52,40,408,244],mx=niceMax(r.maxX),my=mx*box[3]/box[2],p=board('莫爾圓與破壞包絡線'),g=axes(p,{box,x:[0,mx,'正應力 σ（tf/m²）'],y:[0,my,'剪應力 τ（tf/m²）']}),phi=r.phi*Math.PI/180;
  g.curve([[0,r.c],[mx,r.c+mx*Math.tan(phi)]],C.red,2.6);
  const circle=(q,color,w,dash)=>q.radius>0&&g.curve(samples(60,u=>[q.center+q.radius*Math.cos(Math.PI*u),q.radius*Math.sin(Math.PI*u)]),color,w,dash);
  circle(r.fail,C.faint,1.6,'5 4');if(r.A>0)circle({center:(r.now.s1+r.s3)/2,radius:r.now.radius},C.amber,2,'7 4');
  if(r.now.radius>0)g.area(samples(60,u=>[r.now.center+r.now.radius*Math.cos(Math.PI*u),r.now.radius*Math.sin(Math.PI*u)]),C.blue,.16);circle(r.now,C.blue,3);
  if(r.now.radius>0){g.g.line(g.X(r.now.center),g.Y(0),g.X(r.sigma),g.Y(r.tau),C.soft,1.4,'3 3');}
  const dot=p.dot(g.X(r.sigma),g.Y(r.tau),TONE[mohr.tone(r)],5.5);
  const read=reader(p,g,[{name:'強度',color:C.red,points:[{x:0,v:r.c},{x:mx,v:r.c+mx*Math.tan(phi)}],unit:'tf/m²'}],'σ','tf/m²',1);
  return {scene:k.svg,chart:p.svg,legend:[[C.red,'破壞包絡線'],[C.blue,'有效應力圓'],...(r.A>0?[[C.amber,'總應力圓','dash']]:[]),[C.faint,'破壞時的圓','dash']],probe:read,tick(t){
   const b=2.5*Math.sin(t*2.4),len=16+26*r.load;load.to(cx,top-16-len+b*.4,cx,top-14);
   cell.forEach((c,i)=>{const s=i%2?1:-1,y=base-28-(i>>1)*(high-46)/2;c.to(cx+s*(90+b),y,cx+s*(fat+8+b),y);});
   if(failed){const m=5+3*Math.sin(t*1.6-Math.PI/2);upper.root.setAttribute('transform',`translate(${px(-m*Math.cos(a))} ${px(m*Math.sin(a))})`);}dot.pulse(t);
  }};
 }
};
export default {'soil-rankine':rankine,'soil-consol':consolidation,'soil-mohr':mohr};
