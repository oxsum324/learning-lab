import {fig,ink,teal,rust,blue,grey,pale,steel} from '../step-parts.js?v=0.72.0';

export const FIGURES={
'past-structural-dynamics-107-1':[
 fig('斜角的 cosθ','cosθ','水平位移換成斜桿的伸長',216,'樓板往右移 u，斜放的阻尼器只伸長 u cosθ。速度要乘一次 cosθ，力換回水平又要乘一次，所以總共是平方。',k=>{
  const a=[60,170],b=[260,70];k.line([[60,170],[60,70]],ink,4.6);k.line([[260,170],[260,70]],ink,4.6);k.line([[56,70],[264,70]],ink,8);k.line([a,[140,130]],teal,3);k.line([[160,120],b],teal,3);k.line([[134,120],[148,148]],teal,2.4);k.poly([[139,115],[163,103],[173,125],[149,137]],pale,teal,2);k.support(60,170,'fixed');k.support(260,170,'fixed');
  k.force(270,70,318,70,'u',rust,[300,60]);k.force(260,70,296,52,'u cosθ',teal,[300,36]);k.arc(...a,44,0,26.6,blue);k.text(118,162,'θ',blue);k.across(60,260,208,'6 m');k.upright(30,70,170,'3 m',1);k.text(206,122,'6.708 m',grey);
 }),
 fig('譜加速度','譜加速度','週期落在平台段',206,'週期 0.252 秒很短，公式算出 0.5955g，超過上限 0.3g，所以用平台的值 0.3g，也就是 2.94 m/s²。',k=>{
  const {X,Y,plot}=k.axes({x:[0,1.6],y:[0,.68],left:50,right:336,top:26,bottom:158,xName:'週期（秒）',yName:'S_a（g）'});plot(t=>.15/t,.23,.5,grey,1.8,'5 4');plot(t=>Math.min(.3,.15/t),0.001,1.6);k.guide(`M${X(.25189)} ${Y(0)}V${Y(.5955)}`);k.dot(X(.25189),Y(.3));k.dot(X(.25189),Y(.5955),4,grey);k.text(X(.25189)+10,Y(.5955)+4,'0.5955',grey,'start');k.text(X(0)-6,Y(.3)+5,'0.3',ink,'end');k.text(X(.25189),176,'0.252');k.text(X(.95),Y(.22),'0.15/T',teal);
 })],
'past-structural-dynamics-107-2':[
 fig('兩組斜線的關係','座標系統的建立','一個點讀出三個值',236,'橫軸是週期，縱軸是速度，都取對數。加速度固定的線往右上，位移固定的線往右下，兩組互相垂直，等於多了兩支斜的座標軸。',k=>{
  const l=70,r=290,t=28,b=192;k.line([[l,b],[r,b]],ink,2);k.line([[l,b],[l,t]],ink,2);k.text(r-6,212,'log T',grey);k.text(l+6,20,'log S_{pv}',grey,'start');for(const c of [-40,40,120]){const x0=Math.max(l,l+c),x1=Math.min(r,l+c+164);k.line([[x0,b-(x0-l-c)],[x1,b-(x1-l-c)]],teal,1.6);}for(const c of [80,160,240]){const x0=Math.max(l,l+c-164),x1=Math.min(r,l+c);k.line([[x0,b-(l+c-x0)],[x1,b-(l+c-x1)]],rust,1.6);}
  k.dot(l+100,b-60,6);k.guide(`M${l} ${b-60}H${l+100}V${b}`);k.text(300,66,'加速度固定',teal);k.text(312,158,'位移固定',rust);k.text(l-6,b-56,'速度',ink,'end');k.text(l+100,212,'週期');
 }),
 fig('差別','不同之處','最長週期那一段',216,'三軸譜在最長週期改成位移固定，線往右下走。橋梁設計譜沒有這一段，繼續維持水平，所以長週期的力比較大，比較保守。',k=>{
  const X=x=>44+x,Y=y=>170-y;k.line([[X(0),Y(0)],[X(290),Y(0)]],ink,2);k.line([[X(0),Y(0)],[X(0),Y(140)]],ink,2);k.text(X(276),190,'log T',grey);k.text(X(4),24,'log S_{pv}',grey,'start');const P=[[16,18],[44,46],[62,82],[96,116],[190,116],[256,50]];k.line(P.map(([x,y])=>[X(x),Y(y)]),teal,3);k.line([[X(190),Y(116)],[X(270),Y(116)]],rust,3,'7 5');['a','b','c','d','e','f'].forEach((n,i)=>{k.dot(X(P[i][0]),Y(P[i][1]),4,teal);k.text(X(P[i][0])+(i>3?-4:i===2?12:10),Y(P[i][1])+(i>3?18:14),n,teal);});k.text(X(236),Y(126),'橋梁譜',rust);k.text(X(140),Y(126),'速度固定');k.text(X(212),Y(42),'位移固定',teal,'end');k.text(X(68),Y(20),'加速度固定段',grey,'start');
 })],
'past-structural-dynamics-107-3':[
 fig('層間位移','層間位移','軟層會吃掉大部分的變形',206,'每層都一樣硬時，變形平均分到各層。一樓特別軟時，變形幾乎都集中在一樓，上面像一整塊在動，一樓的柱子就容易折斷。',k=>{
  const D=(x,d,n)=>{const y=[156,116,76,36];k.ground(x-8,x+72,156);for(let i=0;i<3;i++){const a=i?d[i-1]:0,b=d[i];for(const q of [0,60])k.curve(t=>[x+q+a+(b-a)*(3*t*t-2*t*t*t),y[i]-40*t],0,1,i||n!=='一樓特別軟'?ink:rust,4);k.line([[x+b-4,y[i+1]],[x+b+64,y[i+1]]],steel==='x'?ink:grey,7);}k.text(x+44,184,n,n==='一樓特別軟'?rust:ink);};D(44,[14,27,38],'每層一樣硬');D(210,[34,39,43],'一樓特別軟');k.across(210,244,26,'集中在一樓');
 }),
 fig('動力法，再算每層的力','動力學的分配','兩種分配方式',216,'靜力法假設變形是一條直線，越高力越大。動力法用真正的振態和質量，軟層建築的力會比較平均，兩者可以差很多。',k=>{
  const y=[132,88,44];for(const [x,v,n,c] of [[70,[1,2,3],'靜力法：直線',teal],[236,[2.4,2.75,2.95],'動力法：真正振態',rust]]){k.line([[x,170],[x,34]],ink,2);k.ground(x-20,x+20,170);k.line([[x,170],...v.map((q,i)=>[x+q*24,y[i]])],c,2,'6 5');v.forEach((q,i)=>k.force(x,y[i],x+q*24-3,y[i],'',c));k.text(x+30,202,n,c);}
 })],
'past-structural-dynamics-107-4':[
 fig('摩擦係數','摩擦係數','隔震支承的力和位移',226,'一開始要超過摩擦力才會滑動，之後力隨著位移慢慢增加。到 25 cm 時共 0.08，其中摩擦占 0.0487，曲面回復力占 0.0313。',k=>{
  const X=x=>176+4.4*x,Y=f=>112-900*f,m=.048658,q=.031342;k.line([[36,Y(0)],[326,Y(0)]],grey,1.6);k.line([[X(0),20],[X(0),204]],grey,1.6);k.poly([[X(-25),Y(m-q)],[X(25),Y(m+q)],[X(25),Y(-m+q)],[X(-25),Y(-m-q)]],pale,teal,2.6);k.text(320,Y(0)+18,'位移');k.text(X(0)-8,30,'力／重量',grey,'end');k.dot(X(0),Y(m));k.text(X(0)-8,Y(m)-6,'0.0487',rust,'end');k.dot(X(25),Y(m+q));k.text(X(25)+8,Y(m+q)+5,'0.08',rust,'start');k.across(X(0),X(25),204,'25 cm');k.guide(`M${X(25)} ${Y(-m+q)}V206`);k.guide(`M${X(0)} ${Y(m)}H${X(25)+2}`);
 }),
 fig('要折減幾倍','折減係數','阻尼讓反應譜降低',206,'週期 3.55 秒時，5% 阻尼的譜是 0.1353g。要降到 0.08g，得除以 1.691，再用這個倍數查出需要多少阻尼。',k=>{
  const {X,Y,plot}=k.axes({x:[0,5],y:[0,.5],left:50,right:336,top:26,bottom:158,xName:'週期（秒）',yName:'S_a（g）'});plot(t=>.48/t,1,5);plot(t=>.48/t/1.69105,.6,5,rust,3);k.guide(`M${X(3.5481)} ${Y(0)}V${Y(.1353)}`);k.dot(X(3.5481),Y(.1353),5,teal);k.dot(X(3.5481),Y(.08));k.text(X(3.5481)+4,Y(.1353)-12,'0.1353',teal,'start');k.text(X(3.5481)-8,Y(.08)+18,'0.08',rust,'end');k.text(X(3.5481),176,'3.55');k.text(X(1.7),Y(.36),'阻尼 5%',teal,'start');k.text(X(.72),Y(.1),'阻尼較大',rust);
 })]
};
