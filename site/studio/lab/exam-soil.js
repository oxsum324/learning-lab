// Geotechnical engineering: experiments built around past-paper topics.
// Forces in tf, stresses in tf/m2, water 1 tf/m3.
import {C,board,axes,reader,samples,fix,niceMax,px,set,pathOf,mix} from './stage.js?v=0.73.0';
import {num,clamp,signed,ease,title,right,table,depthReader} from './parts.js?v=0.73.0';

const range=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
// Repeatable scatter for soil grains.
const scatter=(n,seed=7)=>{let s=seed;const r=()=>(s=(s*16807)%2147483647)/2147483647;return range(n-1,()=>[r(),r(),r()]);};

// Vertical seepage through a sand layer; a positive head difference drives water upward.
export function computeSeepage(p={}){
 const h=num(p.h,.8),H=num(p.H,2),sat=num(p.sat,2),q=num(p.q,0),h1=1,i=h/H,sub=sat-1,ic=sub,hc=(sub*H+q),net=z=>q+(sub-i)*z,FS=h>0?hc/h:Infinity,boil=h>=hc-1e-9,zone=boil?'boil':h>0&&FS<1.5?'near':h>0?'up':h<0?'down':'still';
 return {h,H,sat,q,h1,i,sub,ic,hc,FS,boil,zone,seep:i,total:z=>q+h1+sat*z,pore:z=>h1+z+i*z,net,bottom:net(H),
  zoneLabel:{boil:'砂湧：有效應力降為零',near:'接近砂湧：安全係數小於 1.5',up:'向上滲流：有效應力減少',down:'向下滲流：有效應力增加',still:'靜水：沒有滲流'}[zone],
  modeNote:`水力坡降 i＝${fix(h)}／${fix(H)}＝${fix(i,3)}，臨界坡降 ic＝γ′／γw＝${fix(ic,2)}。${boil?'滲透力把砂粒整個托起，底部有效應力變成零，砂失去強度。':h>0?`底部有效應力由靜水的 ${fix(q+sub*H,2)} 降到 ${fix(net(H),2)} tf／m²。${q?'上方濾層的壓重提高了安全係數。':''}`:h<0?`向下的滲透力把砂粒壓緊，底部有效應力增加到 ${fix(net(H),2)} tf／m²。`:'總應力減水壓就是有效應力，等於浮單位重乘深度。'}`};
}
const grains=scatter(120),seepage={
 compute:computeSeepage,
 tone:r=>({boil:'danger',near:'warn',up:'info',down:'safe',still:'safe'})[r.zone],
 kpis:r=>[['水力坡降 i',fix(r.i,3),''],['臨界坡降 ic',fix(r.ic,2),''],['砂湧安全係數',Number.isFinite(r.FS)?fix(r.FS,2):'不會砂湧',''],['臨界水頭差',fix(r.hc,2),'m'],['單位滲透力 iγw',signed(r.seep,2),'tf/m³'],['底部有效應力',fix(Math.max(0,r.bottom),2),'tf/m²']],
 draw(r){
  const k=board('砂柱的向上或向下滲流'),s=38,x0=60,w=170,base=286,soil=base-r.H*s,water=soil-r.h1*s,X=322,head=water-r.h*s*.9;
  title(k,r.h>0?'水由下往上流':r.h<0?'水由上往下流':'靜水');right(k,`i ${fix(r.i,3)}`);
  k.path([[x0,water-16],[x0,base],[x0+w,base],[x0+w,water-16]],{stroke:C.edge,width:3});k.rect(x0+2,water,w-4,soil-water,{fill:C.blue,opacity:.35});k.rect(x0+2,soil,w-4,base-soil-1,{fill:'#5a4a2f',opacity:r.boil?.35:.75});if(r.q)k.rect(x0+2,soil-12,w-4,12,{fill:C.edge,opacity:.8});
  k.path([[x0+w,base-8],[X,base-8],[X,Math.max(44,head)-12]],{stroke:C.edge,width:2});k.path([[x0+w,base-24],[X-16,base-24],[X-16,Math.max(44,head)-12]],{stroke:C.edge,width:2});k.rect(X-15,Math.max(44,head),14,base-24-Math.max(44,head),{fill:C.blue,opacity:.45});k.rect(x0+w,base-23,X-x0-w-1,14,{fill:C.blue,opacity:.45});
  k.line(x0+w+6,water,X+76,water,C.line,1.2,'5 4');if(Math.abs(r.h)>.05){k.line(X+8,Math.max(44,head),X+76,Math.max(44,head),C.line,1.2,'5 4');k.arrow(C.amber,2.6).to(X+44,water,X+44,Math.max(44,head));}k.text(X+58,clamp((water+Math.max(44,head))/2+5,60,280),`h ${signed(r.h)} m`,{weight:600});
  k.text(x0-8,(soil+base)/2,`H ${fix(r.H)}`,{at:'end',size:13.5});k.text(X+12,base-34,'水頭管',{size:13,fill:C.soft});
  const dots=grains.map(([a,b,c])=>[k.circle(0,0,2.6+2.4*c,{fill:c>.5?'#d8b574':'#b98f4c'}),a,b,c]),flow=[0,1,2,3].map(()=>k.arrow(C.blue,3));k.text(x0+w/2,314,r.boil?'砂粒浮起':`砂層底有效應力 ${fix(r.bottom,2)} tf/m²`,{at:'middle',size:13.5,weight:600});
  const p=board('總應力、水壓與有效應力隨深度'),top=niceMax(Math.max(r.total(r.H),r.pore(r.H))*1.03),g=axes(p,{x:[0,top,'應力（tf/m²）'],y:[0,r.H,'砂層深度 z（m）'],down:true}),line=f=>range(30,t=>({x:Math.max(0,f(r.H*t)),v:r.H*t})),still=range(30,t=>({x:r.q+r.sub*r.H*t,v:r.H*t}));
  g.area([{x:0,v:0},...line(r.net),{x:0,v:r.H}],C.teal,.25);g.curve(line(r.total),C.amber);g.curve(line(r.pore),C.blue);g.curve(still,C.faint,1.9,'6 5');g.curve(line(r.net),C.teal);
  const dot=p.dot(g.X(Math.max(0,r.bottom)),g.Y(r.H),C.teal,5.5);
  return {scene:k.svg,chart:p.svg,legend:[[C.amber,'總應力 σ'],[C.blue,'水壓 u'],[C.teal,'有效應力 σ′'],[C.faint,'靜水時的 σ′','dash']],probe:depthReader(p,g,r.H,z=>[`z ${z.toFixed(2)} m`,`σ ${fix(r.total(z),2)}`,`u ${fix(r.pore(z),2)}`,`σ′ ${fix(Math.max(0,r.net(z)),2)}`]),tick(t){
   const lift=r.boil?1:0,shake=r.h>0?clamp((r.i/r.ic-.6)*2.4,0,1.6):0;for(const [e,a,b,c] of dots){const y0=soil+5+b*(base-soil-12),rise=lift*((t*(16+22*c)+b*90)%(base-water-16)),y=lift?base-7-rise:y0+shake*Math.sin(t*9+a*30),x=x0+8+a*(w-16)+(lift?6*Math.sin(t*3+b*20):shake*Math.cos(t*8+b*25));set(e,{cx:px(x),cy:px(y)});}
   flow.forEach((a,i)=>{const x=x0+26+i*39,u=(t*Math.min(1.1,.25+Math.abs(r.i)*.6)+i*.27)%1,L=14+20*Math.min(1,Math.abs(r.i)),span=base-soil-L-6;if(!r.h)return a.to(0,0,0,0);if(r.h>0)a.to(x,base-4-u*span,x,base-4-u*span-L);else a.to(x,soil+4+u*span,x,soil+4+u*span+L);});dot.pulse(t);
  }};
 }
};

