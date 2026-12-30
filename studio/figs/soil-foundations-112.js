import {fig,ink,teal,rust,blue,grey,pale,steel,peach,sand,mint} from '../step-parts.js?v=0.69.0';

// Excavation section, 6.6 px per metre: 24 m wall, 11.95 m dig.
const pit=(k,toe=0)=>{const y=34,s=6.6,x=136,D=y+11.95*s,T=y+24*s;k.box(10,y,x-10,T-y+26,sand);k.box(x+8,D,346-x-8,T-D+26,sand);k.line([[10,y],[x,y]],ink,2.4);k.line([[x+8,D],[346,D]],ink,2.4);if(toe)k.flex([x+4,y],[x+4+toe,T],[0,120],[toe*2.6,120],ink,8);else k.box(x,y,8,T-y,'#59676f',ink);return {x,y,D,T,s};};

export const FIGURES={
'past-soil-foundations-112-1':[
 fig('塑性指數的公式','連帶的指標：液性指數','含水量與土的狀態',150,'含水量從少到多，土由硬變成可以捏，再變成會流動。能捏的範圍從塑性限度到液性限度，寬度就是塑性指數。越寬，黏土性質越強。',k=>{
  k.box(20,52,90,34,sand,ink);k.box(110,52,140,34,peach,rust);k.box(250,52,90,34,'#dcebf5',ink);k.text(65,74,'硬、會裂');k.text(180,74,'可以捏',rust);k.text(295,74,'會流動',blue);k.across(110,250,38,'塑性指數 PI',rust);k.text(110,106,'塑性限度 PL',ink);k.text(250,106,'液性限度 LL',ink);k.arrow(20,126,340,126,'axis',grey);k.text(336,144,'含水量',grey,'end');
 }),
 fig('怎麼量','為什麼叫「有效」','從粒徑曲線讀 D₁₀、D₃₀、D₆₀',236,'縱軸是比這個粒徑小的土占多少。10% 對到的粒徑就是有效粒徑，細的顆粒決定水好不好流。曲率係數另外要讀 30% 和 60% 的粒徑。',k=>{
  const g=k.axes({x:[0,10],y:[0,108],xName:'粒徑（對數，往右變細）',yName:'通過重 (%)',left:46,right:332}),f=x=>100/(1+Math.exp((x-4.4)*.95)),inv=p=>4.4+Math.log(100/p-1)/.95;g.plot(f,.2,9.6,teal,3.2);for(const [p,t,c] of[[60,'D₆₀',blue],[30,'D₃₀',blue],[10,'D₁₀',rust]]){k.guide(`M${g.X(0)} ${g.Y(p)}H${g.X(inv(p))}V${g.Y(0)}`);k.dot(g.X(inv(p)),g.Y(p),5,c);k.text(g.X(0)-6,g.Y(p)+5,String(p),c,'end');k.text(g.X(inv(p))+(p===60?-8:p===30?4:8),g.Y(0)+18,t,c);}
 }),
 fig('相對密度的公式','分級','孔隙比在最鬆和最密之間的位置',156,'把最鬆的孔隙比當 0%，最密的當 100%。現在的孔隙比落在哪裡，就是相對密度。數字越大，砂土越密，也越不容易液化。',k=>{
  k.line([[40,80],[320,80]],grey,3);k.line([[40,80],[215,80]],teal,8);for(const [x,a,b,c] of[[40,'e_m','最鬆',ink],[215,'e','現在',rust],[320,'e_n','最密',ink]]){k.dot(x,80,6,c);k.text(x,106,b,c);}k.text(40,64,'0%',ink);k.text(320,64,'100%',ink);k.across(40,215,44,'Dr',teal);k.text(180,136,'孔隙比由大到小',grey);k.arrow(240,132,300,132,'axis',grey);
 }),
 fig('壓縮指數的公式','應力比','半對數圖上的斜率',222,'橫軸取壓力的對數，正常壓密的線幾乎是直線。壓縮指數就是這條線的斜率：孔隙比少了多少，除以壓力對數增加多少。',k=>{
  const g=k.axes({x:[0,10],y:[0,10],xName:'壓力 σ′（對數）',yName:'孔隙比 e',left:46,right:332}),f=x=>8.7-.1*x-.8*.6*Math.log(1+Math.exp((x-3.2)/.6));g.plot(f,.3,9.6,teal,3.2);const a=[g.X(5),g.Y(f(5))],b=[g.X(8.2),g.Y(f(8.2))];k.poly([a,[a[0],b[1]],b],peach,rust);k.dot(...a,5,rust);k.dot(...b,5,rust);k.text(a[0]-8,(a[1]+b[1])/2+5,'e₁−e₂',rust,'end');k.text((a[0]+b[0])/2,b[1]+18,'log(σ′₂/σ′₁)',rust);k.text(b[0]-6,a[1]+14,'斜率＝Cc',ink);
 })],
'past-soil-foundations-112-2':[
 fig('坡頂的寬度','坡頂 CB 的長度','滑動土塊的尺寸',218,'高 8 m。45° 的破壞面走到坡頂是 8 m，60° 的坡面走到坡頂是 4.619 m。兩者相減，就是土塊頂邊的 3.381 m。',k=>{
  const A=[76,178],s=17,C=[A[0]+4.6188*s,A[1]-8*s],B=[A[0]+8*s,A[1]-8*s];k.poly([A,C,B],peach,rust);k.line([[20,A[1]],A,C,[338,C[1]]],ink,3);k.line([A,B],rust,2.6,'7 5');k.guide(`M${A[0]} ${A[1]}H250M${A[0]} ${A[1]}V24`);k.across(A[0],C[0],30,'4.619',blue);k.across(C[0],B[0],30,'3.381',rust);k.across(A[0],B[0],208,'8 m');k.upright(310,C[1],A[1],'8 m',1);k.arc(...A,34,0,45,blue);k.text(A[0]+52,A[1]-12,'45°',blue);k.text(A[0]+20,A[1]-64,'60°',ink,'end');k.text(A[0]-8,A[1]-8,'A',ink,'end');k.text(C[0]-10,C[1]+16,'C',ink,'end');k.text(B[0]+14,C[1]+18,'B',ink);
 }),
 fig('提醒','結論怎麼寫','降雨前後的抵抗力',176,'往下滑的力沒有變，都是 191.27。下雨後凝聚力只剩十分之一，抵抗力從 704.65 掉到 195.53，幾乎和滑動力一樣大。單位 kN/m。',k=>{
  k.compare([['往下滑',191.27,'191.27',rust],['雨前抵抗',704.65,'704.65'],['雨後抵抗',195.53,'195.53',blue]],{x:84,y:26,scale:.285,step:42,h:22,limit:[191.27,'剛好滑動'],inside:true});
 })],
'past-soil-foundations-112-3':[
 fig('深 10 m','畫壓力圖','垂直有效壓力隨深度的變化',244,'深度 10 m 以上，壓力隨深度增加。臨界深度剛好也是 10 m，再往下就固定用 190 kPa，不再增加。圖形面積用來算樁身摩擦力。',k=>{
  const x=150,y=26,s=7.4,Y=d=>y+d*s,w=.74;for(const [a,b,t,c] of[[0,5,'SM',sand],[5,15,'ML','#f3e3c4'],[15,26.4,'SW',steel]]){k.box(20,Y(a),88,(b-a)*s,c);k.text(64,Y((a+b)/2)+5,t);}k.box(114,y,16,25*s,'#59676f',ink);k.poly([[x,Y(0)],[x+90*w,Y(5)],[x+190*w,Y(10)],[x+190*w,Y(25)],[x,Y(25)]],pale,teal,2.6);k.guide(`M${x} ${Y(5)}H${x+90*w}M${x} ${Y(10)}H336M${x} ${Y(15)}H${x+190*w}`);k.text(x+90*w+10,Y(5)+2,'90',rust,'start');k.text(x+190*w+8,Y(10)-6,'190',rust,'start');k.text(x+190*w+8,Y(18),'不再增加',grey,'start');k.text(16,Y(0)+5,'0',ink,'end');k.text(16,Y(5)+5,'5',ink,'end');k.text(18,Y(15)+5,'15',ink,'end');k.text(x+60,Y(20),'單位 kPa',grey);k.text(122,Y(25)+18,'25 m',ink);
 })],
'past-soil-foundations-112-4':[
 fig('坑底隆起','原因一：坑底隆起','坑外的土把坑底擠上來',246,'開挖後坑內少了土重，坑外的土還壓著。黏土太軟撐不住，就沿圓弧往坑內擠，坑底往上鼓，坑外地面和鄰房跟著下陷。',k=>{
  const {x,y,D,T}=pit(k);k.arc(x+8,D,82,180,360,rust,2.6);k.force(48,y+16,48,y+58,'土重',rust,[66,y+42,'start']);k.force(114,y+16,114,y+58,'',rust);for(const X of[170,206])k.force(X,D+48,X,D+8,'',teal);k.text(222,D+20,'坑底上鼓',teal,'start');k.box(22,y-24,46,24,'#eef2f4',ink);k.text(90,y-8,'鄰房下陷',ink,'start');k.upright(300,y,D,'11.95 m',-1);k.upright(330,D,T,'12.05 m',-1);k.text(238,T+18,'極軟黏土',grey,'start');
 }),
 fig('貫入深度不足','原因二：貫入深度不足，壁底往坑內踢出','壁底往坑內踢出',240,'壁外的土壓往坑內推，靠支撐和坑內的土頂住。支撐一旦失效，或坑內的土太軟，埋在土裡的那一段就會往坑內踢出。',k=>{
  const {x,y,D,T}=pit(k,26);for(const [Y,l] of[[60,30],[100,44],[140,58],[180,72]])k.force(x-l-4,Y,x-3,Y,'',rust);k.text(16,56,'坑外土壓',rust,'start');for(const Y of[y+22,y+52]){k.line([[x+12,Y],[x+70,Y]],ink,5);k.line([[x+84,Y+6],[x+150,Y+2]],ink,5);k.line([[x+72,Y-8],[x+82,Y+12]],rust,3);}k.text(x+116,y+8,'支撐失效',rust,'start');for(const Y of[D+30,D+56])k.force(x+92,Y,x+38,Y,'',teal);k.text(x+102,D+48,'坑內土太軟',teal,'start');k.force(x+34,T+6,x+74,T+6,'壁底踢出',rust,[x+84,T+11,'start']);
 })]
};
