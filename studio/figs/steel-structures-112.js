import {fig,ink,teal,rust,blue,grey,pale,steel,peach} from '../step-parts.js?v=0.73.0';

export const FIGURES={
'past-steel-structures-112-1':[
 fig('D 點','D 點','每根桿件的 I/L 與節點',250,'G＝交在這一點的柱 I/L 總和，除以梁 I/L 總和。D 點上下各一根柱、右邊一根梁，所以是（4000＋750）÷5833。',k=>{
  const X=m=>64+15*m,Y=m=>214-22*m;k.frame([[X(0),Y(0)],[X(0),Y(8)],[X(6),Y(8)],[X(6),Y(0)]],[[X(0),Y(4)],[X(16),Y(4)],[X(16),Y(0)]]);k.support(X(0),Y(0),'fixed');k.support(X(6),Y(0),'fixed');k.support(X(16),Y(0)+2,'pin');
  k.ring(X(0),Y(4),8,pale,teal,2.6);k.text(X(0)-14,Y(4)+5,'D',teal,'end');k.text(X(0)-10,Y(2)+5,'4000',blue,'end');k.text(X(0)-10,Y(6)+5,'750',blue,'end');k.text(X(3),Y(4)-8,'5833',blue);k.text(X(3),Y(8)-8,'5833',blue);k.text(X(11),Y(4)-8,'1700',blue);k.text(X(6)-8,Y(2)+5,'4000',blue,'end');k.text(X(6)+10,Y(6)+5,'750',blue,'start');k.text(X(16)-8,Y(2)+5,'4000',blue,'end');
  k.text(X(0)-8,Y(8)-2,'G',ink,'end');k.text(X(6)+10,Y(8)-2,'H',ink,'start');k.text(X(6)+12,Y(4)+18,'E',ink);k.text(X(16)+10,Y(4)-2,'F',ink,'start');k.text(X(0)-30,Y(0)+2,'A',ink);k.text(X(6)+28,Y(0)+2,'B',ink);k.text(X(16)+18,Y(0)-2,'C',ink);
 }),
 fig('讀圖','柱 AD','柱 AD 的查圖方法',256,'左邊的尺點下端 G＝1，右邊的尺點上端 G＝0.814。用直尺連起來，中間的尺讀到 K＝1.29。這是有側移用的圖，K 都大於 1。',k=>{
  const h=196,b=230,f=G=>b-h*G/(G+4.2),g=K=>{const t=Math.PI/K;return 6/t/Math.tan(t/2);},ks=[70,180,290];for(const x of ks)k.line([[x,b],[x,b-h]],ink,2);
  for(const G of[0,1,2,3,10])for(const x of[70,290]){k.line([[x-5,f(G)],[x+5,f(G)]],ink,1.4);if(G!==1||x===290)k.text(x+(x===70?-10:10),f(G)+5,String(G),grey,x===70?'end':'start');}
  for(const K of[1,2,3]){const y=K===1?b:f(g(K));k.line([[175,y],[185,y]],ink,1.4);k.text(192,y+5,String(K),grey,'start');}
  const m=(f(1)+f(.81429))/2;k.line([[70,f(1)],[290,f(.81429)]],rust,2.4);k.dot(70,f(1),4,rust);k.dot(290,f(.81429),4,rust);k.dot(180,m,4.5,teal);k.text(60,f(1)+5,'1',rust,'end');k.text(282,f(.81429)-8,'0.814',rust,'end');k.text(172,m-8,'K＝1.29',teal,'end');k.text(70,24,'下端 G',ink);k.text(180,24,'K',ink);k.text(290,24,'上端 G',ink);
 })],
'past-steel-structures-112-2':[
 fig('結論','判斷','容許壓應力與細長比',236,'細長比 107.26 是分界。左邊屬於非彈性挫屈，右邊屬於彈性挫屈。這根柱弱軸 87.84 在左邊，所以是非彈性挫屈。把柱加長，點就沿曲線往右移到分界。',k=>{
  const Cc=107.262,fa=r=>{const q=r/Cc;return r<Cc?(1-q*q/2)*3.5/(5/3+3/8*q-q**3/8):12/23*Math.PI**2*2040/r/r;},g=k.axes({x:[0,190],y:[0,2.35],xName:'KL/r',yName:'F_a (tf/cm²)',left:44,right:330});
  g.plot(fa,0,Cc,teal,3.2);g.plot(fa,Cc,185,blue,3.2);k.guide(`M${g.X(Cc)} ${g.Y(0)}V${g.Y(1.9)}`);k.text(g.X(Cc),g.Y(0)+18,'107.26',grey);k.mark(g.X(87.838),g.Y(1.2212),'',rust);k.text(g.X(87.838)-8,g.Y(1.2212)+18,'1.22',rust,'end');k.guide(`M${g.X(87.838)} ${g.Y(1.2)}V${g.Y(0)}`);k.text(g.X(87.838)-14,g.Y(0)+18,'87.84',rust,'end');
  k.text(g.X(46),g.Y(2.05),'非彈性挫屈',teal);k.text(g.X(152),g.Y(1.1),'彈性挫屈',blue);
 })],
'past-steel-structures-112-3':[
 fig('形心位置','形心位置','首次降伏時的應力',226,'彈性階段的中性軸在形心，離頂 46.25。下緣離它 63.75，比較遠，所以下緣先到 2.5 tf/cm²，上緣還沒降伏。長度單位 cm。',k=>{
  const s=1.7,x=106,y=26,Y=d=>y+d*s;k.poly([[x-42,Y(0)],[x+42,Y(0)],[x+42,Y(5)],[x+3,Y(5)],[x+3,Y(105)],[x+26,Y(105)],[x+26,Y(110)],[x-26,Y(110)],[x-26,Y(105)],[x-3,Y(105)],[x-3,Y(5)],[x-42,Y(5)]],steel,ink);
  const Z=252,q=70/63.75;k.line([[Z,Y(0)],[Z,Y(110)]],ink,1.6);k.poly([[Z,Y(0)],[Z-46.25*q,Y(0)],[Z,Y(46.25)]],peach,rust);k.poly([[Z,Y(46.25)],[Z+70,Y(110)],[Z,Y(110)]],'#dbeaf9',blue);k.guide(`M${x-46} ${Y(46.25)}H${Z+30}`);k.text(Z+76,Y(110)+4,'2.5',blue,'start');k.text(Z-28,Y(0)-6,'壓',rust);k.text(Z+22,Y(92),'拉',blue);
  k.upright(176,Y(0),Y(46.25),'46.25',1);k.upright(176,Y(46.25),Y(110),'63.75',1);k.text(x-60,Y(46.25)+5,'形心',teal,'end');k.across(x-42,x+42,20,'');k.text(x-52,Y(4),'50',blue,'end');k.text(x-36,Y(110),'30',blue,'end');
 }),
 fig('中性軸位置','塑性中性軸位置','全部降伏時的應力',226,'全斷面降伏後，上下應力大小都是 2.5，所以上下面積必須相等，各 300 cm²。中性軸因此上移到離頂 30 cm。長度單位 cm。',k=>{
  const s=1.7,x=100,y=26,Y=d=>y+d*s;k.poly([[x-42,Y(0)],[x+42,Y(0)],[x+42,Y(5)],[x+3,Y(5)],[x+3,Y(30)],[x-3,Y(30)],[x-3,Y(5)],[x-42,Y(5)]],peach,rust);k.poly([[x-3,Y(30)],[x+3,Y(30)],[x+3,Y(105)],[x+26,Y(105)],[x+26,Y(110)],[x-26,Y(110)],[x-26,Y(105)],[x-3,Y(105)]],'#dbeaf9',blue);
  k.guide(`M${x-46} ${Y(30)}H${300}`);k.text(x+12,Y(19),'300 cm²',rust,'start');k.text(x+12,Y(72),'300 cm²',blue,'start');k.upright(188,Y(0),Y(30),'30',1);
  const Z=278;k.line([[Z,Y(0)],[Z,Y(110)]],ink,1.6);k.poly([[Z,Y(0)],[Z-40,Y(0)],[Z-40,Y(30)],[Z,Y(30)]],peach,rust);k.poly([[Z,Y(30)],[Z+40,Y(30)],[Z+40,Y(110)],[Z,Y(110)]],'#dbeaf9',blue);k.text(Z-20,Y(17),'2.5',rust);k.text(Z+20,Y(72),'2.5',blue);
 })],
'past-steel-structures-112-4':[
 fig('填角銲怎麼斷','填角銲的喉部剪斷','填角銲最弱的位置',196,'填角銲像一個直角三角形，最短的路徑是從銲根到斜面的喉部。力從這裡剪過去，所以強度用喉部 0.707 倍銲腳來算。',k=>{
  k.box(26,126,300,40,steel);k.box(26,76,150,50,steel);k.poly([[176,76],[176,126],[226,126]],'#c9b8a8',ink);k.line([[176,126],[201,101]],rust,3.6);k.across(176,226,184,'');k.text(236,188,'銲腳',blue,'start');k.text(212,88,'喉部',rust,'start');k.force(26,100,-0+6,100,'',teal);k.force(326,146,350,146,'',teal);k.guide('M203 99L212 92');k.text(168,120,'銲根',grey,'end');k.dot(176,126,3.5);
 }),
 fig('層狀撕裂','層狀撕裂','鋼板厚度方向被拉開',190,'銲道冷卻收縮，把水平板往上拉。軋製鋼板內部有平行板面的夾層，厚度方向比較弱，就會像階梯一樣撕開。',k=>{
  k.box(30,96,300,62,steel);k.box(150,20,60,76,steel);k.poly([[150,66],[150,96],[120,96]],'#c9b8a8',ink);k.poly([[210,66],[210,96],[240,96]],'#c9b8a8',ink);for(const y of[112,126,142])k.line([[40,y],[320,y]],grey,.9,'10 7');k.line([[126,124],[148,124],[152,130],[176,130],[180,122],[206,122],[210,128],[234,128]],rust,3.2);
  k.force(180,92,180,46,'',teal);k.text(222,48,'銲道收縮的拉力',teal,'start');k.text(286,122,'撕裂',rust);k.text(180,178,'水平板',grey);
 }),
 fig('冷裂','冷裂縫','三種裂縫的位置',196,'熱裂縫在銲道中央，凝固時就出現。冷裂縫在旁邊的熱影響區，冷卻後才出現。疲勞裂縫從銲趾開始，因為那裡有應力集中。',k=>{
  k.box(20,80,320,64,steel);k.poly([[130,80],[230,80],[198,144],[162,144]],'#eadfd6','#b98',1);k.path('M130 80Q180 58 230 80L198 144H162Z',ink,2,'#c9b8a8');k.line([[180,76],[180,122]],rust,3.4);k.line([[118,96],[132,112],[140,130]],blue,3.4);k.line([[232,81],[236,100],[234,114]],teal,3.4);
  k.text(180,48,'熱裂縫',rust);k.text(80,66,'冷裂縫',blue);k.guide('M84 70L118 98');k.text(286,66,'疲勞裂縫',teal);k.guide('M262 72L236 88');k.text(250,168,'銲趾是銲道與母材的交界',grey);
 })]
};
