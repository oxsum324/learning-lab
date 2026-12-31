import {fig,ink,teal,rust,blue,grey,pale} from '../step-parts.js?v=0.73.0';

const truss=(k,names=true)=>{
 const X=m=>120+30*m,Y=m=>204-20*m,A=[X(0),Y(0)],E=[X(6),Y(0)],B=[X(0),Y(4)],C=[X(0),Y(8)],D=[X(3),Y(4)];
 k.frame([A,B,C,D,E],[A,D],[B,D]);k.support(A[0],A[1]+3,'pin');k.support(E[0],E[1]+3,'pin');[A,B,C,D,E].forEach(p=>k.dot(...p));
 if(names){k.text(A[0]-18,A[1]+8,'A');k.text(E[0]+18,E[1]+8,'E');k.text(C[0]+14,C[1]-6,'C');k.text(D[0]+14,D[1]-4,'D');}
 return {A,B,C,D,E};
};
export const FIGURES={
'past-structural-analysis-106-1':[
 fig('CD','CD','C 點的受力',206,'只看 C 點。12 kN 往右推，只有斜桿 CD 有水平分力能擋住它；CD 往左上方頂，所以是壓力。BC 再把 CD 的垂直分力拉回來。',k=>{
  const C=[150,96];k.force(70,96,143,96,'12 kN',rust,[104,86]);k.force(213,180,154,102,'20',blue,[222,190,'start']);k.force(150,103,150,176,'16',blue,[138,172,'end']);k.dot(...C,6);
  k.line([[174,124],[174,96],[151,96]],grey,1.5);k.text(182,114,'0.8',grey,'start');k.text(176,88,'0.6',grey);
  k.text(150,78,'C');k.text(202,146,'CD 受壓',blue,'start');k.text(138,140,'BC 受拉',blue,'end');
 }),
 fig('AD','AD','各桿內力',246,'正號受拉，負號受壓，單位 kN。水平力把 C、B 往右推，右邊的斜桿 CD、DE 受壓，左邊的 BC、AB 受拉。',k=>{
  const {B,C}=truss(k);k.force(C[0]-46,C[1],C[0]-5,C[1],'12',rust,[C[0]-58,C[1]+5]);k.force(B[0]-46,B[1],B[0]-5,B[1],'9',rust,[B[0]-56,B[1]+5]);
  k.text(112,90,'16',blue,'end');k.text(112,170,'16',blue,'end');k.text(166,116,'−9',rust);k.text(180,78,'−20',rust,'start');k.text(276,156,'−27.5',rust,'start');k.text(180,176,'7.5',blue,'start');k.text(134,140,'B');
 }),
 fig('CD、DE','單位力時的 CD','C 加 1 kN 時的內力',246,'原來的力拿掉，只在 C 加 1 kN 向右。BD、AD 是零，不會影響 C 的位移。單位 kN。',k=>{
  const {C}=truss(k);k.force(C[0]-46,C[1],C[0]-5,C[1],'1',rust,[C[0]-56,C[1]+5]);
  k.text(112,90,'1.333',blue,'end');k.text(112,170,'1.333',blue,'end');k.text(166,116,'0',grey);k.text(180,78,'−1.667',rust,'start');k.text(276,156,'−1.667',rust,'start');k.text(180,176,'0',grey,'start');k.text(134,140,'B');
 })],
'past-structural-analysis-106-2':[
 fig('左段','左段','從鉸拆開',186,'鉸的彎矩是零，拆開後只剩上下一對力 X。左段的鉸被往上托，右段的鉸被往下壓。s 都從鉸往固定端量。',k=>{
  const y=92;k.beam(40,186,y);k.beam(226,326,y);k.support(40,y,'fixed-left');k.support(326,y,'fixed-right');
  k.load(40,186,y,'w',{h:18});k.load(226,326,y,'w',{h:18});k.force(186,140,186,98,'X',blue,[174,136,'end']);k.force(226,98,226,140,'X',blue,[238,136,'start']);k.hinge(186,y);k.hinge(226,y);
  k.across(40,186,172,'m');k.across(226,326,172,'n');k.text(56,112,'a');k.text(310,112,'b');k.text(206,86,'c');
 }),
 fig('Mb','b 端反力矩','代入檢核的彎矩圖',206,'m＝2、n＝1、w＝1 時的彎矩圖，上緣受拉畫在上方。鉸 c 的彎矩是零，兩端都是上緣受拉。單位 kN·m。',k=>{
  const X=m=>60+82*m,Y=v=>120+56*v;const L=Array.from({length:21},(_,i)=>{const s=2-i*.1;return [2-s,.625*s-s*s/2];}),R=Array.from({length:11},(_,i)=>{const s=i*.1;return [2+s,-.625*s-s*s/2];});
  k.diag([...L,...R.slice(1)],X,Y);k.support(X(0),120,'fixed-left');k.support(X(3),120,'fixed-right');k.hinge(X(2),120);
  k.text(X(0)+8,Y(-.75)-7,'0.75',teal,'start');k.text(X(3)-8,Y(-1.125)-2,'1.125',teal,'end');k.text(X(0)+14,142,'a');k.text(X(2),142,'c');k.text(X(3)-14,142,'b');
  k.across(X(0),X(2),188,'2 m');k.across(X(2),X(3),188,'1 m');
 })],
'past-structural-analysis-106-3':[
 fig('柱頂矩的和','兩個柱頂彎矩的和','兩根柱的自由體圖',246,'兩根柱底的水平力加起來是 120 kN，向右。各對柱頂取力矩：120 乘 4 m，扣掉中點 60 kN 乘 2 m，就是兩個柱頂彎矩的和。',k=>{
  const y=58,b=186;k.frame([[96,y],[96,b]],[[236,y],[236,b]]);[[96,y],[96,b],[236,y],[236,b]].forEach(p=>k.dot(...p));
  k.turn(96,y,true,'M_{BA}',{r:18,at:[60,40]});k.turn(236,y,true,'M_{CD}',{r:18,at:[200,40]});k.force(286,122,241,122,'60 kN',rust,[290,127,'start']);
  k.force(54,b,91,b,'',blue);k.force(194,b,231,b,'',blue);k.text(150,222,'兩個水平力合計 120 kN',blue);k.text(114,b+2,'A');k.text(254,b+2,'D');k.text(120,64,'B');k.text(260,64,'C');k.upright(136,y,b,'4 m');k.upright(268,126,b,'2 m');
 }),
 fig('梁端','MCB','彎矩圖',246,'彎矩畫在受拉側，單位 kN·m。B 角是外側受拉 280.4，C 角是內側受拉 79.6。同一個角的梁和柱數值相同，才會平衡。',k=>{
  const s=.13,A=[92,204],B=[92,84],C=[272,84],D=[272,204];
  k.along(A,B,[[0,0],[1,280.385*s]]);k.along(B,C,Array.from({length:25},(_,i)=>{const t=i/24;return [t,-(-280.385*(1-t)+79.616*t+810*t*(1-t))*s];}));
  k.along(D,C,[[0,0],[.5,99.8*s],[1,79.616*s]]);k.frame([A,B,C,D]);k.support(A[0],A[1]+3,'pin');k.support(D[0],D[1]+3,'pin');
  k.text(48,98,'280.4',teal,'end');k.text(100,40,'280.4',teal,'start');k.text(286,98,'79.6',teal,'start');k.text(112,204,'A');k.text(76,72,'B');k.text(286,76,'C');k.text(292,204,'D');
 })],
'past-structural-analysis-106-4':[
 fig('扭矩','扭矩','水平力和剛心不在一起',216,'配置 a 的牆都在左邊，剛心也在左邊。水平力作用在樓板中央，兩者差 e，樓板就會繞剛心轉，右側位移最大。',k=>{
  k.box(70,40,220,130,'#f4f7f8',grey);k.line([[136,42],[72,42],[72,168],[136,168]],ink,7);k.line([[136,42],[136,66]],ink,7);k.line([[136,168],[136,144]],ink,7);
  k.dot(90,105,5,teal);k.dot(180,105,5,rust);k.force(180,160,180,112,'V',rust,[194,154]);k.across(90,180,86,'e');k.text(98,128,'剛心',teal);k.text(212,110,'質心',rust);k.turn(258,105,false,'',{r:20});k.text(180,204,'樓板平面',grey);
 }),
 fig('抗扭能力','抗扭勁度','牆離剛心的距離',206,'抗扭能力和距離 r 的平方成正比。配置 b 的牆貼著中心，r 很小；配置 c 的牆在四角，r 很大。',k=>{
  k.box(24,50,146,104,'#f4f7f8',grey);k.line([[97,76],[97,128]],ink,6);k.line([[71,102],[123,102]],ink,6);k.dot(97,102,5,teal);k.line([[97,102],[121,96]],rust,2.4);k.text(134,92,'r 小',rust,'start');
  k.box(190,50,146,104,'#f4f7f8',grey);for(const [x,y,a,b] of [[190,50,1,1],[336,50,-1,1],[190,154,1,-1],[336,154,-1,-1]])k.line([[x+26*a,y],[x,y],[x,y+24*b]],ink,6);
  k.line([[244,90],[244,82],[282,82],[282,90]],ink,5);k.line([[244,114],[244,122],[282,122],[282,114]],ink,5);k.dot(263,102,5,teal);k.line([[263,102],[331,56]],rust,2.4);k.text(300,104,'r 大',rust,'start');
  k.text(97,180,'配置 b');k.text(263,180,'配置 c');k.text(180,28,'圓點是剛心',teal);
 })]
};
