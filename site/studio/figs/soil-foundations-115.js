import {fig,ink,teal,rust,blue,grey,pale,steel,peach,sand} from '../step-parts.js?v=0.73.0';

export const FIGURES={
'past-soil-foundations-115-1':[
 fig('應補水量','要增加的水量','把空氣的位置換成水',222,'總體積固定是 100，土粒也不變。空氣原本占 10.704，全部換成水就飽和。1 cm³ 的水是 1 g，所以要補 10.704 g。',k=>{
  const y=28,s=1.5,one=(x,rows,n)=>{let Y=y;for(const [v,t,c,b] of rows){k.box(x,Y,84,v*s,c,ink);k.text(x+42,Y+v*s/2+5,t,b);Y+=v*s;}k.text(x+42,y+150+22,n);};one(40,[[10.704,'空氣',"#ffffff",grey],[33,'水 33','#dcebf5',blue],[56.296,'土粒 56.296',sand,ink]],'原來');one(210,[[43.704,'水 43.704','#dcebf5',blue],[56.296,'土粒 56.296',sand,ink]],'飽和');k.arrow(134,36,200,36,'force',rust);k.text(167,58,'補 10.704',rust);k.upright(320,y,y+150,'100',1);
 })],
'past-soil-foundations-115-2':[
 fig('天','天數','壓密度隨時間的變化',226,'壓密一開始快，後來越來越慢。這層土只能從上面排水，達到 50% 要 727 天。若誤當成上下都能排水，會算成 181.8 天，快了四倍。',k=>{
  const g=k.axes({x:[0,2000],y:[0,1],xName:'時間 (天)',yName:'壓密度 U',left:52,right:332}),q=n=>{const P=[];for(let u=0;u<=.92;u+=.01){const t=(u<=.6?Math.PI*u*u/4:-.933*Math.log10(1-u)-.085)*3703.7/n;if(t<1960)P.push([g.X(t),g.Y(u)]);}return P;};k.line(q(4),grey,2.2,'6 5');k.line(q(1),teal,3.4);k.guide(`M${g.X(0)} ${g.Y(.5)}H${g.X(727.2)}V${g.Y(0)}M${g.X(181.8)} ${g.Y(.5)}V${g.Y(0)}`);k.dot(g.X(727.2),g.Y(.5),6,rust);k.dot(g.X(181.8),g.Y(.5),4,grey);k.text(g.X(0)-6,g.Y(.5)+5,'50%',rust,'end');k.text(g.X(727.2),g.Y(0)+18,'727',rust);k.text(g.X(181.8),g.Y(0)+18,'181.8',grey);k.text(g.X(1300),g.Y(.52),'單面排水',teal);k.text(g.X(900),g.Y(.96),'誤用雙面排水',grey,'start');
 })],
'past-soil-foundations-115-3':[
 fig('有效應力變化','上升後的有效應力','水位上升前後的壓力分配',232,'水位升到地表後，土吸飽水變重，總壓力只多一點。但水壓力多了 19.62，把土粒之間的壓力抵掉一半左右。以深度 2 m 計算，單位 kPa。',k=>{
  const y=190,s=3.7;k.box(60,y-33.979*s,76,33.979*s,peach,rust);k.text(98,y-60,'33.98',rust);k.box(220,y-17.178*s,76,17.178*s,peach,rust);k.box(220,y-36.798*s,76,19.62*s,'#dcebf5',blue);k.text(258,y-27,'17.18',rust);k.text(258,y-95,'19.62',blue);k.text(98,y-33.979*s-8,'總 33.98');k.text(258,y-36.798*s-8,'總 36.80');k.text(98,y+20,'水位上升前');k.text(258,y+20,'水位上升後');k.text(52,y-60,'土粒',rust,'end');k.text(304,y-27,'土粒',rust,'start');k.text(304,y-95,'水',blue,'start');k.guide(`M136 ${y-33.979*s}H220M136 ${y}H220`);
 })],
'past-soil-foundations-115-4':[
 fig('牆重','總重量','牆體切成三塊算重量',240,'牆身切成矩形和三角形，底板另算一塊。三塊加起來是 284.4。重量越大，牆底的摩擦力越大。單位 kN/m，尺寸單位 m。',k=>{
  const s=30,x=130,y=30,Y=d=>y+d*s,b=x+2.8*s;k.poly([[x+.2*s,Y(5.5)],[b-1.2*s,y],[b-1.2*s,Y(5.5)]],peach,ink);k.box(b-1.2*s,y,1.2*s,5.5*s,steel,ink);k.box(x,Y(5.5),2.8*s,.5*s,'#c9d4da',ink);k.across(b-1.2*s,b,20,'1.2');k.across(x,b,Y(6)+22,'2.8');k.upright(b+14,y,Y(5.5),'5.5',1);k.text(b+20,Y(5.75)+5,'0.5',ink,'start');k.text(b-.6*s,Y(2.6),'158.4',blue);k.force(96,Y(4),x+1.1*s,Y(4.2),'92.4',rust,[90,Y(4)+4,'end']);k.force(96,Y(5.75),x-3,Y(5.75),'33.6',teal,[90,Y(5.75)+5,'end']);k.text(292,90,'合計',ink);k.text(292,112,'284.4',rust);
 }),
 fig('結論','結論','兩種黏著力假設的比較',172,'推力 108。只算摩擦力時，抵抗力 85.32 比推力小。再加上黏著力 42 才勉強超過，安全係數仍然遠低於 1.5。單位 kN/m。',k=>{
  k.compare([['推力',108,'108',rust],['只算摩擦',85.32,'85.32',blue],['加上黏著',127.32,'85.32＋42']],{x:86,y:26,scale:1.6,step:42,h:22,limit:[108,''],inside:true});
 })]
};
