// Structural analysis: experiments built around past-paper topics.
import {C,board,axes,reader,samples,fix,niceMax,px,set,pathOf} from './stage.js?v=0.73.0';
import {num,clamp,signed,ease,solve,cubic,title,right,clampWall,coil,table} from './parts.js?v=0.73.0';

const range=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));

// Cantilever whose tip rests on a spring, solved by removing the spring and putting its force back.
export function computeSpringBeam(p={}){
 const kappa=num(p.kappa,2),q=num(p.q,20),L=num(p.L,6),gap=num(p.gap,0)/1000,EI=80000;
 const free=q*L**4/(8*EI),f=L**3/(3*EI),k=kappa/f,R=k*Math.max(0,free-gap)/(1+kappa),rigid=3*q*L/8;
 const load=x=>q*x*x*(6*L*L-4*L*x+x*x)/(24*EI),push=x=>x*x*(3*L-x)/(6*EI),moment=x=>R*(L-x)-q*(L-x)**2/2;
 const tip=free-R*f,MA=moment(0),field=R>0?R*R/(2*q):0,open=free<=gap,zone=open?'open':kappa<.5?'soft':kappa>8?'stiff':'mid';
 return {kappa,q,L,gap,EI,free,f,k,R,rigid,load,push,moment,tip,MA,field,open,zone,
  curve:range(80,t=>({x:20*t,v:20*t/(1+20*t)*rigid*(1-Math.min(1,gap/free))})),
  zoneLabel:{open:'間隙未閉合：彈簧沒有受力',soft:'彈簧很軟：接近懸臂梁',mid:'梁與彈簧共同分擔',stiff:'彈簧很硬：接近滾支承'}[zone],
  modeNote:open?`自由端只下垂 ${fix(1000*free)} mm，小於間隙 ${fix(1000*gap,0)} mm，碰不到彈簧，仍是靜定懸臂梁。`
   :`先拆掉彈簧，自由端下垂 δ₀＝${fix(1000*free)} mm；再用 R 推回去。相容條件是「推完後剩下的位移＝${gap?'間隙＋':''}彈簧壓縮量 R／k」，解得 R＝${fix(R)} kN。`};
}
const spring={
 compute:computeSpringBeam,
 tone:r=>r.zone==='open'?'danger':r.zone==='soft'?'warn':r.zone==='mid'?'info':'safe',
 kpis:r=>[['彈簧反力 R（贅力）',fix(r.R),'kN'],['固定端彎矩',signed(r.MA),'kN·m'],['跨間最大正彎矩',fix(r.field),'kN·m'],['拆掉彈簧的位移 δ₀',fix(1000*r.free),'mm'],['柔度 f＝L³/3EI',fix(1000*r.f,3),'mm/kN'],['最後自由端位移',fix(1000*r.tip),'mm']],
 draw(r){
  const k=board('懸臂梁與彈簧支承的力法步驟'),x0=70,X=x=>x0+x/r.L*330,y0=122,s=62/r.free,seat=y0+r.gap*s,base=276;
  title(k,'力法：拆掉再補回');const said=right(k,'');
  clampWall(k,x0,y0,58);k.line(x0,y0,X(r.L),y0,C.faint,1.2,'5 5');k.line(x0+4,64,X(r.L),64,C.blue,2);for(let i=0;i<=10;i++)k.arrow(C.blue,1.8).to(x0+8+i*32,64,x0+8+i*32,94);k.text(X(r.L)+10,69,`q ${fix(r.q,0)}`,{size:13.5});
  k.path(samples(40,u=>[X(u*r.L),y0+s*r.load(u*r.L)]),{stroke:C.amber,width:1.8,dash:'6 5'});
  const coils=k.path('M0 0',{stroke:C.edge,width:2.6}),beam=k.glow('M0 0',C.teal,6),push=k.arrow(C.red,4.4);k.ground(X(r.L),base,54);
  table(k,x0,x0+176,226,26,[['δ₀（虛線）',fix(1000*r.free)+' mm',C.amber],['R 推回',fix(1000*r.R*r.f)+' mm',C.red],['剩下',fix(1000*r.tip)+' mm',C.teal]]);
  const p=board('彎矩圖與彈簧反力'),lo=-niceMax(r.q*r.L**2/2),hi=-lo*.25,m=axes(p,{box:[52,36,408,116],x:[0,r.L],y:[lo,hi,'彎矩（kN·m），畫在受拉側'],down:true,yt:[lo,lo/2,0],xText:false}),pts=samples(50,u=>({x:u*r.L,v:r.moment(u*r.L)}));
  m.curve(samples(50,u=>[u*r.L,-r.q*(r.L*(1-u))**2/2]),C.amber,1.7,'6 5');m.curve(samples(50,u=>[u*r.L,r.rigid*r.L*(1-u)-r.q*(r.L*(1-u))**2/2]),C.faint,1.7,'3 4');m.area([{x:0,v:0},...pts],C.teal);m.curve(pts,C.teal);
  const top=niceMax(r.rigid*1.02),g=axes(p,{box:[52,196,408,92],x:[0,20,'勁度比 κ＝kL³／3EI'],y:[0,top,'彈簧反力 R（kN）'],yt:[0,top/2,top]});g.hline(r.rigid,C.faint);g.curve(r.curve,C.red);
  const dot=p.dot(g.X(r.kappa),g.Y(r.R),C.red,5.5),a=reader(p,m,[{name:'M',color:C.teal,points:pts,unit:'kN·m',d:1}],'x','m',2),b=reader(p,g,[{name:'R',color:C.red,points:r.curve,unit:'kN',d:1}],'κ','',1);
  return {scene:k.svg,chart:p.svg,legend:[[C.teal,'有彈簧'],[C.amber,'拆掉彈簧','dash'],[C.faint,'改為滾支承','dash'],[C.red,'反力 R']],probe(x,y){a(x,y);b(x,y);},tick(t){
   const c=t%10,one=ease(c/2.6),two=ease((c-3.6)/2.6),y=x=>y0+s*(one*r.load(x)-two*r.R*r.push(x)),end=y(r.L),low=y0+s*r.tip;
   beam.d(samples(40,u=>[X(u*r.L),y(u*r.L)]));const topOf=r.open?seat:seat+(low-seat)*two;coils.setAttribute('d',pathOf(coil(X(r.L),Math.max(topOf,seat)+5,base-1)));coils.setAttribute('opacity',two>0&&!r.open?1:.45);
   const len=r.open?0:two*(16+34*r.R/r.rigid);push.to(X(r.L)+26,end+8+len,X(r.L)+26,end+8);said.textContent=c<3.6?'① 拆掉彈簧，自由下垂':c<6.4&&!r.open?'② 補上 R 推回去':'③ 最後位置';dot.pulse(t);
  }};
 }
};

