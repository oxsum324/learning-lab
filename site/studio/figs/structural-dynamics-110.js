import {sheet} from '../step-figures.js?v=0.70.0';
import {fig,ink,teal,rust,blue,grey,pale,steel} from '../step-parts.js?v=0.70.0';

export const FIGURES={
'past-structural-dynamics-110-4':[
 {plain:'取哪個週期',detail:'結構週期 0.3 秒的放大倍數',
  caption:'結構週期越接近地震的 0.3 秒，位移放大越多。題目給的範圍是 0.1～0.3 秒，最大值就在右邊界 0.3 秒，也就是共振。',
  draw(){
   const k=sheet('結構週期與放大倍數',230),{X,Y,plot}=k.axes({x:[0,.6],y:[0,7.6],left:40,yName:'放大倍數',xName:'結構週期 T (s)'});
   const D=T=>{const r=T/.3;return 1/Math.sqrt((1-r*r)**2+(.15*r)**2);};
   k.area(`M${X(.1)} ${Y(0)}V${Y(7)}H${X(.3)}V${Y(0)}Z`,pale);
   plot(D,0,.6,teal,2.8,'none',240);
   k.guide(`M${X(.3)} ${Y(0)}V${Y(6.667)}`);k.dot(X(.3),Y(6.667),4.5,rust);k.dot(X(.1),Y(D(.1)),4.5,blue);
   k.text(X(.3)+12,Y(6.667)+5,'共振 1/(2ζ)＝6.67',rust,'start');k.text(X(.2),Y(3.9),'題目的',teal);k.text(X(.2),Y(3.9)+18,'範圍',teal);
   k.text(X(.1),Y(0)+17,'0.1');k.text(X(.3),Y(0)+17,'0.3',rust);
   return k.done();
  }},
 {plain:'短週期用等能量法則',detail:'等能量法則',
  caption:'彈性結構吸收的能量是大三角形。降伏後力停在 R_y，只好多走一段位移。橘色和藍色面積相等，就是等能量法則。',
  draw(){
   const k=sheet('等能量法則的力與位移',236),{X,Y}=k.axes({x:[0,128],y:[0,2.95],left:40,yName:'力',xName:'位移 (mm)'}),uy=28.497,ue=74.47,um=111.56,f=ue/uy;
   k.area(`M${X(0)} ${Y(0)}L${X(uy)} ${Y(1)}H${X(um)}V${Y(0)}Z`,'#eef3f5');
   k.area(`M${X(uy)} ${Y(1)}L${X(ue)} ${Y(f)}V${Y(1)}Z`,'#f7d9cb',rust);k.area(`M${X(ue)} ${Y(1)}H${X(um)}V${Y(0)}H${X(ue)}Z`,'#cfe2f6',blue);
   k.line([[X(0),Y(0)],[X(ue),Y(f)]],rust,2.2,'6 5');k.line([[X(0),Y(0)],[X(uy),Y(1)],[X(um),Y(1)]],ink,3);
   k.dot(X(uy),Y(1),4,ink);k.dot(X(ue),Y(f),4.5,rust);k.dot(X(um),Y(1),4.5,blue);
   k.text(X(uy)-10,Y(1)-10,'降伏 R_y',ink,'end');k.text(X(ue)+9,Y(f)+6,'彈性 2.61R_y',rust,'start');k.text(X(um)+2,Y(1)-10,'實際',blue);
   k.text(X(60),Y(1.35),'面積',rust);k.text((X(ue)+X(um))/2,Y(.42),'等面積',blue);
   k.text(X(uy),Y(0)+17,'28.5');k.text(X(ue),Y(0)+17,'74.5',rust);k.text(X(um),Y(0)+17,'111.6',blue);
   return k.done();
  }}],
'past-structural-dynamics-110-1':[
 fig('彈簧力','畫自由體圖','框往右動，彈簧推著台車',216,'框往右移 d，台車移 y。左邊彈簧被壓縮，右邊被拉長，兩支都把台車往右帶，合起來是 2k(d−y)。',k=>{
  k.box(36,30,288,96,'none',ink);k.box(44,38,272,80,'#fff',grey);const h=(a,b,y)=>{const n=8,s=(b-a)/(n+1);k.line([[a,y],[a+s/2,y],...Array.from({length:n},(_,i)=>[a+s*(i+1),y+(i%2?7:-7)]),[b-s/2,y],[b,y]],ink,2);};h(44,138,86);h(206,316,86);k.box(138,64,68,40,steel,ink);k.text(172,90,'m');k.ring(154,111,6);k.ring(190,111,6);k.text(92,68,'k');k.text(262,68,'k');
  k.force(326,142,352,142,'d',rust,[338,134]);k.force(172,58,214,58,'y',blue,[222,54,'start']);k.box(150,156,44,26,steel,ink);k.force(196,169,250,169,'2k(d−y)',teal,[258,174,'start']);k.text(142,174,'台車受力',grey,'end');k.text(180,204,'向右為正',grey);
 }),
 fig('答案','絕對速度','台車的速度隨時間變化',206,'速度是兩個餘弦相減：一個跟著框的慢節奏，一個是台車自己的快節奏。剛開始兩項相等，所以速度從零開始。',k=>{
  const {X,Y,plot}=k.axes({x:[0,13.4],y:[-1.55,1.15],left:46,right:336,top:26,bottom:164,xName:'ωt',yName:'y′/ω'});k.line([[X(0),Y(0)],[X(12.9),Y(0)]],grey,1.4);plot(t=>2/3*Math.cos(t/2),0,12.57,grey,1.8,'6 5',200);plot(t=>-2/3*Math.cos(t),0,12.57,blue,1.8,'2 4',200);plot(t=>2/3*(Math.cos(t/2)-Math.cos(t)),0,12.57,teal,3.2,'none',240);k.text(X(6.28),182,'2π');k.text(X(12.3),182,'4π');k.text(X(8.2),Y(-1.1),'相加後的速度',teal,'start');k.text(X(0)-6,Y(.667)+5,'2/3',grey,'end');k.guide(`M${X(6.283)} ${Y(-1.55)}V${Y(0)}`);
 })],
'past-structural-dynamics-110-2':[
 fig('兩個振幅的比','兩個振幅的比','慢慢推和共振時的振幅',206,'推得很慢時，位移就是靜態位移 2.4 cm。頻率剛好相同時放大到 20 cm。放大幾倍只和阻尼有關，所以能反推阻尼比。',k=>{
  const {X,Y,plot}=k.axes({x:[0,20],y:[0,23],left:46,right:336,top:26,bottom:158,xName:'外力頻率（rad/s）',yName:'振幅（cm）'}),z=.059994;plot(w=>2.4/Math.sqrt((1-w*w/100)**2+(2*z*w/10)**2),0,19.5,teal,3,'none',300);k.dot(X(.1),Y(2.4));k.dot(X(10),Y(20));k.guide(`M${X(10)} ${Y(0)}V${Y(20)}`);k.text(X(10)+10,Y(20)+4,'20',rust,'start');k.text(X(.6),Y(2.4)-12,'2.4',rust,'start');k.text(X(10),176,'10');
 }),
 fig('0.1 秒時的位移','0.1 秒時的位移','脈衝結束後還會繼續走',216,'力只作用 0.1 秒，結束時位移 28.8 mm，但還有速度，會繼續往前衝。最大位移 56.8 mm 出現在 0.2016 秒，力早就沒了。',k=>{
  const {X,Y}=k.axes({x:[0,.44],y:[0,70],left:46,right:336,top:26,bottom:166,xName:'時間（秒）',yName:'位移（mm）'}),A=-.0112541,B=-.000478293,F=.0354484,a=.599941,w=9.98199,b=31.4159,u=t=>t<=.1?A*Math.sin(b*t)+B*Math.cos(b*t)+Math.exp(-a*t)*(-B*Math.cos(w*t)+F*Math.sin(w*t)):Math.exp(-a*(t-.1))*(.028782*Math.cos(w*(t-.1))+.053158*Math.sin(w*(t-.1)));
  k.path(`M${X(0)} ${Y(0)}`+Array.from({length:21},(_,i)=>`L${X(.005*i).toFixed(1)} ${Y(42*Math.sin(Math.PI*i/20)).toFixed(1)}`).join('')+'Z',rust,1.8,'#f8e3da');k.curve(t=>[X(t),Y(1000*u(t))],0,.36,teal,3.2,'none',120);k.dot(X(.1),Y(28.782));k.dot(X(.201636),Y(56.771));k.guide(`M${X(.1)} ${Y(0)}V${Y(28.8)}`);k.guide(`M${X(.201636)} ${Y(0)}V${Y(56.8)}`);k.text(X(.1)+10,Y(28.8)+8,'28.8',teal,'start');k.text(X(.2016),Y(56.8)-10,'56.8',rust);k.text(X(.05),Y(42)-8,'外力',rust);k.text(X(.1),184,'0.1');k.text(X(.2016),184,'0.2016');
 })],
'past-structural-dynamics-110-3':[
 fig('三層都是 0.06 m','三層的位移','拉住一樓慢慢拉',206,'只拉一樓，而且拉得很慢。上面兩層沒有外力，柱子不會變形，就跟著一樓一起平移 6 cm。',k=>{
  const y=[126,82,38],b=166,o=40;k.ground(70,216,b);for(const x of [84,174]){k.guide(`M${x} ${b}V${y[2]}`);k.curve(t=>[x+o*(3*t*t-2*t*t*t),b-40*t],0,1,ink,4);k.line([[x+o,y[0]],[x+o,y[2]]],ink,4);}for(const q of y)k.line([[84+o-6,q],[174+o+6,q]],ink,9);k.force(224,y[0],274,y[0],'拉力',rust,[284,y[0]+5,'start']);k.across(174,214,20,'6 cm');k.text(232,y[1]+5,'0.06 m',teal,'start');k.text(232,y[2]+5,'0.06 m',teal,'start');k.text(150,198,'上面兩層沒有層間變形',grey);
 }),
 fig('檢查剛放開時','剪力的上限','三個振態的頂層剪力',196,'剛放開時三項是 0.01、−0.02、0.01，加起來是零，和頂層沒有變形一致。之後步調不同，最多可能累積到 0.04k。',k=>{
  const x=180,s=5200;k.line([[x,24],[x,146]],ink,1.8);[['第一振態',.01,'0.01',teal],['第二振態',-.02,'−0.02',rust],['第三振態',.01,'0.01',teal]].forEach(([n,v,t,c],i)=>{const y=30+40*i;k.box(Math.min(x,x+v*s),y,Math.abs(v*s),22,c===rust?'#f8e3da':pale,c);k.text(x+v*s+(v<0?-8:8),y+16,t,c,v<0?'end':'start');k.text(352,y+16,n,ink,'end');});k.text(x,176,'剛放開時相加是 0');
 })]
};
