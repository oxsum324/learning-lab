import {fig,ink,teal,rust,blue,grey,pale,steel,peach} from '../step-parts.js?v=0.71.0';

export const FIGURES={
'past-structural-dynamics-114-1':[
 fig('基底彎矩','基底彎矩','各層力與離地高度',262,'每一層的力乘上離地高度，全部加起來就是基底彎矩 621.14 kN·m。上層的力又大、離地又遠，貢獻最多。力的單位 kN。',k=>{
  const y0=226,h=25,x=150,F=[.803,1.605,2.408,3.211,4.014,4.816,5.619,8.136];k.line([[x,y0],[x,y0-8*h]],ink,2.6);k.line([[x+70,y0],[x+70,y0-8*h]],ink,2.6);F.forEach((f,i)=>{const y=y0-(i+1)*h;k.line([[x,y],[x+70,y]],ink,5);k.force(x-14-f*9,y,x-3,y,'',rust);k.text(x-20-f*9,y+5,f.toFixed(3),rust,'end');});k.support(x,y0,'fixed');k.support(x+70,y0,'fixed');k.upright(x+94,y0-8*h,y0,'8×3.5 m',1);k.force(x+94,y0+22,x+50,y0+22,'30.612 kN',teal,[x+100,y0+27,'start']);
 })],
'past-structural-dynamics-114-2':[
 fig('列出 K','勁度矩陣','每次只讓一層移動 1 單位',222,'左圖一樓移動，上下兩層柱都被拉歪，要用 3000 去推。右圖二樓移動，只有上層柱變形，推 1500、一樓往回扶 1500。這就是 K 的兩欄。單位 kN/m。',k=>{
  const y=184,h=64,d=22;const f=(x,a,b,name)=>{const w=64;for(const X of[x,x+w]){k.flex([X,y],[X+a*d,y-h],[0,-h],[0,-h]);k.flex([X+a*d,y-h],[X+b*d,y-2*h],[0,-h],[0,-h]);k.support(X,y,'fixed');}k.line([[x+a*d,y-h],[x+a*d+w,y-h]],ink,7);k.line([[x+b*d,y-2*h],[x+b*d+w,y-2*h]],ink,7);};
  f(56,1,0);k.force(30,y-h,72,y-h,'3000',rust,[44,y-h-12]);k.force(166,y-2*h,126,y-2*h,'1500',blue,[146,y-2*h-10]);f(222,0,1);k.force(196,y-2*h,238,y-2*h,'1500',rust,[210,y-2*h-12]);k.force(330,y-h,292,y-h,'1500',blue,[318,y-h-10]);
 }),
 fig('第一振態','第一振態參與係數','地震的推力拆成兩個振態',214,'地震時整棟樓一起平移，兩層都是 1。這個形狀剛好等於 0.7236 倍第一振態，加上 0.2764 倍第二振態。倍數就是參與係數。',k=>{
  const y=160,h=58,s=34,one=(x,v,n,t)=>{k.guide(`M${x} ${y}V${y-2*h-6}`);k.line([[x,y],[x+v[0]*s,y-h],[x+v[1]*s,y-2*h]],n?teal:grey,3.2);k.dot(x+v[0]*s,y-h,5.5,rust);k.dot(x+v[1]*s,y-2*h,5.5,rust);k.support(x,y,'fixed');k.text(x+10,y+38,t);};
  k.guide('M46 160V38');k.line([[80,102],[80,44]],grey,3.2);k.line([[46,160],[80,160]],grey,2);k.line([[80,160],[80,102]],grey,3.2);k.dot(80,102,5.5,rust);k.dot(80,44,5.5,rust);k.support(46,160,'fixed');k.text(66,198,'平移 1');k.text(114,106,'＝');one(150,[.7236,1.1708],1,'0.7236 倍');k.text(224,106,'＋');one(268,[.2764,-.1708],1,'0.2764 倍');k.text(212,30,'第一振態',teal);k.text(304,30,'第二振態',teal);
 })],
'past-structural-dynamics-114-3':[
 fig('第二振態阻尼比','第二振態的阻尼比','阻尼比隨頻率的變化',232,'曲線在第一、第三振態都通過 0.05，中間往下凹。第二振態落在中間，所以阻尼比較小，是 0.0434。',k=>{
  const g=k.axes({x:[0,56],y:[0,.088],xName:'ω (rad/s)',yName:'阻尼比',left:50,right:332}),a=1.10362,b=.00164745;g.plot(w=>a/2/w,7,55,grey,1.8,'6 5');g.plot(w=>b*w/2,0,55,grey,1.8,'6 5');g.plot(w=>a/2/w+b*w/2,7.2,55,teal,3);for(const [w,z,t,u,c,dy] of[[14.5,.05,'0.05','14.5',blue,-10],[31.1,.0433609,'0.0434','31.1',rust,-12],[46.2,.05,'0.05','46.2',blue,-12]]){k.guide(`M${g.X(w)} ${g.Y(z)}V${g.Y(0)}`);k.mark(g.X(w),g.Y(z),t,c,w<20?4:-14,dy);k.text(g.X(w),g.Y(0)+18,u,c);}k.text(g.X(39),g.Y(.008),'質量項',grey);k.text(g.X(24.5),g.Y(.026),'勁度項',grey);
 })],
'past-structural-dynamics-114-4':[
 fig('怎麼表示','用位移韌性比表示','三種地震落在哪裡',226,'小震留在直線段，不壞。中震剛進入降伏，可以修。大震走到右邊，變形很大但還撐得住，不倒。極限位移除以降伏位移就是韌性比。',k=>{
  const g=k.axes({x:[0,10],y:[0,10],xName:'側移',yName:'側力',left:46,right:330});k.line([[g.X(0),g.Y(0)],[g.X(2),g.Y(7)],[g.X(9),g.Y(7.6)]],teal,3.4);k.line([[g.X(9),g.Y(7.6)],[g.X(9.8),g.Y(5)]],grey,2.4,'6 5');for(const [x,y,t,c,dy] of[[1,3.5,'小震：不壞',blue,14],[3.4,7.12,'中震：可修',teal,-12],[7.4,7.46,'大震：不倒',rust,-12]])k.mark(g.X(x),g.Y(y),t,c,x<2?36:-16,dy);k.guide(`M${g.X(2)} ${g.Y(7)}V${g.Y(0)}M${g.X(9)} ${g.Y(7.6)}V${g.Y(0)}`);k.text(g.X(2),g.Y(0)+18,'Δy',ink);k.text(g.X(9)-12,g.Y(0)+18,'Δu',ink);
 }),
 fig('強柱弱梁','強柱弱梁','塑鉸長在哪裡差很多',230,'左邊塑鉸在梁端，每一層都分擔變形，樓不會倒。右邊塑鉸集中在一樓的柱，變形全部擠在一層，整層會塌。紅點是塑鉸。',k=>{
  const y=184,h=48,w=88;const base=x=>{for(const X of[x,x+w])k.support(X,y,'fixed');};const L=(p)=>k.line(p,ink,4),d=(...p)=>p.forEach(q=>k.dot(...q,5,rust));
  let x=36;base(x);const t=.24;L([[x,y],[x+3*h*t,y-3*h]]);L([[x+w,y],[x+w+3*h*t,y-3*h]]);for(let i=1;i<4;i++){const o=i*h*t;L([[x+o,y-i*h],[x+w+o,y-i*h]]);d([x+o+10,y-i*h],[x+w+o-10,y-i*h]);}d([x,y-5],[x+w,y-5]);k.text(x+w/2+4,222,'強柱弱梁',teal);
  x=212;base(x);const o=34;for(const X of[x,x+w])L([[X,y],[X+o,y-h],[X+o,y-3*h]]);for(let i=1;i<4;i++)L([[x+o,y-i*h],[x+w+o,y-i*h]]);d([x,y-4],[x+w,y-4],[x+o,y-h+4],[x+w+o,y-h+4]);k.text(x+w/2+4,222,'弱柱',rust);
 })]
};
