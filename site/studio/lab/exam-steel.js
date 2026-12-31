// Steel structures: experiments built around past-paper topics.
import {C,board,axes,reader,samples,fix,niceMax,px,set,pathOf} from './stage.js?v=0.73.0';
import {num,clamp,ease,bisect,title,right,clampWall} from './parts.js?v=0.73.0';
import {STEEL_SECTIONS,computeSteelLtb} from '../mechanics-models.js?v=0.73.0';

const E=2040,range=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n)),DEPTH={H400x200:40,H500x200:50,H600x300:60};
const sectionOf=k=>{const key=STEEL_SECTIONS[k]?k:'H400x200',s=STEEL_SECTIONS[key],Ix=s.Sx*DEPTH[key]/2;return {...s,key,depth:DEPTH[key],Ix,rx:Math.sqrt(Ix/s.A)};};
const columnStress=(slender,Fy)=>{const l=slender/Math.PI*Math.sqrt(Fy/E);return l<=1.5?Fy*Math.exp(-.419*l*l):.877*Fy/(l*l);};

// Beam under one point load, loaded until hinges turn it into a mechanism.
// End moments are positive when they pull the top face.
export function computePlasticBeam(p={}){
 const sec=sectionOf(p.section),Fy=num(p.Fy,2.5),L=num(p.L,8),ratio=num(p.ratio,.35),propped=num(p.ends,2)<2,a=ratio*L,b=L-a,Mp=sec.Zx*Fy/100,My=sec.Sx*Fy/100,EI=E*sec.Ix/1e4;
 function moments(P,H){
  const M0=P*a*b/L;let MA=P*a*b*b/L**2,MB=P*a*a*b/L**2;if(propped){MB=0;MA=P*a*b*(L+b)/(2*L*L);}
  if(H.has('A')){MA=Mp;if(!propped&&!H.has('B'))MB=P*a*b*(L+a)/(2*L*L)-Mp/2;}
  if(H.has('B')){MB=Mp;if(!H.has('A'))MA=P*a*b*(L+b)/(2*L*L)-Mp/2;}
  if(H.has('C')){if(!H.has('A'))MA=(M0-Mp-(H.has('B')?Mp*a/L:0))*L/b;else if(!propped&&!H.has('B'))MB=(M0-Mp-Mp*b/L)*L/a;}
  return {MA,MB,MC:M0-MA*b/L-MB*a/L};
 }
 const drop=(P,H,m)=>!H.has('C')?(P*a*a*b*b/(3*L)-m.MA*a*b*(L+b)/(6*L)-m.MB*a*b*(L+a)/(6*L))/EI:H.has('A')?(-Mp*b*b/2+(m.MB+Mp)*b*b/3)/EI:(-Mp*a*a/2+(m.MA+Mp)*a*a/3)/EI;
 const events=[],H=new Set();
 while(events.length<(propped?2:3)){
  const u=moments(0,H),v=moments(1,H);let next=null;
  for(const n of propped?['A','C']:['A','B','C'])if(!H.has(n)){const k=v['M'+n]-u['M'+n],P=(Mp-u['M'+n])/k;if(k>0&&(!next||P<next.P-1e-9))next={n,P};}
  const m=moments(next.P,H);events.push({...next,d:drop(next.P,H,m),...m});H.add(next.n);
 }
 const Pu=events.at(-1).P,P=Math.min(num(p.P,20),Pu),on=events.filter(e=>P>=e.P-1e-7),hinges=new Set(on.map(e=>e.n)),failed=on.length===events.length,m=failed?events.at(-1):moments(P,hinges),delta=failed?events.at(-1).d:drop(P,hinges,m);
 const zone=failed?'fail':on.length?'partial':'elastic',name={A:'左固定端',B:'右固定端',C:'載重點'};
 return {sec,Fy,L,ratio,a,b,propped,Mp,My,shape:Mp/My,EI,P,Pu,first:events[0].P,events,on,hinges,failed,MA:m.MA,MB:m.MB,MC:m.MC,delta,zone,path:[{x:0,v:0},...events.map(e=>({x:1000*e.d,v:e.P}))],
  zoneLabel:{elastic:'彈性：還沒有塑性鉸',partial:`已有 ${on.length} 個塑性鉸，彎矩重新分配`,fail:'形成機構：崩塌'}[zone],
  modeNote:zone==='elastic'?`最大彎矩 ${fix(Math.max(m.MA,m.MB,m.MC))} tf·m，還小於 Mp＝${fix(Mp)}。載重到 ${fix(events[0].P)} tf 時，${name[events[0].n]}先形成塑性鉸。`
   :zone==='partial'?`${on.map(e=>name[e.n]).join('、')}已達 Mp，不能再增加彎矩，多出來的載重由其他斷面承擔。還能從 ${fix(on.at(-1).P)} tf 加到 ${fix(Pu)} tf。`
   :`${propped?'兩':'三'}個塑性鉸讓梁變成機構。虛功法：Pu·δ＝ΣMp·θ，Pu＝${fix(Pu)} tf，是第一個塑性鉸載重的 ${fix(Pu/events[0].P,2)} 倍。`};
}
const plastic={
 compute:computePlasticBeam,
 limits:v=>({P:[0,computePlasticBeam({...v,P:0}).Pu]}),
 tone:r=>r.zone==='fail'?'danger':r.zone==='partial'?'warn':'info',
 kpis:r=>[['塑性彎矩 Mp',fix(r.Mp),'tf·m'],['左端彎矩',fix(r.MA),'tf·m'],['載重點彎矩',fix(r.MC),'tf·m'],['右端彎矩',fix(r.MB),'tf·m'],['第一個塑性鉸 P₁',fix(r.first),'tf'],['崩塌載重 Pu',fix(r.Pu),'tf']],
 draw(r){
  const k=board('加載中的梁、塑性鉸與彎矩圖'),x0=58,X=x=>x0+x/r.L*364,y=106,s=30/Math.max(r.events.at(-1).d,1e-6),base=236,m=58/r.Mp;
  title(k,'變形與塑性鉸');right(k,`P ${fix(r.P)} tf`);clampWall(k,x0,y,56);if(r.propped)k.pin(X(r.L),y+4,{roller:true});else{k.line(X(r.L),y-28,X(r.L),y+28,C.edge,3);for(let i=0;i<6;i++)k.line(X(r.L)+1,y-21+i*9,X(r.L)+9,y-28+i*9,C.line,1.2);}
  k.line(x0,y,X(r.L),y,C.faint,1.2,'5 5');const beam=k.glow('M0 0',C.blue,6),load=k.arrow(C.red,5),marks=['A','C','B'].filter(n=>r.hinges.has(n)).map(n=>[n,k.circle(0,0,8,{fill:C.back,stroke:C.amber,width:3.4})]);
  const seg=(u,l,M1,M2)=>-(M1*u*(l-u)*(2*l-u)+M2*u*(l-u)*(l+u))/(6*r.EI*l),shape=x=>x<=r.a?r.delta*x/r.a+seg(x,r.a,r.MA,-r.MC):r.delta*(r.L-x)/r.b+seg(x-r.a,r.b,-r.MC,r.MB);
  k.text(16,160,'彎矩圖（畫在受拉側）',{size:13.5,fill:C.soft});k.line(x0,base,X(r.L),base,C.line,1.5);for(const v of [-1,1])k.line(x0,base+v*r.Mp*m,X(r.L),base+v*r.Mp*m,C.amber,1.3,'5 4');k.text(X(r.L)+6,base-r.Mp*m+5,'Mp',{size:13});k.text(X(r.L)+6,base+r.Mp*m+5,'Mp',{size:13});
  const pts=[[x0,base-m*r.MA],[X(r.a),base+m*r.MC],[X(r.L),base-m*r.MB]];k.path(pathOf([[x0,base],...pts,[X(r.L),base]])+'Z',{fill:C.teal,opacity:.35});k.path(pts,{stroke:C.teal,width:2.6});
  for(const [n,x,v] of [['A',x0,-r.MA],['C',X(r.a),r.MC],['B',X(r.L),-r.MB]])if(r.hinges.has(n))k.circle(x,base+m*v,5.5,{fill:C.amber});
  const p=board('載重與變位'),dmax=niceMax(r.path.at(-1).x*1.25),top=niceMax(r.Pu*1.12),g=axes(p,{x:[0,dmax,'載重點變位 δ（mm）'],y:[0,top,'載重 P（tf）']});
  g.g.line(g.X(0),g.Y(0),g.X(r.path[1].x*r.Pu*1.1/r.first),g.Y(r.Pu*1.1),C.faint,1.8,'6 5');g.hline(r.Pu,C.red);g.curve([...r.path,{x:dmax,v:r.Pu}],C.blue);
  r.events.forEach((e,i)=>{p.circle(g.X(1000*e.d),g.Y(e.P),5,{fill:C.back,stroke:C.amber,width:2.6});if(i===0||e.P-r.events[i-1].P>.07*top)p.text(g.X(1000*e.d)+(i===r.events.length-1?-4:11),g.Y(e.P)+(i===r.events.length-1?-11:17),`${['左端','右端','載重點'][['A','B','C'].indexOf(e.n)]} ${fix(e.P)}`,{size:13,at:i===r.events.length-1?'end':'start'});});
  const dot=p.dot(g.X(1000*r.delta),g.Y(r.P),C.blue,5.5);
  return {scene:k.svg,chart:p.svg,legend:[[C.blue,'彈塑性'],[C.faint,'假設永遠彈性','dash'],[C.red,'崩塌載重','dash'],[C.amber,'形成塑性鉸','ring']],probe:reader(p,g,[{name:'P',color:C.blue,points:[...r.path,{x:dmax,v:r.Pu}],unit:'tf',d:1}],'δ','mm',1),tick(t){
   const extra=r.failed?26*ease((t%4)/2.6):0,at=x=>y+s*shape(x)+extra*(x<=r.a?x/r.a:(r.L-x)/r.b);beam.d([...samples(24,u=>[X(u*r.a),at(u*r.a)]),...samples(24,u=>[X(r.a+u*r.b),at(r.a+u*r.b)])]);
   const c=at(r.a);load.to(X(r.a),c-16-38*r.P/r.Pu,X(r.a),c-7);for(const [n,e] of marks){const x=n==='A'?0:n==='B'?r.L:r.a;set(e,{cx:px(X(x)),cy:px(at(x))});}dot.pulse(t);
  }};
 }
};

