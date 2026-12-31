import {sheet} from '../step-figures.js?v=0.72.0';
import {fig,ink,teal,rust,blue,grey,pale} from '../step-parts.js?v=0.72.0';

export const FIGURES={
'past-structural-analysis-110-1':[
 {plain:'對 a 取力矩',detail:'左梁對 a 點取力矩',
  caption:'在內鉸 c 拆開。右段給左段向上的力 R，左段就給右段一樣大、向下的 R。',
  draw(){
   const k=sheet('內鉸拆開後的兩段自由體圖',226),y=92,X=m=>34+26*m;
   k.line([[X(0),y],[X(8),y]],ink,5);k.line([[X(8)+34,y],[X(10)+34,y]],ink,5);
   k.support(X(0),y+3,'roller');k.support(X(10)+34,y,'fixed-right');
   k.force(X(2),44,X(2),y-5,'36 kN');k.force(X(4),44,X(4),y-5,'36 kN');
   k.force(X(4),136,X(4),y+6,'X',teal);k.force(X(8),136,X(8),y+6,'R',blue);k.force(X(8)+34,44,X(8)+34,y-5,'R',blue);
   k.hinge(X(8),y);k.hinge(X(8)+34,y);
   k.text(X(0)-12,y-12,'a');k.text(X(4)+13,y+20,'b');k.text(X(8)-14,y-12,'c');k.text(X(8)+50,y+22,'c');k.text(X(10)+22,y-14,'d');
   k.across(X(0),X(2),190,'2 m');k.across(X(2),X(4),190,'2 m');k.across(X(4),X(8),190,'4 m');k.across(X(8)+34,X(10)+34,190,'2 m');
   return k.done();
  }},
 {plain:'傳到 b 點剩一半',detail:'第一項：c 下沉帶動 b',
  caption:'b 的下沉分兩份：c 下沉時整段跟著傾斜，b 在中間所以是 δ_c 的一半；再加上 ac 段自己的彎曲。圖中畫的是假設的正方向。',
  draw(){
   const k=sheet('b 點下沉的兩個來源',206),a=34,c=242,d=304,b=(a+c)/2,y=46,drop=66;
   k.guide(`M${a} ${y}H${d}`);k.line([[a,y],[c,y+drop]],blue,1.8,'6 5');
   k.path(`M${a} ${y}C${a+50} ${y+78} ${b+34} ${y+104} ${c} ${y+drop}`,ink,3.6);
   k.path(`M${c} ${y+drop}C${c+22} ${y+24} ${d-26} ${y} ${d} ${y}`,ink,3.6);
   k.support(a,y+3,'roller');k.support(d,y,'fixed-right');k.hinge(c,y+drop);
   k.line([[b,y],[b,y+drop/2]],blue,2.6);k.line([[b,y+drop/2],[b,y+78]],rust,2.6);k.dot(b,y+drop/2,3.5,blue);k.dot(b,y+78,3.5,rust);
   k.line([[c,y],[c,y+drop-6]],blue,2.6);
   k.text(b+8,y+20,'δ_c/2',blue,'start');k.text(b+10,y+62,'自己彎曲',rust,'start');k.text(c-8,y+22,'δ_c',blue,'end');
   k.text(a,y-14,'a');k.text(b,y-14,'b');k.text(c,y-14,'c');k.text(d-4,y-14,'d');
   k.across(a,b,190,'4 m');k.across(b,c,190,'4 m');k.across(c,d,190,'2 m');
   return k.done();
  }},
 {plain:'畫圖',detail:'畫圖',
  caption:'每段沒有分布載重，所以彎矩圖都是直線。鉸 c 的彎矩一定是 0。正值（下緣受拉）畫在上方。',
  draw(){
   const k=sheet('彎矩圖',216),X=m=>30+30*m,Y=v=>118-2.3*v,p=[[0,0],[2,33],[4,-6],[8,0],[10,3]];
   k.area('M'+p.map(([m,v])=>X(m)+' '+Y(v)).join('L')+'L'+X(10)+' '+Y(0)+'L'+X(0)+' '+Y(0)+'Z',pale);
   k.line([[X(0),Y(0)],[X(10),Y(0)]],ink,2);k.line(p.map(([m,v])=>[X(m),Y(v)]),teal,3);
   p.forEach(([m,v])=>k.dot(X(m),Y(v),3.5,teal));k.hinge(X(8),Y(0));
   k.text(X(2),Y(33)-9,'33',teal);k.text(X(4),Y(-6)+20,'−6',teal);k.text(X(8),Y(0)-12,'0',teal);k.text(X(10)-2,Y(3)-9,'3',teal);
   k.text(X(6),30,'單位 kN·m',grey);
   ['a','','b','c','d'].forEach((t,i)=>t&&k.text(X([0,2,4,8,10][i]),172,t));
   k.across(X(0),X(2),200,'2 m');k.across(X(2),X(4),200,'2 m');k.across(X(4),X(8),200,'4 m');k.across(X(8),X(10),200,'2 m');
   return k.done();
  }}],
'past-structural-analysis-110-2':[
 fig('三個未知數','外段 ab、ef','受力後的變形',216,'24 kN 往右推，整支上弦一起右移，四個節點都順時針轉。上節點轉角相同，下節點轉角也相同，再加一個側移，共三個未知數。形狀已放大。',k=>{
  const X=m=>36+22*m,y=66,b=150,d=26,s=.42;
  k.guide(`M${X(0)} ${y}H${X(12)}`);k.guide(`M${X(3)} ${y}V${b}H${X(9)}V${y}`);
  const B=[X(3)+d,y],E=[X(9)+d,y],C=[X(3),b],D=[X(9),b];
  k.flex([X(0)+d,y],B,[66,-14],[66,28]);k.flex(B,E,[132,56],[132,56]);k.flex(E,[X(12)+d,y],[66,28],[66,-14]);
  k.flex(C,B,[84*.5,-84],[84*.3,-84]);k.flex(D,E,[84*.5,-84],[84*.3,-84]);k.flex(C,D,[132,66],[132,66]);
  k.support(X(3),b+3,'pin');k.support(X(9),b+3,'roller');k.force(X(12)-6,34,X(12)+34,34,'24 kN',rust,[X(12)-12,39,'end']);k.across(X(3),X(3)+d,48,'側移');
  k.dot(...B);k.dot(...E);k.dot(...C);k.dot(...D);k.text(X(0)+d-6,y+22,'a');k.text(B[0]+14,y-10,'b');k.text(E[0]+14,y-10,'e');k.text(X(12)+d,y+22,'f');k.text(X(3)-18,b+4,'c');k.text(X(9)+20,b+4,'d');
  k.across(X(3),X(9),208,'6 m');k.upright(X(12)+24,y+30,b,'3 m',-1);
 }),
 fig('畫圖','畫圖','上弦彎矩圖',196,'下緣受拉畫在上方，單位 kN·m。b、e 兩點左右不連續，跳動量 20 就是柱子送進來的彎矩。',k=>{
  const X=m=>44+23*m,Y=v=>92-4*v;k.diag([[0,0],[3,-10],[3,10],[9,-10],[9,10],[12,0]],X,Y);
  k.text(X(3)-8,Y(-10)+16,'−10',teal,'end');k.text(X(3)+8,Y(10)-2,'10',teal,'start');k.text(X(9)-8,Y(-10)+16,'−10',teal,'end');k.text(X(9)+8,Y(10)-2,'10',teal,'start');
  k.text(X(0)-12,96,'a');k.text(X(3)-14,84,'b');k.text(X(9)-14,84,'e');k.text(X(12)+12,96,'f');k.across(X(0),X(3),180,'3 m');k.across(X(3),X(9),180,'6 m');k.across(X(9),X(12),180,'3 m');
 })],
'past-structural-analysis-110-3':[
 fig('bg 桿','b 節點上下平衡','b 點的受力',196,'b 點往上的力只有豎桿 bf 和斜桿 bg 的垂直分力。bf 由 f 點平衡得知等於 A_y，所以 bg 只要補上 P_b 不足的部分。',k=>{
  const b=[166,128];k.force(166,122,166,56,'A_y',blue,[150,64,'end']);k.force(170,123,214,64,'N_{bg}',blue,[222,72,'start']);k.force(166,134,166,176,'P_b',rust,[182,176,'start']);
  k.force(160,128,104,128,'N_{ab}',grey,[92,133,'end']);k.force(172,128,228,128,'N_{bc}',grey,[236,133,'start']);k.dot(...b,6);k.text(150,150,'b');k.text(166,46,'bf 桿',blue);
  k.line([[214,64],[214,104]],grey,1.4);k.text(222,96,'垂直 0.8',grey,'start');
 }),
 fig('把五點連成直線','五點連成直線','三條影響線',268,'每條線都由五個位置的數值連成。載重走到 a、e 時直接進支承，全部是零。',k=>{
  const X=m=>72+21*m;k.influence(X,[['H',66,52,[[0,0],[3,.375],[6,.5625],[9,.375],[12,0]],[[3,.375,'0.375'],[6,.5625,'0.5625'],[9,.375,'0.375']]],['ab',128,70,[[0,0],[3,.1875],[6,-.1875],[9,-.1875],[12,0]],[[3,.1875,'0.1875'],[6,-.1875,'−0.1875'],[9,-.1875,'−0.1875',17,8]]],['bg',196,44,[[0,0],[3,.3125],[6,-.625],[9,-.3125],[12,0]],[[3,.3125,'0.3125'],[6,-.625,'−0.625'],[9,-.3125,'−0.3125',17,10]]]],[0,3,6,9,12]);
  ['a','b','c','d','e'].forEach((t,i)=>k.text(X(3*i),260,t));
 })],
'past-structural-analysis-110-4':[
 fig('扭矩','對剛心的扭矩','剛心和合力的位置',226,'右邊的柱比較硬，剛心偏右，在 x＝5 m。合力在正中間 x＝3 m，差 2 m，樓板除了往後移，還會順時針轉。',k=>{
  const X=m=>70+38*m,Y=m=>170-26*m;k.box(X(0),Y(4),X(6)-X(0),Y(0)-Y(4),'#f4f7f8',grey);
  for(const [x,y,r] of [[0,0,5],[0,4,5],[6,0,9],[6,4,9]])k.box(X(x)-r,Y(y)-r,2*r,2*r,ink,ink);
  k.dot(X(5),Y(2),5,teal);k.dot(X(3),Y(2),5,rust);k.force(X(3),Y(2)-4,X(3),Y(4)-22,'108 kN',rust,[X(3)+10,Y(4)-14,'start']);k.across(X(3),X(5),Y(2)+22,'2 m');
  k.text(X(5)+2,Y(2)-12,'剛心',teal);k.text(X(3)-12,Y(2)+5,'合力',rust,'end');k.turn(X(1),Y(2),true,'',{r:16});
  k.text(X(0)-14,Y(0)+6,'C1',ink,'end');k.text(X(0)-14,Y(4)+6,'C3',ink,'end');k.text(X(6)+16,Y(0)+6,'C2',ink,'start');k.text(X(6)+16,Y(4)+6,'C4',ink,'start');k.across(X(0),X(6),212,'6 m');
 }),
 fig('C4 的 y','C4 的 y 位移','後側兩根柱的位移',226,'樓板先往後平移 3.6 mm，再順時針轉。C3 離剛心遠，轉動讓它多走，C4 在剛心右邊，反而少走。灰線是原位，位移已放大。',k=>{
  const X=m=>64+36*m,Y=m=>186-26*m,s=6;const P=[[0,0],[6,0],[6,4],[0,4]],q=([x,y])=>[X(x)+s*.8*(y-2),Y(y)-s*(3.6-.8*(x-5))];
  k.poly(P.map(([x,y])=>[X(x),Y(y)]),'none',grey,1.6);k.poly(P.map(q),pale,teal,2.4);k.dot(X(5),Y(2)-s*3.6,5,teal);
  const a=q([0,4]),b=q([6,4]);k.line([[X(0),Y(4)],[X(0),a[1]]],rust,2.6);k.line([[X(0),a[1]],a],blue,2.6);k.line([[X(6),Y(4)],[X(6),b[1]]],rust,2.6);k.line([[X(6),b[1]],b],blue,2.6);
  k.text(X(0)-8,Y(4)-16,'7.6',rust,'end');k.text(X(0)+10,a[1]-6,'1.6',blue);k.text(X(6)-8,Y(4)-2,'2.8',rust,'end');k.text(X(6)+6,b[1]-8,'1.6',blue);
  k.text(X(0)-10,Y(4)+20,'C3',ink,'end');k.text(X(6)+18,Y(4)+14,'C4',ink,'start');k.text(X(5),Y(2)+4,'剛心',teal);k.text(180,218,'單位 mm',grey);
 })]
};