// Influence lines of a beam with an internal hinge, and of the same beam without it.
export function computeHingedInfluence(p={}){
 const L=num(p.L,10),a=num(p.a,2.5),hinge=num(p.hinge,1)>=1,want=['RA','RB','MB','MD'].includes(p.want)?p.want:'MB',x=clamp(num(p.x,6),0,2*L),h=L+a,d=L/2;
 const main=(z,w)=>{const RB=z/L,RA=1-z/L;return w==='RA'?RA:w==='RB'?RB:w==='MB'?Math.min(0,L-z):z<=d?z*(L-d)/L:RA*d;};
 const jointed=(z,w)=>z<=h?main(z,w):main(h,w)*(2*L-z)/(2*L-h);
 const tied=(z,w)=>{
  const y=z<=L?z:2*L-z,MB=-y*(L*L-y*y)/(4*L*L),RA=(z<=L?1-z/L:0)+MB/L,RC=(z>L?1-(2*L-z)/L:0)+MB/L;
  return w==='RA'?RA:w==='MB'?MB:w==='RB'?1-RA-RC:RA*d-(z<d?d-z:0);
 };
 const at=hinge?jointed:tied,other=hinge?tied:jointed,stops=[...new Set([...range(120,t=>2*L*t),d,L,h])].sort((u,v)=>u-v);
 const line=stops.map(z=>({x:z,v:at(z,want)})),rival=stops.map(z=>({x:z,v:other(z,want)}));
 const most=line.reduce((m,q)=>q.v>m.v+1e-9?q:m),least=line.reduce((m,q)=>q.v<m.v-1e-9?q:m);
 let plus=0,minus=0;for(let i=1;i<line.length;i++){const s=(line[i].v+line[i-1].v)/2*(line[i].x-line[i-1].x);if(s>0)plus+=s;else minus+=s;}
 const value=at(x,want),big=Math.abs(least.v)>most.v?least:most,zone=Math.abs(value)>.97*Math.abs(big.v)?'peak':value*big.v<0?'opposite':'normal',unit=want[0]==='M'?'m':'';
 const name={RA:'反力 RA',RB:'反力 RB',MB:'支承彎矩 MB',MD:'左跨中央彎矩 MD'}[want];
 return {L,a,h,d,hinge,want,x,at:z=>at(z,want),line,rival,most,least,plus,minus,value,zone,unit,name,
  zoneLabel:{peak:'載重在最不利位置',opposite:'載重在反號區',normal:hinge?'靜定：影響線是直線段':'超靜定：影響線是曲線'}[zone],
  modeNote:(hinge?'有內鉸時結構靜定，放鬆一個束制就成為機構，影響線全部是直線，在內鉸處轉折。':'沒有內鉸時結構超靜定，放鬆束制後梁仍要彎曲，影響線變成曲線。')+`單位載重在 x＝${fix(x)} m 時，${name}＝${signed(value,3)}${unit?' '+unit:''}。`};
}
const muller={
 compute:computeHingedInfluence,
 limits:v=>({x:[0,2*v.L],a:[1,Math.min(4,v.L/2)]}),
 tone:r=>r.zone==='peak'?'danger':r.zone==='opposite'?'warn':r.hinge?'info':'safe',
 kpis:r=>[['目前縱距',signed(r.value,3),r.unit],['最大正縱距',signed(r.most.v,3),r.unit],['最大負縱距',signed(r.least.v,3),r.unit],['最不利位置 x',fix(Math.abs(r.least.v)>r.most.v?r.least.x:r.most.x,2),'m'],['正區面積',signed(r.plus,2),r.unit?'m²':'m'],['負區面積',signed(r.minus,2),r.unit?'m²':'m']],
 draw(r){
  const k=board('單位載重過橋與放鬆束制後的位移'),X=x=>42+x/(2*r.L)*396,y=116,low=248,big=Math.max(...r.line.map(q=>Math.abs(q.v))),s=46/big;
  title(k,r.name);
  k.rect(X(0),y-5,X(2*r.L)-X(0),10,{fill:C.body,stroke:C.edge,r:2});k.pin(X(0),y+6);k.pin(X(r.L),y+6,{roller:true});k.pin(X(2*r.L),y+6,{roller:true});
  for(const [x,n] of [[0,'A'],[r.L,'B'],[2*r.L,'C']])k.text(X(x)+(x===0?16:x===r.L?-16:-16),y+27,n,{at:'middle',size:14,weight:700});if(r.want==='MD'){k.line(X(r.d),y-12,X(r.d),y+12,C.ink,1.6);k.text(X(r.d),y+27,'D',{at:'middle',size:14,weight:700});}
  if(r.hinge){k.circle(X(r.h),y,6,{fill:C.back,stroke:C.amber,width:2.6});k.text(X(r.h)+4,y+27,'內鉸',{size:13.5,fill:C.soft});}
  k.text(16,176,{RA:'放鬆 A 支承，向上推 1 單位',RB:'放鬆 B 支承，向上推 1 單位',MB:'在 B 加鉸，兩側相對轉 1 單位',MD:'在 D 加鉸，兩側相對轉 1 單位'}[r.want],{size:14,fill:C.soft});
  k.line(X(0),low,X(2*r.L),low,C.line,1.2,'5 5');for(const x of [0,r.L,2*r.L])if(!(r.want==='RA'&&x===0)&&!(r.want==='RB'&&x===r.L))k.circle(X(x),low,4,{fill:C.edge});
  const shape=k.glow('M0 0',C.teal,4),ord=k.arrow(C.amber,3),wheel=k.group({});wheel.circle(X(r.x),y-15,9,{fill:C.back,stroke:C.ink,width:2.4});k.arrow(C.red,4).to(X(r.x),y-62,X(r.x),y-27);k.text(X(r.x)+(r.x>1.6*r.L?-12:12),y-46,'P＝1',{at:r.x>1.6*r.L?'end':'start',weight:700});
  const spoke=k.line(0,0,0,0,C.soft,1.6),roll=(X(r.x)-42)/9;set(spoke,{x1:px(X(r.x)-6*Math.cos(roll)),x2:px(X(r.x)+6*Math.cos(roll)),y1:px(y-15-6*Math.sin(roll)),y2:px(y-15+6*Math.sin(roll))});
  const p=board('影響線'),all=[...r.line,...r.rival].map(q=>q.v),hi=Math.max(...all)>.02?niceMax(Math.max(...all)*1.05):0,lo=Math.min(...all)<-.02?-niceMax(-Math.min(...all)*1.05):0,g=axes(p,{x:[0,2*r.L,'單位載重位置 x（m）'],y:[lo,Math.max(hi,-lo*.12),`${r.name} 影響線${r.unit?'（m）':''}`]});
  g.vline(r.L,C.faint);if(r.hinge)g.vline(r.h,C.amber,'3 5');g.curve(r.rival,C.faint,1.8,'6 5');g.area([{x:0,v:0},...r.line,{x:2*r.L,v:0}],C.teal);g.curve(r.line,C.teal,2.6);g.g.line(g.X(r.x),g.Y(0),g.X(r.x),g.Y(r.value),C.amber,3);
  const dot=p.dot(g.X(r.x),g.Y(r.value),C.amber,5.5),read=reader(p,g,[{name:r.want,color:C.teal,points:r.line,unit:r.unit,d:3},{name:r.hinge?'無內鉸':'有內鉸',color:C.soft,points:r.rival,unit:r.unit,d:3}],'x','m',2);
  return {scene:k.svg,chart:p.svg,legend:[[C.teal,r.hinge?'有內鉸':'無內鉸'],[C.faint,r.hinge?'無內鉸':'有內鉸','dash'],[C.amber,'目前縱距']],probe:read,tick(t){
   const w=.8+.2*Math.sin(t*2);shape.d(r.line.map(q=>[X(q.x),low-q.v*s*w]));ord.to(X(r.x),low,X(r.x),low-r.value*s*w);dot.pulse(t);
  }};
 }
};

