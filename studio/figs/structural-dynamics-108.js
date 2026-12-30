import {fig,ink,teal,rust,blue,grey,pale,steel} from '../step-parts.js?v=0.70.0';

export const FIGURES={
'past-structural-dynamics-108-1':[
 fig('幾何關係','幾何關係','梁轉動時中點只走一半',226,'梁是剛體，繞左端轉。右端下降 x 時，中點只下降 x/2。球自己下降 y，彈簧 k 的伸長是 y−x。向下為正。',k=>{
  const y=74;k.guide(`M50 ${y}H300`);k.line([[50,y],[280,y+36]],ink,7);k.support(50,y,'pin');k.spring(165,24,y+16);k.ground(145,185,22);k.text(180,52,'2k',ink,'start');k.spring(280,y+38,164);k.text(296,140,'k',ink,'start');k.ring(280,177,13,'#c7d3d9');k.across(165,280,212,'L');k.across(50,165,212,'L');k.guide(`M165 ${y+20}V214`);k.guide(`M50 ${y+20}V214`);k.line([[312,y],[312,y+36]],rust,2.4);k.line([[307,y],[317,y]],rust,2.4);k.line([[307,y+36],[317,y+36]],rust,2.4);k.text(322,y+24,'x',rust,'start');k.text(172,y+42,'x/2',rust,'start');k.force(306,164,306,190,'y',blue,[318,184,'start']);
 }),
 fig('第二振態的 y/x','第二振態的 y/x','兩個振態的形狀',216,'第一振態梁和球一起往下，球走得比較多。第二振態梁往下時，球反而往上，中間的彈簧被壓縮。',k=>{
  for(const [x,a,b,n,c,q] of [[20,26,1.366,'第一振態',teal,'1.366'],[196,26,-.366,'第二振態',rust,'−0.366']]){const y=62,e=x+104;k.guide(`M${x+6} ${y}H${e+8}`);k.guide(`M${e-14} 132H${e+30}`);k.line([[x+6,y],[e,y+a]],c,5);k.dot(x+6,y,5);k.spring(e,y+a,132+a*b-10,c);k.ring(e,132+a*b,10,'#fff',c,2.6);k.text(e+8,y+a+4,'1',c,'start');k.text(b<0?e-16:e+15,132+a*b+(b<0?6:8),q,c,b<0?'end':'start');k.text(x+56,202,n);}
 })],
'past-structural-dynamics-108-2':[
 fig('兩條式子','起始條件','起始位移剛好是第一振態',206,'起始位移 0.1、0.2 m 的比例是 1 比 2，和第一振態一模一樣。所以只有第一振態會動，第二振態的份量是零。',k=>{
  const b=156,y=[102,48],d=(x,v,n,c,t)=>{k.guide(`M${x} ${b}V38`);k.ground(x-20,x+20,b);k.line([[x,b],[x+v[0]*24,y[0]],[x+v[1]*24,y[1]]],c,3);v.forEach((q,i)=>{k.dot(x+q*24,y[i],4.5,c);k.text(x+q*24+(q<0?-8:8),y[i]+5,t[i],c,q<0?'end':'start');});k.text(x+6,b+28,n);};
  d(50,[1,2],'起始位移',ink,['0.1','0.2']);d(178,[1,2],'第一振態',teal,['1','2']);d(306,[1,-1],'第二振態',rust,['1','−1']);k.text(120,102,'＝');k.text(142,130,'0.1×',teal);k.text(238,102,'＋');k.text(276,130,'0×',rust);
 }),
 fig('答案','答案','兩層樓的位移歷時',206,'兩層用同樣的節奏來回，同時到最大、同時回到零。二樓的位移永遠是一樓的 2 倍。單位 m。',k=>{
  const {X,Y,plot}=k.axes({x:[0,2.7],y:[-.24,.27],left:46,right:336,top:26,bottom:164,xName:'時間（秒）',yName:'位移'});k.line([[X(0),Y(0)],[X(2.6),Y(0)]],grey,1.4);plot(t=>.2*Math.cos(5*t),0,2.6,rust,3);plot(t=>.1*Math.cos(5*t),0,2.6,teal,3);k.text(X(0)-6,Y(.2)+5,'0.2',rust,'end');k.text(X(0)-6,Y(.1)+5,'0.1',teal,'end');k.text(X(1.52),Y(.2)-2,'二樓',rust,'start');k.text(X(.72),Y(-.1)-8,'一樓',teal);k.guide(`M${X(1.25664)} ${Y(-.24)}V${Y(.2)}`);k.text(X(1.25664),182,'1.257');
 })],
'past-structural-dynamics-108-3':[
 fig('降伏剪力','降伏基底剪力','等位移法則',216,'同一棟樓，彈性和會降伏的兩種情況，最大位移相同。韌性 5，表示降伏時的位移和力都只有彈性的五分之一。',k=>{
  const {X,Y}=k.axes({x:[0,150],y:[0,520],left:62,right:336,top:26,bottom:164,xName:'譜位移（mm）',yName:'基底剪力（kN）'}),d=124.245;k.line([[X(0),Y(0)],[X(d),Y(441.45)]],grey,2.6,'7 5');k.line([[X(0),Y(0)],[X(d/5),Y(88.29)],[X(d),Y(88.29)]],teal,3.4);k.guide(`M${X(d)} ${Y(0)}V${Y(441.45)}`);k.guide(`M${X(0)} ${Y(441.45)}H${X(d)}`);k.guide(`M${X(0)} ${Y(88.29)}H${X(d/5)}`);k.dot(X(d),Y(441.45),5,grey);k.dot(X(d/5),Y(88.29));k.text(X(0)-6,Y(441.45)+5,'441.45',grey,'end');k.text(X(0)-6,Y(88.29)+5,'88.29',rust,'end');k.text(X(d),182,'124.2');k.text(X(52),Y(270),'彈性',grey,'end');k.text(X(80),Y(88.29)-10,'會降伏',teal);
 }),
 fig('二樓層間位移','上層的層間位移','兩層各自的變形',216,'屋頂總共移 149.1 mm，一樓移 74.5 mm。兩層的層間位移剛好一樣大，都是 74.5 mm。',k=>{
  const b=168,y=[106,44],o=[34,68],X=[110,200];k.ground(100,212,b);for(const x of X){k.guide(`M${x} ${b}V${y[1]}`);k.curve(t=>[x+o[0]*(3*t*t-2*t*t*t),b-(b-y[0])*t],0,1,ink,4);k.curve(t=>[x+o[0]+(o[1]-o[0])*(3*t*t-2*t*t*t),y[0]-(y[0]-y[1])*t],0,1,ink,4);}for(const i of [0,1])k.line([[X[0]+o[i]-6,y[i]],[X[1]+o[i]+6,y[i]]],ink,9);k.across(200,268,28,'149.1');k.guide('M268 26V40');k.guide(`M200 ${y[1]}V26`);k.text(284,140,'74.5 mm',teal,'start');k.text(284,80,'74.5 mm',teal,'start');k.guide('M222 138H280');k.guide('M254 76H280');k.text(90,80,'二樓',ink,'end');k.text(90,142,'一樓',ink,'end');k.text(180,200,'層間位移＝上下兩層位移相減',grey);
 })],
'past-structural-dynamics-108-4':[
 fig('變短','形成短柱','窗台把柱子夾短',216,'右邊的柱子下半段被窗台夾住，只剩窗戶那一段能彎。同樣的側移下它比較硬，分到的剪力比較大，容易斜向剪斷。',k=>{
  const b=168,t=44;k.box(30,30,296,14,'#c7d3d9',ink);k.ground(30,326,b);k.box(212,108,96,60,steel,grey);k.box(66,t,20,b-t,'#fff',ink);k.box(196,t,20,b-t,'#fff',ink);k.box(196,t,20,64,'#f8e3da',rust);k.line([[197,104],[215,50]],rust,3);k.line([[197,54],[215,102]],rust,3);k.upright(44,t,b,'全長',-1);k.upright(238,t,108,'短柱');k.text(262,144,'窗台矮牆');k.text(76,200,'一般柱');k.text(206,200,'被夾住的柱',rust);
 }),
 fig('做法','方法','切開窗台，留隔離縫',216,'把窗台和柱子切開，留一道縫，填軟的材料。地震時柱子可以自由彎，恢復原來的長度。窗台要另外固定，避免往外倒。',k=>{
  const b=168,t=44;k.box(30,30,296,14,'#c7d3d9',ink);k.ground(30,326,b);k.box(136,t,22,b-t,'#fff',ink);k.box(158,108,12,60,'#f3c9b8',rust);k.box(170,108,126,60,steel,ink);k.text(234,144,'窗台矮牆');k.force(206,80,168,104,'隔離縫',rust,[222,74,'start']);k.upright(116,t,b,'可以彎的長度',-1);k.text(180,200,'縫裡填軟的材料',grey);
 })]
};
