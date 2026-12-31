import {sheet} from '../step-figures.js?v=0.71.0';
import {fig,ink,teal,rust,blue,grey,pale,steel} from '../step-parts.js?v=0.71.0';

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
  }}],
'past-reinforced-concrete-110-2':[
 fig('公式','應力公式','應變沿斷面的變化',216,'壓力在右邊。中性軸離右緣只有 14.5 cm，所以右排受壓，中排和左排都受拉。離中性軸越遠，應變越大。',k=>{
  const s=3.6,R=280,X=y=>R-s*y,t=30;k.box(X(50),t,50*s,76,'#eef2f4',ink);k.box(X(14.5),t,14.5*s,76,'#f3c9b8',rust);for(const [y,L] of [[6.5,[12,38,64]],[25,[12,64]],[43.5,[12,38,64]]])for(const d of L)k.dot(X(y),t+d,4.2,blue);k.guide(`M${X(14.5)} 24V196`);
  const b=150,m=11/.003*.003;k.line([[X(50),b],[X(0),b]],ink,1.8);k.poly([[X(0),b],[X(0),b-14],[X(14.5),b]],'#f8e3da',rust,2);k.poly([[X(14.5),b],[X(50),b+14*35.5/14.5],[X(50),b]],'#dbeaf9',blue,2);k.text(X(0)+6,b-6,'0.003',rust,'start');k.across(X(14.5),X(0),204,'14.5');k.text(X(14.5)-6,b-8,'中性軸',teal,'end');k.text(X(43.5)-2,b+20,'拉',blue);k.text(X(50)-6,t+42,'左',ink,'end');k.text(X(0)+8,t+42,'右',ink,'start');
 }),
 fig('偏心距','ex','軸力落在斷面外面',216,'四個力合成一個軸力 87.97 tf。它要產生 48.27 tf·m，作用點就得離中心 54.87 cm，已經在柱子外面。單位 tf。',k=>{
  const s=2.6,c=110,X=x=>c+s*x;k.box(X(-25),76,50*s,60,'#eef2f4',ink);k.guide(`M${c} 60V186`);k.force(X(-18.5),74,X(-18.5),42,'63.84',blue,[X(-18.5),34]);k.force(X(0),74,X(0),48,'42.56',blue,[X(0)+2,34]);k.force(X(18.8),42,X(18.8),74,'146.67',rust,[X(18.8)+4,34]);k.text(X(26),122,'');k.force(X(54.865),52,X(54.865),128,'87.97',rust,[X(54.865),44]);k.across(c,X(54.865),182,'54.87 cm');k.guide(`M${X(54.865)} 130V186`);k.text(c,208,'柱中心',grey);k.text(X(18.8)+6,154,'右排 47.71 也在這裡',rust);
 })],
