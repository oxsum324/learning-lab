import {fig,ink,teal,rust,blue,grey,pale} from '../step-parts.js?v=0.72.0';

export const FIGURES={
'past-structural-analysis-108-1':[
 fig('用平衡寫成 P 和 X','D 節點','每根桿的力',226,'把 AD 的力叫 X，其他桿都能用平衡寫成 P 和 X。X 是負的，所以 AD 受壓，也是最弱的一根。',k=>{
  const C=[76,180],A=[260,180],D=[76,52],B=[260,52];k.frame([C,A,B,D,C],[C,B]);k.line([D,A],rust,5);k.support(C[0],C[1]+3,'pin');k.support(A[0],A[1]+3,'roller');[A,B,C,D].forEach(p=>k.dot(...p));
  k.force(266,52,308,52,'P',rust,[322,57]);k.text(168,42,'−0.8X',blue);k.text(168,200,'−0.8X',blue);k.text(66,120,'−0.6X',blue,'end');k.text(270,112,'−0.75P',blue,'start');k.text(270,132,'−0.6X',blue,'start');
  k.text(120,100,'X',rust,'start');k.text(96,144,'1.25P＋X',blue,'start');k.text(60,46,'D');k.text(262,38,'B');k.text(50,186,'C');k.text(288,186,'A');
 }),
 fig('垮掉前','畫圖','P 和 B 點位移的關係',236,'AD 在 327.41 kN 失效，力不變、位移往右跳；接著結構變軟，斜率變小，到 533.33 kN 時 AB 失效就垮了。',k=>{
  const {X,Y}=k.axes({x:[0,16000],y:[0,600],left:50,right:334,top:30,bottom:186,xName:'EA×U_B（kN·m）',yName:'P（kN）'});
  k.guide(`M${X(0)} ${Y(327.41)}H${X(6048)}`);k.guide(`M${X(0)} ${Y(533.33)}H${X(15200)}`);k.guide(`M${X(6048)} ${Y(0)}V${Y(327.41)}`);k.guide(`M${X(15200)} ${Y(0)}V${Y(533.33)}`);k.guide(`M${X(9331.2)} ${Y(0)}V${Y(327.41)}`);
  k.line([[X(0),Y(0)],[X(6048),Y(327.41)]],teal,3.2);k.line([[X(6048),Y(327.41)],[X(9331.2),Y(327.41)]],rust,3.2);k.line([[X(9331.2),Y(327.41)],[X(15200),Y(533.33)]],teal,3.2);
  k.dot(X(6048),Y(327.41));k.dot(X(9331.2),Y(327.41));k.dot(X(15200),Y(533.33));
  k.text(X(3400),Y(327.41)-7,'327.41',rust);k.text(X(9800),Y(533.33)-7,'533.33',rust);k.text(X(6048),204,'6048');k.text(X(9331.2)+2,204,'9331');k.text(X(15200)-4,204,'15200');k.text(X(8000),Y(327.41)-24,'AD 失效',rust);
 })],
'past-structural-analysis-108-2':[
 fig('第一格','AB 的軸力','切開第一格的中間',226,'從第一格中間切開，看左邊這塊。反力造成的彎矩 300 kN·m，由上弦的壓力和下弦的拉力組成力偶來抵抗。',k=>{
  const A=[86,166],F=[86,56],p=[186,56],q=[186,166];k.frame([p,F,A,q]);k.dot(...F);k.dot(...A);k.force(86,212,86,172,'150 kN',blue,[98,208,'start']);
  k.force(234,56,191,56,'50',rust,[242,61,'start']);k.force(191,166,234,166,'50',blue,[242,171,'start']);k.force(186,62,186,96,'75',teal,[196,92,'start']);k.force(186,172,186,204,'75',teal,[196,202,'start']);
  k.text(74,50,'F');k.text(70,170,'A');k.upright(300,56,166,'6 m');k.across(86,186,120,'2 m');k.text(140,44,'上弦受壓',rust);k.text(140,158,'下弦受拉',blue);
 }),
 fig('畫圖','彎矩圖的畫法','左半邊的彎矩圖',256,'畫在受拉側，單位 kN·m。每根桿在正中間是零，兩端一樣大。B 點左弦 150 加右弦 50，等於腹桿 BG 的 200。',k=>{
  const s=.14,X=i=>70+112*i,t=54,b=202,n=(p,q,m)=>k.along(p,q,[[0,m*s],[1,-m*s]]);
  for(const y of [t,b]){n([X(0),y],[X(1),y],150);n([X(1),y],[X(2),y],50);}
  k.along([X(0),b],[X(0),t],[[0,-150*s],[1,150*s]]);k.along([X(1),b],[X(1),t],[[0,-200*s],[1,200*s]]);
  k.frame([[X(0),b],[X(0),t],[X(2),t],[X(2),b],[X(0),b]],[[X(1),b],[X(1),t]]);k.guide(`M${X(2)} ${t}h40`);k.guide(`M${X(2)} ${b}h40`);
  k.text(X(0)+26,t-6,'150',teal,'start');k.text(X(1)+20,t-4,'50',teal,'start');k.text(X(1)+34,b-14,'200',teal,'start');k.text(X(1)-32,b+30,'150',teal);k.text(X(0)+26,b-24,'150',teal,'start');k.text(X(2)-14,b+22,'50',teal);
  k.text(X(0)-16,t-6,'F');k.text(X(1),t-14,'G');k.text(X(2),t-14,'H');k.text(X(0)-16,b+16,'A');k.text(X(1)+6,b+24,'B');k.text(X(2)+14,b+20,'C');k.text(X(2)+10,(t+b)/2,'CH＝0',grey,'start');
 })],
'past-structural-analysis-108-3':[
 fig('各跨傾斜','三跨的弦傾斜角','B、C 一起下沉',176,'把支承連成直線來看：AB 斜下去、BC 是平的、CD 斜上來。左右對稱，所以只要算 A、B 兩點。',k=>{
  const X=i=>40+93*i,y=64,d=44;k.guide(`M${X(0)} ${y}H${X(3)}`);k.line([[X(0),y],[X(1),y+d],[X(2),y+d],[X(3),y]],blue,2,'6 5');
  k.path(`M${X(0)} ${y}C${X(.35)} ${y+38} ${X(.7)} ${y+d+4} ${X(1)} ${y+d}S${X(1.7)} ${y+d+10} ${X(2)} ${y+d}`.replace(`S${X(1.7)} ${y+d+10}`,`C${X(1.3)} ${y+d+9} ${X(1.7)} ${y+d+9}`),ink,4);k.path(`M${X(2)} ${y+d}C${X(2.3)} ${y+d+4} ${X(2.65)} ${y+38} ${X(3)} ${y}`,ink,4);
  k.line([[X(1),y],[X(1),y+d-5]],rust,2.4);k.line([[X(2),y],[X(2),y+d-5]],rust,2.4);k.text(X(1)+10,y+22,'Δ',rust,'start');k.text(X(2)-10,y+22,'Δ',rust,'end');for(let i=0;i<4;i++)k.dot(X(i),i%3?y+d:y);
  k.text(X(0),y-12,'A');k.text(X(1),y-12,'B');k.text(X(2),y-12,'C');k.text(X(3),y-12,'D');k.across(X(0),X(1),162,'L');k.across(X(1),X(2),162,'L');k.across(X(2),X(3),162,'L');k.text(X(.28),y+44,'Δ/L',blue,'end');
 }),
 fig('對 B 取力矩','取 AB 跨對 B 點取力矩','AB 跨多出來的力',166,'只看沉陷造成的變化。AB 跨沒有新的載重，只有 A 多出的反力和 B 多出的端矩，兩者要互相抵消。',k=>{
  k.beam(70,280,72);k.dot(70,72);k.dot(280,72);k.force(70,126,70,78,'δR_A',blue,[84,122,'start']);k.force(280,78,280,126,'',blue);k.turn(280,72,false,'1.2EIΔ/L²',{r:20,at:[270,38]});
  k.text(54,66,'A');k.text(312,78,'B');k.across(70,280,154,'L');k.text(166,98,'沒有新增載重',grey);
 })],
'past-structural-analysis-108-4':[
 fig('四個自由度','勁度矩陣（u、d₂）','四個自由度與五個元素',226,'B 點中間有彈簧，柱側和梁側可以轉不同角度，所以 B 有兩個轉角 d₂、d₃。整個樓層一起左右移動，只有一個 d₁。',k=>{
  const y=84,b=184,D=[184,y],E=[304,y];k.frame([[56,b],[56,y]],[[104,y],E],[D,[184,b]]);k.line([[56,y],[104,y]],rust,2.4,'3 3');k.support(56,b,'fixed');k.dot(56,y);k.dot(104,y);k.support(184,b+2,'pin');k.support(304,y+4,'roller');k.ring(80,y,7,'#fff',rust,2.6);k.dot(...D);
  k.force(312,y,348,y,'d₁',blue,[336,y-10]);k.turn(56,y,false,'d₂',{r:20,from:190,to:350,at:[56,y-28]});k.turn(104,y,false,'d₃',{r:20,from:190,to:350,at:[104,y-28]});k.turn(184,y,false,'d₄',{r:20,from:190,to:350,at:[184,y-28]});
  k.text(76,140,'①',grey);k.text(204,140,'②',grey);k.text(80,y+26,'③',rust);k.text(144,y+22,'④',grey);k.text(244,y+22,'⑤',grey);k.text(28,b-4,'A');k.text(158,b+4,'C');k.text(320,y+34,'E',ink,'start');k.text(204,y+24,'D');
 }),
 fig('Q 的水平等效力','Q 的等效水平力','把 Q 換到節點上',206,'C 是鉸，擋不住轉動，力會多往上端跑。Q 作用在柱中點，D 端分到的不是一半，而是 0.6875Q，再加一個力矩。',k=>{
  k.frame([[92,48],[92,170]],[[252,48],[252,170]]);k.dot(92,48);k.dot(252,48);k.support(92,173,'pin');k.support(252,173,'pin');k.force(36,109,86,109,'Q',rust,[28,114]);
  k.force(170,109,204,109,'',grey);k.text(188,98,'等效',grey);k.force(258,48,300,48,'0.6875Q',blue,[290,36]);k.turn(252,48,false,'0.1875QL',{r:20,at:[266,86,'start']});k.text(72,48,'D');k.text(228,40,'D');k.text(66,178,'C');k.text(226,178,'C');k.upright(126,48,109,'L/2');k.upright(126,109,170,'L/2');
 })]
};
