import {fig,ink,teal,rust,blue,grey,pale,steel,peach} from '../step-parts.js?v=0.70.0';

export const FIGURES={
'past-steel-structures-114-1':[
 fig('標稱彎矩','標稱彎矩強度','塑性應力塊與合力',232,'上半全部受壓、下半全部受拉，應力都是 2.5。翼板合力 112.5 離中性軸 21.75，半腹板合力 78.75 離中性軸 10.5。力乘距離，上下加起來就是塑性彎矩。',k=>{
  const s=3.9,x=74,y=30,Y=d=>y+d*s,m=Y(22.5);k.H(x,y,30*s,45*s,1.5*s,1.5*s);k.guide(`M12 ${m}H344`);const Z=186;k.line([[Z,Y(0)],[Z,Y(45)]],ink,1.6);k.box(Z-30,Y(0),30,22.5*s,peach,rust);k.box(Z,m,30,22.5*s,'#dbeaf9',blue);k.text(Z-15,22,'2.5',rust);k.text(Z+15,Y(45)+18,'2.5',blue);
  k.force(282,Y(.75),236,Y(.75),'112.5',rust,[236,Y(.75)-7]);k.force(282,Y(12),244,Y(12),'78.75',rust,[238,Y(12)+17]);k.force(236,Y(44.25),282,Y(44.25),'112.5',blue,[236,Y(44.25)+17]);k.force(244,Y(33),282,Y(33),'78.75',blue,[238,Y(33)-7]);k.upright(292,Y(12),m,'10.5',1,teal);k.upright(330,Y(.75),m,'',1);k.text(322,Y(6),'21.75',teal,'end');k.text(x+26,m-6,'中性軸',grey,'start');
 })],
'past-steel-structures-114-2':[
 fig('撕開的路徑','撕裂的路徑','連接板的 U 形撕裂',206,'受拉板往左拉，連接板會沿銲道外緣被扯下一塊。上下兩條長 3 cm 的線受剪，右端寬 L 的線受拉。',k=>{
  k.poly([[130,56],[290,16],[290,190],[130,150]],steel,ink);k.box(24,70,186,66,'#cfd9df');k.line([[130,70],[210,70]],rust,4);k.line([[130,136],[210,136]],rust,4);k.line([[210,70],[210,136]],blue,4);k.across(130,210,56,'3 cm',rust);k.upright(224,70,136,'L',1,blue);k.force(24,103,2,103,'P',rust,[14,92]);k.force(290,103,334,103,'P',rust,[326,92]);k.text(78,108,'受拉板 厚 2',ink);k.text(250,166,'連接板 厚 1',ink);k.text(170,156,'受剪',rust);k.text(200,108,'受拉',blue,'end');
 }),
 fig('列條件','條件','兩塊板的容許拉力',242,'兩條線交在 L＝7.77 cm。左邊受拉板比較弱，它的強度可以全部用上。右邊變成連接板比較弱，受拉板再寬也用不完，所以 7.77 是上限。',k=>{
  const g=k.axes({x:[0,12.5],y:[0,38],xName:'L (cm)',yName:'P (tf)',left:44,right:330});k.poly([[g.X(0),g.Y(0)],[g.X(7.768),g.Y(23.3)],[g.X(7.768),g.Y(0)]],pale);g.plot(x=>3*x,0,12,teal,2.8);g.plot(x=>7.38+2.05*x,0,12,blue,2.8);k.mark(g.X(7.7684),g.Y(23.305),'23.3',rust,8,20);k.guide(`M${g.X(7.768)} ${g.Y(23.3)}V${g.Y(0)}`);k.text(g.X(7.768),g.Y(0)+18,'7.77',rust);
  k.text(g.X(10.6),g.Y(35.5),'受拉板 3L',teal,'end');k.text(g.X(4.2),g.Y(24),'連接板 7.38＋2.05L',blue);k.text(g.X(5.3),g.Y(6),'受拉板控制',teal);k.text(38,g.Y(7.38)+5,'7.38',blue,'end');
 })],
'past-steel-structures-114-3':[
 fig('塑性模數','塑性模數','上半斷面的面積與力臂',210,'把上半斷面分成翼板和半個腹板。各自的面積乘上到中性軸的距離，加起來再乘 2，就是塑性模數。單位 cm。',k=>{
  const s=4.3,x=120,y=30,m=y+35*s;k.box(x-15*s,y,30*s,2.4*s,peach,rust);k.box(x-3,y+2.4*s,6,32.6*s,pale,teal);k.guide(`M40 ${m}H340`);k.dot(x,y+1.2*s,3.5,rust);k.dot(x,y+18.7*s,3.5,teal);k.upright(270,y+1.2*s,m,'33.8',1,rust);k.upright(162,y+18.7*s,m,'16.3',1,teal);k.across(x-15*s,x+15*s,20,'30');k.text(200,y+8,'翼板 72 cm²',rust,'start');k.text(134,y+16*s,'半腹板 42.38 cm²',teal,'start');k.text(46,m-6,'中性軸',grey,'start');k.guide(`M${x} ${y+1.2*s}H226`);
 }),
 fig('判斷是哪一段','側撐間距和 Lp 的比','彎矩強度的三段',232,'側撐間距 3.0 比第一個界限 3.4 小，落在最左邊的水平段。梁不會側向扭轉，可以用到完整的塑性彎矩 218.71。',k=>{
  const g=k.axes({x:[0,13],y:[0,250],xName:'側撐間距 (m)',yName:'M_n (tf·m)',left:52,right:330});k.line([[g.X(0),g.Y(218.71)],[g.X(3.4),g.Y(218.71)]],teal,3.4);k.line([[g.X(3.4),g.Y(218.71)],[g.X(10.5),g.Y(157.6)]],grey,2.6);g.plot(x=>157.6*(10.5/x)**1.4,10.5,12.8,grey,2.6);
  for(const [v,m,t] of[[3.4,218.71,'3.4'],[10.5,157.6,'10.5']]){k.guide(`M${g.X(v)} ${g.Y(m)}V${g.Y(0)}`);k.text(g.X(v)+(v===3.4?8:0),g.Y(0)+18,t,grey);}k.mark(g.X(3),g.Y(218.71),'',rust);k.line([[g.X(3),g.Y(218.71)],[g.X(3),g.Y(0)]],rust,2,'6 5');k.text(g.X(3)-10,g.Y(0)+18,'3.0',rust);k.text(g.X(3.4)+10,g.Y(218.71)-4,'218.71',teal,'start');k.text(g.X(10.5)+2,g.Y(157.6)-9,'157.60',grey);k.text(g.X(1.4),g.Y(110),'塑性',teal);k.text(g.X(7),g.Y(110),'非彈性側扭',grey);k.text(g.X(12),g.Y(70),'彈性',grey);
 })],
'past-steel-structures-114-4':[
 fig('怎麼形成','形成的過程','斷面逐漸降伏',216,'彎矩增加時，外緣先到降伏應力，再往中間擴散。最後整個斷面都降伏，彎矩不再增加，但可以繼續轉動，這就是塑性鉸。',k=>{
  const y=34,h=130,c=y+h/2;const one=(x,pts,name)=>{k.line([[x,y],[x,y+h]],ink,1.6);k.poly([[x,y],...pts.map(([e,d])=>[x-e,c-d]),[x,c]],peach,rust);k.poly([[x,y+h],...pts.map(([e,d])=>[x+e,c+d]),[x,c]],'#dbeaf9',blue);k.text(x,y+h+22,name);};
  one(62,[[36,65]],'外緣剛降伏');one(180,[[36,65],[36,28]],'往內擴散');one(298,[[36,65],[36,0]],'全部降伏');k.arrow(108,c,132,c,'flow',grey);k.arrow(226,c,250,c,'flow',grey);k.text(298,y+h+42,'M＝M_p',rust);k.text(26,24,'F_y',rust);
 }),
 fig('外力作的功','例一的外力功','兩端固定梁的機構',204,'兩端和跨中各長一個塑性鉸。半跨轉 θ，跨中往下 θ×L/2。兩端的鉸各轉 θ，跨中的鉸轉 2θ，所以共吸收 4Mpθ。',k=>{
  const a=50,b=310,y=66,d=60,m=180;k.support(a,y,'fixed-left');k.support(b,y,'fixed-right');k.guide(`M${a} ${y}H${b}`);k.line([[a,y],[m,y+d],[b,y]],ink,4.5);for(const [x,Y] of[[a+5,y+2],[m,y+d],[b-5,y+2]])k.dot(x,Y,6.5,rust);k.force(m,14,m,y+d-10,'P',rust,[m+12,30,'start']);k.arc(a,y,66,-24.8,0,teal);k.arc(b,y,66,180,204.8,teal);k.text(a+78,y+22,'θ',teal);k.text(b-78,y+22,'θ',teal);k.text(m+14,y+d+20,'2θ',teal,'start');k.across(a,m,178,'L/2');k.across(m,b,178,'L/2');
 }),
 fig('變成機構','常見的三種機構','常見的三種機構',214,'紅點是塑性鉸。梁機構是梁中間垂下去，側移機構是整層倒向一邊，合併機構是兩者一起發生。設計要避免鉸集中在柱子的那種側移。',k=>{
  const y=160,h=96;const base=x=>{for(const X of[x,x+60])k.support(X,y,'fixed');};const line=(p)=>k.line(p,ink,4),pt=p=>p.forEach(q=>k.dot(...q,5,rust));
  for(const [x,n] of[[30,'梁機構'],[144,'側移機構'],[262,'合併機構']]){base(x);k.guide(`M${x} ${y}V${y-h}H${x+60}V${y}`);k.text(x+34,204,n);}
  line([[30,y],[30,y-h],[60,y-h+24],[90,y-h],[90,y]]);pt([[30,y-h],[60,y-h+24],[90,y-h]]);line([[144,y],[164,y-h],[224,y-h],[204,y]]);pt([[144,y],[164,y-h],[224,y-h],[204,y]]);line([[262,y],[282,y-h],[312,y-h+20],[342,y-h],[322,y]]);pt([[262,y],[312,y-h+20],[342,y-h],[322,y]]);
  k.force(60,24,60,y-h+16,'',teal);k.force(124,y-h,156,y-h,'',teal);k.force(312,24,312,y-h+12,'',teal);k.force(244,y-h,274,y-h,'',teal);
 })]
};
