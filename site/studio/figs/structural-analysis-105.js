import {fig,ink,teal,rust,blue,grey,pale} from '../step-parts.js?v=0.73.0';

export const FIGURES={
'past-structural-analysis-105-1':[
 fig('左半邊','A 點的反力','內鉸拆開後的兩半',236,'在內鉸 C 拆開。左半邊只有 A、C 兩處受力，合力一定沿 AC 的 45° 線，所以水平和垂直一樣大，都叫 H。',k=>{
  const A=[52,170],B=[52,70],C=[142,70],c=[218,70],D=[308,70],E=[308,170];
  k.frame([A,B,C],[c,D,E]);k.guide(`M${A[0]} ${A[1]}L${C[0]} ${C[1]}`);k.support(E[0],E[1],'fixed');k.dot(...A);
  k.force(48,170,14,170,'H',blue,[24,160]);k.force(52,176,52,208,'H',blue,[66,206]);k.force(147,70,176,70,'H',teal,[166,90]);k.force(142,64,142,32,'H',teal,[128,42]);
  k.force(213,70,184,70,'H',teal,[196,58]);k.force(218,76,218,108,'H',teal,[232,104]);k.force(308,70,346,70,'50 kN',rust,[326,54]);
  k.hinge(...C);k.hinge(...c);k.text(70,186,'A');k.text(40,60,'B');k.text(156,56,'C');k.text(222,56,'C');k.text(292,56,'D');k.text(284,166,'E');k.text(116,136,'45°',grey);
 }),
 fig('畫圖','畫圖','彎矩圖',246,'彎矩畫在受拉的那一側。A、C 是鉸，彎矩是零；DE 柱由外側受拉變成內側受拉，中間離 D 0.667 m 處通過零。單位 kN·m。',k=>{
  const s=.9,A=[82,196],B=[82,66],C=[182,66],D=[282,66],E=[282,196];
  k.along(A,B,[[0,0],[1,-25*s]]);k.along(B,C,[[0,-25*s],[1,0]]);k.along(C,D,[[0,0],[1,25*s]]);k.along(D,E,[[0,25*s],[1,-50*s]]);
  k.frame([A,B,D,E]);k.support(A[0],A[1]+3,'pin');k.support(E[0],E[1],'fixed');k.hinge(...C);
  k.text(116,82,'25',teal,'start');k.text(270,34,'25',teal);k.text(312,84,'25',teal,'start');k.text(228,190,'50',teal,'end');k.dot(282,66+130/3,4,rust);k.text(294,114,'零點',rust,'start');
  k.text(64,200,'A');k.text(70,58,'B');k.text(182,52,'C');k.text(298,56,'D');k.text(310,204,'E');
 })],
'past-structural-analysis-105-2':[
 fig('柱的彎矩','載重在 x 時的柱','拿掉 C 支承後的彎矩',226,'先把 C 的支承拿掉，力作用在離 B 為 x 的地方。梁的彎矩由 x 直線降到零，柱從上到下都是 x。畫在受拉側。',k=>{
  const A=[92,190],B=[92,72],C=[292,72],p=[212,72],s=30;
  k.along(A,B,[[0,s],[1,s]]);k.along(B,p,[[0,s],[1,0]]);k.frame([A,B,C]);k.support(...A,'fixed');
  k.force(212,28,212,67,'1',rust,[212,20]);k.across(92,212,104,'x');k.across(92,292,212,'L');k.upright(326,72,190,'L');k.text(54,136,'x',teal,'end');k.text(92,34,'x',teal);
  k.text(110,184,'A');k.text(108,90,'B');k.text(306,68,'C');
 }),
 fig('形狀','描述圖形','C 反力影響線',214,'力在 B 時是 0，走到 C 時是 1。中間比直線低一點，跨中是 0.453，不到一半。',k=>{
  const {X,Y,plot}=k.axes({x:[0,1],y:[0,1],left:52,right:326,top:30,bottom:158,xName:'x/L',yName:'R_C'});
  const f=t=>.75*t+.375*t*t-.125*t**3;k.line([[X(0),Y(0)],[X(1),Y(1)]],grey,1.6,'6 5');plot(f,0,1);
  k.guide(`M${X(.5)} ${Y(0)}V${Y(f(.5))}`);k.guide(`M${X(1)} ${Y(0)}V${Y(1)}`);k.dot(X(.5),Y(f(.5)));k.dot(X(1),Y(1));k.dot(X(0),Y(0));
  k.text(X(.5)+10,Y(f(.5))+18,'0.453',rust,'start');k.text(X(1)-10,Y(1)-4,'1',rust,'end');k.text(X(.3),Y(.3)-24,'直線',grey);
  k.text(X(0),Y(0)+18,'B');k.text(X(.5),Y(0)+18,'跨中');k.text(X(1),Y(0)+18,'C');
 })],
'past-structural-analysis-105-3':[
 fig('為什麼選 CD','水平位移和轉角','C 點可以怎麼動',216,'柱 CD 不伸縮、D 固定，所以 C 只能左右移動和轉動。只看 CD 這根柱，未知數就剩兩個。',k=>{
  const A=[48,130],B=[98,56],C=[208,56],D=[208,184];
  k.line([A,B,C],grey,4);k.line([C,D],ink,5.5);k.support(...A,'fixed');k.support(...D,'fixed');k.dot(...C);
  k.load(98,204,56,'2 kN/m',{h:16});k.force(216,56,262,56,'Δ_C',blue,[280,61]);k.turn(208,56,true,'θ_C',{r:22,at:[246,92,'start']});
  k.text(30,126,'A');k.text(84,62,'B',ink,'end');k.text(224,40,'C');k.text(236,182,'D',ink,'start');k.upright(312,56,184,'20 m');k.text(196,128,'CD',ink,'end');
 }),
 fig('C 的水平位移','C 點的水平位移','CD 柱的變形',226,'柱頂向右移 580/EI，同時逆時針轉 83/EI。D 是固定端，柱底保持直立。形狀已放大。',k=>{
  const x=128,top=48,b=188,h=b-top,f=z=>(8.5*z*z-.3525*z**3)*.12;
  k.guide(`M${x} ${top}V${b}`);k.curve(z=>[x+f(z),b-h*z/20],0,20,ink,4);k.support(x,b,'fixed');k.dot(x+f(20),top);
  k.across(x,x+f(20),30,'580/EI');k.turn(x+f(20),top,false,'83/EI',{r:20,at:[x+f(20)+34,top+8,'start']});
  k.text(x-12,top+6,'C 原位',grey,'end');k.text(x-34,b+4,'D');k.upright(300,top,b,'20 m');
 })],
'past-structural-analysis-105-4':[
 fig('P 點','P 節點','P 點的兩根桿',176,'P 點沒有外力，兩根桿又互相垂直。任何一根有力，另一根都沒辦法跟它抵消，所以兩根都是零。',k=>{
  const P=[236,120];k.line([[92,120],P],ink,4);k.line([P,[236,40]],ink,4);k.dot(...P,6);
  k.guide('M92 120H64');k.guide('M236 40V22');k.text(250,140,'P');k.text(88,108,'L');k.text(252,42,'N');k.text(164,146,'PL＝0',blue);k.text(248,86,'PN＝0',blue,'start');
 }),
 fig('分組列出','零桿清單','零桿的位置',232,'灰色虛線全是零桿，只有 AE 受拉 100 kN。A、D 的水平力直接進支承，N 的力由 MO 梁帶到兩端支承。',k=>{
  const X=m=>40+46*m,Y=m=>190-48*m,p={A:[1,3],B:[2,3],C:[3,3],D:[0,2],E:[1,2],F:[2,2],G:[3,2],H:[4,2],I:[2,1],J:[3,1],K:[2,0],L:[3,0],P:[5,0],M:[4,1.25],N:[5,1.25],O:[6,1.25]};
  const g=n=>[X(p[n][0]),Y(p[n][1])];
  for(const m of 'AB BC AD DE EF AF BF CF CG FG GH CH FI GJ FJ GI IJ IK JL IL JK KL LP PN'.split(' '))k.line([g(m[0]),g(m[1])],grey,2,'5 4');
  k.line([g('A'),g('E')],blue,5);k.line([g('M'),g('O')],ink,5);k.spring(X(4),Y(2),Y(1.25),grey);
  k.support(X(1),Y(3)-2,'ceiling');k.support(X(3),Y(3)-2,'ceiling');k.support(X(0),Y(2)+3,'pin');k.support(X(4),Y(1.25)+3,'pin');k.support(X(6),Y(1.25)+3,'pin');
  k.force(X(1),Y(2)+5,X(1),Y(2)+40,'100',rust,[X(1),Y(2)+56]);k.force(X(5),Y(2),X(5),Y(1.25)-5,'100',rust,[X(5),Y(2)-8]);
  for(const n of 'ABCDEFGHIJKLP')k.dot(...g(n),3,grey);
  k.text(X(1)-18,Y(3)-6,'A');k.text(X(2),Y(3)-9,'B');k.text(X(3)+20,Y(3)-4,'C');k.text(X(0)-12,Y(2)-6,'D');k.text(X(1)-14,Y(2)+17,'E');k.text(X(2)-14,Y(2)+18,'F');k.text(X(4)+12,Y(2)-6,'H');k.text(X(2)-12,Y(0)+16,'K');k.text(X(3),Y(0)+20,'L');k.text(X(5)+12,Y(0)+16,'P');k.text(X(4)+16,Y(1.25)-8,'M');k.text(X(5)+14,Y(1.25)-8,'N');k.text(X(6),Y(1.25)-9,'O');k.text(X(1)+10,Y(2.55),'AE',blue,'start');
 })]
};
