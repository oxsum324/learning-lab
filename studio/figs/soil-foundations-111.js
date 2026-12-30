import {fig,ink,teal,rust,blue,grey,pale,steel,peach,sand,water} from '../step-parts.js?v=0.69.0';

// Smooth line through measured points (Catmull-Rom).
const smooth=p=>p.slice(0,-1).flatMap((b,i)=>{const a=p[i-1]||b,c=p[i+1],d=p[i+2]||c;return Array.from({length:12},(_,j)=>{const t=j/12;return [0,1].map(m=>.5*(2*b[m]+(c[m]-a[m])*t+(2*a[m]-5*b[m]+4*c[m]-d[m])*t*t+(3*b[m]-a[m]-3*c[m]+d[m])*t**3));});}).concat([p.at(-1)]);
const wall=(k,x,y,h)=>{k.box(x-7,y,7,h,'#9fb0ba',ink);k.ground(x-60,x-8,y+h);k.line([[x,y],[x+150,y]],ink,2);};

export const FIGURES={
'past-soil-foundations-111-1':[
 fig('怎麼畫','怎麼畫','六組試驗點連成曲線',234,'每一組算出含水量和乾單位重，點在圖上再連成平滑曲線。最高的實測點是含水量 9.7%，乾單位重 18.00。左邊是乾側，右邊是濕側。',k=>{
  const g=k.axes({x:[4,18],y:[15,18.8],xName:'含水量 (%)',yName:'乾單位重 (kN/m³)',left:52,right:332}),D=[[1669,5.3],[1891,7.8],[2013,9.7],[2046,12.9],[2021,13.8],[1977,17]].map(([m,w])=>[g.X(w),g.Y(m*.00981/(1+w/100))]);k.line(smooth([D[0],D[1],D[2],[(D[3][0]+D[4][0])/2,(D[3][1]+D[4][1])/2],D[5]]),teal,3);D.forEach((p,i)=>k.dot(...p,5,i===2?rust:blue));const p=D[2];k.guide(`M${p[0]} ${p[1]}V${g.Y(15)}M${p[0]} ${p[1]}H${g.X(4)}`);k.text(p[0],g.Y(15)+18,'9.7',rust);k.text(g.X(4)-6,p[1]+5,'18.00',rust,'end');k.text(g.X(6.4)+16,g.Y(15.6),'乾側',grey);k.text(g.X(13),g.Y(15.6),'濕側',grey);
 }),
 fig('能量增加會怎樣','三個影響','加大夯實能量後',214,'能量加大，曲線往左上移：最大乾單位重變大，最佳含水量變小。乾側差很多，濕側幾乎重疊，因為水占住孔隙，再打也壓不密。',k=>{
  const g=k.axes({x:[0,10],y:[0,10],xName:'含水量',yName:'乾單位重',left:46,right:332}),c=(m,h,l,r)=>x=>h-(x<m?l:r)*(x-m)**2;g.plot(c(5.6,6,.28,.2),1.6,9.4,blue,2.8);g.plot(c(4.2,8,.5,.198),1,9.2,rust,2.8);k.dot(g.X(5.6),g.Y(6),5,blue);k.dot(g.X(4.2),g.Y(8),5,rust);k.line([[g.X(6.3),g.Y(5)],[g.X(3.6),g.Y(8.86)]],grey,1.6,'6 5');k.text(g.X(5)+4,g.Y(8.4),'能量大',rust,'start');k.text(g.X(2.7),g.Y(1.5),'能量小',blue,'start');k.text(g.X(8.9),g.Y(6),'濕側接近',grey);
 })],
'past-soil-foundations-111-2':[
 fig('兩個區域','最上層在活動區的長度','活動區與穩定區',238,'斜線是可能滑動的面。左邊的活動區想往外掉，右邊的穩定區把筋材抓住。筋材只有伸進穩定區的那一段，才有抗拔作用。',k=>{
  const x=96,y=44,s=27,H=6*s,L=4.2*s;wall(k,x,y,H);const xs=d=>x+(6-d)*s*Math.tan(28*Math.PI/180);k.poly([[x,y],[xs(0),y],[x,y+H]],peach);for(let i=1;i<10;i++){const d=i*.6,Y=y+d*s;k.line([[x,Y],[xs(d),Y]],rust,2.4);k.line([[xs(d),Y],[x+L,Y]],teal,2.8);}k.line([[x,y+H],[xs(0),y]],ink,2.2,'7 5');k.across(x,xs(.6),32,'2.871 m',rust);k.across(xs(.6),x+L,32,'',teal);k.text(x+L+8,37,'1.329 m',teal,'start');k.text(x+L+14,y+70,'穩定區',teal,'start');k.text(x+L+14,y+90,'抓住筋材',grey,'start');k.text(50,y+70,'面板',ink);k.text(50,y+100,'活動區',rust);k.text(x+70,y+H+20,'滑動面與水平夾 45°＋φ/2',ink,'start');
 }),
 fig('筋材拔出','模式二：加勁材拔出','拉斷與拔出的差別',196,'拉斷是筋材本身強度不夠，在滑動面附近斷開，下層拉力最大最危險。拔出是埋在穩定區的長度不夠，整條被抽出來，上層覆土薄最危險。',k=>{
  const one=(x,n,t)=>{const y=30,H=120;k.box(x-6,y,6,H,'#9fb0ba',ink);k.line([[x,y],[x+128,y]],ink,2);k.line([[x,y+H],[x+58,y]],ink,1.8,'6 5');for(let i=0;i<4;i++){const Y=y+18+i*28,c=x+58*(1-(Y-y)/H);if(n&&i===3){k.line([[x,Y],[c-4,Y]],teal,3);k.line([[c+6,Y],[x+104,Y]],teal,3);k.ring(c+1,Y,9,'none');}else if(!n&&i===0){k.line([[x-6,Y],[x+82,Y]],rust,3);k.guide(`M${x+82} ${Y}H${x+104}`);k.force(x+4,Y-8,x-30,Y-8,'',rust);}else k.line([[x,Y],[x+104,Y]],teal,3);}k.text(x+56,178,t);};one(40,1,'拉斷：下層最危險');one(222,0,'拔出：上層最危險');
 }),
 fig('層間滑動或鼓出','模式五：沿加勁材層面的內部滑動','接頭、面板和層間滑動',190,'接頭破壞是筋材和面板脫開。面板破壞是面板在兩層筋材之間鼓出或裂開。層間滑動是上半部沿著某一層筋材整塊往外滑。',k=>{
  const y=28,H=112,rows=x=>[22,50,78].forEach(d=>k.line([[x,y+d],[x+72,y+d]],teal,2.8));
  let x=36;k.box(x-6,y,6,H,'#9fb0ba',ink);[22,78].forEach(d=>k.line([[x,y+d],[x+72,y+d]],teal,2.8));k.line([[x+12,y+50],[x+72,y+50]],teal,2.8);k.ring(x+4,y+50,10,'none');k.text(x+30,166,'接頭脫開');
  x=156;rows(x);k.flex([x-3,y],[x-20,y+64],[0,60],[0,60],ink,6);k.flex([x-20,y+64],[x-3,y+H],[0,46],[0,46],ink,6);k.force(x+16,y+64,x-12,y+64,'',rust);k.text(x+30,166,'面板鼓出');
  x=276;k.box(x-6,y+78,6,H-78,'#9fb0ba',ink);k.box(x-26,y,6,78,'#9fb0ba',ink);[22,50].forEach(d=>k.line([[x-20,y+d],[x+52,y+d]],teal,2.8));k.line([[x-20,y+78],[x+72,y+78]],rust,3);k.force(x+40,y+66,x-6,y+66,'',rust);k.text(x+24,166,'沿一層滑動');
 })],
'past-soil-foundations-111-3':[
 fig('合計','合計','三層各要花多少時間',156,'厚度除以滲透係數，就是水流過這一層的阻力。C 層最不透水，占了絕大部分，所以水頭幾乎都耗在 C 層。單位是秒。',k=>{
  k.compare([['A 層',500,'500'],['B 層',100,'100'],['C 層',5000,'5000',rust]],{x:62,y:20,scale:.046,step:40,h:22});
 }),
 fig('b 點','b 點','總水頭往下怎麼降',246,'水從 a 流到 d。A 層降一點，B 層幾乎不降，到 C 層一口氣降到零。直線的斜率就是水力坡降，越不透水的層越陡。',k=>{
  const x=30,y=34,s=.86,L=[[0,50,'A',sand],[50,150,'B','#f3e3c4'],[150,200,'C',steel]],X=h=>128+h*.32,P=[[600,0,'a','600'],[546.43,50,'b','546.4'],[535.7,150,'c','535.7'],[0,200,'d','0']];for(const [a,b,t,c] of L){k.box(x,y+a*s,64,(b-a)*s,c);k.text(x+32,y+(a+b)/2*s+5,t);}k.arrow(128,y+200*s,344,y+200*s,'axis',grey);k.arrow(128,y+200*s,128,14,'axis',grey);for(const [h,d,n,t] of P){k.guide(`M94 ${y+d*s}H${X(h)}`);k.text(108,y+d*s-4,n,blue);}k.line(P.map(([h,d])=>[X(h),y+d*s]),teal,3.4);for(const [h,d,,t] of P){k.dot(X(h),y+d*s,5,rust);if(h)k.text(X(h)+(d<60?-10:-10),y+d*s+(d===0?18:d===50?18:-8),t,rust,'end');}k.text(122+6,y+200*s+18,'0',rust);k.text(330,y+200*s+20,'總水頭 (mm)',grey,'end');k.arrow(16,60,16,150,'flow',blue);
 })],
'past-soil-foundations-111-4':[
 fig('合力的位置','z̄','四塊側壓力合成一個力',250,'把 E 點以上的側壓力切成四塊，各自是一個力。全部加起來是 137.47，作用在 E 點上方 3.691 m。後面的公式只需要這兩個數字。力的單位 kN/m。',k=>{
  const x=196,s=20.5,y0=22,Y=d=>y0+d*s,w=2.5,a=11.775*w,b=25.32*w,E=9.6727;k.line([[x,y0],[x,Y(E)+14]],ink,4);k.poly([[x,Y(0)],[x+a,Y(3)],[x,Y(3)]],pale,teal);k.poly([[x,Y(3)],[x+a,Y(3)],[x+a,Y(9)],[x,Y(9)]],sand,teal);k.poly([[x+a,Y(3)],[x+b,Y(9)],[x+a,Y(9)]],peach,teal);k.poly([[x,Y(9)],[x+b,Y(9)],[x,Y(E)]],steel,teal);
  k.text(x+40,Y(2),'17.663',teal,'start');k.text(x+15,Y(6.6),'70.65',teal);k.text(x+b+8,Y(7.6),'40.635',teal,'start');k.text(x+b-10,Y(9.6)+8,'8.517',teal,'start');k.force(x-94,Y(E-3.691),x-6,Y(E-3.691),'P＝137.47',rust,[x-52,Y(E-3.691)-10]);k.upright(x-104,Y(E-3.691),Y(E),'3.691 m',-1);k.guide(`M${x-110} ${Y(E)}H${x}`);k.text(x-12,Y(E)+18,'E 點',ink,'end');k.text(x-8,Y(3)+5,'水位',blue,'end');k.text(x-8,Y(9)-4,'開挖面',ink,'end');
 }),
 fig('代 x＝6.5','代 x＝6.5','四次式在哪裡等於零',226,'代 6.4 得到負值，代 6.5 得到正值，答案就在中間。兩點連成直線，和橫軸的交點是 6.451 m，這就是 L₄。',k=>{
  const g=k.axes({x:[6.3,6.6],y:[-140,140],xName:'x (m)',yName:'式子的值',left:66,right:330}),f=x=>x**4+12.561*x**3-29.219*x*x-437.06*x-1069.5;k.line([[g.X(6.3),g.Y(0)],[g.X(6.6),g.Y(0)]],grey,1.6);g.plot(f,6.38,6.523,teal,3);for(const [x,v,t,dx,dy,u] of[[6.4,-92.95,'−92.95',12,14,'6.4'],[6.5,89.74,'89.74',-12,-6,'6.5']]){k.guide(`M${g.X(x)} ${g.Y(v)}V${g.Y(0)}`);k.mark(g.X(x),g.Y(v),t,blue,dx,dy,dx<0?'end':'start');k.text(g.X(x),g.Y(0)+(v<0?-8:18),u,ink);}k.mark(g.X(6.4509),g.Y(0),'6.451',rust,6,-12,'end');k.text(g.X(6.3)-6,g.Y(0)+5,'0',ink,'end');
 })]
};