// One-dimensional settlement across the preconsolidation pressure.
export function computeElogp(p={}){
 const s0=num(p.s0,8),sp=Math.max(s0,num(p.sp,14)),ds=num(p.ds,16),Cc=num(p.Cc,.4),Cr=num(p.Cr,.06),e0=num(p.e0,1),H=num(p.H,4),sf=s0+ds,k=100*H/(1+e0),e=s=>e0-Cr*Math.log10(Math.min(s,sp)/s0)-(s>sp?Cc*Math.log10(s/sp):0),S1=k*Cr*Math.log10(Math.min(sf,sp)/s0),S2=sf>sp?k*Cc*Math.log10(sf/sp):0,S=S1+S2,wrong=k*Cc*Math.log10(sf/s0),light=k*Cr*Math.log10(sf/s0),OCR=sp/s0,zone=OCR<1.001?'nc':sf<=sp?'re':'cross';
 return {s0,sp,ds,Cc,Cr,e0,H,sf,e,S1,S2,S,wrong,light,OCR,zone,ef:e(sf),
  zoneLabel:{nc:'正常壓密：全程用 Cc',re:'過壓密：還在再壓縮段，用 Cr',cross:'跨越先期壓密壓力：分兩段算'}[zone],
  modeNote:{nc:`σ′₀ 就等於 σ′p，沒有再壓縮段。沉陷 ${fix(S)} cm。`,re:`σ′₀＋Δσ＝${fix(sf)}，還沒有超過 σ′p＝${fix(sp)}，只用 Cr，沉陷 ${fix(S)} cm。誤用 Cc 會算成 ${fix(wrong)} cm。`,cross:`先用 Cr 由 ${fix(s0)} 算到 ${fix(sp)}，得 ${fix(S1)} cm；再用 Cc 由 ${fix(sp)} 算到 ${fix(sf)}，得 ${fix(S2)} cm。全部誤用 Cc 會高估成 ${fix(wrong)} cm。`}[zone]};
}
const elogp={
 compute:computeElogp,
 limits:v=>({sp:[v.s0,40]}),
 tone:r=>({nc:'danger',re:'safe',cross:'warn'})[r.zone],
 kpis:r=>[['總沉陷 S',fix(r.S),'cm'],['再壓縮段（Cr）',fix(r.S1),'cm'],['原始壓縮段（Cc）',fix(r.S2),'cm'],['過壓密比 OCR',fix(r.OCR,2),''],['最終有效應力',fix(r.sf),'tf/m²'],['最終孔隙比',fix(r.ef,3),'']],
 draw(r){
  const k=board('填土荷重下的黏土層沉陷'),x0=40,w=290,top=132,th=112,drop=clamp(r.S*.55,0,44),fill=clamp(r.ds*1.5,0,62);
  title(k,'填土越高，黏土壓得越扁');const said=right(k,`Δσ ${fix(r.ds)} tf/m²`);
  const bank=k.path('M0 0',{fill:'#8a6b3a',stroke:C.amber,width:1.6}),sand=k.path('M0 0',{fill:'#5a4a2f'}),clay=k.path('M0 0',{fill:C.body,stroke:C.edge,width:1.4});k.line(x0,top,x0+w,top,C.faint,1.4,'6 5');k.rect(x0,top+22+th,w,20,{fill:'#5a4a2f'});k.text(x0+w/2,top+22+th+15,'砂層',{at:'middle',size:13});
  const bits=scatter(46,11).map(([a,b,c])=>[k.circle(0,0,3.6+2.6*c,{fill:C.edge}),a,b]);k.text(x0+w+16,top+72,`黏土 H ${fix(r.H)} m`,{size:13.5});const mark=k.arrow(C.red,3.4),val=k.text(x0+w+30,top+8,'',{weight:700});
  const p1=clamp((r.sp-r.s0)/Math.max(r.ds,.01),0,1);k.text(16,301,'壓力組成',{size:13.5,fill:C.soft});const bx=92,bw=360,unit=bw/Math.max(r.sf,r.sp);k.rect(bx,289,r.s0*unit,15,{fill:C.faint});k.rect(bx+r.s0*unit,289,r.ds*unit*Math.min(1,p1),15,{fill:C.teal});if(r.sf>r.sp)k.rect(bx+r.sp*unit,289,(r.sf-r.sp)*unit,15,{fill:C.red});k.line(bx+r.sp*unit,284,bx+r.sp*unit,309,C.amber,2.6);k.text(bx+r.sp*unit,323,'σ′p',{at:'middle',size:13.5});
  const lo=.6,hi=2,L=Math.log10,eTop=r.e(4)+.03,eLow=r.e0-r.Cr*L(r.sp/r.s0)-r.Cc*L(100/r.sp),span=Math.max(.2,eTop-eLow),p=board('孔隙比與有效應力對數'),g=axes(p,{x:[lo,hi,'有效應力 σ′（tf/m²，對數）'],y:[eTop-span*1.02,eTop,'孔隙比 e'],xText:false,nx:3});
  for(const s of [5,10,20,50,100]){g.g.line(g.X(L(s)),g.y0,g.X(L(s)),g.y0+g.h,C.grid,1.2);p.text(g.X(L(s)),g.y0+g.h+17,String(s),{size:12.5,fill:C.soft,at:s===100?'end':'middle'});}
  const pts=range(120,t=>{const x=lo+(hi-lo)*t;return {x,v:r.e(10**x)};});g.vline(L(r.sp),C.amber);p.text(g.X(L(r.sp))+7,g.y0+18,`σ′p ${fix(r.sp)}`,{size:13.5});g.g.path([[g.X(lo),g.Y(r.e(r.sp)+r.Cc*(L(r.sp)-lo))],[g.X(L(r.sp)),g.Y(r.e(r.sp))]],{stroke:C.faint,width:1.8,dash:'6 5'});g.curve(pts,C.blue,2.2);
  const way=range(60,t=>{const s=r.s0*(r.sf/r.s0)**t;return [L(s),r.e(s)];});g.curve(way.filter(q=>q[0]<=L(r.sp)+1e-6).concat(r.sf>=r.sp?[[L(r.sp),r.e(r.sp)]]:[]),C.teal,4);if(r.sf>r.sp)g.curve([[L(r.sp),r.e(r.sp)],[L(r.sf),r.ef]],C.red,4);p.circle(g.X(L(r.s0)),g.Y(r.e0),5,{fill:C.back,stroke:C.ink,width:2});
  const dot=p.dot(g.X(L(r.sf)),g.Y(r.ef),r.sf>r.sp?C.red:C.teal,5.5);
  return {scene:k.svg,chart:p.svg,legend:[[C.teal,'再壓縮段 Cr'],[C.red,'原始壓縮段 Cc'],[C.blue,'壓縮曲線'],[C.faint,'原始壓縮線延伸','dash']],probe:reader(p,g,[{name:'e',color:C.blue,points:pts,unit:'',d:3}],'σ′','tf/m²',x=>(10**x).toFixed(1)),tick(t){
   const u=ease((t%6)/3.4),d=drop*u,dish=o=>samples(30,v=>[x0+w*v,o+d*Math.sin(Math.PI*v)**2]),up=dish(top),mid=dish(top+22);sand.setAttribute('d',pathOf([...up,...[...mid].reverse()])+'Z');clay.setAttribute('d',pathOf([...mid,[x0+w,top+22+th],[x0,top+22+th]])+'Z');
   const f=fill*Math.min(1,(t%6)/1.2),yy=v=>top+d*Math.sin(Math.PI*v)**2;bank.setAttribute('d',f<1?'M0 0':pathOf([[x0+w*.14,yy(.14)],[x0+w*.3,yy(.3)-f],[x0+w*.7,yy(.7)-f],[x0+w*.86,yy(.86)],...samples(12,v=>[x0+w*(.86-.72*v),yy(.86-.72*v)])])+'Z');
   for(const [e,a,b] of bits){const up1=top+22+d*Math.sin(Math.PI*a)**2;set(e,{cx:px(x0+8+a*(w-16)),cy:px(up1+8+b*(top+22+th-up1-16))});}mark.to(x0+w+16,top-16,x0+w+16,top-16+Math.max(8,d+16));val.textContent=`沉陷 ${fix(r.S*u)} cm`;dot.pulse(t);
  }};
 }
};

