import {fig,ink,teal,rust,blue,grey,pale,steel,peach,sand,water} from '../step-parts.js?v=0.69.0';

const semi=(k,g,c,r,color,w=2.8)=>k.line(Array.from({length:49},(_,i)=>[g.X(c+r*Math.cos(i*Math.PI/48)),g.Y(r*Math.sin(i*Math.PI/48))]),color,w);

export const FIGURES={
'past-soil-foundations-113-1':[
 fig('切線條件','相切的條件','破壞時的莫爾圓與切線',232,'圓心在 220，半徑 120。破壞時直線剛好碰到圓。圓心到直線的距離等於半徑，這個條件就能解出摩擦角 26.3°。單位 kPa。',k=>{
  const s=.8,x0=42,y0=186,g={X:v=>x0+v*s,Y:v=>y0-v*s},p=26.335*Math.PI/180;k.arrow(30,y0,346,y0,'axis',grey);k.arrow(x0,y0+8,x0,24,'axis',grey);k.text(340,y0+20,'σ′',grey);k.text(x0+10,30,'τ',grey,'start');semi(k,g,220,120,teal);k.line([[g.X(0),g.Y(25)],[g.X(300),g.Y(25+300*Math.tan(p))]],rust,2.8);const T=[g.X(220-120*Math.sin(p)),g.Y(120*Math.cos(p))];k.line([[g.X(220),y0],T],blue,2.2);k.dot(...T,5,rust);k.dot(g.X(220),y0,4);k.text(g.X(100),y0+18,'100');k.text(g.X(220),y0+18,'220');k.text(g.X(340)-6,y0+18,'340');k.text(x0-6,g.Y(25)+5,'25',rust,'end');k.text((T[0]+g.X(220))/2+10,(T[1]+y0)/2,'120',blue,'start');k.text(g.X(66),g.Y(74),'26.3°',rust);
 }),
 fig('實際角度','這個土樣的角度','試體裡的破壞面',222,'最大壓力從上下壓，破壞面和水平面夾 58.2°。面上同時有壓的 166.8 和滑的 107.6，單位 kPa。',k=>{
  const a=58.17*Math.PI/180,cx=150,cy=108,w=78,h=140,l=39/Math.cos(a);k.box(cx-w/2,cy-h/2,w,h,sand,ink);k.line([[cx-39,cy+39*Math.tan(a)],[cx+39,cy-39*Math.tan(a)]],rust,3.2);k.force(cx,6,cx,cy-h/2-4,'340',rust,[cx+12,22,'start']);k.force(cx,212,cx,cy+h/2+4,'',rust);k.force(56,cy,cx-w/2-4,cy,'100',blue,[50,cy+5,'end']);k.force(244,cy,cx+w/2+4,cy,'',blue);k.guide(`M${cx-39} ${cy+39*Math.tan(a)}H${cx+39}`);k.arc(cx-39,cy+39*Math.tan(a),24,0,58,blue);k.text(cx+16,cy+58,'58.2°',blue);k.text(256,60,'破壞面上',ink,'start');k.text(256,82,'正 166.8',teal,'start');k.text(256,104,'剪 107.6',rust,'start');
 }),
 fig('新的軸差','新的軸差應力','圍壓加大後的莫爾圓',236,'同一種土，切線不變。圍壓從 100 加到 200，圓往右移，也要長大才碰得到切線。直徑就是軸差：從 240 變成 399.5。單位 kPa。',k=>{
  const s=.48,x0=36,y0=180,g={X:v=>x0+v*s,Y:v=>y0-v*s},p=26.335*Math.PI/180;k.arrow(24,y0,350,y0,'axis',grey);k.arrow(x0,y0+8,x0,24,'axis',grey);semi(k,g,220,120,blue);semi(k,g,399.73,199.73,teal);k.line([[g.X(0),g.Y(25)],[g.X(560),g.Y(25+560*Math.tan(p))]],rust,2.8);k.across(g.X(100),g.X(340),y0+40,'240',blue);k.across(g.X(200),g.X(599.5),y0-22,'399.5',teal);k.text(g.X(100)-4,y0-8,'100',blue,'end');k.text(g.X(200)+4,y0+15,'200',teal,'start');k.text(x0+10,30,'τ',grey,'start');k.text(346,y0+18,'σ′',grey);
 })],
'past-soil-foundations-113-2':[
 fig('水力坡降','水頭差','沿著自由水面流動',206,'自由水面上的水壓是零，總水頭就是高度。沿水面走 s 這麼長，高度降了 s·sin30°。兩者相除就是水力坡降 0.5。',k=>{
  const a=30*Math.PI/180,P=[262,48],L=210,Q=[P[0]-L*Math.cos(a),P[1]+L*Math.sin(a)];k.poly([P,Q,[P[0],Q[1]]],'#dcebf5',blue);k.line([P,Q],blue,3.6);k.dot(...P,5,rust);k.dot(...Q,5,rust);k.upright(P[0]+12,P[1],Q[1],'',1,rust);k.text(P[0]+18,112,'s·sin30°',rust,'start');k.arc(...Q,44,0,30,ink);k.text(Q[0]+62,Q[1]-10,'30°');k.text(178,122,'s',blue);k.arrow(190,64,122,103,'flow',blue);k.text(138,66,'水流方向',blue,'end');k.text(P[0]-20,36,'水壓是零',grey,'end');
 })],
'past-soil-foundations-113-3':[
 fig('增加多少','有效應力的變化','降水前後的壓力怎麼分配',236,'水位下降後，總壓力少了一些，但水壓力少得更多。土粒之間要自己承擔，所以有效壓力反而增加 106.98。單位 kPa。',k=>{
  const y=196,s=.42,one=(x,u,e,T,n)=>{k.box(x,y-e*s,74,e*s,peach,rust);if(u*s>12)k.box(x,y-(e+u)*s,74,u*s,'#dcebf5',blue);else k.box(x,y-(e+u)*s,74,u*s,'#dcebf5',blue);k.text(x+37,y-e*s/2+5,String(e),rust);k.text(x+37,y+20,n);k.text(x+37,y-(e+u)*s-8,'總 '+T,ink);};one(56,176.58,192.98,'369.56','降水前');one(218,19.62,299.96,'319.58','降水後');k.text(93,y-(192.98+88)*s+5,'176.58',blue);k.text(210,y-(299.96+9.8)*s+5,'水 19.62',blue,'end');k.text(48,y-(192.98+88)*s+5,'水',blue,'end');k.text(48,y-192.98*s/2+5,'土粒',rust,'end');k.guide(`M130 ${y-192.98*s}H330`);k.upright(312,y-299.96*s,y-192.98*s,'',1,teal);k.text(318,y-246*s-4,'增加',teal,'start');
 }),
 fig('四個動作','步驟五','從壓密曲線找先期壓力',240,'先找彎得最厲害的 A 點，畫水平線和切線，再畫兩者的平分線。最後把右邊的直線段往回延伸，和平分線的交點就是先期壓力。',k=>{
  const w=16,f=X=>44+.06*(X-60)+1.05*w*Math.log(1+Math.exp((X-196)/w)),d=X=>(f(X+.5)-f(X-.5)),q=X=>(d(X+.5)-d(X-.5))/(1+d(X)**2)**1.5;let P=100;for(let X=100;X<280;X++)if(q(X)>q(P))P=X;const y=f(P),m=d(P),b=Math.tan(Math.atan(m)/2),line=X=>f(330)+1.11*(X-330),I=(y-b*P-f(330)+1.11*330)/(1.11-b);k.arrow(44,212,344,212,'axis',grey);k.arrow(44,212,44,20,'axis',grey);k.text(338,230,'壓力 σ′（對數）',grey,'end');k.text(52,28,'孔隙比 e',grey,'start');k.line(Array.from({length:68},(_,i)=>[58+i*4,f(58+i*4)]),teal,3.4);k.line([[P,y],[330,y]],grey,1.8);k.line([[P,y],[P+100,y+m*100]],grey,1.8);k.line([[P,y],[330,y+b*(330-P)]],blue,2.2);k.line([[I-22,line(I-22)],[260,line(260)]],rust,2.2,'7 5');const Y=y+b*(I-P);k.dot(P,y,5,ink);k.dot(I,Y,6,rust);k.guide(`M${I} ${Y}V212`);k.text(I-6,202,'先期壓力',rust,'end');k.text(P+104,y+m*100+12,'切線',grey,'start');k.text(P-4,y+20,'A',ink,'end');k.text(334,y-8,'水平線',grey,'end');k.text(334,y+b*(330-P)-6,'平分線',blue,'end');
 }),
 fig('分兩段','判斷','先緩後陡的兩段沉陷',226,'原來的壓力 252.83 還沒到先期壓力 300，前一段用較小的 0.02。超過 300 後才用 0.15，所以沉陷大多發生在後段。單位 kPa。',k=>{
  const g=k.axes({x:[Math.log10(235),Math.log10(390)],y:[0,10],xName:'壓力（對數）',yName:'孔隙比 e',left:44,right:334}),X=v=>g.X(Math.log10(v)),k1=v=>8.2-.02*400*Math.log10(v/252.83),e=k1(300),k2=v=>e-.15*400*Math.log10(v/300);const a=[X(252.83),g.Y(8.2)],b=[X(300),g.Y(e)],c=[X(359.81),g.Y(k2(359.81))];k.line([a,b],blue,4);k.line([b,c],rust,4);k.line([c,[X(380),g.Y(k2(380))]],grey,2,'6 5');for(const [p,t,u] of[[a,'252.83',blue],[b,'300',ink],[c,'359.81',rust]]){k.guide(`M${p[0]} ${p[1]}V${g.Y(0)}`);k.dot(...p,5,u);k.text(p[0],g.Y(0)+18,t,u);}k.text((a[0]+b[0])/2,a[1]-10,'Cs＝0.02',blue);k.text((b[0]+c[0])/2+16,(b[1]+c[1])/2-4,'Cc＝0.15',rust,'start');
 })],
'past-soil-foundations-113-4':[
 fig('查附著係數','查表的比值','題目附的附著係數表',222,'先算黏土強度除以大氣壓力，得到 0.6，查表就是 0.62。土越硬，樁和土黏得越不完全，係數就越小。',k=>{
  const T=[[.1,1],[.2,.92],[.3,.82],[.4,.74],[.6,.62],[.8,.54],[1,.48],[1.2,.42],[1.4,.4],[1.6,.38],[1.8,.36],[2,.35],[2.4,.34],[2.8,.34]],g=k.axes({x:[0,3],y:[0,1.12],xName:'cu / pa',yName:'α',left:48,right:332});k.line(T.map(([a,b])=>[g.X(a),g.Y(b)]),teal,3);T.forEach(([a,b])=>k.dot(g.X(a),g.Y(b),3,teal));k.guide(`M${g.X(.6)} ${g.Y(0)}V${g.Y(.62)}H${g.X(0)}`);k.dot(g.X(.6),g.Y(.62),6,rust);k.text(g.X(.6),g.Y(0)+18,'0.6',rust);k.text(g.X(0)-6,g.Y(.62)+5,'0.62',rust,'end');
 }),
 fig('支承力，上限','上限','樁底支承力取小的',136,'用應力公式算出 2451，但砂土的樁底支承力有上限 781.29。兩個取小的，所以樁底用 781.29。單位 kPa。',k=>{
  k.compare([['公式',2451,'2451',blue],['上限',781.29,'781.29　採用',rust]],{x:62,y:26,scale:.098,step:44,h:24});
 })]
};