// Portal frame with columns of different height: one sway and two joint rotations.
export function computeUnevenPortal(p={}){
 const h2=num(p.h2,2.5),h1=num(p.h1,4),gamma=num(p.gamma,2),H=num(p.H,60),pinned=num(p.base,1)<1,L=6,EIc=30000,kb=gamma*EIc/4;
 function frame(height,g=gamma,pin=pinned){
  const k1=EIc/h1,k2=EIc/height,b=g*EIc/4,c=pin?{tt:3*k2,ts:-3*k2/height,ss:3*k2/height**2}:{tt:4*k2,ts:-6*k2/height,ss:12*k2/height**2};
  const [D,B,Q]=solve([[12*k1/h1**2+c.ss,-6*k1/h1,c.ts],[-6*k1/h1,4*k1+4*b,2*b],[c.ts,2*b,4*b+c.tt]],[H,0,0]);
  const s1=D/h1,s2=D/height,low1=-2*k1*(B-3*s1),top1=-2*k1*(2*B-3*s1),low2=pin?0:-2*k2*(Q-3*s2),top2=pin?-3*k2*(Q-s2):-2*k2*(2*Q-3*s2);
  return {D,B,Q,low1,top1,low2,top2,V1:(low1+top1)/h1,V2:(low2+top2)/height};
 }
 const now=frame(h2),share=now.V2/H,shares=(g,pin)=>range(60,t=>{const z=1.5+4.5*t;return {x:z,v:100*frame(z,g,pin).V2/H};}),zone=share>.7?'short':share<.3?'long':'even';
 return {h1,h2,gamma,H,pinned,L,EIc,kb,...now,share,stiff:shares(1000,pinned),fixed:shares(gamma,false),hinged:shares(gamma,true),K:H/now.D,zone,
  zoneLabel:{short:'短柱效應：右柱吸走大部分側力',long:'左柱承擔大部分側力',even:'兩柱分擔接近'}[zone],
  modeNote:`兩柱頂端位移相同，剪力依側向勁度分配。${pinned?'右柱底鉸接，勁度只剩約 3EI/h³。':'梁很剛時柱勁度是 12EI/h³，柱高減半就變 8 倍。'}右柱高 ${fix(h2)} m，分到 ${fix(100*share,0)}% 側力。未知數是一個側移加兩個節點轉角。`};
}
const uneven={
 compute:computeUnevenPortal,
 tone:r=>r.zone==='short'?'danger':r.zone==='even'?'safe':'info',
 kpis:r=>[['右柱剪力 V₂',fix(r.V2),'kN'],['左柱剪力 V₁',fix(r.V1),'kN'],['右柱分擔',fix(100*r.share,0),'%'],['側移 Δ',fix(1000*r.D,2),'mm'],['右柱頂彎矩',fix(r.top2),'kN·m'],['右柱底彎矩',fix(r.low2),'kN·m']],
 draw(r){
  const k=board('不等高門架的側移與彎矩'),top=88,s=30,xl=140,xr=338,B=xr-xl,d=46*(1-Math.exp(-1000*r.D/6)),H1=s*r.h1,H2=s*r.h2,big=Math.max(...[r.low1,r.top1,r.low2,r.top2].map(Math.abs));
  title(k,'側移與彎矩圖');right(k,`Δ ${fix(1000*r.D,2)} mm`);
  k.ground(xl,top+H1,54);if(r.pinned)k.pin(xr,top+H2);else k.ground(xr,top+H2,54);k.path([[xl,top+H1],[xl,top],[xr,top],[xr,top+H2]],{stroke:C.faint,dash:'5 5'});
  const areas=[0,1,2].map(()=>k.path('M0 0',{fill:C.amber,stroke:C.amber,width:1.4,opacity:.42})),hot=k.glow('M0 0',r.zone==='short'?C.red:C.blue,5),cold=k.glow('M0 0',C.blue,5),force=k.arrow(C.red,4);
  k.text(xl-56,top+H1/2+8,`h₁ ${fix(r.h1)}`,{at:'end',size:13.5,fill:C.soft});k.text(xr+66,top+H2/2+8,`h₂ ${fix(r.h2)} m`,{size:13.5,fill:C.soft});k.text(20,top-18,`H ${fix(r.H,0)} kN`,{weight:600});
  const shearAt=(x,y,v,n)=>{const len=14+46*Math.abs(v)/r.H,a=k.arrow(C.teal,3.6);if(v>=0)a.to(x+len/2,y+18,x-len/2,y+18);else a.to(x-len/2,y+18,x+len/2,y+18);k.text(x,y+40,`${n} ${fix(v)}`,{at:'middle',size:13.5});};
  shearAt(xl,top+H1,r.V1,'V₁');shearAt(xr,top+H2+(r.pinned?10:0),r.V2,'V₂');
  const t1=r.B/r.D*r.h1,t2=r.Q/r.D*r.h2,l2=r.pinned?(3-t2)/2:0;
  const p=board('右柱分擔的側力'),g=axes(p,{x:[1.5,6,'右柱高 h₂（m）'],y:[0,100,'右柱分擔側力（%）'],nx:9});g.vline(r.h1,C.faint);p.text(g.X(r.h1)+6,g.y0+18,'等高',{size:13,fill:C.soft});
  g.curve(r.stiff,C.faint,1.8,'6 5');g.curve(r.fixed,C.blue,r.pinned?1.8:2.8);g.curve(r.hinged,C.amber,r.pinned?2.8:1.8);
  const dot=p.dot(g.X(r.h2),g.Y(100*r.share),r.pinned?C.amber:C.blue,5.5),read=reader(p,g,[{name:'柱底固定',color:C.blue,points:r.fixed,unit:'%',d:0},{name:'柱底鉸接',color:C.amber,points:r.hinged,unit:'%',d:0}],'h₂','m',2);
  return {scene:k.svg,chart:p.svg,legend:[[C.blue,'右柱底固定'],[C.amber,'右柱底鉸接'],[C.faint,'梁無限剛','dash']],probe:read,tick(t){
   const w=.86+.14*Math.sin(t*1.6),e=d*w,one=samples(24,u=>[xl+cubic(u,0,e,0,t1*e),top+H1*(1-u)]),two=samples(24,u=>[xr+cubic(u,0,e,l2*e,t2*e),top+H2*(1-u)]),sB=r.B/r.D*e*B/s,sC=r.Q/r.D*e*B/s,beam=samples(24,u=>[xl+e+B*u,top+cubic(u,0,0,sB,sC)]);
   cold.d(pathOf(one)+pathOf(beam));hot.d(two);
   const side=(pts,lo,hi)=>pathOf([...pts,...pts.map(([x,y],i)=>[x+30*w*(-lo+(lo+hi)*i/24)/big,y]).reverse()])+'Z';
   areas[0].setAttribute('d',side(one,r.low1,r.top1));areas[1].setAttribute('d',side(two,r.low2,r.top2));areas[2].setAttribute('d',pathOf([...beam,...beam.map(([x,y],i)=>[x,y+30*w*(-r.top1+(r.top1+r.top2)*i/24)/big]).reverse()])+'Z');
   force.to(xl+e-52,top,xl+e-8,top);dot.pulse(t);
  }};
 }
};

