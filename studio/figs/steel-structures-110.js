import {sheet,ink,teal,rust,blue,grey,pale} from '../step-figures.js?v=0.69.0';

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
  }}
]};