// Beam-column: axial force, second-order moment and the interaction formula.
export const MOMENT_SHAPES={1:'均勻彎矩或橫向載重',.6:'只有一端彎矩',.2:'兩端反向彎矩'};
export function computeBeamColumn(p={}){
 const sec=sectionOf(p.section),Fy=num(p.Fy,3.5),L=num(p.L,6),Ly=Math.min(num(p.Ly,3),L),M0=num(p.M0,20),Cm=num(p.Cm,1),sx=100*L/sec.rx,sy=100*Ly/sec.ry,slender=Math.max(sx,sy),phiPn=.85*sec.A*columnStress(slender,Fy),Pe=Math.PI**2*E*sec.Ix/(100*L)**2,phiMn=.9*computeSteelLtb({section:sec.key,Fy,Cb:1,Lb:100*Ly}).current.Mn;
 const boost=P=>Math.max(1,Cm/(1-P/Pe)),use=(P,M)=>P/phiPn>=.2?P/phiPn+8/9*M/phiMn:P/(2*phiPn)+M/phiMn,Pu=Math.min(num(p.Pu,100),1.05*phiPn),B1=boost(Pu),Mu=B1*M0,ratio=use(Pu,Mu),flat=use(Pu,M0);
 const f=P=>use(P,boost(P)*M0)-1,Pmax=f(0)>=0?0:bisect(f,0,phiPn),zone=ratio>1?'over':ratio>.9?'near':Pu/phiPn>=.2?'axial':'bending';
 return {sec,Fy,L,Ly,M0,Cm,sx,sy,slender,weak:sy>sx,phiPn,Pe,phiMn,Pu,B1,Mu,ratio,flat,Pmax,zone,edge:[{x:0,v:phiPn},{x:.9*phiMn,v:.2*phiPn},{x:phiMn,v:0}],path:range(60,t=>{const P=1.05*phiPn*t;return {x:boost(P)*M0,v:P};}),
  zoneLabel:{over:'超出互制線：強度不足',near:'接近互制線',axial:'軸力比 ≥ 0.2：用 8/9 那一式',bending:'軸力比 ＜ 0.2：以彎矩為主'}[zone],
  modeNote:`軸力讓彎曲的柱再多彎，彎矩放大 B₁＝${fix(B1,3)}，Mu＝${fix(Mu)} tf·m。互制值 ${fix(ratio,3)}；如果忘記放大，只會算出 ${fix(flat,3)}。軸向強度由${sy>sx?'弱軸':'強軸'} KL／r＝${fix(slender,0)} 控制。`};
}
const beamColumn={
 compute:computeBeamColumn,
 limits:v=>({Pu:[0,1.05*computeBeamColumn(v).phiPn],Ly:[1,v.L]}),
 tone:r=>({over:'danger',near:'warn',axial:'info',bending:'safe'})[r.zone],
 kpis:r=>[['φcPn',fix(r.phiPn),'tf'],['φbMn',fix(r.phiMn),'tf·m'],['挫屈載重 Pe1',fix(r.Pe,0),'tf'],['放大係數 B₁',fix(r.B1,3),''],['互制值',fix(r.ratio,3),''],['最大可用 Pu',fix(r.Pmax),'tf']],
 draw(r){
  const k=board('壓彎構材的側移與彎矩放大'),x=120,top=70,bot=276,h=bot-top,scale=34*clamp(r.M0/40,.25,1),mode=r.Cm===1?u=>4*u*(1-u):r.Cm===.6?u=>2.6*u*(1-u)*(2-u)*.97:u=>7*u*(1-u)*(1-2*u)*1.1;
  title(k,'壓彎構材');right(k,`互制值 ${fix(r.ratio,3)}`);k.ground(x,bot+4,54);k.pin(x,bot-10);k.rect(x-22,top-12,44,8,{fill:C.edge});
  k.line(x,top,x,bot-12,C.faint,1.2,'5 5');const first=k.path('M0 0',{stroke:C.amber,width:2,dash:'6 5'}),column=k.glow('M0 0',C.blue,6),load=k.arrow(C.red,5.4);k.text(x+30,48,`Pu ${fix(r.Pu)} tf`,{weight:600});
  for(let i=1;i<Math.round(r.L/r.Ly)&&r.L/r.Ly>1.01;i++){const y=bot-12-(h-12)*i*r.Ly/r.L;if(y>top+8){k.line(x-58,y,x-40,y,C.edge,2);k.circle(x-38,y,3.5,{fill:C.edge});}}if(r.L/r.Ly>1.01)k.text(12,bot+34,'左側圓點：弱軸側撐',{size:13,fill:C.soft});
  const bx=262,bw=196,bar=(y,name,v,color,note)=>{k.text(bx,y-9,name,{size:13.5,fill:C.soft});k.text(bx+bw,y-9,note,{at:'end',size:14.5,weight:700});k.rect(bx,y,bw,13,{fill:C.grid,r:6});k.rect(bx,y,bw*Math.min(1,v),13,{fill:color,r:6});};
  bar(92,'軸力比 Pu／φcPn',r.Pu/r.phiPn,C.blue,fix(r.Pu/r.phiPn,3));bar(146,'彎矩比 Mu／φbMn',r.Mu/r.phiMn,C.teal,fix(r.Mu/r.phiMn,3));bar(200,'彎矩放大 B₁',(r.B1-1)/1,C.amber,fix(r.B1,3));
  k.text(bx,250,r.Pu/r.phiPn>=.2?'軸力比 ≥ 0.2':'軸力比 ＜ 0.2',{weight:600});k.text(bx,276,r.Pu/r.phiPn>=.2?'P 比＋(8/9)×M 比':'P 比÷2＋M 比',{size:14,fill:C.soft});
  const p=board('軸力與彎矩互制圖'),xm=niceMax(Math.max(r.phiMn*1.1,Math.min(r.Mu*1.05,r.phiMn*1.5))),ym=niceMax(r.phiPn*1.08),g=axes(p,{x:[0,xm,'彎矩 M（tf·m）'],y:[0,ym,'軸力 P（tf）']});
  g.area([{x:0,v:0},...r.edge],C.teal,.16);g.curve(r.edge,C.teal);g.hline(.2*r.phiPn,C.faint);g.g.line(g.X(r.M0),g.Y(0),g.X(r.M0),g.y0,C.amber,1.8,'6 5');g.curve(r.path,C.blue,2.4);
  const dot=p.dot(Math.min(g.x0+g.w,g.X(r.Mu)),g.Y(r.Pu),r.ratio>1?C.red:C.blue,5.5),at=v=>r.edge.reduce((q,e,i)=>i&&v<=r.edge[i-1].v&&v>=e.v?e.x+(r.edge[i-1].x-e.x)*(v-e.v)/(r.edge[i-1].v-e.v):q,0);
  const line=samples(60,u=>{const M=r.phiMn*u;return {x:M,v:M<=.9*r.phiMn?r.phiPn*(1-8/9*u):2*r.phiPn*(1-u)};});
  return {scene:k.svg,chart:p.svg,legend:[[C.teal,'互制線'],[C.blue,'放大後的 (Mu, Pu)'],[C.amber,'沒有放大的彎矩','dash'],[C.faint,'軸力比 0.2','dash']],probe:reader(p,g,[{name:'可用 P',color:C.teal,points:line,unit:'tf',d:1}],'M','tf·m',1),tick(t){
   const w=.85+.15*Math.sin(t*2),pts=c=>samples(30,u=>[x+scale*c*w*mode(u),bot-12-(h-12)*u]);first.setAttribute('d',pathOf(pts(1)));column.d(pts(Math.min(2.1,r.B1)));load.to(x,24,x,top-14);dot.pulse(t);
  }};
 }
};

