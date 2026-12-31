import {fig,ink,teal,rust,blue,grey,pale,steel,peach} from '../step-parts.js?v=0.73.0';

// Shear-building mode: floors at equal heights, values from the base up.
const mode=(k,x,base,step,vals,scale,labels,name)=>{const p=[[x,base],...vals.map((v,i)=>[x+v*scale,base-step*(i+1)])];k.guide(`M${x} ${base}V${base-step*vals.length-8}`);k.line(p,teal,3.2);p.slice(1).forEach((q,i)=>{k.dot(...q,6,rust);if(labels[i])k.text(q[0]+(vals[i]<0?-12:12),q[1]+5,labels[i],rust,vals[i]<0?'end':'start');});k.support(x,base,'fixed');k.text(x,base+34,name);};

export const FIGURES={
'past-structural-dynamics-111-1':[
 fig('第一頻率','振態','兩個振態的變形',232,'柱底固定，A 右移時轉角自由調整。第一振態 A 往右、B 往下，兩者反向。第二振態 A 往右、B 也往上。虛線是原位置。',k=>{
  const L=88,one=(x,y,d,u2,tA,tB,name,t)=>{k.guide(`M${x} ${y}V${y-L}H${x+L}`);const A=[x+d,y-L],B=[x+d+L,y-L-u2*d];k.flex([x,y],A,[0,-L],[-tA*d,-L]);k.flex(A,B,[L,-tA*d],[L,-tB*d]);k.support(x,y,'fixed');k.dot(...A,6,rust);k.dot(...B,7,rust);k.text(A[0]-4,A[1]-12,'u₁＝1',rust,'end');k.text(B[0]+8,B[1]+(u2<0?20:-12),t,rust);k.text(x+44,y+34,name);};
  one(56,176,20,-2.3147,-1.849,-2.547,'第一振態','−2.315');one(214,176,24,.64803,-.579,1.262,'第二振態','0.648');
 }),
 fig('B 的豎向振幅','B 的上下振幅','同步與落後兩部分合成',206,'位移分成兩部分：和外力同步的 −0.1139 m，以及落後的 0.0612 m。兩者差四分之一週期，像直角三角形的兩股，斜邊就是振幅。',k=>{
  const O=[270,150],s=1650,a=[270-.11393*s,150],b=[a[0],150-.061227*s];k.arrow(36,150,340,150,'axis',grey);k.arrow(270,176,270,24,'axis',grey);k.poly([O,a,b],pale);k.force(O[0],O[1],a[0],a[1],'同步 −0.1139',blue,[176,172]);k.force(a[0],a[1],b[0],b[1],'0.0612',teal,[a[0]-6,100,'end']);k.force(O[0],O[1],b[0]+2,b[1]+2,'振幅 129.34 mm',rust,[196,72,'start']);
 })],
'past-structural-dynamics-111-2':[
 fig('寬度限制','條文（第 15.4.1.4 節）','從上面看梁柱接頭',214,'梁比柱寬時，外側鋼筋不會直接穿過柱。力要先繞到柱裡才傳得下去。所以規範限制每側伸出不超過 hc/4，總寬不超過 2bc。',k=>{
  k.box(14,40,332,130,'#eef2f4');k.box(136,68,92,74,'#c9d4da');for(const y of[50,60,82,96,114,128,150,160])k.line([[14,y],[346,y]],y<68||y>142?rust:blue,2);k.upright(250,68,142,'b_c',1);k.across(136,228,190,'h_c');k.upright(316,40,68,'≤ h_c/4',-1,rust);k.text(182,110,'柱',ink);k.text(20,34,'紅色鋼筋在柱外',rust,'start');k.upright(30,40,170,'b_w',1);
 }),
 fig('配置區域','配置區域（第 15.4.3.1 節）','哪裡要密箍、哪裡不能搭接',176,'地震時梁兩端最容易降伏。從柱面往內 2 倍梁深都要用密箍，這一段也不能搭接。中間彎曲較小，才可以搭接。',k=>{
  k.box(14,20,34,124,'#c9d4da');k.box(312,20,34,124,'#c9d4da');k.box(48,50,264,56,'#eef2f4');k.box(48,50,84,56,peach);k.box(228,50,84,56,peach);for(let i=0;i<10;i++){k.line([[52+i*8.6,54],[52+i*8.6,102]],rust,1.8);k.line([[308-i*8.6,54],[308-i*8.6,102]],rust,1.8);}for(const x of[150,170,190,210])k.line([[x,54],[x,102]],grey,1.6);
  for(const y of[57,99])k.line([[48,y],[312,y]],blue,2.4);k.across(48,132,130,'2h',rust);k.across(228,312,130,'2h',rust);k.text(180,40,'可以搭接',teal);k.text(90,40,'密箍',rust);k.text(270,40,'密箍',rust);k.text(180,162,'h 是梁深',grey);
 })],
'past-structural-dynamics-111-3':[
 fig('第一振態的譜值','第一振態的譜加速度','從反應譜讀兩個振態',226,'週期越長，譜加速度越小。第一振態週期 2.625 s，只有 0.171g。第二振態 1.003 s，是 0.449g。兩個都在下降段，沒有碰到 0.7g 的上限。',k=>{
  const g=k.axes({x:[0,3.1],y:[0,.82],xName:'T (s)',yName:'S_a (g)',left:46,right:332});k.line([[g.X(0),g.Y(.7)],[g.X(.45/.7),g.Y(.7)]],teal,3);g.plot(t=>.45/t,.45/.7,3.05,teal,3);for(const [T,a,t,u] of[[1.0026,.44883,'0.449','1.003'],[2.625,.17143,'0.171','2.625']]){k.guide(`M${g.X(T)} ${g.Y(a)}V${g.Y(0)}`);k.mark(g.X(T),g.Y(a),t,rust,8,-8);k.text(g.X(T),g.Y(0)+18,u,rust);}k.text(g.X(0)-6,g.Y(.7)+5,'0.7',ink,'end');k.text(g.X(1.5),g.Y(.6),'0.45/T',teal);
 }),
 fig('第一參與係數','第一參與係數','兩個振態的形狀',222,'一樓都取 1。第一振態兩層同向，屋頂是 1.618。第二振態兩層反向，屋頂是 −0.618。參與係數就是地震推動這個形狀的比例。',k=>{
  mode(k,76,176,64,[1,1.618],38,['1','1.618'],'第一振態');mode(k,278,176,64,[1,-.618],38,['1','−0.618'],'第二振態');
 })],
'past-structural-dynamics-111-4':[
 fig('五種結果','五種結果','五種側力分布',222,'總力都是 300 kN，形狀不同。均勻分布的下層力大，容易看出底層先壞。指數分布最集中在頂層。每一欄由下而上是一樓、二樓、頂層。',k=>{
  const D=[['均勻',100,100,100],['倒三角',50,100,150],['指數',21.43,85.71,192.86],['經驗',33.24,94.02,172.73],['SRSS',52.2,93.93,153.88]];D.forEach(([n,...f],i)=>{const x=22+i*67;k.line([[x,176],[x,34]],ink,2.4);f.forEach((v,j)=>{const y=156-j*48;k.box(x,y-10,v*.28,20,j===2?peach:pale,j===2?rust:teal);k.text(x+2,y-15,v.toFixed(0),j===2?rust:teal,'start');});k.text(x+20,200,n);});
 }),
 fig('累加成層剪力','兩個振態的層剪力','由上往下累加層剪力',214,'每層的剪力，是這一層以上所有側力相加。兩個振態各自累加後，再對剪力取平方和開根號，不可以直接合成側力。單位 kN。',k=>{
  const one=(x,F,V,name)=>{k.line([[x,172],[x,28]],ink,2.4);[0,1,2].forEach(i=>{const y=148-i*46,f=F[i],t=String(f).replace('-','−');k.force(f>0?x-46:x,y-20,f>0?x-4:x-42,y-20,t,rust,[x-26,y-27]);const w=V[i]*.27;if(w)k.box(w>0?x:x+w,y-16,Math.abs(w),34,pale,teal);k.text(x+(w>0?w:0)+6,y+6,String(V[i]).replace('-','−'),teal,'start');});k.text(x+20,196,name);};
  one(70,[50,100,150],[300,250,150],'第一振態');one(266,[40,40,-40],[40,0,-40],'第二振態');
 })]
};