'past-reinforced-concrete-110-3':[
 fig('偏心每 1 cm 增加','兩側的樁力','偏心讓一側的樁受力變大',226,'軸力在中心時，每根樁 25 tf。軸力往右移 1 cm，右邊每根多 0.278 tf，左邊每根少 0.278 tf。',k=>{
  const c=170,s=1.05,X=x=>c+s*x;k.box(X(-130),84,260*s,48,steel,ink);k.box(X(-25),40,50*s,44,steel,ink);for(const x of [-90,90])k.box(X(x)-14,132,28,30,'#eef2f4',ink);k.guide(`M${c} 28V180`);k.force(X(20)+16,12,X(20)+16,38,'100 tf',rust,[X(20)+24,24,'start']);k.across(c,X(20)+16,62,'e_x');
  k.force(X(-90),194,X(-90),166,'',blue);k.force(X(90),204,X(90),166,'',blue);k.text(X(-90),216,'25−0.278e_x',blue);k.text(X(90),222,'25+0.278e_x',blue);k.across(c,X(90),152,'90 cm');
 }),
 fig('臨界面離中心','臨界面離中心的距離','樁在剪力臨界面外面',246,'從柱面再往外 45 cm，就是離中心 70 cm 的臨界面。右邊兩根樁的內緣在 75 cm，整根都在外面，兩根樁的力全部要算。',k=>{
  const c=[150,118],s=.76,X=x=>c[0]+s*x,Y=y=>c[1]+s*y;k.box(X(-130),Y(-130),260*s,260*s,'#eef2f4',ink);k.box(X(70),Y(-130),60*s,260*s,pale,teal);k.box(X(-25),Y(-25),50*s,50*s,'#c7d3d9',ink);for(const x of [-90,90])for(const y of [-90,90])k.ring(X(x),Y(y),15*s,x>0?'#f8e3da':'#fff',x>0?rust:grey,2);k.line([[X(70),Y(-140)],[X(70),Y(140)]],teal,2.6,'6 5');
  k.across(X(0),X(70),Y(0)+48,'70');k.guide(`M${X(0)} ${Y(-140)}V${Y(140)}`);k.across(X(0),X(75),Y(-60)-2,'75');k.text(262,Y(-20),'臨界面',teal,'start');k.guide(`M${X(72)} ${Y(-24)}H258`);k.text(262,Y(40),'兩根樁',rust,'start');k.text(262,Y(64),'都在外面',rust,'start');k.text(c[0],240,'俯視圖，cm',grey);
 })],
'past-reinforced-concrete-110-4':[
 fig('有效版寬','有效版寬：八倍版厚','合成斷面的形心',226,'場鑄版寬 222 cm、厚 12 cm，和下面的預鑄梁一起受力。版很寬，形心被拉到離版頂 17.17 cm 的地方。',k=>{
  const s=2.6,w=.95,x=130,t=48,X=c=>x+w*c,Y=d=>t+s*d;k.box(X(-111),Y(0),222*w,12*s,pale,teal);k.box(X(-15),Y(12),30*w,50*s,steel,ink);k.dot(X(0),Y(52),5,blue);k.line([[X(-116),Y(17.167)],[300,Y(17.167)]],rust,2,'6 5');k.across(X(-111),X(111),34,'222');k.upright(262,Y(0),Y(17.167),'17.17');k.upright(262,Y(17.167),Y(62),'44.83');k.text(X(-60),Y(40),'預鑄梁');k.guide(`M${X(-36)} ${Y(38)}H${X(-16)}`);k.text(X(-60),Y(7),'場鑄版',teal);k.text(X(40),Y(54),'鋼腱',blue);k.guide(`M${X(6)} ${Y(52)}H${X(24)}`);k.text(44,206,'單位 cm',grey);
 }),
 fig('活載可用的應力','梁底可以變化的應力','梁底的應力從壓變成拉',226,'預力加靜載時，梁底受壓 161.6。活載可以先抵消它，再拉到容許的 29.93，總共可用 191.53。單位 kgf/cm²。',k=>{
  const t=60,b=160,s=.36,m=36;k.box(20,t,36,b-t,steel,ink);k.box(8,m,60,24,pale,teal);k.dot(38,b-20,5,blue);const D=(x,P,f,q)=>{k.line([[x,m],[x,b]],ink,2);k.poly([[x,P[0][0]],...P.map(([y,v])=>[x+v*s,y]),[x,P.at(-1)[0]]],f,q,1.8);};
  D(100,[[t,118.4],[b,161.6]],pale,teal);D(252-14,[[m,73.34],[b,-191.533]],'#eef2f4',grey);D(304,[[m,73.34],[t,22.07]],pale,teal);D(304,[[t,140.475],[b,-29.933]],'#f8e3da',rust);
  k.text(182,104,'＋',grey);k.text(284,104,'＝',grey);k.text(130,180,'161.6',teal);k.text(196,180,'−191.53');k.text(300,180,'−29.93',rust);k.text(130,52,'118.4',teal);k.text(120,208,'預力加靜載',grey);k.text(222,208,'活載',grey);k.text(310,208,'相加',grey);
 })]
};
