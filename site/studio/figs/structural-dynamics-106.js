import {fig,ink,teal,rust,blue,grey,pale,steel} from '../step-parts.js?v=0.71.0';

export const FIGURES={
'past-structural-dynamics-106-1':[
 fig('振幅剩多少','三次以後的振幅（精確）','振幅一次比一次小',216,'每來回一次，振幅就乘上同一個比例。三次以後只剩原來的 0.389 倍。虛線是把每次的最高點連起來。',k=>{
  const {X,Y,plot}=k.axes({x:[0,3.4],y:[-1.05,1.15],left:42,right:336,top:26,bottom:176,xName:'來回次數',yName:'位移'}),e=n=>Math.exp(-.3145528*n);k.line([[X(0),Y(0)],[X(3.3),Y(0)]],grey,1.4);plot(n=>e(n)*Math.cos(2*Math.PI*n),0,3.3,teal,3,'none',240);plot(e,0,3.3,rust,1.8,'6 5');for(const n of [0,1,2,3])k.dot(X(n),Y(e(n)));k.text(X(0)-8,Y(1)+5,'v₀',rust,'end');k.text(X(1),Y(e(1))-10,'0.730');k.text(X(2),Y(e(2))-10,'0.533');k.text(X(3),Y(e(3))-10,'0.389',rust);for(const n of [1,2,3])k.text(X(n),194,String(n));
 })],
'past-structural-dynamics-106-2':[
 fig('K₁₁','K₁₁','只讓梁往右移 1',206,'兩個轉角都不准動，只把梁往右推 1。兩根柱都彎成 S 形，每根要 12EI₁/h³ 的力，兩根共 24EI₁/h³。',k=>{
  const y=48,b=166;for(const x of [90,230]){k.guide(`M${x} ${b}V${y}`);k.curve(t=>[x+34*(3*t*t-2*t*t*t),b-(b-y)*t],0,1,ink,4.6);k.support(x,b,'fixed');}k.line([[124,y],[264,y]],ink,6);k.force(66,y,116,y,'K₁₁',rust,[82,y-10]);k.across(90,124,28,'1');k.text(150,112,'12EI₁/h³',teal);k.text(300,112,'12EI₁/h³',teal);k.guide(`M124 ${y}V24`);k.guide(`M90 ${y}V24`);
 }),
 fig('K₂₂、K₃₃','K₂₂','只讓右上角轉 1',216,'只轉右上角，其他都鎖住。接在這個角的柱和梁都要彎，兩者的力矩加起來就是 K₂₂。左上角被鎖住，也會傳到一半的梁力矩。',k=>{
  const y=58,b=168;k.line([[90,b],[90,y]],ink,4.6);k.flex([90,y],[240,y],[150,0],[150,62],ink,4.6);k.flex([240,y],[240,b],[-46,110],[0,110],ink,4.6);k.support(90,b,'fixed');k.support(240,b,'fixed');k.dot(240,y);k.dot(90,y,4,grey);k.turn(240,y,true,'1',{r:22,color:rust,at:[270,36]});k.text(288,120,'柱 4EI₁/h',teal);k.text(160,34,'梁 4EI₂/ℓ',teal);k.text(66,46,'鎖住',grey);
 })],
'past-structural-dynamics-106-3':[
 fig('第 2 柱兩邊都有牆','柱 2','每根柱真正能彎的長度',216,'牆把柱子下段夾住，只剩上面能彎。第 1、2 柱剩一半，第 3 柱剩四分之三，第 4 柱全長都能彎。綠色是能彎的部分。',k=>{
  const X=[60,136,212,288],t=44,b=160,h=b-t;k.box(X[0],t+h/2,76,h/2,steel,grey);k.box(X[1],b-h/4,76,h/4,steel,grey);k.box(52,t-10,264,10,'#c7d3d9',ink);k.ground(40,310,b);
  [.5,.5,.75,1].forEach((r,i)=>{k.line([[X[i],b],[X[i],t+h*r]],ink,4.6);k.curve(u=>[X[i]+20*(3*u*u-2*u*u*u),t+h*r-h*r*u],0,1,teal,5);k.text(X[i],190,'柱 '+(i+1));});k.force(12,t-5,46,t-5,'V',rust,[26,t-14]);k.text(X[0]+38,b-22,'牆',grey);k.text(X[1]+38,b-8,'牆',grey);k.text(X[0]+30,t+34,'ℓ/2',blue,'start');k.text(X[2]+30,t+50,'3ℓ/4',blue,'start');k.text(X[3]+28,t+64,'ℓ',blue,'start');
 }),
 fig('檢查','沒有牆時每根柱的剪力','四根柱分到的剪力',196,'沒有牆時每根平均分到 0.25V。有牆以後，兩根短柱各分到 0.413V，長柱幾乎沒出力，短柱就先壞。',k=>{
  k.compare([['柱 1',.413,'0.413V',rust],['柱 2',.413,'0.413V',rust],['柱 3',.12237,'0.122V'],['柱 4',.051625,'0.052V']],{x:60,y:20,scale:520,step:34,h:20,limit:[.25,'沒有牆時 0.25V']});
 })],
'past-structural-dynamics-106-4':[
 fig('柱身的等效質量','柱身的積分','假設的振動形狀',226,'假設柱子振動時的形狀是 x²/L²，頂端最大、底部是零。下半段幾乎不動，所以整根柱的質量只算 0.2 倍。',k=>{
  const b=182,h=140;k.guide(`M120 ${b}V${b-h}`);k.curve(t=>[120+80*t*t,b-h*t],0,1,ink,5);k.box(180,b-h-26,40,26,steel,ink);k.support(120,b,'fixed');k.text(200,b-h-8,'M');for(const t of [.2,.4,.6,.8,1])k.force(120,b-h*t,120+80*t*t-3,b-h*t,'',t===1?rust:teal);k.across(120,200,212,'頂端 1');k.upright(76,b-h,b,'L',-1);k.guide(`M200 ${b-h}V214`);k.text(236,106,'φ＝x²/L²',teal,'start');k.text(236,150,'0.2mL',blue,'start');
 }),
 fig('有阻尼','有阻尼時','同頻率時放得最大',206,'地面振動的頻率和橋柱相同時，就會共振。沒有阻尼會越來越大；阻尼比 5% 時，最多放大 10 倍。',k=>{
  const {X,Y,plot}=k.axes({x:[0,2.2],y:[0,12],left:46,right:336,top:26,bottom:158,xName:'頻率比',yName:'放大倍數'});plot(r=>1/Math.sqrt((1-r*r)**2+(.1*r)**2),0,2.2,teal,3,'none',300);k.dot(X(1),Y(10));k.guide(`M${X(1)} ${Y(0)}V${Y(10)}`);k.text(X(1)+10,Y(10)+4,'10 倍',rust,'start');k.text(X(1),176,'1');k.text(X(1.7),Y(5),'共振要避開',grey);
 })]
};
