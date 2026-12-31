import {fig,ink,teal,rust,blue,grey,pale,steel} from '../step-parts.js?v=0.71.0';

export const FIGURES={
'past-reinforced-concrete-105-1':[
 fig('端部負彎矩','端部最大負彎矩','重力加地震的彎矩圖',266,'重力讓兩端都是負彎矩，地震讓一端更負、另一端變正。左端兩個同方向相加，得到最大的 32.44，頂筋用它設計。',k=>{
  const X=m=>78+30*m,L=7.5,s=1.05,g=x=>3.4*(L*x/2-x*x/2)-3.4*L*L/12,e=x=>-16.5+4.4*x,P=f=>Array.from({length:31},(_,i)=>[i*L/30,f(i*L/30)]);
  k.diag(P(g),X,v=>50-s*v);k.diag(P(e),X,v=>128-s*v);k.diag(P(x=>g(x)+e(x)),X,v=>214-s*v);
  k.text(66,54,'重力',ink,'end');k.text(66,132,'地震',ink,'end');k.text(66,218,'相加',ink,'end');k.text(X(0)+6,164,'−16.5',teal,'start');k.text(X(L)-4,104,'+16.5',teal,'end');k.text(X(0)+10,256,'−32.44',rust,'start');k.text(X(L)+8,218,'tf·m',grey,'start');k.text(X(3.75),92,'＋',grey);k.text(X(3.75),172,'＝',grey);
 }),
 fig('頂筋理論量','頂筋理論量','梁端斷面的力',246,'梁端是負彎矩，上面受拉、下面受壓。所以拉力筋放在頂部，壓力塊在底部，深度 7.29 cm。',k=>{
  k.rc3({b:35,h:70,c:8.576,a:7.2896,s:2.35,flip:true,na:'',Cc:'C',Ccy:-12,rows:[{d:63,n:3,t:1,f:'T'}],dims:[[0,63,'63']],x:86});k.text(86,238,'斷面');k.text(194,238,'應變',teal);k.text(264,238,'力',rust);k.guide('M200 176H350');k.text(320,170,'a＝7.29',rust);
 })],
'past-reinforced-concrete-105-2':[
 fig('塑鉸造成的剪力','塑鉸造成的剪力','兩端塑鉸和剪力平衡',216,'地震時兩端同時形成塑鉸，彎矩轉向相同。要靠一上一下的剪力平衡，大小是兩個彎矩相加再除以跨長。',k=>{
  k.beam(76,284,92);k.turn(70,92,true,'57.96',{r:24,at:[52,54]});k.turn(290,92,true,'36.17',{r:24,at:[308,54]});k.force(92,100,92,146,'12.55',rust,[102,142,'start']);k.force(268,146,268,100,'12.55',rust,[258,142,'end']);k.across(76,284,176,'7.5 m');k.text(180,80,'彎矩 tf·m，剪力 tf',grey);k.text(180,204,'(57.96＋36.17)/7.5',teal);
 }),
 fig('配置範圍','配置長度','梁端塑鉸區的箍筋',216,'塑鉸區從柱面起兩倍梁深，也就是 140 cm，箍筋每 15 cm 一組。第一組離柱面不超過 5 cm。',k=>{
  const s=1.5,x=74;k.box(24,20,50,160,steel,ink);k.box(x,46,270,70*s,'#f4f7f8',ink);k.line([[40,58],[340,58]],ink,4);k.line([[40,140],[340,140]],ink,3.4);
  for(let i=0;i<10;i++)k.line([[x+5*s+15*s*i,53],[x+5*s+15*s*i,145]],teal,2.2);for(const d of [165,176])if(x+d*s<342)k.line([[x+d*s,53],[x+d*s,145]],grey,2);
  k.across(x,x+140*s,178,'140 cm');k.text(49,196,'柱');k.across(x+35*s,x+50*s,36,'15 cm');k.text(210,206,'三肢 D10',teal);
 })],
'past-reinforced-concrete-105-3':[
 fig('彎矩比','端彎矩比','雙曲率的柱',236,'兩端彎矩讓柱子彎成 S 形，一半往左、一半往右。中間不會同時很大，所以彎矩比取負值，放大也比較少。',k=>{
  const y0=54,y1=190;k.guide(`M96 ${y0}V${y1}`);k.curve(t=>[96-20*Math.sin(2*Math.PI*t),y0+(y1-y0)*t],0,1,ink,5);k.turn(96,y0,true,'40',{r:20,at:[134,46]});k.turn(96,y1,true,'35',{r:20,from:10,to:170,at:[134,206]});k.force(96,14,96,40,'130 tf',rust,[106,24,'start']);k.force(96,230,96,212,'',rust);
  k.line([[258,y0],[258,y1]],ink,2);const m=y0+(y1-y0)*40/75;k.poly([[258,y0],[258+56,y0],[258,m]],pale,teal);k.poly([[258,m],[258,y1],[258-49,y1]],pale,teal);k.text(290,46,'40',teal);k.text(230,206,'35',teal);k.text(262,228,'彎矩圖 tf·m');
 }),
 fig('放大係數','放大係數','軸力越大，放大越多',216,'軸力越靠近 0.75P_c，彎矩放大得越快。本題軸力 130 tf，放大 1.25 倍。算出來小於 1 時仍取 1。',k=>{
  const {X,Y,plot}=k.axes({x:[0,215],y:[0,4],left:46,right:336,top:28,bottom:166,xName:'軸力（tf）',yName:'δ'});const f=p=>Math.max(1,.4/(1-p/191.146));plot(f,0,172);k.guide(`M${X(191.146)} ${Y(0)}V${Y(4)}`);k.guide(`M${X(130)} ${Y(0)}V${Y(f(130))}H${X(0)}`);k.dot(X(130),Y(f(130)));k.text(X(130)-6,Y(f(130))-10,'1.25',rust,'end');k.text(X(130),184,'130');k.text(X(191),184,'191');k.text(X(0)-8,Y(1)+5,'1',ink,'end');k.text(X(191)+6,Y(3.4),'0.75P_c',grey,'start');
 })],
'past-reinforced-concrete-105-4':[
 fig('鋼腱應力損失','鋼腱應力損失','混凝土縮短，鋼腱也縮短',206,'鋼腱一放鬆，混凝土就被壓短。鋼腱和混凝土黏在一起，跟著縮短一樣的長度，拉力就變小了。圖中縮短量有放大。',k=>{
  k.box(40,40,280,46,'#eef2f4',grey);k.line([[40,72],[320,72]],blue,3.4);k.text(180,30,'放鬆前');k.box(56,120,248,46,pale,ink);k.line([[56,152],[304,152]],blue,3.4);k.force(28,152,54,152,'',rust);k.force(332,152,306,152,'',rust);k.guide('M40 86V178');k.guide('M320 86V178');k.text(180,110,'放鬆後');k.text(180,190,'兩端縮短，鋼腱應力少 459.7 kgf/cm²',teal);k.text(76,66,'鋼腱',blue);
 }),
 fig('底部','底部應力','兩種應力相加',226,'鋼腱在中心下方，除了整片壓緊，還會把梁往上拱。底部壓力加大到 105.7，頂部反而受拉 21.1。單位 kgf/cm²。',k=>{
  const t=44,b=168,s=.42,D=(x,a,c)=>{k.line([[x,t],[x,b]],ink,2);k.poly([[x,t],[x+a*s,t],[x+c*s,b],[x,b]],a<0?'#eef2f4':'#f8e3da',rust,1.8);};
  k.box(20,t,42,b-t,'#eef2f4',ink);k.dot(41,b-31,5,blue);D(92,42.266,42.266);D(188,-63.399,63.399);D(286,-21.133,105.665);k.text(76,110,'');k.text(140,110,'＋',grey);k.text(236,110,'＝',grey);
  k.text(102,190,'42.3');k.text(204,190,'63.4');k.text(164,34,'−63.4',blue);k.text(304,190,'105.7',rust);k.text(276,34,'−21.1',blue);k.text(102,34,'42.3');k.text(104,214,'P/A',grey);k.text(196,214,'Pe/S',grey);k.text(304,214,'相加',grey);
 })]
};
