import {fig,ink,teal,rust,blue,grey,pale,steel} from '../step-parts.js?v=0.70.0';

export const FIGURES={
'past-reinforced-concrete-106-1':[
 fig('合力，每 1 cm 的 c','每 1 cm 的 c 對應的合力','混凝土的應力分布',206,'壓緣應力 168，走到 c/3 升到 210，再直線降到零。前段是梯形，後段是三角形，合力離壓緣 0.374c。單位 kgf/cm²。',k=>{
  const x=54,w=260,b=150,h=v=>b-v*.45;k.poly([[x,b],[x,h(168)],[x+w/3,h(210)],[x+w,b]],'#f8e3da',rust,2.4);k.line([[x,b],[x+w,b]],ink,2);k.guide(`M${x+w/3} ${b}V${h(210)}`);k.text(x-6,h(168)+5,'168',rust,'end');k.text(x+w/3,h(210)-8,'210',rust);k.force(x+.37427*w,h(210)-2+30,x+.37427*w,b-3,'',teal);k.text(x+.37427*w+8,b-26,'合力',teal,'start');k.across(x,x+w/3,172,'c/3');k.across(x,x+w,194,'c');k.text(x+4,b-8,'壓緣',grey,'start');k.text(x+w,b+20,'中性軸',grey);
 }),
 fig('彎矩','最大彎矩','每一排的力和力臂',246,'最外側拉筋剛降伏時彎矩最大。混凝土（C）和前三排受壓，後兩排受拉。每個力乘上到中心的距離，全部加起來。單位 tf。',k=>{
  const s=2.6,t=30,Y=d=>t+s*d,l=26;k.box(l,Y(0),104,182,'#eef2f4',ink);k.box(l,Y(15),104,104,'#fff',ink);k.poly([[l,Y(0)],[l+104,Y(0)],[l+104,Y(37.657)],[l,Y(37.657)]],'none',rust,1.4);k.line([[l-10,Y(37.657)],[l+116,Y(37.657)]],teal,2,'6 5');
  for(const [d,n] of [[6.5,4],[21.5,3],[35,2],[48.5,3],[63.5,4]])k.bars(l+14,l+90,Y(d),n);const F=230;k.line([[F,Y(0)],[F,Y(70)]],ink,1.6);k.guide(`M${l+104} ${Y(35)}H340`);
  for(const [d,v,p] of [[6.5,'81.28',1],[14.09,'C 200.3',1],[21.5,'37.86',1],[33.6,'4.15',1],[48.5,'26.79',0],[63.5,'85.13',0]]){if(p)k.force(F+42,Y(d),F+2,Y(d),'',rust);else k.force(F,Y(d),F+42,Y(d),'',blue);k.text(F+46,Y(d)+5,v,p?rust:blue,'start');}
  k.text(170,Y(35)+18,'中心',grey);k.text(l+52,232,'灰底是新加的部分',grey);k.text(176,Y(35)-20,'c＝37.66',teal);k.text(290,Y(56)+4,'受拉',blue);
 })],
'past-reinforced-concrete-106-2':[
 fig('混凝土壓力','混凝土壓力','新加那 15 cm 的壓力',216,'只看新加的 15 cm，把這塊的應力加起來乘上寬度，得到混凝土壓力 114.45 tf。再加鋼筋的力，就是界面要傳的力。',k=>{
  const x=60,s=6.6,b=156,h=v=>b-v*.5,X=d=>x+s*d;k.poly([[X(0),b],[X(0),h(168)],[X(12.552),h(210)],[X(15),h(189.52)],[X(15),b]],'#f8e3da',rust,2.4);k.poly([[X(15),b],[X(15),h(189.52)],[X(37.657),b]],'#eef2f4',grey,1.8);k.line([[X(15),30],[X(15),b+22]],blue,2.4,'6 5');k.line([[X(0),b],[X(40),b]],ink,2);
  k.text(X(0)-6,h(168)+5,'168',rust,'end');k.text(X(11),h(210)-8,'210',rust);k.text(X(15)+8,h(189.52)-2,'189.5',rust,'start');k.text(X(7),b-34,'114.45 tf',rust);k.across(X(0),X(15),178,'15 cm');k.text(X(15)+8,b+20,'新舊界面',blue,'start');k.text(X(24),b-14,'舊柱',grey);k.text(X(37.657),b+20,'中性軸',grey);
 }),
 fig('需要的面積','需要的植筋面積','植筋把新舊混凝土夾住',226,'新混凝土受壓 195.73 tf，會沿著界面往下滑。植筋穿過界面把兩邊拉緊，靠摩擦擋住，所以需要的鋼筋是力除以 0.75×1×4.2。',k=>{
  k.box(128,24,150,170,steel,ink);k.box(72,24,56,170,pale,teal);k.line([[128,20],[128,198]],rust,3);for(let y=44;y<190;y+=28){k.line([[84,y],[190,y]],ink,3);k.line([[84,y-6],[84,y+6]],ink,3);}k.force(100,2,100,22,'',rust);k.text(112,16,'195.73 tf',rust,'start');for(const y of [60,116,172]){k.force(121,y+12,121,y-12,'',blue);k.force(136,y-12,136,y+12,'',blue);}
  k.text(100,214,'新加 15 cm',teal);k.text(212,214,'舊柱');k.text(286,76,'植筋',ink,'start');k.guide('M194 72H282');k.text(286,122,'界面摩擦',blue,'start');k.guide('M142 118H282');
 })],
'past-reinforced-concrete-106-3':[
 fig('柱面彎矩','柱面彎矩','基腳像倒過來的懸臂',206,'地盤往上頂 25.5 tf/m²，基腳從柱面伸出 1.775 m，像一根倒過來的懸臂。彎矩在柱面最大，鋼筋放底部。',k=>{
  k.box(40,82,280,46,steel,ink);k.box(164,30,32,52,steel,ink);k.line([[48,120],[312,120]],teal,4);k.line([[196,24],[196,140]],rust,2.2,'6 5');for(let x=46;x<=314;x+=22.3)k.force(x,162,x,132,'',blue);k.text(180,182,'25.5 tf/m²',blue);k.across(196,320,62,'1.775 m');k.text(206,30,'柱面',rust,'start');k.guide('M320 58V80');k.text(100,72,'160.68 tf·m',rust);
 }),
 fig('臨界周長','臨界周長','兩種剪力的檢查位置',246,'沖切檢查柱外圍半個有效深度的方框，邊長 115 cm。單向剪力檢查離柱面 70 cm 的一整條線，外面 1.075 m 的反力都算進去。',k=>{
  const s=46,x=40,y=26,c=[x+2*s,y+2*s],q=(h,f,st,w,d)=>{k.poly([[c[0]-h*s,c[1]-h*s],[c[0]+h*s,c[1]-h*s],[c[0]+h*s,c[1]+h*s],[c[0]-h*s,c[1]+h*s]],f,st,w);};q(2,'#eef2f4',ink,2);q(.575,'#f8e3da',rust,2.4);q(.225,'#c7d3d9',ink,2);k.box(x+(2+.925)*s,y,1.075*s,4*s,pale,teal);k.line([[x+2.925*s,y-8],[x+2.925*s,y+4*s+8]],teal,2.4,'6 5');
  k.across(c[0]-.575*s,c[0]+.575*s,c[1]+.575*s+20,'115');k.across(x,x+4*s,238,'4 m');k.text(242,c[1]-34,'沖切',rust,'start');k.guide(`M${c[0]+.575*s} ${c[1]-10}L238 ${c[1]-38}`);k.text(242,c[1]+20,'單向剪力',teal,'start');k.text(242,c[1]+42,'外側 1.075 m',teal,'start');
 })],
'past-reinforced-concrete-106-4':[
 fig('應力','應力的公式','預力抵消載重的拉力',216,'預力先把底部壓緊，載重再讓底部受拉。兩個加起來，底部還是受壓，混凝土就不會開裂。',k=>{
  const t=40,b=150,D=(x,a,c,A,C)=>{k.line([[x,t],[x,b]],ink,2);k.poly([[x,t],[x+a,t],[x+c,b],[x,b]],pale,teal,1.8);};k.box(20,t,40,b-t,'#eef2f4',ink);k.dot(40,b-20,5,blue);D(102,-8,46);D(202,44,-40);D(302,36,6);
  k.text(156,98,'＋',grey);k.text(258,98,'＝',grey);k.text(112,176,'預力');k.text(204,176,'載重');k.text(314,176,'相加');k.text(126,140,'壓',teal);k.text(186,144,'拉',rust);k.text(318,60,'壓',teal);k.text(180,204,'底部沒有拉力',teal);
 }),
 fig('摩擦，只有後拉法','摩擦，只有後拉法','鋼腱的力沿長度變小',246,'鋼腱彎著穿過套管，邊拉邊摩擦，離施拉端越遠，力越小。錨定時夾片滑進一點，端部附近的力再掉一段。',k=>{
  const {X,Y,plot}=k.axes({x:[0,10],y:[0,10],left:44,right:334,top:28,bottom:140,xName:'離施拉端',yName:'鋼腱的力'});plot(x=>9*Math.exp(-.05*x),0,10,teal,3);k.line([[X(0),Y(9*Math.exp(-.3))],[X(3),Y(9*Math.exp(-.15))]],rust,3);k.guide(`M${X(0)} ${Y(9)}H${X(10)}`);k.text(X(5.6),Y(9)-8,'P_j',ink);k.text(X(8),Y(4.4),'摩擦損失',teal);k.force(X(9),Y(9),X(9),Y(6),'',teal);k.text(X(.5),Y(3.8),'錨具滑動',rust,'start');k.guide(`M${X(1.2)} ${Y(4.8)}V${Y(7)}`);
  k.path('M60 204C140 232 230 232 320 204',blue,3);k.box(44,192,290,42,'none',grey);k.force(58,204,30,196,'',rust);
 })]
};