// Bolted tension plate, two lines of M20 bolts: gross yielding, net fracture and block shear.
export const PLATE_STEELS={A36:[2.5,4.1,'SS400（Fy 2.5、Fu 4.1）'],A572:[3.5,4.6,'A572 Gr.50（Fy 3.5、Fu 4.6）']};
export function computeBlockShear(p={}){
 const s=num(p.s,6),n=Math.round(num(p.n,3)),g=num(p.g,7),e1=num(p.e1,4),e2=num(p.e2,4),t=num(p.t,1.2),[Fy,Fu]=PLATE_STEELS[p.steel]??PLATE_STEELS.A36,dh=2.3;
 function at(s){
  const Lv=e1+(n-1)*s,W=g+2*e2,block=(planes,width,holes)=>{
   const Agv=planes*Lv*t,Anv=planes*(Lv-(n-.5)*dh)*t,Agt=width*t,Ant=(width-holes*dh)*t,tension=Fu*Ant>=.6*Fu*Anv,raw=tension?.6*Fy*Agv+Fu*Ant:.6*Fu*Anv+Fy*Agt,cap=.6*Fu*Anv+Fu*Ant;
   return {Agv,Anv,Agt,Ant,tension,capped:raw>cap,R:.75*Math.min(raw,cap)};
  };
  return {Lv,W,yield:.9*Fy*W*t,net:.75*Fu*(W-2*dh)*t,inner:block(2,g,1),outer:block(2,2*e2,1),side:block(1,g+e2,1.5)};
 }
 const now=at(s),paths=['inner','outer','side'],worst=paths.reduce((m,k)=>now[k].R<now[m].R?k:m),block=now[worst],T=Math.min(now.yield,now.net,block.R),zone=T===block.R?'block':T===now.net?'net':'yield',grid=range(60,u=>4.5+5.5*u);
 return {s,n,g,e1,e2,t,Fy,Fu,dh,...now,worst,block,T,zone,curves:{yield:grid.map(x=>({x,v:at(x).yield})),net:grid.map(x=>({x,v:at(x).net})),block:grid.map(x=>{const a=at(x);return {x,v:Math.min(...paths.map(k=>a[k].R))};})},
  zoneLabel:{block:'塊狀剪斷控制',net:'淨斷面拉斷控制',yield:'全斷面降伏控制：有預警'}[zone],
  modeNote:`塊狀剪斷最弱的路徑是${{inner:'兩排螺栓之間整塊拉出',outer:'兩側外緣一起撕開',side:'單排剪斷、另一側拉到邊緣'}[worst]}。${block.tension?'拉力斷裂比剪力斷裂大，所以用「剪力降伏＋拉力斷裂」':'剪力斷裂比拉力斷裂大，所以用「剪力斷裂＋拉力降伏」'}${block.capped?'，並受上限「兩者都斷裂」控制':''}，設計強度 ${fix(block.R)} tf。`};
}
const blockShear={
 compute:computeBlockShear,
 tone:r=>r.zone==='yield'?'safe':r.zone==='net'?'warn':'danger',
 kpis:r=>[['全斷面降伏',fix(r.yield),'tf'],['淨斷面拉斷',fix(r.net),'tf'],['塊狀剪斷',fix(r.block.R),'tf'],['設計拉力 φTn',fix(r.T),'tf'],['剪力淨面積 Anv',fix(r.block.Anv),'cm²'],['拉力淨面積 Ant',fix(r.block.Ant),'cm²']],
 draw(r){
  const k=board('螺栓接合板的塊狀剪斷路徑'),len=r.Lv+7,s=Math.min(300/len,188/r.W),x0=52,y0=166-r.W*s/2,X=v=>x0+v*s,Y=v=>y0+v*s,cols=Array.from({length:r.n},(_,i)=>r.e1+i*r.s),rows=[r.e2,r.e2+r.g],xe=cols.at(-1),path=r.worst;
  title(k,'最弱的撕裂路徑');right(k,`φTn ${fix(r.T)} tf`);
  // The plate is pulled to the left; the bolts hold the block at its right end.
  const parts={inner:[[rows[0],rows[1]]],outer:[[0,rows[0]],[rows[1],r.W]],side:[[rows[0],r.W]]}[path],plate=k.group({}),block=k.group({}),flip=v=>X(len-v);
  plate.rect(X(0),Y(0),len*s,r.W*s,{fill:C.body,stroke:C.edge,width:2});
  for(const [a,b] of parts){plate.rect(flip(xe),Y(a),xe*s,(b-a)*s,{fill:C.back});block.rect(flip(xe),Y(a),xe*s,(b-a)*s,{fill:path==='inner'?C.red:C.red,opacity:.5});}
  for(const [a,b] of parts){for(const y of [a,b])if(rows.includes(y))block.line(flip(xe),Y(y),flip(0),Y(y),C.amber,3.4);block.line(flip(xe),Y(a),flip(xe),Y(b),C.blue,4);}
  for(const c of cols)for(const y of rows)k.circle(flip(c),Y(y),Math.max(4,1.15*s),{fill:C.back,stroke:C.edge,width:2.2});
  const pull=k.arrow(C.red,5.4);k.text(X(len)+23,171,'端部',{size:13,fill:C.soft});k.line(flip(cols[0]),Y(r.W)+14,flip(cols[1]),Y(r.W)+14,C.line,1.4);k.text((flip(cols[0])+flip(cols[1]))/2,Y(r.W)+32,`s ${fix(r.s)}`,{at:'middle',size:13.5});
  k.rect(20,304,14,4,{fill:C.amber});k.text(40,311,'剪力面',{size:13.5,fill:C.soft});k.rect(116,304,14,4,{fill:C.blue});k.text(136,311,'拉力面',{size:13.5,fill:C.soft});k.text(464,311,r.block.tension?'0.6Fy·Agv＋Fu·Ant':'0.6Fu·Anv＋Fy·Agt',{at:'end',size:13.5});
  const p=board('孔距與三種設計強度'),c=r.curves,top=niceMax(Math.max(...c.yield.concat(c.net,c.block).map(q=>q.v))*1.06),g=axes(p,{x:[4.5,10,'螺栓孔距 s（cm）'],y:[0,top,'設計拉力（tf）'],nx:6}),col={yield:C.teal,net:C.amber,block:C.red};
  for(const n in col)g.curve(c[n],col[n]);const dot=p.dot(g.X(r.s),g.Y(r.T),{yield:C.teal,net:C.amber,block:C.red}[r.zone],6);
  return {scene:k.svg,chart:p.svg,legend:[[C.teal,'全斷面降伏'],[C.amber,'淨斷面拉斷'],[C.red,'塊狀剪斷']],probe:reader(p,g,[{name:'降伏',color:C.teal,points:c.yield,unit:'tf',d:1},{name:'拉斷',color:C.amber,points:c.net,unit:'tf',d:1},{name:'塊狀',color:C.red,points:c.block,unit:'tf',d:1}],'s','cm',1),tick(t){
   const u=ease((t%4)/2)*(t%4<3?1:1-ease((t%4)-3)),m=r.zone==='block'?15*u:3*u;block.root.setAttribute('transform',`translate(${px(m)} 0)`);pull.to(X(0)-6,166,X(0)-34-6*u,166);dot.pulse(t);
  }};
 }
};

