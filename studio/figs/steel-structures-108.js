import {fig,ink,teal,rust,blue,grey,pale,steel} from '../step-parts.js?v=0.70.0';

export const FIGURES={
'past-steel-structures-108-1':[
 fig('特別的位置','比較表','三種防蝕層刮傷後的樣子',216,'塗裝只靠擋水，刮破的地方鋼材會直接生鏽。鋅層和噴塗的鋅、鋁會先替鋼材腐蝕，刮傷旁邊的鋼材還受到保護。',k=>{
  [['塗裝',[['#cfe0ee',10],['#dfe9d6',8],['#e8d6c8',7]],'鋼材生鏽',rust],['熱浸鍍鋅',[['#b9c6cc',11]],'鋅先腐蝕',teal],['金屬熱噴塗',[['#eef2f4',4],['#c8cfd6',18]],'鋅鋁先腐蝕',teal]].forEach(([n,L,t,c],i)=>{
   const x=20+114*i,y=118;k.box(x,y,96,44,steel,ink);let h=y;for(const [f,d] of L.slice().reverse()){h-=d;k.box(x,h,38,d,f,ink);k.box(x+58,h,38,d,f,ink);}
   if(c===rust)k.poly([[x+38,y],[x+58,y],[x+54,y+10],[x+44,y+12]],'#c9764f',rust);else{k.line([[x+36,h],[x+31,y]],c,3);k.line([[x+60,h],[x+65,y]],c,3);}
   k.text(x+48,60,n);k.text(x+48,184,t,c);k.text(x+48,146,'鋼材',grey);k.force(x+48,74,x+48,y-14,'',grey);});
  k.text(180,30,'箭頭處是刮傷',grey);
 })],
'past-steel-structures-108-2':[
 fig('判斷','力的平衡','混凝土夠不夠力',156,'整塊版能壓 669 tf，鋼梁全部降伏只有 277 tf。混凝土用不完，壓力塊只占版的上面一部分。單位 tf。',k=>{
  k.compare([['整塊版受壓',669.38,'669.4',grey],['鋼梁全降伏',277,'277',teal]],{x:114,y:36,scale:.27,step:46,h:26});
 }),
 fig('力臂','力臂','合成斷面的塑性應力',236,'版頂 6.2 cm 受壓，整根鋼梁受拉。壓力中心在 a 的一半，拉力中心在鋼梁半深，兩者相距 36.9 cm。',k=>{
  const s=2.7,y=26,Y=d=>y+s*d;k.box(20,Y(0),124,15*s,'#eef2f4',ink);k.box(20,Y(0),124,6.2073*s,'#f3c9b8',rust);k.H(82,Y(15),54,50*s,6,5);
  k.box(216,Y(0),40,6.2073*s,'#f3c9b8',rust);k.poly([[212,Y(15)],[196,Y(15)],[196,Y(65)],[212,Y(65)]],'#dbeaf9',blue);k.line([[212,Y(0)],[212,Y(65)]],ink,1.6);
  k.force(300,Y(3.1),258,Y(3.1),'C',rust,[310,Y(3.1)+5]);k.force(212,Y(40),258,Y(40),'T＝277 tf',blue,[222,Y(40)+20,'start']);k.upright(284,Y(3.1),Y(40),'36.9 cm');k.text(206,Y(3.1)+5,'a＝6.2',rust,'end');k.text(82,Y(12),'版厚 15 cm',grey);
 })],
'past-steel-structures-108-3':[
 fig('B 點彎矩','B 點的外加彎矩','偏心載重移到柱上',226,'12 tf 偏離柱心 1 m，移到柱心時要補一個 12 tf·m 的力偶。A、B、C 都有側向支撐，力偶由上下兩段一起抵抗。',k=>{
  const y=[30,86,196];for(const x of [84,262]){k.line([[x,y[0]],[x,y[2]]],ink,5.5);y.forEach(v=>k.dot(x,v));k.line([[x-24,y[1]],[x-6,y[1]]],grey,3);k.text(x-14,y[0]+6,'A',ink,'end');k.text(x-30,y[1]+5,'B',ink,'end');k.text(x-14,y[2]+4,'C',ink,'end');}
  k.line([[84,86],[128,86]],ink,5);k.force(128,42,128,81,'12 tf',rust,[134,40]);k.across(84,128,112,'1 m');k.force(168,120,206,120,'',grey);
  k.turn(262,86,true,'12 tf·m',{r:22,at:[320,72]});k.force(262,94,262,136,'12 tf',rust,[272,134,'start']);k.upright(20,86,196,'6 m');k.upright(20,30,86,'3 m');
 }),
 fig('BC 的軸力','BC 段的軸力','彎矩和軸力怎麼分',236,'兩段的分配都和長度成反比，短的 AB 分到三分之二。AB 被往下拉，是拉力；BC 被壓住，是壓力。',k=>{
  const y=[36,88,192],s=5;k.line([[96,y[0]],[96,y[2]]],ink,3);k.poly([[96,y[0]],[96+8*s,y[1]],[96,y[1]]],pale,teal,2.4);k.poly([[96,y[1]],[96-4*s,y[1]],[96,y[2]]],pale,teal,2.4);
  k.text(144,y[1]+2,'8',teal,'start');k.text(68,y[1]+8,'4',teal,'end');k.text(96,222,'彎矩 tf·m');
  k.line([[262,y[0]],[262,y[2]]],ink,3);k.box(262,y[0],8*s,y[1]-y[0],'#dbeaf9',blue);k.box(262-4*s,y[1],4*s,y[2]-y[1],'#f8e3da',rust);k.text(310,68,'8 拉',blue,'start');k.text(234,146,'4 壓',rust,'end');k.text(262,222,'軸力 tf');
  for(const x of [96,262]){k.text(x-8,y[0]+4,'A',ink,'end');k.text(x+8,y[2]+4,'C',ink,'start');}k.text(180,y[1]+5,'B',grey);
 })],
'past-steel-structures-108-4':[
 fig('形心往上移','組合形心往上移的距離','加蓋板後的斷面',226,'蓋板把形心往上拉 10.87 cm。蓋板離新形心還有 15.38 cm，這兩個距離用來算慣性矩和面積矩。',k=>{
  const s=2.9,t=34,Y=d=>t+s*d;k.box(96-30*s/2,t,30*s,2.5*s,'#c7d3d9',ink);k.H(96,Y(2.5),20*s,50*s,1.6*s,4);k.line([[36,Y(1.25)],[250,Y(1.25)]],grey,1.4,'5 4');k.line([[36,Y(27.5)],[250,Y(27.5)]],grey,1.6,'5 4');k.line([[36,Y(16.63)],[250,Y(16.63)]],teal,2.2);
  k.upright(196,Y(1.25),Y(16.63),'15.38 cm');k.upright(196,Y(16.63),Y(27.5),'10.87 cm');k.text(256,Y(16.63)+5,'新形心',teal,'start');k.text(256,Y(27.5)+18,'鋼梁形心',grey,'start');k.text(256,Y(1.25)+4,'蓋板中心',grey,'start');
 }),
 fig('每一個節距','每一個間距的剪力','斷續銲道的俯視圖',176,'每 150 mm 有一段銲道，兩側都有。這 150 mm 長度內累積的剪力 11.46 tf，全部由這一段銲道承受。',k=>{
  k.box(26,48,308,60,'#c7d3d9',ink);for(const x of [44,140,236])for(const y of [48,108])k.line([[x,y],[x+34,y]],rust,7);
  k.across(61,157,144,'150 mm');k.guide('M61 112V148');k.guide('M157 112V148');k.across(140,174,34,'L');k.text(180,84,'蓋板');k.text(270,144,'剪力 11.46 tf',blue);
 })]
};
