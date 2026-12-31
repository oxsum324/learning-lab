import {fig,ink,teal,rust,blue,grey,pale} from '../step-parts.js?v=0.71.0';

export const FIGURES={
'past-structural-analysis-114-1':[
 fig('每根柱','柱頂彎矩（兩根柱相同）','側移與柱頂轉角',214,'P 把兩根柱頂一起推右 Δ。梁會被帶彎，柱頂跟著順時針轉 θ。梁越硬，θ 越小。',k=>{
  const y=184,t=64,a=80,d=232,s=34;k.guide(`M${a} ${y}V${t}H${d}V${y}`);
  for(const x of[a,d]){k.flex([x,y],[x+s,t],[0,-120],[32,-116]);k.support(x,y,'fixed');}
  k.flex([a+s,t],[d+s,t],[150,42],[150,42]);k.dot(a+s,t,4,ink);k.dot(d+s,t,4,ink);k.force(d+s+8,t,d+s+58,t,'P',rust,[d+s+68,t+5]);
  k.arc(a+s,t,42,-15.6,0,teal,2.2);k.text(a+s+50,t-4,'θ',teal,'start');k.across(a,a+s,34,'Δ＝uL');k.upright(44,t,y,'L',-1);k.across(a,d,210,'L');
 }),
 fig('上限','上限：梁無限剛硬','梁的剛度決定側向勁度',214,'同樣的柱，梁完全沒有剛度時是兩根懸臂，係數 6。梁無限硬時柱頂不轉，係數 24。這題在中間，是 16.8。',k=>{
  const y=150,t=62;[[24,0,'6','梁無剛度',[30,-86]],[142,1,'16.8','本題',[16,-86]],[260,2,'24','梁無限硬',[0,-88]]].forEach(([x,type,v,n,q])=>{
   const s=[30,16,11][type],w=62;for(const c of[x,x+w]){k.flex([c,y],[c+s,t],[0,-88],q);k.support(c,y,'fixed');}
   if(type===1)k.flex([x+s,t],[x+w+s,t],[62,14],[62,14]);else k.line([[x+s,t],[x+w+s,t]],ink,type?8:1.8);
   if(!type){k.hinge(x+s,t);k.hinge(x+w+s,t);}k.text(x+w/2+4,184,v,type===1?rust:teal);k.text(x+w/2+4,206,n,grey);});
  k.text(180,30,'P 相同，側移大小不同',blue);
 })],
'past-structural-analysis-114-2':[
 fig('三段','其他段不受力','在兩個內鉸拆開',178,'AB 固定在 A，可以自己站住。BCD 要靠 B 鉸和 C 支承。DE 要靠 D 鉸和 E 支承。所以力是由右往左傳，不會往右傳。',k=>{
  const X=m=>34+15.6*m,y=[60,96,132];
  k.beam(X(0),X(4),y[0]);k.support(X(0),y[0],'fixed-left');k.beam(X(4),X(12),y[1]);k.support(X(8),y[1]+3,'roller');k.beam(X(12),X(16),y[2]);k.support(X(16),y[2]+3,'roller');
  k.guide(`M${X(4)} ${y[0]}V${y[1]}`);k.guide(`M${X(12)} ${y[1]}V${y[2]}`);[[4,0],[4,1],[12,1],[12,2]].forEach(([m,i])=>k.hinge(X(m),y[i]));k.dot(X(6),y[1],4,blue);
  k.text(X(0)+14,y[0]-12,'A');k.text(X(4)+4,y[0]-12,'B');k.text(X(6),y[1]-12,'F',blue);k.text(X(8),y[1]-12,'C');k.text(X(12)+2,y[1]-12,'D');k.text(X(16),y[2]-12,'E');
 }),
 fig('整理折點','各轉折點的值','三條反力影響線',306,'支承反力在自己的位置是 1，在別的支承是 0。線只在內鉸 B、D 轉折。力在 D 時，C 要出 2，A 反而被往上拉，所以是 −1。',k=>{
  const X=m=>64+16.8*m;k.influence(X,[
   ['R_A',66,34,[[0,1],[4,1],[12,-1],[16,0]],[[0,1,'1'],[4,1,'1'],[12,-1,'−1']]],
   ['R_C',208,34,[[0,0],[4,0],[12,2],[16,0]],[[8,1,'1',-8,-6],[12,2,'2']]],
   ['R_E',270,34,[[0,0],[12,0],[16,1]],[[16,1,'1']]]],[0,4,8,12,16]);
  ['A','B','C','D','E'].forEach((t,i)=>k.text(X(4*i),294,t));
 }),
 fig('整理折點','各轉折點的值','支承彎矩與 F 剪力影響線',256,'M_A 在 B 是 4 m，過了 C 變號，在 D 是 −4 m。F 的剪力在 F 點由 −0.5 跳到 0.5，跳的高度一定是 1。',k=>{
  const X=m=>64+16.8*m;k.influence(X,[
   ['M_A',72,10,[[0,0],[4,4],[12,-4],[16,0]],[[4,4,'4 m'],[12,-4,'−4 m']]],
   ['V_F',176,38,[[0,0],[4,0],[6,-.5],[6,.5],[12,-1],[16,0]],[[6,-.5,'−0.5',17,-10],[6,.5,'0.5'],[12,-1,'−1']]]],[0,4,8,12,16]);
  ['A','B','C','D','E'].forEach((t,i)=>k.text(X(4*i),250,t));k.guide(`M${X(6)} ${150}V${234}`);k.text(X(6),250,'F',blue);
 })],
'past-structural-analysis-114-3':[
 fig('彎矩圖','A 端加單位順時針彎矩','單位端矩的彎矩圖',232,'中間三分之一的剛度是 2EI，比兩端硬一倍。同樣的彎矩，中段的轉角只有一半，所以積分時中段要扣掉一半。',k=>{
  const X=t=>54+264*t,y=62;k.poly([[X(0),y-7],[X(1/3),y-7],[X(1/3),y-13],[X(2/3),y-13],[X(2/3),y-7],[X(1),y-7],[X(1),y+7],[X(2/3),y+7],[X(2/3),y+13],[X(1/3),y+13],[X(1/3),y+7],[X(0),y+7]],'#dfe7ec',ink);
  k.text(X(1/6),y+28,'EI',grey);k.text(X(.5),y+5,'2EI',ink);k.text(X(5/6),y+28,'EI',grey);k.text(X(0)-16,y+5,'A');k.text(X(1)+16,y+5,'B');
  k.across(X(0),X(1/3),32,'L/3');k.across(X(1/3),X(2/3),32,'L/3');k.across(X(2/3),X(1),32,'L/3');
  k.diag([[0,1],[1,0]],X,v=>144-30*v);k.text(X(0)-10,120,'1',teal,'end');k.text(X(.62),126,'m_A＝1−t',teal,'start');
  k.diag([[0,0],[1,-1]],X,v=>178-30*v,{color:rust,fill:'#f8e3da'});k.text(X(1)+8,214,'−1',rust,'start');k.text(X(.4),206,'m_B＝−t',rust,'end');
 }),
 fig('中段那一塊','中段的彎矩圖面積','集中力的彎矩圖除以剛度',204,'虛線是簡支梁受 P 的彎矩圖。中段剛度加倍，除以剛度後只剩一半高。綠色面積就是兩端轉角的總和。',k=>{
  const X=t=>54+264*t,y=150,h=200,m=t=>t<.5?t/2:(1-t)/2;
  k.poly([[X(0),y],[X(1/3),y-h*m(1/3)],[X(1/3),y-h*m(1/3)/2],[X(.5),y-h*m(.5)/2],[X(2/3),y-h*m(1/3)/2],[X(2/3),y-h*m(1/3)],[X(1),y]],pale,teal,2.4);
  k.line([[X(1/3),y-h*m(1/3)],[X(.5),y-h*m(.5)],[X(2/3),y-h*m(1/3)]],grey,1.8,'6 5');k.line([[X(0),y],[X(1),y]],ink,2);k.force(X(.5),44,X(.5),y-h*m(.5)-6,'P');
  k.text(X(.5),y-10,'剩一半',teal);k.text(X(0)-14,y+5,'A');k.text(X(1)+14,y+5,'B');k.across(X(0),X(1/3),190,'L/3');k.across(X(1/3),X(2/3),190,'L/3');k.across(X(2/3),X(1),190,'L/3');
 })],
'past-structural-analysis-114-4':[
 fig('端點受力','節點的向下力','載重怎麼傳到兩支側臂',204,'中梁 bc 上的 wL 左右平分，各把 wL/2 壓在 b、c。ab、dc 就像兩支從牆伸出來的懸臂。虛線是下沉後的位置。',k=>{
  const a=[64,66],b=[152,132],c=[290,94],d=[202,28],v=30;
  k.line([b,c],ink,5);k.line([a,b],ink,5);k.line([d,c],ink,5);
  k.path(`M${a}C${a[0]+34} ${a[1]+27} ${b[0]-30} ${b[1]+2} ${b[0]} ${b[1]+v}L${c[0]} ${c[1]+v}C${c[0]-30} ${c[1]-36+v} ${d[0]+34} ${d[1]+27} ${d}`,teal,2.4,'none','6 5');
  k.line([[a[0]-12,a[1]-18],[a[0]-12,a[1]+20]],ink,3);k.line([[a[0]-12,a[1]],[a[0],a[1]]],ink,3);k.line([[d[0]-12,d[1]-16],[d[0]-12,d[1]+22]],ink,3);k.line([[d[0]-12,d[1]],d],ink,3);
  for(const t of[.14,.32,.5,.68,.86]){const x=b[0]+(c[0]-b[0])*t,y=b[1]+(c[1]-b[1])*t;k.arrow(x,y-32,x,y-5,'uniform',rust);}
  k.force(b[0],b[1]+v+4,b[0],b[1]+v+36,'wL/2',rust,[b[0]-30,b[1]+v+28]);k.force(c[0],c[1]+v+4,c[0],c[1]+v+36,'wL/2',rust,[c[0]+34,c[1]+v+28]);
  k.text(186,88,'w',rust);k.text(a[0]-26,a[1]+4,'a');k.text(b[0]-16,b[1]+4,'b');k.text(c[0]+16,c[1]+2,'c');k.text(d[0]-26,d[1]+6,'d');k.text(122,86,'L',blue);k.text(264,54,'L',blue);k.text(222,166,'v',teal);
 }),
 fig('a、d 的 Mx','繞 x 軸的反力矩','側臂的受力與變形',196,'把側臂 ab 單獨看，是長 L 的懸臂，端點往下 0.5wL。固定端的反力是 0.5wL，反力矩是 0.5wL×L。',k=>{
  const a=80,b=270,y=80;k.guide(`M${a} ${y}H${b}`);k.flex([a,y],[b,y+46],[190,0],[190,69]);k.support(a,y,'fixed-left');k.dot(b,y+46);
  k.force(b,y-6+0,b,y+40,'');k.text(b+4,y-14,'0.5wL',rust);k.turn(a,y,false,'0.5wL²',{r:22,color:blue,at:[a+30,y-28,'start']});k.force(a-30,y+54,a-30,y+14,'0.5wL',blue,[a-30,y+72]);
  k.text(a+14,y+22,'a');k.text(b-8,y+66,'b');k.text(b+12,y+30,'v',teal,'start');k.across(a,b,184,'L');
 })]
};