// Gravity wall with a vertical back: sliding, overturning and base pressure.
export function computeGravityWall(p={}){
 const B=num(p.B,3),H=num(p.H,5),phi=num(p.phi,32),q=num(p.q,1),clay=num(p.clay,0)>=1,gamma=1.8,gc=2.4,top=.5,mu=.5,ca=4,Ka=Math.tan(Math.PI/4-phi*Math.PI/360)**2,P1=Ka*gamma*H*H/2,P2=Ka*q*H,Pa=P1+P2,Mo=P1*H/3+P2*H/2;
 function at(B){const W1=top*H*gc,W2=(B-top)*H/2*gc,V=W1+W2,Mr=W1*(B-top/2)+W2*(B-top)*2/3,x=(Mr-Mo)/V,e=B/2-x,T=clay?ca*B:mu*V;return {V,Mr,x,e,T,slide:T/Pa,turn:Mr/Mo,q1:x<=0?NaN:e<=B/6?V/B*(1+6*e/B):2*V/(3*x),q2:x<=0||e>B/6?0:V/B*(1-6*e/B)};}
 const now=at(B),width=x=>x<=0?0:now.e<=B/6?B:3*x,grid=range(80,t=>1.2+4.8*t),bad=[now.slide<1.5?'滑動':'',now.turn<2?'傾覆':''].filter(Boolean),zone=now.x<=0?'fall':bad.length?'bad':now.e>B/6?'lift':'ok';
 return {B,H,phi,q,clay,gamma,gc,top,mu,ca,Ka,P1,P2,Pa,Mo,...now,contact:width(now.x),zone,slideC:grid.map(x=>({x,v:at(x).slide})),turnC:grid.map(x=>({x,v:at(x).turn})),core:grid.find(x=>{const a=at(x);return Math.abs(a.e)<=x/6;})??Infinity,
  zoneLabel:zone==='fall'?'合力落在牆趾外：會翻倒':zone==='bad'?bad.join('、')+'安全係數不足':zone==='lift'?'合力在核心外：牆踵離開地面':'滑動、傾覆與偏心都符合',
  modeNote:`主動土壓力 ${fix(Pa)} tf／m。${clay?`牆底是飽和黏土，短期抗滑只有黏著力 ca·B＝${fix(now.T)} tf／m，牆再重也不會增加。`:`抗滑力是 μ·V＝${fix(now.T)} tf／m，牆越重越有利。`}合力偏心 e＝${fix(now.e,2)} m，${now.e<=B/6?'在':'超出'}中央三分之一（B／6＝${fix(B/6,2)} m）${now.e<=B/6?'內':''}。`};
}
const wall={
 compute:computeGravityWall,
 tone:r=>({fall:'danger',bad:'danger',lift:'warn',ok:'safe'})[r.zone],
 kpis:r=>[['滑動安全係數',fix(r.slide,2),''],['傾覆安全係數',fix(r.turn,2),''],['主動土壓力 Pa',fix(r.Pa),'tf/m'],['牆重 V',fix(r.V),'tf/m'],['合力偏心 e',fix(r.e,2),'m'],['最大基底壓力',Number.isFinite(r.q1)?fix(r.q1):'翻倒',Number.isFinite(r.q1)?'tf/m²':'']],
 draw(r){
  const k=board('重力牆的土壓力、合力與基底壓力'),s=Math.min(150/r.H,34),xb=258,y0=222,X=x=>xb-(r.B-x)*s,H=r.H*s;
  title(k,'力與基底壓力');right(k,`B ${fix(r.B)} m`);k.rect(xb,y0-H,464-xb,H,{fill:'#5a4a2f',opacity:.55});k.rect(16,y0,448,12,{fill:r.clay?C.body:'#5a4a2f'});k.text(456,y0-8,'砂',{at:'end',size:13,fill:C.soft});
  const ghost=k.path(pathOf([[X(0),y0],[X(r.B-r.top),y0-H],[xb,y0-H],[xb,y0]])+'Z',{stroke:C.faint,width:1.3,dash:'5 5'}),body=k.group({});body.path(pathOf([[X(0),y0],[X(r.B-r.top),y0-H],[xb,y0-H],[xb,y0]])+'Z',{fill:C.body,stroke:C.edge,width:2.2});
  if(r.q)for(let i=0;i<6;i++)k.arrow(C.blue,1.8).to(xb+18+i*32,y0-H-24,xb+18+i*32,y0-H-4);
  const unit=60/(r.Ka*(r.gamma*r.H+r.q)),ph=z=>r.Ka*(r.gamma*z+r.q)*unit;k.path(pathOf([[xb+4,y0-H],[xb+4+ph(0),y0-H],[xb+4+ph(r.H),y0],[xb+4,y0]])+'Z',{fill:C.amber,opacity:.45});const push=k.arrow(C.amber,5),weight=k.arrow(C.edge,4.4),R=k.arrow(C.red,5),slip=k.arrow(C.teal,4.4),arm=r.Mo/r.Pa*s;k.text(xb+88,y0-arm-8,`Pa ${fix(r.Pa)}`,{size:14,weight:600});
  // Base pressure under the wall, toe at the left.
  const q=Number.isFinite(r.q1)?r.q1:0,f=46/Math.max(q,18),yb=y0+18;if(q){k.path(pathOf([[X(0),yb],[X(r.contact),yb],[X(r.contact),yb+r.q2*f],[X(0),yb+r.q1*f]])+'Z',{fill:C.red,opacity:.5});k.text(Math.max(20,X(0)-6),yb+30,fix(r.q1),{at:X(0)>70?'end':'start',size:13.5,weight:600});}
  k.line(X(r.B/3),yb-4,X(r.B/3),yb+6,C.teal,2.4);k.line(X(2*r.B/3),yb-4,X(2*r.B/3),yb+6,C.teal,2.4);k.text(464,302,'基底壓力 tf/m²',{at:'end',size:13,fill:C.soft});k.text(464,322,'綠短線：中央三分之一',{at:'end',size:13,fill:C.soft});
  const p=board('底寬與安全係數'),g=axes(p,{x:[1,6,'牆底寬 B（m）'],y:[0,6,'安全係數'],ny:6});if(r.core<6)g.band(r.core,6,C.teal,'合力在中央三分之一內');g.hline(1.5,C.amber);g.hline(2,C.blue);g.curve(r.slideC,C.amber);g.curve(r.turnC,C.blue);p.text(g.x0+g.w-6,g.Y(1.5)+16,'滑動 1.5',{at:'end',size:13,fill:C.soft});p.text(g.x0+g.w-6,g.Y(2)-7,'傾覆 2.0',{at:'end',size:13,fill:C.soft});
  const dots=[p.dot(g.X(r.B),Math.max(g.y0,g.Y(r.slide)),C.amber,5.5),p.dot(g.X(r.B),Math.max(g.y0,g.Y(r.turn)),C.blue,5.5)];
  return {scene:k.svg,chart:p.svg,legend:[[C.amber,'滑動安全係數'],[C.blue,'傾覆安全係數']],probe:reader(p,g,[{name:'滑動',color:C.amber,points:r.slideC,unit:'',d:2},{name:'傾覆',color:C.blue,points:r.turnC,unit:'',d:2}],'B','m',2),tick(t){
   const c=t%4.5,u=c<2.4?ease(c/2.4):c<3.6?1:1-ease((c-3.6)/.9),tilt=r.turn<2?(2.2-r.turn)*5*u:0,move=r.slide<1.5?(1.6-r.slide)*26*u:0;body.root.setAttribute('transform',`translate(${px(-Math.min(move,22))} 0) rotate(${px(-Math.min(tilt,9))} ${px(X(0))} ${px(y0)})`);ghost.setAttribute('opacity',tilt||move?1:0);
   const w=.94+.06*Math.sin(t*3);push.to(xb+76,y0-arm,xb+4,y0-arm);weight.to(X(r.Mr/r.V),y0-H*.62,X(r.Mr/r.V),y0-H*.62+44*w);const rx=X(r.x),l=54;R.to(rx+l*r.Pa/Math.hypot(r.Pa,r.V)*1,y0-l*r.V/Math.hypot(r.Pa,r.V),rx,y0);slip.to(X(0)-8,y0+6,X(0)-8+24+18*Math.min(1,r.T/r.Pa)*w,y0+6);dots.forEach(d=>d.pulse(t));
  }};
 }
};

