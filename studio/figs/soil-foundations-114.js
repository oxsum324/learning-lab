import {fig,ink,teal,rust,blue,grey,pale,steel,peach,sand} from '../step-parts.js?v=0.73.0';

const semi=(k,g,c,r,color,w=2.8)=>k.line(Array.from({length:49},(_,i)=>[g.X(c+r*Math.cos(i*Math.PI/48)),g.Y(r*Math.sin(i*Math.PI/48))]),color,w);

export const FIGURES={
'past-soil-foundations-114-1':[
 fig('距離放大幾倍','現場的排水距離','水要走多遠才排得掉',216,'試體上下都能排水，最中間的水只走一半厚度 12.7 mm。現場只有一面能排，最遠的水要走完整的 10 m。時間和距離的平方成正比。',k=>{
  k.box(30,20,120,12,'#f3e3c4',ink);k.box(30,32,120,110,sand,ink);k.box(30,142,120,12,'#f3e3c4',ink);k.guide('M30 87H150');k.force(66,82,66,38,'',blue);k.force(66,92,66,136,'',blue);k.upright(108,32,87,'',1);k.text(116,64,'12.7',ink,'start');k.text(90,178,'試體：兩面排水');k.text(90,198,'單位 mm',grey);
  k.box(212,20,120,12,'#f3e3c4',ink);k.box(212,32,120,110,sand,ink);k.box(212,142,120,12,'#59676f',ink);k.force(246,136,246,38,'',blue);k.upright(286,32,142,'',1);k.text(294,92,'10 m',ink,'start');k.text(272,178,'現場：一面排水');k.text(272,198,'下面不透水',grey);
 }),
 fig('時間因子','時間因子','壓密度和時間因子的關係',228,'前段用開口向右的拋物線，超過 60% 改用對數公式。試體 50% 對到 0.196，現場 45% 對到 0.159，90% 對到 0.848。',k=>{
  const g=k.axes({x:[0,1.05],y:[0,1.08],xName:'時間因子 Tv',yName:'壓密度 U',left:52,right:332}),P=[];for(let u=0;u<=.93;u+=.01)P.push([g.X(u<=.6?Math.PI*u*u/4:-.933*Math.log10(1-u)-.085),g.Y(u)]);k.line(P,teal,3.4);for(const [u,T,a,b,c,dx] of[[.5,.19635,'50%','0.196',blue,20],[.45,.15904,'45%','0.159',rust,-20],[.9,.848,'90%','0.848',rust,0]]){k.guide(`M${g.X(0)} ${g.Y(u)}H${g.X(T)}V${g.Y(0)}`);k.dot(g.X(T),g.Y(u),5,c);k.text(g.X(0)-6,g.Y(u)+(u===.5?-1:u===.45?9:5),a,c,'end');k.text(g.X(T)+dx,g.Y(0)+18,b,c);}
 })],
'past-soil-foundations-114-2':[
 fig('斜率','斜率','有效應力畫成一條直線',236,'前兩組試驗各是一個點，連成直線。斜率 1.75，截距 10。第三組排水試驗沒有孔壓，有效圍壓 200，沿直線讀到 360。單位 kPa。',k=>{
  const g=k.axes({x:[0,230],y:[0,420],xName:'有效圍壓 σ′₃',yName:'有效軸向應力 σ′₁',left:52,right:330});g.plot(x=>1.75*x+10,0,222,teal,3);for(const [x,y,c,t] of[[40,80,blue,'第一組'],[80,150,blue,'第二組'],[200,360,rust,'第三組']]){k.guide(`M${g.X(0)} ${g.Y(y)}H${g.X(x)}V${g.Y(0)}`);k.mark(g.X(x),g.Y(y),t,c,x>100?-10:12,x>100?-10:10,x>100?'end':'start');k.text(g.X(x),g.Y(0)+18,String(x),c);k.text(g.X(0)-6,g.Y(y)+5,String(y),c,'end');}k.text(g.X(0)-6,g.Y(10)+3,'10',teal,'end');
 }),
 fig('軸差應力','破壞軸差應力','三組試驗的有效應力圓',206,'三個圓都碰到同一條線。第三個圓從 200 畫到 360，直徑就是軸差應力 160。單位 kPa。',k=>{
  const s=.8,x0=36,y0=150,g={X:v=>x0+v*s,Y:v=>y0-v*s},t=Math.tan(15.827*Math.PI/180);k.arrow(24,y0,350,y0,'axis',grey);k.arrow(x0,y0+8,x0,20,'axis',grey);semi(k,g,60,20,blue);semi(k,g,115,35,blue);semi(k,g,280,80,teal);k.line([[g.X(0),g.Y(3.78)],[g.X(370),g.Y(3.78+370*t)]],rust,2.6);for(const [v,c] of[[40,blue],[80,blue],[150,blue],[200,teal],[360,teal]])k.text(g.X(v)-(v===360?6:0),y0+18,String(v),c);k.across(g.X(200),g.X(360),y0+32,'160',teal);k.text(x0+10,28,'τ',grey,'start');k.text(346,y0-8,'σ′',grey);k.text(g.X(130),g.Y(66),'φ′＝15.8°',rust);
 })],
'past-soil-foundations-114-3':[
 fig('抵抗力','黏土的抗滑力','牆底靠黏著力抵抗',212,'短期內黏土來不及排水，抗滑只靠牆底和黏土黏住的力，和牆重無關。每平方公尺 30 kPa，底寬 6 m，全部黏住就是 180 kN/m。',k=>{
  const s=19,x=106,y=30,Y=d=>y+d*s;k.poly([[x,Y(6)],[x+s,Y(6)],[x+4*s,y],[x+6*s,y],[x+6*s,Y(7)],[x,Y(7)]],steel,ink);k.ground(40,x,Y(7)+1);k.line([[x+6*s,y],[334,y]],ink,2.4);k.force(300,Y(4.667),x+6*s+4,Y(4.667),'138.83',rust,[262,Y(4.667)-10]);for(let i=0;i<6;i++)k.arrow(x+6+i*s,Y(7)+10,x+20+i*s,Y(7)+10,'force',teal);k.text(x+57,Y(7)+32,'黏著 30 kPa，合計 180',teal);k.text(x+66,Y(4),'牆重不影響',ink);
 }),
 fig('對應的安全係數','結論','兩種假設差很多',172,'推力是 138.83。黏著力全部採用時，抵抗力夠，但安全係數只有 1.30。打三分之二折後抵抗力比推力小，會滑動。單位 kN/m。',k=>{
  k.compare([['推力',138.83,'138.83',rust],['全部採用',180,'180'],['打 2/3 折',120,'120',blue]],{x:86,y:26,scale:1.16,step:42,h:22,limit:[138.83,''],inside:true});
 })],
'past-soil-foundations-114-4':[
 fig('數格子','數格子','把載重圖疊到影響圖上',262,'圖上的比例尺長度等於深度 40 m，用這個比例畫出 T 形板。A 點對準圓心，數蓋住幾格。每格影響值 0.005，大約是 1 kPa。',k=>{
  const cx=170,cy=128,u=50,R=[.27,.4,.518,.637,.766,.918,1.11,1.387,1.908];k.poly([[cx-u,cy],[cx,cy],[cx,cy-u],[cx+u,cy-u],[cx+u,cy],[cx+2*u,cy],[cx+2*u,cy+u],[cx-u,cy+u]],peach,rust,3);for(const r of R)k.arc(cx,cy,r*u,0,359.9,grey,1);for(let i=0;i<20;i++){const a=i*Math.PI/10;k.line([[cx,cy],[cx+112*Math.cos(a),cy-112*Math.sin(a)]],grey,.8);}k.line([[cx-u,cy],[cx,cy],[cx,cy-u],[cx+u,cy-u],[cx+u,cy],[cx+2*u,cy],[cx+2*u,cy+u],[cx-u,cy+u],[cx-u,cy]],rust,3);k.dot(cx,cy,5,ink);k.text(cx-10,cy-8,'A',ink,'end');k.across(292,292+u,226,'40 m',blue);k.text(317,246,'比例尺',blue);
 })]
};
