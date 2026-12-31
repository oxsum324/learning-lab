import {fig,ink,teal,rust,blue,grey,pale} from '../step-parts.js?v=0.73.0';

export const FIGURES={
'past-structural-analysis-109-1':[
 fig('ab 段','ab 段','把 c 的牆拿掉，換成力 X',206,'c 點只能上下滑，牆只給水平力 X。切開 ab 看右邊：X 的力臂是 3 m，68 kN 的力臂是 (6−x)。',k=>{
  const a=[52,64],b=[172,64],c=[292,154],p=[232,109];k.frame([a,b,c]);k.support(...a,'fixed-left');k.dot(...b);k.dot(...c);
  k.force(232,52,232,103,'68 kN',rust,[232,44]);k.force(298,154,340,154,'X',blue,[326,144]);k.across(172,232,196,'2 m');k.across(232,292,196,'2 m');k.across(52,172,196,'4 m');
  k.upright(316,64,140,'3 m',-1);k.line([[102,46],[102,82]],rust,2.4,'5 4');k.text(102,102,'切面',rust);k.across(52,102,36,'x');k.text(64,88,'a',ink,'start');k.text(172,50,'b');k.text(284,174,'c');
 }),
 fig('b 斷面','b 斷面','彎矩圖',216,'畫在受拉側，單位 kN·m。a 端上緣受拉 191，b 變成下緣受拉 81，c 是滾支所以是零。',k=>{
  const s=.3,a=[52,86],b=[172,86],c=[292,176];k.along(a,b,[[0,191*s],[1,-81*s]]);k.along(b,c,[[0,-81*s],[.5,-108.5*s],[1,0]]);k.frame([a,b,c]);k.support(...a,'fixed-left');k.dot(...c);
  k.text(66,30,'191',teal,'start');k.text(150,126,'81',teal);k.text(66,106,'a');k.text(178,74,'b');k.text(306,180,'c');
 })],
'past-structural-analysis-109-2':[
 fig('兩個未知數','下沉造成的剪力','受力後的變形',216,'上下兩根梁受力相同，變形也一樣，中間豎桿不受軸力。左右對稱，所以只剩 b 點的下沉和轉角兩個未知數。形狀已放大。',k=>{
  const X=m=>36+24*m,d=20;for(const [y,n] of [[60,'abcd'],[150,'efgh']]){
   k.guide(`M${X(0)} ${y}H${X(12)}`);k.flex([X(0),y],[X(4),y+d],[96,0],[96,22]);k.flex([X(4),y+d],[X(6),y+d+9],[48,11],[48,0]);k.flex([X(6),y+d+9],[X(8),y+d],[48,0],[48,-11]);k.flex([X(8),y+d],[X(12),y],[96,-22],[96,0]);
   k.support(X(0),y,'fixed-left');k.support(X(12),y,'fixed-right');[0,4,8,12].forEach((m,i)=>k.text(X(m)+(i===0?12:i===3?-12:i===1?-10:12),y+(i%3?-8:-10),n[i]));
   k.force(X(6),y-26,X(6),y+d+2,'12 kN',rust,[X(6),y-32]);}
  k.flex([X(4),80],[X(4),170],[-20,90],[-20,90]);k.flex([X(8),80],[X(8),170],[20,90],[20,90]);k.line([[X(4),60],[X(4),78]],blue,2.6);k.text(X(4)+10,76,'下沉',blue,'start');
 }),
 fig('b 端','b 端','ab 桿的端矩與彎矩圖',226,'a 端是上緣受拉 14，b 端是下緣受拉 10，中間直線連過去。桿端矩逆時針為負，所以兩端都是負值。單位 kN·m。',k=>{
  const a=[82,68],b=[278,68];k.beam(82,278,68);k.dot(...a);k.dot(...b);k.turn(82,68,false,'14',{r:20,at:[52,48]});k.turn(278,68,false,'10',{r:20,at:[308,48]});k.force(82,120,82,78,'6 kN',blue,[70,118,'end']);k.force(278,78,278,120,'6 kN',blue,[290,118,'start']);
  k.text(100,58,'a');k.text(260,58,'b');k.diag([[0,-14],[4,10]],m=>82+49*m,v=>168+2.2*v);k.text(74,142,'14',teal,'end');k.text(286,196,'10',teal,'start');k.across(82,278,218,'4 m');
 })],
'past-structural-analysis-109-3':[
 fig('c 點上移','c 點上移量','在 b 往上推',196,'拿掉 b 的支承，往上推到剛好 1。推力一半傳到 c，把右邊的懸臂抬高 z；c 抬高又把 b 帶高 z 的一半。',k=>{
  const X=m=>40+40*m,y=128,s=50;k.guide(`M${X(0)} ${y}H${X(7)}`);const p=.35294,z=3*p;k.curve(x=>[X(x),y-s*(z*x/4+p*x*(12-x*x)/12)],0,2,ink,4);k.curve(t=>[X(4-t),y-s*(z*(4-t)/4+p*t*(12-t*t)/12)],0,2,ink,4);k.curve(q=>[X(7-q),y-s*z*q*q*(9-q)/54],0,3,ink,4);
  k.line([[X(0),y],[X(4),y-s*z]],blue,1.8,'6 5');k.support(X(0),y+3,'pin');k.support(X(7),y,'fixed-right');k.force(X(2),y+44,X(2),y-s+6,'推力',rust,[X(2)+12,y+42,'start']);k.dot(X(2),y-s);
  k.line([[X(4),y],[X(4),y-s*z+6]],blue,2.4);k.hinge(X(4),y-s*z);k.text(X(4)+10,y-14,'z',blue,'start');k.text(X(2)-10,y-s-4,'1',rust,'end');k.text(X(0)-12,y-10,'a');k.text(X(2)-14,y+18,'b');k.text(X(4),y-s*z-14,'c');k.text(X(7)-14,y-12,'d');
 }),
 fig('畫圖','描述圖形','b 反力影響線',196,'最高點不在 b，而在 b、c 中間的 x＝3 m。c 是鉸，線在那裡有折角。',k=>{
  const X=m=>40+40*m,y=126,s=72,p=.35294,z=3*p,f=x=>z*x/4+p*x*(12-x*x)/12,g=t=>z*(4-t)/4+p*t*(12-t*t)/12;
  k.diag([...Array.from({length:11},(_,i)=>[i*.2,f(i*.2)]),...Array.from({length:11},(_,i)=>[2+i*.2,g(2-i*.2)]),...Array.from({length:16},(_,i)=>[4+i*.2,z*(3-i*.2)**2*(6+i*.2)/54])],X,v=>y-s*v);
  [[2,1],[3,1.1176],[4,z]].forEach(([m,v])=>{k.guide(`M${X(m)} ${y}V${y-s*v}`);k.dot(X(m),y-s*v);});k.text(X(2)-10,y-s-4,'1',rust,'end');k.text(X(3),y-s*1.1176-10,'1.118',rust);k.text(X(4)+10,y-s*z-2,'1.059',rust,'start');
  ['a','b','','c'].forEach((t,i)=>t&&k.text(X([0,2,3,4][i]),y+20,t));k.text(X(7),y+20,'d');k.across(X(0),X(3),176,'3 m');
 })],
'past-structural-analysis-109-4':[
 fig('剛架矩陣','屋頂的力','剛架和牆怎麼一起出力',226,'連桿不伸縮，所以每一層剛架和牆移動一樣多，兩邊的勁度可以直接相加。連桿的力就是牆分到的力。',k=>{
  const y=[196,122,48];k.line([[76,196],[76,48]],ink,3.4);k.line([[156,196],[156,48]],ink,3.4);for(const h of [122,48]){k.line([[76,h],[156,h]],ink,7);k.line([[156,h],[212,h]],blue,3);k.hinge(162,h);k.hinge(208,h);k.force(34,h,72,h,'60',rust,[24,h+5]);}
  k.box(214,48,56,148,'#dfe5e8',ink);k.ground(60,290,196);k.text(242,126,'牆');k.text(116,164,'剛架');k.text(184,38,'連桿',blue);k.text(76,34,'a');k.text(142,38,'b');k.text(142,112,'e');k.text(172,190,'h',ink,'start');
  k.upright(306,48,122,'3.2 m');k.upright(306,122,196,'3.2 m');
 }),
 fig('eh 柱剪力','柱的剪力','eh 柱的變形與彎矩',226,'柱頂往右移 1 mm，上下兩端都不能轉，反曲點在正中間。兩端彎矩都是 30 kN 乘 1.6 m，等於 48 kN·m。',k=>{
  const t=52,b=184;k.guide(`M80 ${b}V${t}`);k.path(`M80 ${b}C80 ${b-60} 108 ${t+60} 108 ${t}`,ink,4.5);k.line([[86,t],[130,t]],ink,6);k.support(80,b,'fixed');k.dot(94,118);k.force(134,t,170,t,'30 kN',rust,[158,t-10]);k.across(80,108,34,'1 mm');k.text(70,118,'反曲點',rust,'end');k.text(120,72,'e');k.text(104,180,'h');
  k.along([262,b],[262,t],[[0,38],[1,-38]]);k.line([[262,b],[262,t]],ink,4);k.text(236,204,'48 kN·m',teal);k.text(290,42,'48 kN·m',teal);k.upright(318,118,b,'1.6 m',-1);k.line([[262,118],[322,118]],grey,1.2,'4 4');
 })]
};
