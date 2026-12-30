import {fig,ink,teal,rust,blue,grey,pale} from '../step-parts.js?v=0.68.0';

export const FIGURES={
'past-structural-analysis-115-1':[
 fig('兩點靠近多少','彈簧兩端靠近的距離','還沒裝彈簧時的下垂量',230,'AB 很長，端點下垂 54 mm；DC 很短，只有 0.67 mm。B 往 C 靠近 53.33 mm，彈簧被壓，會把 B 往上頂、把 C 往下壓。位移已放大。',k=>{
  const X=m=>36+18*m,y=70,z=158;k.guide(`M${X(0)} ${y}H${X(12)}`);k.guide(`M${X(12)} ${z}H${X(16)}`);
  k.load(X(0),X(12),y,'5 kN/m',{h:16});const w=(s)=>s*s*(6-4*s+s*s)/3;k.curve(t=>[X(12*t),y+46*w(t)],0,1);k.curve(t=>[X(16-4*t),z+4*w(t)],0,1);
  k.support(X(0),y,'fixed-left');k.support(X(16),z,'fixed-right');k.spring(X(12),y+46,z+4,blue);k.dot(X(12),y+46);k.dot(X(12),z+4);
  k.upright(X(12)+14,y,y+46,'54 mm',1,rust);k.text(X(12)-12,z+22,'0.67 mm',rust,'end');k.text(X(0)+14,y+22,'A');k.text(X(12)-14,y+58,'B');k.text(X(12)-14,z-2,'C');k.text(X(16)-14,z+24,'D');
  k.across(X(0),X(12),212,'12 m');k.across(X(12),X(16),212,'4 m');
 }),
 fig('AB 正峰值','極值大小','兩梁的彎矩圖',244,'AB 被彈簧頂著，靠近 B 的一段變成下緣受拉，最大 42.44。靠 A 的一段仍是上緣受拉。DC 多了彈簧往下壓，整段都是負的。單位 kN·m。',k=>{
  const X=m=>40+18*m,R=20.601,Y=v=>92-.6*v,Z=v=>170-.45*v,a=Array.from({length:41},(_,i)=>{const x=12*i/40,s=12-x;return [x,R*s-2.5*s*s];}),b=Array.from({length:21},(_,i)=>{const s=4*i/20;return [12+s,-R*s-2.5*s*s];});
  k.diag(a,X,Y);k.diag(b,X,Z);k.mark(X(7.88),Y(42.44),'42.44',rust,0,-9,'middle');k.text(X(0)+8,Y(-112.79)+18,'−112.79',teal,'start');k.text(X(16)-10,Z(-122.4)+4,'−122.40',teal,'end');
  k.text(X(0)-12,Y(0)+4,'A');k.text(X(12)+12,Y(0)+4,'B');k.text(X(12)-12,Z(0)+4,'C');k.text(X(16)+12,Z(0)+4,'D');k.guide(`M${X(7.88)} ${Y(42)}V${Y(0)}`);k.across(X(0),X(7.88),34,'7.88 m');
 })],
'past-structural-analysis-115-2':[
 fig('為什麼按跨度分','兩跨的 B 端轉角','在 B 裝鉸後轉一個單位角',190,'想知道 B 的彎矩影響線，就在 B 裝鉸，讓兩側相對轉 1 rad。端矩相同時，跨度越長轉得越多，所以按 12 比 16 分。',k=>{
  const X=m=>36+10.3*m,y=66,f=(s,L,t)=>y+t*L*60*.12*(s/L-(s/L)**3);
  k.guide(`M${X(0)} ${y}H${X(28)}`);k.curve(s=>[X(s),f(s,12,.42857)],0,12);k.curve(s=>[X(28-s),f(s,16,.57143)],0,16);
  k.support(X(0),y+2,'pin');k.support(X(28),y+2,'roller');k.support(X(12),y+5,'roller');k.hinge(X(12),y);
  k.line([[X(12),y],[X(12)-52,y+36]],blue,1.8,'6 5');k.line([[X(12),y],[X(12)+56,y+48]],rust,1.8,'6 5');
  k.text(X(12)-44,y+58,'0.4286',blue,'end');k.text(X(12)+64,y+72,'0.5714',rust,'start');k.text(X(12),y-16,'B，合計 1');k.text(X(0),y-14,'A');k.text(X(28),y-14,'C');
  k.across(X(0),X(12),178,'12 m');k.across(X(12),X(28),178,'16 m');
 }),
 fig('畫圖','要標的內容','B 截面彎矩影響線',198,'兩跨都是負的：力放在哪一跨，B 都是上緣受拉。最不利的位置在 BC 跨、距 B 6.76 m，縱距 −1.76 m。',k=>{
  const X=m=>36+10.3*m,Y=v=>52-46*v,f=(s,L,t)=>t*L/2*((s/L)**3-s/L),p=[...Array.from({length:31},(_,i)=>[12*i/30,f(12*i/30,12,.42857)]),...Array.from({length:31},(_,i)=>[12+16*i/30,f(16-16*i/30,16,.57143)])];
  k.diag(p,X,Y);k.mark(X(6.928),Y(-.98974),'−0.990 m',rust,0,20,'middle');k.mark(X(18.762),Y(-1.7595),'−1.760 m',rust,0,20,'middle');
  k.guide(`M${X(6.928)} ${Y(0)}V${Y(-.98)}`);k.guide(`M${X(18.762)} ${Y(0)}V${Y(-1.75)}`);k.across(X(6.928),X(12),36,'5.07 m');k.across(X(12),X(18.762),36,'6.76 m');
  k.text(X(0)-10,Y(0)-8,'A');k.text(X(12)+10,Y(0)+22,'B');k.text(X(28),Y(0)-8,'C');k.across(X(0),X(12),188,'12 m');k.across(X(12),X(28),188,'16 m');
 })],
'past-structural-analysis-115-3':[
 fig('修正 D 鉸端','修正 D 為鉸','AD 梁把 D 改成鉸',196,'兩端先固定，各 240。D 其實是鉸，把 D 的 240 放掉，一半 120 傳到 A，A 變成 360。單位 kN·m。',k=>{
  const row=(y,pin)=>{k.beam(70,290,y);k.load(70,290,y,'',{h:14});k.support(70,y,'fixed-left');if(pin)k.support(290,y+3,'pin');else k.support(290,y,'fixed-right');
   k.turn(70,y,false,'',{r:19});k.text(50,y-8,pin?'360':'240',teal,'end');if(!pin){k.turn(290,y,true,'',{r:19});k.text(312,y-8,'240',teal,'start');}k.text(84,y+22,'A');k.text(268,y+22,'D');};
  row(58,false);row(140,true);k.text(180,26,'20 kN/m',rust);k.arrow(180,78,180,104,'force',grey);k.across(70,290,188,'12 m');
 }),
 fig('MBC','MBC','B 接頭的彎矩平衡',200,'三根桿在 B 的端矩相加要等於 0：208.55＋64.55−273.10＝0。算完用這個檢查最快。單位 kN·m。',k=>{
  const x=140,y=106;k.line([[x,22],[x,190]],ink,5);k.line([[x,y],[320,y]],ink,5);k.box(x-9,y-9,18,18,'#dfe7ec');
  k.turn(x,50,true,'',{r:18,color:teal});k.text(x+28,46,'BA 柱 208.55',teal,'start');k.turn(x,164,true,'',{r:18,color:teal});k.text(x+28,178,'BC 柱 64.55',teal,'start');k.turn(232,y,false,'',{r:18,color:rust});k.text(232,y-28,'BE 梁 −273.10',rust);
  k.text(x-22,y+5,'B');k.text(x-16,30,'A',grey);k.text(x-16,188,'C',grey);k.text(334,y+5,'E',grey);
 })],
'past-structural-analysis-115-4':[
 fig('K11','K11','只讓 B 轉 1 rad',222,'鎖住 C 和側移，只轉 B。柱要 4EI/L、梁也要 4EI/L，合起來就是 K₁₁。傳到 C 的一半是 K₁₂，鎖住側移要的力是 K₁₃。',k=>{
  const a=[80,196],b=[80,60],c=[270,60],d=[270,150];k.guide(`M${a}V${b[1]}H${c[0]}V${d[1]}`);
  k.flex(a,b,[0,-136],[50,-130]);k.flex(b,c,[180,66],[190,0]);k.frame([c,d]);k.support(...a,'fixed');k.support(...d,'fixed');k.box(c[0]-7,c[1]-7,14,14,'#dfe7ec');
  k.turn(...b,true,'146667',{r:20,at:[104,30,'middle']});k.turn(...c,true,'20000',{r:20,color:blue,at:[c[0],28,'middle']});k.force(344,60,298,60,'26667',rust,[322,82]);
  k.text(60,72,'B');k.text(c[0]+18,96,'C');k.text(54,200,'A');k.text(d[0]+34,154,'D');k.upright(28,60,196,'6 m',1);k.across(80,270,216,'12 m');k.upright(248,60,150,'4 m',-1);
 }),
 fig('K33','K33','只讓架子右移 1 m',222,'鎖住兩個轉角，只推側移。每根柱都是兩端不轉的柱，勁度 12EI/L³。短柱雖然 I 較小，但高度只有 4 m，反而比較硬。單位 kN/m。',k=>{
  const a=[80,196],b=[80,60],c=[250,60],d=[250,150],s=30;k.guide(`M${a}V${b[1]}H${c[0]}V${d[1]}`);
  k.flex(a,[b[0]+s,b[1]],[0,-136],[0,-136]);k.flex(d,[c[0]+s,c[1]],[0,-90],[0,-90]);k.line([[b[0]+s,b[1]],[c[0]+s,c[1]]],ink,4.5);k.support(...a,'fixed');k.support(...d,'fixed');
  k.force(30,60,74,60,'27639',rust,[48,48]);k.text(114,140,'8889',teal,'start');k.text(290,122,'18750',teal,'start');k.across(b[0],b[0]+s,38,'1');k.text(54,200,'A');k.text(284,156,'D');k.text(b[0]+s+14,82,'B');k.text(c[0]+s+16,58,'C');
 }),
 fig('f1','f₁：B 點力矩','兩端先鎖住時的固定端矩',222,'先鎖住 B、C 算固定端矩，再把符號反過來就是節點力。B 點 60−30＝30，C 點 −60。AB 柱的水平力有一半 30 kN 送到上面。',k=>{
  const a=[92,190],b=[92,70],c=[272,70],d=[272,150];k.frame([a,b,c,d]);k.support(...a,'fixed');k.support(...d,'fixed');k.push(92,76,186,'10',{at:[60,136,'end'],h:18});k.text(58,156,'kN/m',rust,'end');k.load(96,268,70,'5 kN/m',{h:16});
  k.turn(116,70,false,'',{r:15});k.text(124,102,'60',teal,'start');k.turn(248,70,true,'',{r:15});k.text(238,102,'60',teal,'end');k.turn(92,100,true,'',{r:15,color:blue});k.text(112,124,'30',blue,'start');k.turn(92,170,false,'',{r:15,color:blue});k.text(112,182,'30',blue,'start');
  k.text(78,62,'B');k.text(290,74,'C');k.text(66,206,'A');k.text(304,156,'D');k.text(196,196,'單位 kN·m',grey);
 })]
};