// One braced panel, 4 m by 3 m, both feet pinned: a single redundant member.
export function computeBracedPanel(p={}){
 const H=num(p.H,100),fit=num(p.fit,0),Pcr=num(p.Pcr,80),ratio=num(p.ratio,2),E=2e8,Ad=1e-3,Ty=250;
 const bars=[['AD',.8,.6,5,Ad,[2,3]],['BC',-.8,.6,5,Ad,[0,1]],['AC',0,1,3,ratio*Ad,[0,1]],['BD',0,1,3,ratio*Ad,[2,3]]];
 function run(P,both){
  const K=Array.from({length:4},()=>Array(4).fill(0)),F=[P,0,0,0];
  const add=(v,k,pre)=>{for(let i=0;i<4;i++){F[i]-=k*pre*v[i];for(let j=0;j<4;j++)K[i][j]+=k*v[i]*v[j];}};
  const list=bars.filter(b=>both||b[0]!=='BC').map(([name,c,s,L,A,[i,j]])=>{const v=[0,0,0,0];v[i]=c;v[j]=s;return {name,v,k:E*A/L,pre:name==='AD'?fit/1000:0};});list.push({name:'CD',v:[-1,0,1,0],k:E*ratio*Ad/4,pre:0});
  for(const b of list)add(b.v,b.k,b.pre);const u=solve(K,F),N={BC:0};for(const b of list)N[b.name]=b.k*(b.v.reduce((s,c,i)=>s+c*u[i],0)+b.pre);return {N,u};
 }
 const start=run(0,true).N,unit=run(1,true).N.BC-start.BC,Hcr=Math.max(0,(-Pcr-start.BC)/unit),lost=H>=Hcr-1e-9,{N,u}=run(H,!lost),limit=Ty*.8;
 const trace=name=>range(80,t=>limit*t).concat(Hcr<limit?[Hcr-1e-6,Hcr]:[]).filter(h=>h>=0).sort((a,b)=>a-b).map(h=>({x:h,v:run(h,h<Hcr).N[name]}));
 const zone=N.AD>=Ty-1e-6?'yield':lost?'lost':fit?'locked':'ok';
 return {H,fit,Pcr,ratio,Ty,Hcr,lost,N,start,drift:u[0]*1000,limit,lines:{AD:trace('AD'),BC:trace('BC'),CD:trace('CD')},zone,
  zoneLabel:{yield:'拉力斜桿降伏：達到極限',lost:'壓力斜桿挫屈退出，變成靜定',locked:'製造誤差先產生內力',ok:'兩支斜桿一拉一壓共同抵抗'}[zone],
  modeNote:lost?`受壓斜桿 BC 在 H＝${fix(Hcr)} kN 時挫屈退出，側力全部由 AD 承擔，AD＝H／cosθ＝${fix(N.AD)} kN。結構變成靜定，原來的製造誤差也不再產生內力。`
   :`一次靜不定：側力由兩支斜桿按勁度分擔，AD ${signed(N.AD)} kN、BC ${signed(N.BC)} kN。${fit?`AD 做短 ${fix(fit)} mm，還沒加載就有 ${signed(start.AD)} kN。`:'沒有製造誤差時，不加載就沒有內力。'}`};
}
const braced={
 compute:computeBracedPanel,
 tone:r=>r.zone==='yield'?'danger':r.zone==='lost'?'warn':r.zone==='locked'?'info':'safe',
 kpis:r=>[['斜桿 AD',signed(r.N.AD),'kN'],['斜桿 BC',signed(r.N.BC),'kN'],['左柱 AC',signed(r.N.AC),'kN'],['右柱 BD',signed(r.N.BD),'kN'],['側移',fix(r.drift,2),'mm'],['BC 挫屈時的 H',r.Hcr<r.limit?fix(r.Hcr):'不會挫屈',r.Hcr<r.limit?'kN':'']],
 draw(r){
  const k=board('交叉斜撐桁架的桿件受力'),A=[104,272],B=[316,272],top=113,sway=30*(1-Math.exp(-Math.abs(r.drift)/1.6))*Math.sign(r.drift||1),ink=n=>Math.abs(n)<.05?C.faint:n>0?C.blue:C.red,w=n=>2.5+Math.min(9,Math.abs(n)/22);
  title(k,'桿件受力（桿越粗，力越大）');k.path([A,[104,top],[316,top],B],{stroke:C.faint,dash:'5 5'});k.pin(...A);k.pin(...B);
  const at={AC:null,BD:null,CD:null,BC:null,AD:null};for(const n in at)at[n]=k.path('M0 0',{stroke:n==='BC'&&r.lost?C.faint:ink(r.N[n]),width:w(r.N[n]),dash:n==='BC'&&r.lost?'7 5':undefined});
  const joints=[0,1].map(()=>k.circle(0,0,6,{fill:C.back,stroke:C.edge,width:2.4})),force=k.arrow(C.amber,4.6);k.text(16,top-26,`H ${fix(r.H,0)} kN`,{weight:700});
  k.text(A[0]-14,A[1]+6,'A',{at:'end',weight:700});k.text(B[0]+14,B[1]+6,'B',{weight:700});k.text(104,top-14,'C',{at:'end',weight:700});k.text(330,top-14,'D',{weight:700});
  table(k,372,466,150,27,['AD','BC','CD','AC','BD'].map(n=>[n,signed(r.N[n],0),ink(r.N[n])]));
  const p=board('側力與桿件內力'),v=Object.values(r.lines).flat().map(q=>q.v),hi=niceMax(Math.max(...v)*1.02),lo=-niceMax(-Math.min(...v)*1.02),g=axes(p,{x:[0,r.limit,'側力 H（kN）'],y:[lo,hi,'桿件內力（kN），拉力為正'],ny:5});
  if(r.Hcr<r.limit&&r.Hcr>1){g.vline(r.Hcr,C.faint);p.text(g.X(r.Hcr)+(r.Hcr>120?-6:6),g.y0+g.h-10,'BC 挫屈',{at:r.Hcr>120?'end':'start',size:13,fill:C.soft});}
  const col={AD:C.blue,BC:C.red,CD:C.amber},dots=[];for(const n in col){g.curve(r.lines[n],col[n],n==='CD'?1.8:2.6);dots.push(p.dot(g.X(r.H),g.Y(r.N[n]),col[n],4.8));}
  const read=reader(p,g,Object.keys(col).map(n=>({name:n,color:col[n],points:r.lines[n],unit:'kN',d:0})),'H','kN',0);
  return {scene:k.svg,chart:p.svg,legend:[[C.blue,'斜桿 AD'],[C.red,'斜桿 BC'],[C.amber,'橫桿 CD']],probe:read,tick(t){
   const s=sway*(.88+.12*Math.sin(t*2)),c=[104+s,top],d=[316+s,top],bow=r.lost?16+4*Math.sin(t*3):0;at.AC.setAttribute('d',pathOf([A,c]));at.BD.setAttribute('d',pathOf([B,d]));at.CD.setAttribute('d',pathOf([c,d]));at.AD.setAttribute('d',pathOf([A,d]));
   at.BC.setAttribute('d',pathOf(samples(20,u=>[B[0]+(c[0]-B[0])*u+bow*.6*Math.sin(Math.PI*u),B[1]+(c[1]-B[1])*u-bow*.8*Math.sin(Math.PI*u)])));
   joints.forEach((j,i)=>set(j,{cx:px(i?d[0]:c[0]),cy:top}));force.to(c[0]-62,top,c[0]-10,top);dots[0].pulse(t);
  }};
 }
};
export default {'sa-spring':spring,'sa-hinge':muller,'sa-uneven':uneven,'sa-brace':braced};