// Bored pile through settling clay into sand, with or without negative skin friction.
export function computePile(p={}){
 const L=num(p.L,22),D=num(p.D,.6),Hc=Math.min(num(p.Hc,10),L-1),cu=num(p.cu,3),Q=num(p.Q,80),down=num(p.nsf,1)>=1,Nq=40,Kt=.45,gc=.7,gs=1,per=Math.PI*D,Ap=per*D/4,zc=20*D,press=z=>{const s=x=>gc*Math.min(x,Hc)+gs*Math.max(0,x-Hc);return s(Math.min(z,zc));};
 const area=(a,b)=>{let s=0;const n=60;for(let i=0;i<n;i++)s+=press(a+(b-a)*(i+.5)/n)*(b-a)/n;return s;},Fc=per*cu*Hc,shaft=x=>per*Kt*area(Hc,x),Fs=shaft(L),Qp=Ap*Nq*press(L),Qu=Fc+Fs+Qp,usual=Qu/3,hold=Fs+Qp,dragged=hold/1.2-Fc,allow=down?Math.min(usual,dragged):usual,peak=down?Q+Fc:Q,zone=Q>allow+1e-9?'over':down&&dragged<usual?'drag':'ok';
 // Shaft resistance is taken up from the head downward; the toe carries what is left.
 const axial=z=>{const top=down?Q+per*cu*Math.min(z,Hc):Math.max(0,Q-per*cu*Math.min(z,Hc));return z<=Hc?top:Math.max(0,top-shaft(z));};
 return {L,D,Hc,cu,Q,down,Nq,Kt,per,Ap,zc,press,Fc,Fs,Qp,Qu,usual,hold,dragged,allow,peak,zone,axial,toe:axial(L),line:range(60,t=>({x:axial(L*t),v:L*t})),
  zoneLabel:{over:'樁頂載重超過容許值',drag:'負摩擦力控制容許載重',ok:'樁頂載重在容許範圍'}[zone],
  modeNote:down?`黏土下沉時把樁往下拉，負摩擦力 ${fix(Fc)} tf 由阻力變成載重，最大軸力 ${fix(peak)} tf 出現在中立點。依式 (5.3-8)，P＋Pfn 要小於（${fix(Qp)}＋${fix(Fs)}）／1.2＝${fix(hold/1.2)} tf。`
   :`黏土摩擦 ${fix(Fc)}、砂土摩擦 ${fix(Fs)}、樁底 ${fix(Qp)} tf，合計 ${fix(Qu)} tf，除以安全係數 3 得容許載重 ${fix(usual)} tf。${L>zc?`深度超過 20D＝${fix(zc)} m 以後，有效應力取定值。`:''}`};
}
const pile={
 compute:computePile,
 limits:v=>({Hc:[4,Math.min(16,v.L-2)]}),
 tone:r=>({over:'danger',drag:'warn',ok:'safe'})[r.zone],
 kpis:r=>[['黏土段摩擦力',(r.down?'−':'')+fix(r.Fc),'tf'],['砂土段摩擦力',fix(r.Fs),'tf'],['樁底支承力',fix(r.Qp),'tf'],['容許樁頂載重',fix(Math.max(0,r.allow)),'tf'],['樁身最大軸力',fix(r.peak),'tf'],['不計負摩擦的容許值',fix(r.usual),'tf']],
 draw(r){
  const k=board('單樁的摩擦力方向與地層沉陷'),y0=66,s=222/r.L,x=190,w=Math.max(16,r.D*34),Y=z=>y0+z*s,yc=Y(r.Hc);
  title(k,r.down?'黏土把樁往下拉':'土往上頂住樁');const clay=k.path('M0 0',{fill:C.body});k.rect(16,yc,348,322-yc,{fill:'#5a4a2f',opacity:.75});k.line(16,y0,364,y0,C.faint,1.4,'6 5');
  k.text(26,(y0+yc)/2+(r.down?10:6),`黏土 ${fix(r.Hc)} m`,{size:13.5});k.text(26,(yc+314)/2+4,'砂',{size:13.5});if(r.down){k.text(360,yc-7,'中立點',{at:'end',size:13.5,weight:600});k.line(x+w/2+24,yc,364,yc,C.amber,2,'4 4');}
  k.rect(x-w/2,y0-14,w,r.L*s+14,{fill:C.edge,stroke:C.ink,width:1.2});const load=k.arrow(C.red,5.4);k.text(x+w/2+10,y0-22,`P ${fix(r.Q,0)} tf`,{weight:700});
  const side=[];for(let z=1;z<r.L-.5;z+=r.L/11){const inClay=z<r.Hc,v=inClay?r.cu:r.Kt*r.press(z);side.push([k.arrow(inClay&&r.down?C.red:C.teal,2.8),z,v,inClay]);}const big=Math.max(...side.map(a=>a[2])),tip=k.arrow(C.teal,5);
  table(k,376,468,112,27,[['Pfn',r.down?fix(r.Fc,0):'0',C.red],['Qf',fix(r.down?r.Fs:r.Fs+r.Fc,0),C.teal],['Rp',fix(r.Qp,0),C.teal]]);
  const p=board('樁身軸力隨深度'),top=niceMax(Math.max(r.peak,r.Q)*1.12+1),g=axes(p,{x:[0,top,'樁身軸力（tf）'],y:[0,r.L,'深度（m）'],down:true});g.g.rect(g.x0,g.Y(0),g.w,g.Y(r.Hc)-g.Y(0),{fill:C.blue,opacity:.1});p.text(g.x0+g.w-8,g.Y(r.Hc)-8,'黏土',{at:'end',size:13,fill:C.soft});p.text(g.x0+g.w-8,g.Y(r.Hc)+19,'砂土',{at:'end',size:13,fill:C.soft});
  const other=computePile({...r,nsf:r.down?0:1}).line;g.curve(other.filter(q=>q.x<=top*1.02),C.faint,1.9,'6 5');g.area([{x:0,v:0},...r.line,{x:0,v:r.L}],C.blue,.16);g.curve(r.line,C.blue);const dot=p.dot(g.X(r.peak),g.Y(r.down?r.Hc:0),C.red,5.5),run=p.dot(g.X(r.Q),g.Y(0),C.blue,4.2);
  return {scene:k.svg,chart:p.svg,legend:[[C.blue,r.down?'有負摩擦力':'沒有負摩擦力'],[C.faint,r.down?'沒有負摩擦力':'有負摩擦力','dash'],[C.red,'最大軸力','ring']],probe:depthReader(p,g,r.L,z=>[`深度 ${z.toFixed(1)} m`,`軸力 ${fix(r.axial(z))} tf`]),tick(t){
   const sink=r.down?9*(1-Math.exp(-(t%7)*.9)):0;clay.setAttribute('d',pathOf([[16,y0+sink],[x-w/2-22,y0+sink],[x-w/2,y0+sink*.35],[x+w/2,y0+sink*.35],[x+w/2+22,y0+sink],[364,y0+sink],[364,yc],[16,yc]])+'Z');load.to(x,y0-54,x,y0-16);
   const n=.85+.15*Math.sin(t*3);for(const [a,z,v,inClay] of side){const l=(8+17*v/big)*n,y=Y(z),xx=x+w/2+9;if(inClay&&r.down)a.to(xx,y-l/2,xx,y+l/2);else a.to(xx,y+l/2,xx,y-l/2);}tip.to(x,Y(r.L)+26,x,Y(r.L)+3);const u=(t*.22)%1,q=r.line[Math.round(u*60)];run.to(g.X(q.x),g.Y(q.v));dot.pulse(t);
  }};
 }
};

