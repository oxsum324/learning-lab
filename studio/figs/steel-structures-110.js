import {sheet} from '../step-figures.js?v=0.70.0';
import {fig,ink,teal,rust,blue,grey,pale,steel} from '../step-parts.js?v=0.70.0';

export const FIGURES={
'past-steel-structures-110-3':[
 {plain:'翼板寬厚比上限',detail:'翼板的上限',
  caption:'翼板只有一邊靠在腹板上，所以看突出的一半寬度 b/2 除以厚度 t_f。腹板兩邊都靠著翼板，看淨高 h 除以 t_w。',
  draw(){
   const k=sheet('翼板與腹板的寬厚比',214),x=150,t=34,b=184;
   k.path(`M${x-72} ${t}H${x+72}V${t+18}H${x+6}V${b-18}H${x+72}V${b}H${x-72}V${b-18}H${x-6}V${t+18}H${x-72}Z`,ink,2,'#eef3f5');
   k.area(`M${x} ${t}H${x+72}V${t+18}H${x}Z`,'#f7d9cb',rust);k.area(`M${x-6} ${t+18}H${x+6}V${b-18}H${x-6}Z`,pale,teal);
   k.across(x,x+72,22,'b/2',rust);k.upright(x+88,t,t+18,'t_f',1,rust);
   k.upright(x-28,t+18,b-18,'h',-1,teal);k.text(x+14,112,'t_w',teal,'start');
   k.text(x+92,86,'翼板：b/(2t_f)',rust,'start');k.text(x+92,140,'腹板：h/t_w',teal,'start');
   return k.done();
  }},
 {plain:'第二組的 Z',detail:'斷面二的塑性斷面模數',
  caption:'全斷面都降伏時，上半受壓、下半受拉。上下翼板的力相距 67.5 cm，腹板上下兩半的力相距 65/2 cm，兩組力矩加起來就是 F_y×Z。',
  draw(){
   const k=sheet('全斷面降伏時的應力',230),t=26,b=196,m=(t+b)/2;
   k.path(`M20 ${t}H120V${t+12}H74V${b-12}H120V${b}H20V${b-12}H66V${t+12}H20Z`,ink,2,'#eef3f5');
   k.guide(`M10 ${m}H122`);k.guide(`M184 ${m}H262`);
   k.box(196,t,56,m-t,'#f7d9cb',rust);k.box(196,m,56,b-m,'#dbeaf9',blue);
   k.force(252,t+6,200,t+6,'',rust);k.force(252,t+46,226,t+46,'',rust);k.force(200,b-6,248,b-6,'',blue);k.force(200,b-46,226,b-46,'',blue);
   k.text(224,m-12,'壓 F_y',rust);k.text(224,m+22,'拉 F_y',blue);
   k.upright(272,t+46,b-46,'65/2',1,grey);k.line([[330,t+6],[330,b-6]],grey,1.3);k.line([[325,t+6],[335,t+6]],grey,1.3);k.line([[325,b-6],[335,b-6]],grey,1.3);k.text(324,t+28,'67.5 cm',blue,'end');
   k.upright(150,t+12,b-12,'65',-1);k.text(70,218,'翼板 30×2.5');
   return k.done();
  }},
 {plain:'側扭強度',detail:'Cb 取 1 時的挫屈彎矩',
  caption:'側撐間距 L_b 越大，梁能承受的彎矩越小。這題 L_b 超過 L_r，落在彈性挫屈段。乘 C_b 後強度提高，但仍小於 M_p。',
  draw(){
   const k=sheet('側撐間距與彎矩強度',232),{X,Y,plot}=k.axes({x:[0,1450],y:[0,265],left:40,yName:'彎矩 tf·m',xName:'L_b (cm)'});
   const E=L=>{const n=L/7.03;return 5670*144*Math.SQRT2/n*Math.sqrt(1+144**2*1.82/(2*n*n))/100;},Mr=E(898.28);
   k.line([[X(0),Y(221.55)],[X(300.62),Y(221.55)],[X(898.28),Y(Mr)]],teal,2.8);plot(E,898.28,1400);
   plot(L=>Math.min(221.55,1.75*(L<898.28?221.55-(221.55-Mr)*(L-300.62)/(898.28-300.62):E(L))),300.62,1400,blue,2,'6 5');
   [[300.62,221.55],[898.28,Mr],[1200,221.55]].forEach(([x,y])=>k.guide(`M${X(x)} ${Y(y)}V${Y(0)}`));
   k.dot(X(1200),Y(86.83),4.5,rust);k.dot(X(1200),Y(151.95),4.5,blue);
   k.text(X(30),Y(221.55)-8,'M_p＝221.55',teal,'start');k.text(X(1200)-8,Y(86.83)+18,'86.8',rust,'end');k.text(X(1200)+8,Y(151.95)-6,'151.95',blue,'start');
   k.text(X(300.62),Y(0)+17,'L_p');k.text(X(898.28),Y(0)+17,'L_r');k.text(X(1180),Y(0)+17,'1200',rust);
   k.text(X(560),Y(120),'C_b＝1',teal);k.text(X(1010),Y(221.55)-8,'C_b＝1.75',blue);
   return k.done();
  }},
 {plain:'塑鉸離 B 多遠',detail:'跨內塑鉸的平衡',
  caption:'固定端 A 和跨內各出現一個塑鉸，梁就變成可以轉動的機構。塑鉸處剪力是 0，所以右段可以單獨取力矩。',
  draw(){
   const k=sheet('塑鉸機構',226),X=m=>30+25*m,y=84,h=7.0294;
   k.uniform(X(0),X(12),36,y-8,12);k.text(X(6),26,'w',rust);
   k.guide(`M${X(0)} ${y}H${X(12)}`);k.line([[X(0),y],[X(h),y+46],[X(12),y]],ink,4);
   k.support(X(0),y,'fixed-left');k.support(X(12),y+3,'roller');
   k.dot(X(0)+3,y,6,rust);k.dot(X(h),y+46,6,rust);
   k.text(X(0)+16,y+34,'M_p',rust);k.text(X(h),y+72,'M_p',rust);
   k.text(X(0)-18,y-34,'A');k.text(X(12)+16,y+8,'B');
   k.across(X(0),X(h),200,'12−x');k.across(X(h),X(12),200,'x＝4.97 m',rust);
   return k.done();
  }}],
'past-steel-structures-110-1':[
 fig('射線 RT','射線檢測（RT）','五種方法各看得到哪裡',216,'目視和滲透只看得到表面，磁粉可以看到表面下一點點，超音波和射線才看得到內部。裂縫用超音波，圓形氣孔用射線。',k=>{
  k.box(24,86,312,72,steel,ink);k.path('M64 86L68 100L62 110',rust,3);k.path('M134 92L138 104L133 114',rust,3);k.path('M214 134L252 118',rust,3.4);k.ring(302,124,8,'#fff',rust,2.6);
  k.text(66,70,'VT、PT',teal);k.text(136,70,'MT',teal);k.text(232,70,'UT',teal);k.text(302,70,'RT',teal);
  k.text(66,180,'表面開口');k.text(142,180,'近表面');k.text(228,180,'內部裂縫');k.text(306,180,'氣孔');k.text(180,34,'鋼板斷面',grey);
 }),
 fig('a 直板銲趾凹痕','a：咬邊','四個位置的缺陷',226,'a 是直板被熔掉一條溝，b 是銲道裡的裂縫，c 是銲料疊出去沒有熔在一起，d 是裂縫走進下面的鋼板。',k=>{
  k.box(40,140,280,36,steel,ink);k.poly([[158,20],[204,20],[204,140],[158,140],[158,96],[166,90],[158,82]],steel,ink,2);
  k.path('M158 94C140 98 126 116 122 128C108 134 104 142 98 140L158 140Z',rust,2,'#f3c9b8');k.path('M204 92C222 98 238 122 250 140L204 140Z',rust,2,'#f3c9b8');k.path('M132 118L144 122L142 130L152 136',ink,2.6);k.path('M248 141L254 152L250 164',ink,2.6);
  k.text(118,70,'a 咬邊',blue);k.guide('M142 74L160 88');k.text(74,102,'b 裂紋',blue);k.guide('M100 102L134 118');k.text(58,126,'c 銲瘤',blue);k.guide('M82 128L100 137');k.text(300,122,'d 趾裂',blue);k.guide('M274 126L256 146');k.text(181,56,'直板');k.text(180,164,'母材');
 })],
'past-steel-structures-110-2':[
 fig('塊狀剪力','塊狀剪力的路徑','接合板被整塊拉出來',216,'厚 25 mm 的接合板沿兩側銲道受剪，在構材末端受拉，像抽屜一樣被拉出來。灰色虛線是另一種破壞：20 mm 構材被橫向拉斷。',k=>{
  k.poly([[40,24],[214,46],[214,150],[40,172]],'#eef2f4',ink);k.box(90,66,220,64,steel,ink);k.poly([[90,66],[214,66],[214,130],[90,130]],'#f8e3da','none');k.line([[214,66],[90,66]],rust,5);k.line([[214,130],[90,130]],rust,5);k.line([[90,66],[90,130]],blue,5);
  k.force(312,98,350,98,'P',rust,[338,86]);k.text(150,58,'剪',rust);k.text(150,150,'剪',rust);k.text(78,103,'拉',blue,'end');k.line([[262,54],[262,142]],grey,2.4,'5 4');k.text(270,160,'構材拉斷',grey);k.across(90,214,200,'150 mm');k.upright(238,66,130,'',1);k.text(170,103,'100 mm',blue);k.guide('M200 98H238');
 }),
 fig('上限','上限','三個數值比一比',186,'剪力面斷裂比較大，所以採用式二，185.25 tf。它沒有超過上限 215.25，可以使用。單位 tf。',k=>{
  k.compare([['式一',161.25,'161.25',grey],['式二',185.25,'185.25',teal],['上限',215.25,'215.25',rust]],{x:66,y:30,scale:1,step:44,h:26});
 })],
'past-steel-structures-110-4':[
 fig('承壓型螺栓','承壓型螺栓','誰先出力',226,'銲道和摩阻型螺栓一開始就出力，所以能相加。承壓型螺栓要先滑動才出力，那時銲道已經撐不住了。',k=>{
  const {X,Y}=k.axes({x:[0,10],y:[0,10],left:44,right:334,top:28,bottom:166,xName:'變形',yName:'力'});
  k.path(`M${X(0)} ${Y(0)}C${X(.3)} ${Y(6)} ${X(.8)} ${Y(8.6)} ${X(2.2)} ${Y(8.8)}`,rust,3.2);k.line([[X(2.1),Y(9.1)],[X(2.4),Y(8.4)]],rust,3);k.line([[X(2.1),Y(8.4)],[X(2.4),Y(9.1)]],rust,3);k.path(`M${X(0)} ${Y(0)}L${X(.5)} ${Y(5)}H${X(3.6)}`,teal,3.2);k.path(`M${X(0)} ${Y(.15)}H${X(3.6)}C${X(4.6)} ${Y(5)} ${X(6)} ${Y(8)} ${X(9)} ${Y(8.4)}`,blue,3.2);
  k.text(X(2.6),Y(8.9)+6,'銲道，已經斷裂',rust,'start');k.text(X(3.8),Y(5)+4,'摩阻型',teal,'start');k.text(X(7.2),Y(6),'承壓型',blue,'start');k.guide(`M${X(2.25)} ${Y(8.6)}V${Y(0)}`);
 }),
 fig('先銲的壞處','先銲再鎖螺栓','銲接後板會翹起來',176,'先銲的話，銲道冷卻收縮，板子翹起，兩板之間有縫，螺栓鎖不緊。先鎖緊再銲，板子已經貼合，不容易翹開。',k=>{
  k.box(20,92,142,16,steel,ink);k.path('M36 91C76 90 110 82 156 62L160 76C114 96 78 104 36 105Z',ink,2,pale);k.poly([[36,91],[24,92],[36,80]],'#f3c9b8',rust);k.force(142,128,142,96,'',rust);k.text(118,146,'有縫',rust);k.text(88,40,'先銲');
  k.box(200,92,142,16,steel,ink);k.box(216,76,126,16,pale,ink);k.poly([[216,92],[204,92],[216,80]],'#f3c9b8',rust);k.box(274,64,12,56,'#c7d3d9',ink);k.box(266,60,28,14,'#c7d3d9',ink);k.box(266,110,28,12,'#c7d3d9',ink);k.text(274,146,'貼緊',teal);k.text(268,40,'先鎖再銲');
 })]
};
