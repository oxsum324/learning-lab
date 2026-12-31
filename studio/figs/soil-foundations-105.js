import {sheet} from '../step-figures.js?v=0.73.0';
import {fig,ink,teal,rust,blue,grey,pale,sand} from '../step-parts.js?v=0.73.0';

const wall=(k,X,Y)=>{
 k.area(`M${X(3)} ${Y(8)}H350V${Y(0)}H${X(5)}Z`,sand);
 k.path(`M${X(0)} ${Y(0)}V${Y(8)}H${X(3)}L${X(5)} ${Y(0)}Z`,ink,2.4,'#e8edf0');
 k.line([[X(0)-30,Y(0)],[350,Y(0)]],grey,1.6);k.line([[X(3),Y(8)],[350,Y(8)]],grey,1.6);
};
export const FIGURES={
'past-soil-foundations-105-4':[
 {plain:'推力和水平的夾角',detail:'推力和水平的夾角',
  caption:'推力作用在離底 H/3 的牆背上。牆背本來就斜 14.04°，再加壁摩擦角 15°，所以往下偏 29.0°。力的單位是 kN/m。',
  draw(){
   const k=sheet('擋土牆的重量與土壓力',244),X=m=>64+20*m,Y=m=>192-19*m,px=X(5-8/12),py=Y(8/3),a=29.036*Math.PI/180;
   wall(k,X,Y);
   k.guide(`M${X(3)} ${Y(3.9)}V${Y(8)}`);k.guide(`M${X(3)} ${Y(0)}V${Y(2.8)}`);
   k.force(X(1.5),Y(5.6),X(1.5),Y(3.2),'564',teal,[X(1.5),Y(5.6)-6]);k.force(X(3.667),Y(2.9),X(3.667),Y(.5),'188',teal,[X(3.55)-2,Y(3.1)-2]);
   k.guide(`M${px} ${py}H${px+96}`);k.force(px+92*Math.cos(a),py-92*Math.sin(a),px,py,'P_a＝238.9',rust,[px+92*Math.cos(a)+8,py-92*Math.sin(a)-8]);
   k.path(`M${px+58} ${py}A58 58 0 0 0 ${px+58*Math.cos(a)} ${py-58*Math.sin(a)}`,blue,1.8);k.text(px+64,py-10,'29.0°',blue,'start');
   k.upright(X(0)-20,Y(8),Y(0),'8 m',-1);k.across(X(0),X(3),26,'3 m');k.across(X(0),X(5),222,'5 m');
   k.upright(px+118,py,Y(0),'H/3',1);k.text(X(0)-14,Y(0)+20,'前趾',rust);
   return k.done();
  }},
 {plain:'偏心',detail:'偏心距',
  caption:'合力不在底面中央，偏向前趾 e。承載力只算以合力為中心的有效寬度 B′＝B−2e。',
  draw(){
   const k=sheet('偏心與有效寬度',206),X=m=>50+52*m,y=104,c=2.5,r=c-.794;
   k.box(X(0),y-34,X(5)-X(0),34,'#e8edf0');k.area(`M${X(0)} ${y}H${X(3.412)}V${y+22}H${X(0)}Z`,pale,teal);
   k.force(X(r),24,X(r),y-2,'867.97 kN/m',rust,[X(r)-8,20]);k.guide(`M${X(c)} 40V${y+30}`);
   k.text(X(c)+8,46,'底面中心',grey,'start');k.line([[X(r),62],[X(c),62]],blue,2);k.text((X(r)+X(c))/2,57,'e',blue);
   for(const m of [.3,.9,1.5,2.1,2.7,3.2])k.arrow(X(m),y+40,X(m),y+24,'pressure',teal);
   k.text(X(0)-24,y-10,'前趾',rust);
   k.across(X(0),X(3.412),168,'B′＝3.41 m',teal);k.across(X(0),X(5),196,'B＝5 m');
   return k.done();
  }},
 {plain:'作用點高度',detail:'合力的高度',
  caption:'靜態的推力作用在 H/3，地震多出來的推力作用在 0.6H。兩個力對牆底取力矩，再除以總推力，就得到合力高度。力的單位是 kN/m，括號內是離牆底的高度。',
  draw(){
   const k=sheet('地震推力的作用高度',212),X=m=>46+17*m,Y=m=>196-20*m,back=h=>X(5-h/4);
   wall(k,X,Y);
   const row=(h,t,color,down)=>{k.force(190,Y(h),back(h)+2,Y(h),'',color);k.text(198,Y(h)+down,t,color,'start');};
   row(4.8,'地震增加 57.3（0.6H）',rust,5);row(8/3,'靜態 238.9（H/3）',blue,17);row(3.0795,'合計 296.3（3.08 m）',teal,0);
   k.upright(X(0)-8,Y(8),Y(0),'8 m',-1);
   return k.done();
  }}],
'past-soil-foundations-105-1':[
 fig('150 kPa 時的孔隙比','預壓密應力時的孔隙比','孔隙比和壓力的關係',216,'以前沒超過 150 時，線比較平。超過以後才變陡。卸載的線和一開始的線平行，所以可以借它的斜率算出 0.875。',k=>{
  const {X,Y}=k.axes({x:[1.45,3.45],y:[.6,.95],left:52,right:336,top:26,bottom:166,xName:'壓力（kPa，對數）',yName:'孔隙比'}),L=Math.log10;k.line([[X(L(48)),Y(.9)],[X(L(150)),Y(.87534)]],blue,3.2);k.line([[X(L(150)),Y(.87534)],[X(L(1536)),Y(.65)]],teal,3.2);k.line([[X(L(1536)),Y(.65)],[X(L(96)),Y(.71)]],rust,2.6,'7 5');
  for(const [p,e,t,x,y,a,c] of [[48,.9,'0.9',9,-7,'start',ink],[150,.87534,'0.875',8,-8,'start',rust],[1536,.65,'0.65',8,4,'start',ink],[96,.71,'0.71',-8,5,'end',ink]]){k.dot(X(L(p)),Y(e),4.5,c);k.text(X(L(p))+x,Y(e)+y,t,c,a);}for(const p of [48,150,1536]){k.guide(`M${X(L(p))} ${Y(.6)}V${Y(p===48?.9:p===150?.87534:.65)}`);k.text(X(L(p)),184,String(p));}k.text(X(2.45),Y(.655)-2,'卸載',rust);k.text(X(2.75),Y(.79),'變陡',teal,'start');
 }),
 fig('C，z＝3 m','C 點，z＝3 m','三年後黏土裡的超額水壓',226,'上面的砂可以排水，水壓先消掉。底下岩盤不透水，水壓最難消，所以越深的點剩越多。剛加載時整層都是 96。',k=>{
  const y=z=>34+38*z,x=u=>70+2.3*u,f=z=>96*(.6361*Math.sin(Math.PI*z/8)+.000823*Math.sin(3*Math.PI*z/8));k.box(62,16,266,18,sand);k.text(300,30,'砂');k.box(62,34,266,152,'#eef2f5');k.box(62,186,266,12,'#c7d3d9');k.text(196,216,'不透水岩盤',grey);k.line([[x(96),34],[x(96),186]],grey,2,'6 5');k.text(x(96)-6,56,'剛加載 96',grey,'end');k.poly([[x(0),34],...Array.from({length:41},(_,i)=>[x(f(i/10)),y(i/10)]),[x(0),186]],pale,teal,2.6);
  [['A',1,'23.4'],['B',2,'43.2'],['C',3,'56.4']].forEach(([n,z,t])=>{k.line([[x(0),y(z)],[x(f(z)),y(z)]],teal,1.8);k.dot(x(f(z)),y(z));k.text(x(f(z))+9,y(z)+5,t,rust,'start');k.text(54,y(z)+5,n,ink,'end');});k.text(30,30,'排水',blue);
 })],
'past-soil-foundations-105-2':[
 fig('土粒體積','土粒的體積','容器裡的三種東西',206,'容器是 1000 cm³。孔隙是土粒的 0.70 倍，所以土粒只占 1000 除以 1.70。左邊看體積，右邊看重量。',k=>{
  const y0=24,h=150,v=588.24*h/1000;k.box(130,y0,90,h-v-15,'#fff',ink);k.box(130,y0+h-v-15,90,15,'#cfe3f5',blue);k.box(130,y0+h-v,90,v,'#e5d7bd',ink);k.text(175,y0+26,'空氣',grey);k.text(175,y0+h-v/2+5,'土粒');k.upright(104,y0,y0+h,'1000 cm³',-1);k.guide(`M220 ${y0+h-v}H322`);k.text(230,y0+h-v-4,'水 100 g',blue,'start');k.text(230,y0+h-v/2-4,'588.24 cm³',teal,'start');k.text(230,y0+h-v/2+16,'1620 g',ink,'start');
 }),
 fig('挖方體積','取土處的體積','挖出來和壓實後的體積',196,'乾土的重量一樣，都是 195000 kN。原地比較鬆，壓實後比較密，所以要挖 11725 m³，才夠填 10000 m³。',k=>{
  const a=Math.sqrt(11725)*1.05,b=Math.sqrt(1e4)*1.05;k.box(40,150-a,a,a,sand,ink);k.box(224,150-b,b,b,'#cfb98c',ink);k.force(162,100,212,100,'壓實',rust,[188,90]);k.text(40+a/2,150-a/2-2,'11725 m³');k.text(224+b/2,150-b/2-2,'10000 m³');k.text(40+a/2,150-a/2+20,'16.631',teal);k.text(224+b/2,150-b/2+20,'19.50',teal);k.text(180,182,'綠字是乾單位重，單位 kN/m³',teal);
 })],
'past-soil-foundations-105-3':[
 fig('總推力','水平推力合計','土和超載推在加勁區後面',216,'土的推力是三角形，合力在 2 m 高。地面超載的推力是長方形，合力在 3 m 高。兩個加起來就是總推力。',k=>{
  const g=176,t=50,s=21;for(let i=1;i<9;i++)k.line([[34,t+14*i],[128,t+14*i]],teal,1.6);k.box(34,t,94,g-t,'none',ink);k.line([[34,t],[34,g]],ink,6);k.ground(20,140,g);k.load(34,128,t-2,'60 kPa',{h:20});k.poly([[196,t],[196,g],[196-46,g]],'#f8e3da',rust);k.box(252,t,34,g-t,'#dce8f6',blue);
  k.force(206,g-2*s,152,g-2*s,'',rust);k.force(308,g-3*s,254,g-3*s,'',blue);k.text(172,204,'土 99.552',rust);k.text(278,204,'超載 110.61',blue);k.upright(212,g-2*s,g,'2 m');k.upright(316,g-3*s,g,'3 m');
 }),
 fig('有效寬度','有效寬度','合力偏掉以後的有效寬度',206,'水平推力讓合力往牆趾偏 0.655 m。計算承載力時，只算以合力為中心的寬度，兩邊要一樣長。',k=>{
  const X=m=>56+54*m,y=104,r=2.25-.65547;k.box(X(0),y-36,54*4.5,36,'#e8edf0',ink);k.box(X(0),y,54*3.1891,22,pale,teal);k.force(X(r),20,X(r),y-2,'810',rust,[X(r)-10,24,'end']);k.guide(`M${X(2.25)} 40V${y+30}`);k.text(X(2.25)+8,44,'中央',grey,'start');k.across(X(r),X(2.25),58,'',blue);k.text(X(2.25)+8,63,'偏心 0.655 m',blue,'start');k.across(X(0),X(3.1891),156,'有效寬度 3.189 m');k.across(X(0),X(4.5),188,'4.5 m');k.text(X(0)-8,y-12,'牆趾',grey,'end');
 })]
};