// Effective length of a frame column from the end restraint ratios.
export function effectiveLength(GA,GB,sway){
 const f=sway?t=>(GA*GB*t*t-36)*Math.sin(t)-6*(GA+GB)*t*Math.cos(t):t=>GA*GB/4*t*t*Math.sin(t)+(GA+GB)/2*(Math.sin(t)-t*Math.cos(t))+4*Math.sin(t/2)**2/t-Math.sin(t);
 const lo=sway?.02:Math.PI*1.0001,hi=sway?Math.PI*.99999:2*Math.PI*.9999,n=400;
 for(let i=1,a=lo,fa=f(lo);i<=n;i++){const b=lo+(hi-lo)*i/n,fb=f(b);if(fa*fb<=0)return Math.PI/bisect(f,a,b);a=b;fa=fb;}
 return sway?1:.5;
}
export function computeFrameColumn(p={}){
 const beta=num(p.beta,1),beams=Math.round(num(p.beams,1)),fixed=num(p.base,0)>=1,sway=num(p.sway,1)>=1,L=num(p.L,5),sec=sectionOf('H400x200'),Fy=2.5,GA=1/(beams*beta),GB=fixed?1:10,Kof=(b,sw)=>effectiveLength(1/(beams*b),GB,sw);
 const K=effectiveLength(GA,GB,sway),approx=sway?Math.sqrt((1.6*GA*GB+4*(GA+GB)+7.5)/(GA+GB+7.5)):null,slender=100*K*L/sec.rx,phiPn=.85*sec.A*columnStress(slender,Fy),other=effectiveLength(GA,GB,!sway),zone=!sway?'braced':K>2.5?'soft':K>1.5?'sway':'stiff';
 return {beta,beams,fixed,sway,L,sec,Fy,GA,GB,K,approx,slender,phiPn,other,zone,free:range(60,t=>({x:.1+3.9*t,v:Kof(.1+3.9*t,true)})),held:range(60,t=>({x:.1+3.9*t,v:Kof(.1+3.9*t,false)})),
  zoneLabel:{braced:'無側移：K 不超過 1',soft:'可側移且梁很軟：K 很大',sway:'可側移：K 大於 1',stiff:'可側移，梁與柱底束制都強'}[zone],
  modeNote:`柱頂 GA＝${fix(GA,2)}，柱底 GB＝${fix(GB,0)}（${fixed?'固接':'鉸接'}的慣用值），K＝${fix(K,2)}，有效長度 ${fix(K*L,2)} m。${sway?`加上斜撐或剪力牆擋住側移，K 會降到 ${fix(other,2)}。`:`拿掉斜撐，K 會升到 ${fix(other,2)}。`}`};
}
const frameColumn={
 compute:computeFrameColumn,
 tone:r=>({braced:'safe',stiff:'safe',sway:'info',soft:'warn'})[r.zone],
 kpis:r=>[['有效長度係數 K',fix(r.K,3),''],['近似公式 K',r.approx===null?'不適用':fix(r.approx,3),''],['柱頂 GA',fix(r.GA,2),''],['柱底 GB',fix(r.GB,0),''],['細長比 KL／r',fix(r.slender),''],['φcPn',fix(r.phiPn),'tf']],
 draw(r){
  const k=board('構架柱的挫屈形狀與有效長度'),top=96,bot=262,h=bot-top,spans=r.beams===2?[96,234,372]:[134,332],main=r.beams===2?1:0,t0=Math.PI/r.K,Bs=r.sway?-6/(r.GB*t0):-2*(t0-Math.sin(t0))/(r.GB*t0*t0+2*(1-Math.cos(t0))),Cs=r.sway?0:Bs*(1-Math.cos(t0))-Math.sin(t0),raw=u=>Math.sin(t0*u)+Bs*(Math.cos(t0*u)-1)+Cs*u;
  const peak=Math.max(...samples(40,u=>Math.abs(raw(u)))),y=u=>raw(u)/peak,slope=u=>(t0*Math.cos(t0*u)-Bs*t0*Math.sin(t0*u)+Cs)/peak,amp=r.sway?40:26;
  title(k,r.sway?'可側移構架的挫屈':'有斜撐構架的挫屈');right(k,`K ${fix(r.K,2)}`);
  for(const x of spans){if(r.fixed)k.ground(x,bot,40);else k.pin(x,bot);k.line(x,top,x,bot,C.faint,1.2,'5 5');}if(!r.sway){k.line(spans.at(-1)+40,top,spans.at(-1)+16,top,C.edge,2.4);k.pin(spans.at(-1)+45,top-8);}
  const cols=spans.map((x,i)=>i===main?k.glow('M0 0',C.blue,6):k.path('M0 0',{stroke:C.edge,width:5})),beams=spans.slice(1).map(()=>k.path('M0 0',{stroke:C.teal,width:2+2.6*Math.sqrt(r.beta)})),loads=spans.map(()=>k.arrow(C.red,4.4));
  k.text(16,302,`有效長度 KL ${fix(r.K*r.L,2)} m`,{weight:600});k.text(16,322,`實際長度 L ${fix(r.L,1)} m`,{size:13.5,fill:C.soft});const x1=236,full=214,scale=full/Math.max(4,r.K);k.rect(x1,292,r.K*scale,11,{fill:C.amber,r:5});k.rect(x1,312,scale,11,{fill:C.edge,r:5});
  const p=board('梁柱勁度比與有效長度係數'),g=axes(p,{x:[0,4,'梁線勁度／柱線勁度'],y:[0,5,'有效長度係數 K'],nx:8,ny:5});g.hline(1,C.line);g.curve(r.free,C.amber,r.sway?2.8:1.8);g.curve(r.held,C.teal,r.sway?1.8:2.8);
  const dot=p.dot(g.X(r.beta),Math.max(g.y0,g.Y(r.K)),r.sway?C.amber:C.teal,5.5);
  return {scene:k.svg,chart:p.svg,legend:[[C.amber,'可側移'],[C.teal,'無側移']],probe:reader(p,g,[{name:'可側移',color:C.amber,points:r.free,unit:'',d:2},{name:'無側移',color:C.teal,points:r.held,unit:'',d:2}],'梁／柱','',2),tick(t){
   const w=Math.sin(t*1.5),d=v=>amp*w*v,tip=y(1),rot=-slope(1)*amp/h;
   cols.forEach((c,i)=>{const pts=samples(26,u=>[spans[i]+d(y(u)),bot-h*u]);i===main?c.d(pts):c.setAttribute('d',pathOf(pts));});
   // The joint turns with the column, so the beams bend with the same end slope.
   beams.forEach((b,i)=>{const l=spans[i+1]-spans[i],a=-rot*w*l;b.setAttribute('d',pathOf(samples(20,u=>[spans[i]+l*u+d(tip),top+a*(u*(1-u)**2+(r.sway?1:-1)*(u**3-u*u))])));});
   loads.forEach((a,i)=>a.to(spans[i]+d(tip),top-48,spans[i]+d(tip),top-6));dot.pulse(t);
  }};
 }
};

