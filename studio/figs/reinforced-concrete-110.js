import {sheet,ink,teal,rust,blue,grey,pale,water} from '../step-figures.js?v=0.68.0';

export const FIGURES={
'past-reinforced-concrete-110-1':[
 {plain:'壓力塊深 a',detail:'彎矩平衡',
  caption:'由左到右是斷面、應變、力。壓力塊的合力在 a/2 的位置，和拉力的距離就是 d−a/2。圖中版厚有放大。',
  draw(){
   const k=sheet('T 形斷面的應變與內力',236),t=46,b=190,s=170;
   k.path(`M12 ${t}H132V${t+44}H94V${b}H50V${t+44}H12Z`,ink,2,'#f3f6f8');
   k.area(`M12 ${t}H132V${t+30}H12Z`,'#f3c9b8',rust);
   [59,72,85].forEach(x=>k.dot(x,s,4.5,blue));
   k.across(12,132,30,'100 cm');k.guide(`M138 ${s}H350`);k.guide(`M138 ${t}H350`);
   k.text(72,212,'A_s',blue);
   // Strain
   k.line([[200,t],[200,s]],ink,1.6);k.line([[176,t],[200,t+36],[244,s],[200,s]],teal,2.4);k.line([[176,t],[200,t]],teal,2.4);
   k.text(190,t-10,'0.003',teal);k.text(206,t+30,'c',blue,'start');k.text(222,s+20,'ε_t',teal);
   // Forces
   k.box(288,t,40,30,'#f3c9b8',rust);k.force(328,t+15,290,t+15,'',rust);k.force(288,s,328,s,'',blue);
   k.text(308,t-10,'壓力 C',rust);k.text(308,s+20,'拉力 T',blue);
   k.line([[272,t+15],[272,s]],grey,1.3);k.line([[267,t+15],[277,t+15]],grey,1.3);k.line([[267,s],[277,s]],grey,1.3);
   k.text(280,122,'d−a/2',blue,'start');k.text(334,t+21,'a',rust,'start');
   k.upright(152,t,s,'d',1);
   return k.done();
  }},
 {plain:'設計剪力',detail:'設計剪力',
  caption:'均布載重的剪力從支承往跨中直線降到 0。設計時取離支承 d 的斷面，那裡的剪力由混凝土和箍筋一起承擔。',
  draw(){
   const k=sheet('半跨剪力圖與臨界斷面',222),X=m=>40+72*m,Y=v=>176-3.6*v,V=m=>9.36*(4-m),c=14.779;
   k.area(`M${X(0)} ${Y(0)}V${Y(V(0))}L${X(4)} ${Y(0)}Z`,'#eef3f5');
   k.area(`M${X(.6)} ${Y(0)}V${Y(c)}H${X(4-c/9.36)}L${X(4)} ${Y(0)}Z`,pale);
   k.area(`M${X(.6)} ${Y(c)}V${Y(V(.6))}L${X(4-c/9.36)} ${Y(c)}Z`,'#f7d9cb');
   k.line([[X(0),Y(V(0))],[X(4),Y(0)]],ink,2.6);k.line([[X(0),Y(0)],[X(4)+6,Y(0)]],ink,2);k.line([[X(0),Y(0)],[X(0),Y(V(0))-8]],ink,2);
   k.line([[X(.6),Y(0)],[X(.6),Y(V(.6))]],rust,2.4,'6 4');k.dot(X(.6),Y(V(.6)),4,rust);
   k.text(X(.6)+12,Y(V(.6))-4,'V_u＝31.8 tf',rust,'start');
   k.text(X(.72),Y(18.6),'箍筋承擔',rust,'start');k.text(X(.8),Y(6),'混凝土承擔 φV_c',teal,'start');
   k.across(X(0),X(.6),206,'d');k.text(X(4)-4,Y(0)+22,'跨中',grey);k.text(X(2),206,'L/2＝4 m',grey);
   return k.done();
  }}
]};
