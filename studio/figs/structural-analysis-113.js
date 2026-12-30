import {fig,ink,teal,rust,blue,grey,pale} from '../step-parts.js?v=0.68.0';

export const FIGURES={
'past-structural-analysis-113-1':[
 fig('C 傳的力','C 鉸傳的力','在內鉸 C 拆開',196,'左段 ABC 只有 A 的反力和 C 傳來的力。對 A 取力矩求出 C 的 25，再用上下平衡求 A 的 75。C 給右段的力大小一樣、方向相反。',k=>{
  const X=m=>40+23*m,y=94,g=30;k.beam(X(0),X(8),y);k.beam(X(8)+g,X(12)+g,y);k.support(X(12)+g,y,'fixed-right');
  k.turn(X(0),y,false,'200 kN·m',{r:18,at:[X(0)+2,56,'middle']});k.force(X(0),148,X(0),y+6,'75 kN',blue,[X(0)+2,166]);k.force(X(4),44,X(4),y-5,'100 kN');
  k.force(X(8),148,X(8),y+7,'25 kN',teal,[X(8)-2,166]);k.force(X(8)+g,44,X(8)+g,y-7,'25 kN',teal);k.hinge(X(8),y);k.hinge(X(8)+g,y);
  k.text(X(0)+14,y+22,'A');k.text(X(4),y+22,'B');k.text(X(8)-14,y+20,'C');k.text(X(8)+g+14,y+20,'C');k.text(X(12)+g-12,y-14,'D');
  k.across(X(0),X(4),188,'4 m');k.across(X(4),X(8),188,'4 m');k.across(X(8)+g,X(12)+g,188,'4 m');
 }),
 fig('控制點','所有候選點','撓度曲線（EI 乘位移）',222,'把曲線畫出來比最大值。最低點在 B 右邊 5.69 m 處，比 C 點還低，所以由它控制。A 附近其實微微往上翹。單位 kN·m³。',k=>{
  const X=m=>36+25*m,Y=v=>56+.17*v,R=x=>Math.max(0,x-4),f=x=>x<=8?100*x*x-12.5*x**3+50/3*R(x)**3-66.6667*x:25*(12-x)**2*(12-(12-x))/6;
  k.guide(`M${X(0)} ${Y(0)}H${X(12)}`);k.curve(x=>[X(x),Y(f(x))],0,8);k.curve(x=>[X(x),Y(f(x))],8,12);
  k.support(X(12),Y(0),'fixed-right');k.hinge(X(8),Y(533.33));k.mark(X(5.69),Y(635.97),'635.97',rust,0,20,'middle');k.text(X(8)+10,Y(533.33)+8,'533.33',blue,'start');
  k.mark(X(.357),Y(-11.62),'−11.62',teal,14,-10,'start');k.guide(`M${X(5.69)} ${Y(0)}V${Y(620)}`);k.text(X(5.69)+4,Y(0)-8,'5.69 m',blue);
  k.text(X(0)-10,Y(0)+20,'A');k.text(X(4)-10,Y(0)-8,'B');k.dot(X(4),Y(f(4)),3.5,ink);k.text(X(8),Y(0)-8,'C');k.text(X(12)-8,Y(0)-32,'D');
  k.across(X(0),X(4),212,'4 m');k.across(X(4),X(8),212,'4 m');k.across(X(8),X(12),212,'4 m');
 })],
'past-structural-analysis-113-2':[
 fig('C 點沉陷','C 因沉陷而下降','F 下沉時的剛體轉動',172,'靜定桁架遇到支承沉陷不會變形，只是整座繞 B 轉。所以各點下沉量和離 B 的距離成正比。位移已放大。',k=>{
  const X=m=>40+17.5*m,y=52,s=5,f=m=>y+s*.75*m;k.guide(`M${X(0)} ${y}H${X(16)}`);k.line([[X(0),y],[X(16),f(16)]],ink,5);k.support(X(0),y+3,'roller');
  [[4,'C','3 mm'],[12,'E','9 mm'],[16,'F','12 mm']].forEach(([m,n,t],i)=>{k.line([[X(m),y],[X(m),f(m)-3]],[blue,blue,rust][i],2.4);k.dot(X(m),f(m));k.text(X(m),y-12,n);k.text(X(m)+(m===4?0:-7),m===4?f(m)+22:y+22,t,[blue,blue,rust][i],m===4?'middle':'end');});
  k.text(X(0),y-14,'B');k.across(X(0),X(4),158,'4 m');k.across(X(4),X(12),158,'8 m');k.across(X(12),X(16),158,'4 m');
 }),
 fig('CD 桿','CD 的桿力','在 C 放 1 kN，切開 CD 這一格',214,'留左邊，對 C 正上方的 J 點取力矩。上弦和斜桿都通過 J，只剩 B 的反力和 CD 桿。',k=>{
  const X=n=>56+80*n,t=62,b=134;
  k.frame([[X(0),t],[X(2),t]],[[X(0),b],[X(2),b]],[[X(0),b],[X(0),t]],[[X(1),b],[X(1),t]],[[X(2),b],[X(2),t]],[[X(0),t],[X(1),b]],[[X(1),b],[X(2),t]]);
  k.line([[X(2),b],[X(2.75),b]],teal,4);k.line([[X(2),t],[X(2.65),t+.65*72]],grey,4);k.line([[X(2),t],[X(2.75),t]],grey,4);k.line([[X(2.4),36],[X(2.4),160]],blue,1.8,'6 5');
  k.text(X(2.75)+8,b+5,'n＝1',teal,'start');k.text(X(2),t-12,'J');k.text(X(1)-14,b+20,'B');k.text(X(2)-14,b+20,'C');k.text(X(0),b+20,'A');
  k.force(X(1),182,X(1),b+6,'0.75',blue,[X(1)+26,172]);k.force(X(2),b+5,X(2),174,'1 kN',rust,[X(2)+26,172]);
  k.across(X(1),X(2),204,'4 m');k.upright(X(0)-14,t,b,'3 m',-1);
 })],
'past-structural-analysis-113-3':[
 fig('設代號','AB 柱，A 端','側移與轉角',210,'B、C 一起右移 uL。B 是剛接，柱和梁轉同一個 θ。C 是鉸，梁端和柱頂各轉各的，沒有彎矩。',k=>{
  const y=180,t=62,a=70,d=250,s=34;k.guide(`M${a} ${y}V${t}H${d}V${y}`);
  k.flex([a,y],[a+s,t],[0,-118],[36,-112]);k.flex([a+s,t],[d+s,t],[172,55],[180,-28]);k.flex([d,y],[d+s,t],[0,-118],[52,-118]);
  k.support(a,y,'fixed');k.support(d,y,'fixed');k.hinge(d+s,t);k.dot(a+s,t,4,ink);k.force(a-26,t,a+22,t,'P',rust,[a-36,t+5]);k.arc(a+s,t,40,-17,0,teal,2.2);k.text(a+s+50,t+13,'θ',teal,'start');
  k.across(a,a+s,30,'uL');k.text(a-18,y,'A');k.text(a+s+10,t-10,'B',ink,'start');k.text(d+s+14,t-8,'C');k.text(d-32,y,'D');k.across(a,d,206,'L_b');k.upright(326,t,y,'L');
 }),
 fig('各自的最大值','柱的最大彎矩','架子的彎矩分布',214,'畫在受拉側，數字是相對大小。柱的最大值在 A 端，是 4；梁的最大值在 B 端，是 2。比值正好 2 比 1。C 是鉸，彎矩為 0。',k=>{
  const a=[80,184],b=[80,68],c=[254,68],d=[254,184],s=9;
  k.along(a,b,[[0,4*s],[1,-2*s]]);k.along(b,c,[[0,-2*s],[1,0]]);k.along(d,c,[[0,3*s],[1,0]]);k.frame([a,b,c,d]);k.support(...a,'fixed');k.support(...d,'fixed');k.hinge(...c);
  k.force(30,68,74,68,'P',rust,[20,73]);k.text(38,180,'4',rust);k.text(112,100,'2',teal);k.text(216,180,'3',teal);k.text(272,64,'0',teal);
  k.text(98,196,'A');k.text(80,56,'B');k.text(254,56,'C');k.text(282,190,'D');
 })],
'past-structural-analysis-113-4':[
 fig('第一折點 P','第一折點的 P','梁端剛降伏時的柱彎矩',220,'梁端先到 300，此時柱腳只有 400，還沒到 580。每根柱的剪力＝（400＋300）÷14，兩根相加就是 100 kN。單位 kN·m。',k=>{
  const a=[96,196],b=[96,52],c=[226,52],d=[226,196],s=.09;
  k.along(a,b,[[0,400*s],[1,-300*s]]);k.along(d,c,[[0,400*s],[1,-300*s]]);k.along(b,c,[[0,-300*s],[1,300*s]]);k.frame([a,b,c,d]);k.support(...a,'fixed');k.support(...d,'fixed');
  k.dot(b[0]+6,b[1]);k.dot(c[0]-6,c[1]);k.force(34,52,88,52,'100 kN',rust,[52,40]);k.text(42,190,'400',teal);k.text(172,190,'400',teal);k.text(140,96,'300',teal);k.text(256,40,'300',teal);
  k.upright(300,52,196,'14 m');
 }),
 fig('柱腳還能加多少','結構改變了什麼','梁端變塑鉸之後',220,'梁端彎矩停在 300，再也不會增加，像鉸一樣轉動。多出來的力全由兩根懸臂柱承擔，直到柱腳也到 580。',k=>{
  const y=192,t=56,s=26,m=[70,214];k.guide(`M70 ${y}V${t}H214V${y}`);
  for(const x of m){k.flex([x,y],[x+s,t],[0,-136],[38,-136]);k.support(x,y,'fixed');}
  k.line([[70+s,t],[214+s,t]],ink,4.5);k.dot(70+s+9,t,6);k.dot(214+s-9,t,6);k.force(36,t,88,t,'P',rust,[26,t+5]);
  k.text(168,t-14,'塑鉸，停在 300',rust);k.text(94,y-4,'400 → 580',teal,'start');k.text(238,y-4,'400 → 580',teal,'start');
 }),
 fig('畫 P–Δ 圖','三個關鍵點用直線連','P–Δ 曲線',226,'第一段斜率大。梁端降伏後勁度變小，線變平。柱腳也降伏後形成機構，力不再增加。',k=>{
  const g=k.axes({x:[0,46],y:[0,150],xName:'Δ (mm)',yName:'P (kN)',left:50,right:334}),p=[[0,0],[19.216,100],[33.051,125.71],[44,125.71]].map(([a,b])=>[g.X(a),g.Y(b)]);
  k.guide(`M${p[1][0]} ${g.Y(0)}V${p[1][1]}H50`);k.guide(`M${p[2][0]} ${g.Y(0)}V${p[2][1]}H50`);k.line(p,teal,3);k.mark(...p[1],'梁端降伏',rust,10,14);k.mark(...p[2],'柱腳降伏',rust,-4,-10,'middle');
  k.text(46,p[1][1]+5,'100',blue,'end');k.text(48,p[2][1]+5,'125.7',blue,'end');k.text(p[1][0],g.Y(0)+18,'19.2',blue);k.text(p[2][0],g.Y(0)+18,'33.1',blue);
 })]
};