// Eccentric fillet weld group, elastic vector method on lines of unit throat.
export const WELD_SHAPES={C:'三邊銲',H:'上下兩邊',V:'左右兩邊'};
export function computeWeldGroup(p={}){
 const P=num(p.P,12),ex=num(p.ex,15),b=num(p.b,10),d=num(p.d,20),a=num(p.a,8)/10,layout=WELD_SHAPES[p.layout]?p.layout:'C',Fexx=4.9,cap=.75*.6*Fexx*.707*a;
 function at(ex,layout){
  const lines=[...(layout!=='V'?[[0,d/2,b,d/2],[0,-d/2,b,-d/2]]:[]),...(layout!=='H'?[[0,-d/2,0,d/2]]:[]),...(layout==='V'?[[b,-d/2,b,d/2]]:[])],len=([x1,y1,x2,y2])=>Math.hypot(x2-x1,y2-y1),Lw=lines.reduce((s,l)=>s+len(l),0),xb=lines.reduce((s,l)=>s+len(l)*(l[0]+l[2])/2,0)/Lw;
  let Ip=0;for(const l of lines){const n=len(l),mx=(l[0]+l[2])/2-xb,my=(l[1]+l[3])/2;Ip+=n**3/12+n*(mx*mx+my*my);}
  const e=ex+b-xb,T=P*e,force=(x,y)=>{const fx=T*y/Ip,fy=P/Lw+T*(x-xb)/Ip;return {x,y,fx,fy,f:Math.hypot(fx,fy)};},ends=lines.flatMap(l=>[force(l[0],l[1]),force(l[2],l[3])]),worst=ends.reduce((m,q)=>q.f>m.f+1e-9?q:m);
  return {lines,Lw,xb,Ip,e,T,direct:P/Lw,force,ends,worst};
 }
 const now=at(ex,layout),need=10*now.worst.f/(.75*.6*Fexx*.707),ratio=now.worst.f/cap,zone=ratio>1?'over':ratio>.85?'near':'ok',sweep=n=>range(50,t=>({x:40*t,v:at(40*t,n).worst.f}));
 return {P,ex,b,d,a,layout,Fexx,cap,...now,need,ratio,zone,curves:{C:sweep('C'),H:sweep('H'),V:sweep('V')},
  zoneLabel:{over:'銲道強度不足',near:'接近銲道強度',ok:'銲道強度足夠'}[zone],
  modeNote:`先找銲道群形心，載重搬到形心後多一個扭矩 T＝P·e＝${fix(P,0)}×${fix(now.e)}＝${fix(now.T)} tf·cm。直接剪力每公分 ${fix(now.direct,3)} tf，離形心最遠的端點合成後 ${fix(now.worst.f,3)} tf／cm，需要銲腳 ${fix(need)} mm。`};
}
const weld={
 compute:computeWeldGroup,
 tone:r=>({over:'danger',near:'warn',ok:'safe'})[r.zone],
 kpis:r=>[['最大單位力',fix(r.worst.f,3),'tf/cm'],['設計強度',fix(r.cap,3),'tf/cm'],['需要的銲腳',fix(r.need),'mm'],['形心位置 x̄',fix(r.xb,2),'cm'],['極慣性矩 Ip',fix(r.Ip,0),'cm³'],['有效偏心 e',fix(r.e),'cm']],
 draw(r){
  const k=board('偏心托架的銲道群受力'),s=Math.min(166/r.d,300/(r.b+Math.max(r.ex,6)+4)),x0=70,y0=176,X=x=>x0+x*s,Y=y=>y0-y*s;
  title(k,`${WELD_SHAPES[r.layout]}的受力`);right(k,`${fix(r.worst.f,3)} tf/cm`);k.rect(24,48,X(r.b)-24,250,{fill:'#182c4b',stroke:C.faint});
  const plate=k.group({}),pw=(r.b+r.ex+3)*s;plate.path(pathOf([[X(0),Y(r.d/2)],[X(0)+pw,Y(r.d/2)],[X(0)+pw,Y(r.d/2)+Math.min(40,r.d*s*.4)],[X(r.b)+8,Y(-r.d/2)],[X(0),Y(-r.d/2)]])+'Z',{fill:C.body,stroke:C.edge,width:1.8});
  for(const l of r.lines)k.line(X(l[0]),Y(l[1]),X(l[2]),Y(l[3]),C.amber,5);
  const f=46/Math.max(r.worst.f,.2),marks=r.ends.filter((q,i)=>r.ends.findIndex(o=>o.x===q.x&&o.y===q.y)===i).map(q=>[k.arrow(q.f>.999*r.worst.f?C.red:C.blue,q.f>.999*r.worst.f?4:2.8),q]);
  k.circle(X(r.xb),Y(0),4.5,{fill:C.teal,stroke:C.ink});k.text(X(r.xb)+9,Y(0)+22,'形心',{size:13});const px0=X(r.b+r.ex),load=k.arrow(C.red,5.4);k.text(px0+10,58,`P ${fix(r.P,0)} tf`,{at:px0>400?'end':'start',weight:700});k.line(X(r.xb),304,px0,304,C.line,1.4);k.text((X(r.xb)+px0)/2,324,`e ${fix(r.e)} cm`,{at:'middle',size:13.5});for(const x of [X(r.xb),px0])k.line(x,299,x,309,C.line,1.4);
  const p=board('偏心距與最大單位力'),top=niceMax(Math.max(...Object.values(r.curves).flat().map(q=>q.v),r.cap)*1.02),g=axes(p,{x:[0,40,'載重離銲道右端的距離（cm）'],y:[0,top,'最大單位力（tf/cm）'],nx:8}),col={C:C.blue,H:C.amber,V:C.teal};g.hline(r.cap,C.red);p.text(g.x0+8,g.Y(r.cap)-7,`設計強度 ${fix(r.cap,2)}`,{size:13,fill:C.soft});for(const n in col)g.curve(r.curves[n],col[n],n===r.layout?2.8:1.6);
  const dot=p.dot(g.X(r.ex),g.Y(r.worst.f),col[r.layout],5.5);
  return {scene:k.svg,chart:p.svg,legend:[[C.blue,'三邊銲'],[C.amber,'上下兩邊'],[C.teal,'左右兩邊'],[C.red,'設計強度','dash']],probe:reader(p,g,Object.keys(col).map(n=>({name:WELD_SHAPES[n],color:col[n],points:r.curves[n],unit:'',d:3})),'距離','cm',1),tick(t){
   const w=.88+.12*Math.sin(t*2.4);load.to(px0,68,px0,Math.max(84,Y(r.d/2)-3));for(const [a,q] of marks)a.to(X(q.x),Y(q.y),X(q.x)+q.fx*f*w,Y(q.y)+q.fy*f*w);dot.pulse(t);
  }};
 }
};
export default {'steel-plastic':plastic,'steel-beamcol':beamColumn,'steel-block':blockShear,'steel-frame':frameColumn,'steel-weld':weld};