// Compaction curve and zero-air-voids line; the curve itself is an assumed laboratory result.
export function computeCompaction(p={}){
 const w=num(p.w,14),effort=num(p.effort,1),Gs=num(p.Gs,2.68),target=num(p.target,95)/100,wn=num(p.wn,9),t=Math.log(effort)/Math.log(4.5),gmax=1.75+.15*t,wopt=16-3.5*t,full=x=>Gs/(1+x*Gs/100),curve=(x,m=gmax,o=wopt)=>Math.min(m-.0035*(x-o)**2,.99*full(x)),gd=curve(w),e=Gs/gd-1,S=w*Gs/e,RC=gd/gmax,half=Math.sqrt(gmax*(1-target)/.0035),zone=RC>=target-1e-9?'ok':w<wopt?'dry':'wet',add=10*gd*(w-wn);
 return {w,effort,Gs,target,wn,gmax,wopt,gd,e,S,RC,range:[wopt-half,Math.min(wopt+half,100*(.99/(target*gmax)-1/Gs))],wet:gd*(1+w/100),air:e/(1+e)*(1-S/100),solid:1/(1+e),water:e/(1+e)*S/100,add,zone,full,line:range(90,u=>({x:6+18*u,v:curve(6+18*u)})),standard:range(90,u=>({x:6+18*u,v:curve(6+18*u,1.75,16)})),zav:range(90,u=>({x:6+18*u,v:full(6+18*u)})),
  zoneLabel:{ok:'達到規定壓實度',dry:'偏乾：壓實度不足',wet:'偏濕：壓實度不足'}[zone],
  modeNote:`乾單位重 ${fix(gd,3)}，是最大乾單位重 ${fix(gmax,3)} 的 ${fix(100*RC)}%。含水量要控制在 ${fix(wopt-half)}～${fix(wopt+half)}% 才會達到 ${fix(100*target,0)}%。${zone==='wet'?'孔隙大半已經是水，再滾壓也擠不出去。':zone==='dry'?'水太少，土粒之間不滑動，壓不密。':'水剛好潤滑土粒，又還沒有占掉太多孔隙。'}`};
}
const compaction={
 compute:computeCompaction,
 tone:r=>r.zone==='ok'?'safe':r.zone==='dry'?'warn':'danger',
 kpis:r=>[['乾單位重 γd',fix(r.gd,3),'tf/m³'],['相對壓實度 RC',fix(100*r.RC),'%'],['飽和度 S',fix(r.S,0),'%'],['孔隙比 e',fix(r.e,3),''],['濕單位重 γ',fix(r.wet,3),'tf/m³'],[r.add>=0?'每方填土加水':'每方填土曬掉',fix(Math.abs(r.add),0),'kg']],
 draw(r){
  const k=board('滾壓中的土粒與三相比例'),y0=258,h0=126,dense=clamp((r.gd-1.35)/.55,0,1),end=h0*(1-.34*dense);
  title(k,'滾壓以後的土');right(k,`w ${fix(r.w)}%`);k.rect(20,y0,280,10,{fill:C.edge});const layer=k.rect(20,0,280,0,{fill:C.blue,opacity:.1+.4*r.water/(r.water+r.air)}),bits=scatter(96,23).map(([a,b,c])=>[k.circle(0,0,5+3.6*c,{fill:c>.5?'#d8b574':'#b98f4c',stroke:C.back,width:1}),a,b]);
  const roller=k.group({});roller.circle(0,0,28,{fill:C.body,stroke:C.edge,width:3});const spokes=[0,1,2].map(()=>roller.line(0,0,0,0,C.line,2.2)),bar=roller.line(0,0,44,-20,C.edge,4);k.text(20,296,'滾壓能量 '+fix(r.effort)+' 倍標準夯實',{size:13.5,fill:C.soft});
  const x=336,w=54,top=70,H=y0-top,parts=[['空氣',r.air,C.faint],['水',r.water,C.blue],['土粒',r.solid,'#b98f4c']];let y=top;for(const [name,v,color] of parts){k.rect(x,y,w,v*H,{fill:color,stroke:C.back,width:1.5});k.text(x+w+10,clamp(y+v*H/2+5,top+(name==='空氣'?8:name==='水'?34:60),y0-4),`${name} ${fix(100*v,0)}%`,{size:13.5});y+=v*H;}k.text(x,top-14,'體積比例',{size:13.5,fill:C.soft});
  const p=board('夯實曲線與零空氣孔隙線'),g=axes(p,{x:[6,24,'含水量 w（%）'],y:[1.4,2.1,'乾單位重（tf/m³）'],nx:9,ny:7});g.band(...r.range,C.teal,`RC ≥ ${fix(100*r.target,0)}%`);g.hline(r.target*r.gmax,C.amber);if(r.effort>1.05)g.curve(r.standard,C.faint,1.8,'6 5');g.curve(r.zav,C.red,1.9);g.curve(r.line,C.blue);p.circle(g.X(r.wopt),g.Y(r.gmax),4.5,{fill:C.back,stroke:C.ink,width:2});
  const dot=p.dot(g.X(r.w),g.Y(r.gd),C.blue,5.5);
  return {scene:k.svg,chart:p.svg,legend:[[C.blue,'夯實曲線'],[C.red,'零空氣孔隙線'],[C.amber,'規定乾單位重','dash'],...(r.effort>1.05?[[C.faint,'標準夯實','dash']]:[])],probe:reader(p,g,[{name:'γd',color:C.blue,points:r.line,unit:'',d:3},{name:'飽和',color:C.red,points:r.zav,unit:'',d:3}],'w','%',1),tick(t){
   const c=t%5,pass=Math.min(1,c/3.8),rx=20+280*pass,at=x=>{const u=x<rx-14?1:x>rx+14?0:(rx+14-x)/28;return mix(h0,end,ease(u));};
   for(const [e,a,b] of bits){const xx=28+a*264;set(e,{cx:px(xx),cy:px(y0-7-b*(at(xx)-14))});}set(layer,{y:px(y0-end),height:px(end)});const cx=clamp(rx,48,272);roller.root.setAttribute('transform',`translate(${px(cx)} ${px(y0-mix(h0,end,.5)-26)})`);spokes.forEach((l,i)=>{const th=cx/28+i*Math.PI/3;set(l,{x1:px(-24*Math.cos(th)),y1:px(-24*Math.sin(th)),x2:px(24*Math.cos(th)),y2:px(24*Math.sin(th))});});dot.pulse(t);
  }};
 }
};
export default {'soil-seepage':seepage,'soil-elogp':elogp,'soil-wall':wall,'soil-pile':pile,'soil-compaction':compaction};
