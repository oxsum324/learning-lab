import {fig,ink,teal,rust,blue,grey,pale,mint} from '../step-parts.js?v=0.71.0';

export const FIGURES={
'past-reinforced-concrete-112-1':[
 fig('降伏應變','降伏應變','兩個時刻的應變圖',238,'曲率就是應變線的斜率。剛降伏時拉筋應變是 0.00206，壓碎時頂面是 0.003。後者中性軸更高、線更斜，兩個斜率相除就是延展比。圖為 f′c＝210。',k=>{
  const y=36,s=2.9,m=7600,Y=d=>y+d*s;const one=(x,c,e,name,t,b)=>{const top=e*c/(53-c);k.line([[x,Y(0)],[x,Y(53)]],ink,1.6);k.poly([[x,Y(0)],[x-top*m,Y(0)],[x,Y(c)]],mint,teal,2);k.poly([[x,Y(c)],[x+e*m,Y(53)],[x,Y(53)]],mint,teal,2);k.text(x-top*m/2-2,Y(0)-8,t,teal);k.text(x+e*m/2,Y(53)+18,b,teal);k.text(x+8,Y(c)-4,'c＝'+name,blue,'start');};
  one(74,19.856,.0020588,'19.86','','0.00206');one(222,14.035,.0083288,'14.03','0.003','');k.text(88,230,'剛降伏',grey);k.text(240,230,'壓碎',grey);k.guide(`M20 ${Y(53)}H330`);k.upright(338,Y(0),Y(53),'',1);k.text(330,Y(26),'53 cm',blue,'end');
 }),
 fig('兩者的比','比值','曲率從降伏到壓碎',186,'深色段到降伏為止，整條到壓碎為止。混凝土較強時中性軸較淺，壓碎時的曲率更大，所以延展比由 3.44 提高到 4.74。',k=>{
  const s=900000,x=70;[[44,'210',.000062121,.000213751,'3.44'],[112,'280',.000060161,.000285011,'4.74']].forEach(([y,n,a,b,t])=>{k.box(x,y,b*s,26,pale,teal);k.box(x,y,a*s,26,'#11695e');k.text(x-8,y+19,n,ink,'end');k.text(x+(a+b)/2*s,y+19,t+' 倍',teal);k.text(x+a*s,y-8,'降伏',grey);k.text(x+b*s,y-8,'壓碎',grey);});
  k.text(6,24,'混凝土強度',grey,'start');k.arrow(x,160,330,160,'axis',grey);k.text(330,180,'曲率',grey,'end');
 })],
'past-reinforced-concrete-112-2':[
 fig('壓筋深度','壓筋深度','各排鋼筋的深度',232,'拉筋分兩排。算應變用最外排的 63.43，算彎矩用兩排合力的 60.57。壓筋中心離頂面 6.395。單位 cm。',k=>{
  const s=2.6,x=30,y=28,Y=d=>y+d*s,w=90*1.5;k.poly([[x,y],[x+w,y],[x+w,Y(15)],[x+w-45,Y(15)],[x+w-45,Y(70)],[x+45,Y(70)],[x+45,Y(15)],[x,Y(15)]],'#eef2f4',ink,1.8);
  k.bars(x+55,x+w-55,Y(6.395),3,3.5);k.bars(x+52,x+w-52,Y(57.71),4,4);k.bars(x+52,x+w-52,Y(63.43),4,4);
  k.guide(`M${x+w} ${y}H320`);k.guide(`M${x+w-50} ${Y(6.395)}H190`);k.guide(`M${x+w-48} ${Y(60.57)}H250`);k.guide(`M${x+w-48} ${Y(63.43)}H318`);
  k.upright(184,y,Y(6.395),'6.395',1);k.upright(244,y,Y(60.57),'',1);k.text(236,Y(36),'60.57',blue,'end');k.upright(312,y,Y(63.43),'',1);k.text(304,Y(30),'63.43',blue,'end');k.across(x,x+w,20,'90');k.across(x+45,x+w-45,226,'30');
 }),
 fig('設計彎矩','設計彎矩強度','斷面的應變與內力',232,'壓力塊深 10.49，比翼版 15 薄，所以寬度可以全部用 90（圖中寬度縮小畫）。拉筋早就降伏，壓筋應力 2.95 tf/cm² 還沒到降伏。力的單位 tf。',k=>{
  k.rc3({na:'',b:44,bw:18,hf:15,h:70,c:12.342,a:10.491,s:2.4,x:66,Cc:'224.71',rows:[{d:6.395,n:3,f:'48.80',fy:4},{d:60.57,n:4,t:1,f:'273.50'},{d:63.43,t:1,e:'0.0124'}]});
 })],
'past-reinforced-concrete-112-3':[
 fig('受載長度','臨界斷面外側的長度','懸臂梁的剪力臨界斷面',182,'距支承面 d＝0.53 m 以內的載重直接傳進支承，所以只算外側 2.97 m 的載重。',k=>{
  const X=m=>52+80*m,y=92;k.beam(X(0),X(3.5),y,10);k.support(X(0),y,'fixed-left');k.load(X(0),X(3.5),y-3,'2.5 tf/m',{h:22,at:[X(2),44]});k.line([[X(.53),36],[X(.53),128]],blue,2,'6 5');k.text(X(.53)+6,34,'臨界斷面',blue,'start');
  k.across(X(0),X(.53),146,'0.53');k.across(X(.53),X(3.5),146,'2.97 m',teal);k.across(X(0),X(3.5),174,'3.5 m');
 }),
 fig('d 處的臨界偏心','最大偏心量','偏心載重造成扭矩',216,'載重偏離梁中心 e，扭矩＝剪力×e。扭矩不超過門檻 0.772 tf·m 就可以不計，反推 e 最多 10.40 cm。門檻由外框的面積和周長算出。',k=>{
  const s=2.5,x=130,y=56;k.box(x,y,35*s,60*s,'#eef2f4');k.path(`M${x+12} ${y+12}h${35*s-24}v${60*s-24}h${-(35*s-24)}Z`,ink,2);const c=x+17.5*s;k.guide(`M${c} 30V${y+60*s}`);k.force(c+26,14,c+26,y-3,'7.425 tf',rust,[c+34,30,'start']);k.across(c,c+26,48,'e',blue);
  k.turn(c,y+76,true,'扭矩',{r:26,at:[c,y+81]});k.upright(x-14,y,y+60*s,'60 cm',-1);k.text(x+35*s+12,y+80,'寬 35 cm',blue,'start');k.text(x+35*s+12,y+104,'周長 190 cm',blue,'start');
 })],
'past-reinforced-concrete-112-4':[
 fig('標稱彎矩','力臂','每公尺版寬的內力',204,'每 20 cm 一組，1 m 寬有 5 組。鋼絞線和普通筋同深，拉力一起算。壓力塊只有 3.08 cm，力臂是 22−3.08/2＝20.46 cm。力的單位 tf。',k=>{
  const s=4,y=48,Y=d=>y+d*s;k.box(50,y,180,100,'#eef2f4');k.box(50,y,180,3.083*s,'#f3c9b8',rust);for(let i=0;i<5;i++){const x=68+36*i;k.ring(x-5,Y(22),4.5,'#fff',blue,2);k.dot(x+7,Y(22),4,blue);}
  k.across(68,104,40,'20');k.across(50,230,172,'100 cm');k.upright(38,y,Y(22),'22',-1);
  k.line([[258,y],[258,y+100]],ink,1.4);k.force(306,Y(1.54),262,Y(1.54),'110.07',rust,[312,Y(1.54)+5,'start']);k.force(258,Y(22),302,Y(22),'110.07',blue,[308,Y(22)+5,'start']);k.upright(278,Y(1.54),Y(22),'20.46',1,teal);k.text(140,198,'空心圈是鋼絞線，實心點是普通筋',grey);
 })]
};
