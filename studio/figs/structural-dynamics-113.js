import {fig,ink,teal,rust,blue,grey,pale,steel,peach} from '../step-parts.js?v=0.70.0';

export const FIGURES={
'past-structural-dynamics-113-1':[
 fig('矩陣','二樓','二樓的受力',206,'二樓上下各有一層柱。下層柱往左拉回 k(u₂−u₁)，上層柱往右帶 k(u₃−u₂)。再加外力 p₂ 和慣性力，左右平衡就是矩陣的第二列。',k=>{
  k.box(110,88,140,24,steel);for(const x of[126,234]){k.line([[x,88],[x,46]],ink,3);k.line([[x,112],[x,154]],ink,3);}k.force(40,100,106,100,'p₂',rust,[60,90]);k.force(150,64,214,64,'k(u₃−u₂)',teal,[182,50]);k.force(214,138,150,138,'k(u₂−u₁)',teal,[182,162]);k.force(320,100,254,100,'m u₂″',blue,[296,90]);k.text(180,105,'二樓',ink);k.text(180,192,'向右為正，慣性力和加速度反向',grey);
 }),
 fig('第一振態占多少','第一振態百分比','各振態的參與質量',150,'第一振態就占了 92.9%，三個加起來剛好是全部質量 2.5m。規範要求累積到九成左右，這棟樓取第一振態就很接近。',k=>{
  k.compare([['第一振態',92.855,'92.855%'],['第二振態',6.6667,'6.667%',blue],['第三振態',.47863,'0.479%',rust]],{x:80,y:20,scale:2.1,step:38,h:22});
 })],
'past-structural-dynamics-113-2':[
 fig('漩渦的頻率','渦流的頻率','風吹過箱梁後的漩渦',186,'風繞過箱梁，在後面輪流從上緣、下緣脫落漩渦，橋面就被一上一下地推。漩渦的節奏接近橋的自然頻率時，振動會越來越大。',k=>{
  for(const y of[60,92,124])k.arrow(14,y,66,y,'flow',blue);k.text(40,46,'風速 U',blue);k.poly([[96,78],[120,66],[196,66],[220,78],[196,112],[120,112]],steel,ink);[[250,66,1],[284,112,0],[320,66,1]].forEach(([x,y,c])=>k.turn(x,y,!!c,'',{r:14,from:120,to:420}));k.force(158,62,158,28,'',rust);k.force(158,116,158,150,'',rust);k.text(170,38,'輪流上下推',rust,'start');k.across(96,220,170,'B');k.text(290,150,'漩渦',teal);
 }),
 fig('轉角','桿的轉角','用兩端位移表示中心與轉角',196,'剛桿不會彎，只要知道兩端上移多少，中心和轉角就決定了。中心是兩端的平均，轉角是兩端的差除以長度。',k=>{
  const a=70,b=290,y=140,u=26,v=84;k.guide(`M${a} ${y}H${b}`);k.line([[a,y-u],[b,y-v]],ink,6);k.guide(`M${a} ${y-u}H${b}`);k.upright(a-12,y-u,y,'u₁',-1,rust);k.upright(b+12,y-v,y,'u₂',1,rust);k.upright(180,y-(u+v)/2+4,y,'z',1,teal);k.arc(a,y-u,70,0,14.8,blue);k.text(a+84,y-u-6,'θ',blue);k.across(a,b,176,'L');k.dot(180,y-(u+v)/2,5,teal);
 })],
'past-structural-dynamics-113-3':[
 fig('設計地震','475 年回歸期','50 年內遇到的機率',172,'越小的地震越常來，要求就越嚴。中小地震幾乎一定會遇到，所以不能壞。最大考量地震機會很低，只要求不倒。',k=>{
  k.compare([['30 年',81.11,'81.11%　不壞'],['475 年',9.99,'9.99%　可修',blue],['2500 年',1.98,'1.98%　不倒',rust]],{x:74,y:36,scale:2.1,step:40,h:22});k.text(12,20,'回歸期',grey,'start');
 }),
 fig('韌性容量 R','R 和 Ra','側力與側移的關係',226,'結構先在 Py 出現第一個塑鉸，力重新分配後才到極限 Pu。兩者相差的 1.4 倍就是強度餘裕。極限位移除以降伏位移，就是韌性容量 R。',k=>{
  const g=k.axes({x:[0,10],y:[0,10],xName:'側移',yName:'側力',left:52,right:330});k.poly([[g.X(0),g.Y(0)],[g.X(1.8),g.Y(5.7)],[g.X(2.4),g.Y(7)],[g.X(3.6),g.Y(8)],[g.X(9),g.Y(8)],[g.X(9),g.Y(0)]],pale);k.line([[g.X(0),g.Y(0)],[g.X(1.8),g.Y(5.7)],[g.X(2.4),g.Y(7)],[g.X(3.6),g.Y(8)],[g.X(9),g.Y(8)]],teal,3.2);k.line([[g.X(0),g.Y(0)],[g.X(2.52),g.Y(8)],[g.X(3.6),g.Y(8)]],grey,1.6,'6 5');
  for(const [y,t,c] of[[8,'P_u',rust],[5.7,'P_y',blue],[4,'P_d',grey]]){k.text(46,g.Y(y)+5,t,c,'end');k.guide(`M${g.X(0)} ${g.Y(y)}H${g.X(y===8?3:y===5.7?1.8:1.26)}`);}k.guide(`M${g.X(2.52)} ${g.Y(8)}V${g.Y(0)}M${g.X(9)} ${g.Y(8)}V${g.Y(0)}`);k.text(g.X(2.52),g.Y(0)+18,'降伏',blue);k.text(g.X(9),g.Y(0)+18,'極限',rust);k.mark(g.X(1.8),g.Y(5.7),'第一個塑鉸',blue,16,12);k.upright(g.X(6.4),g.Y(8),g.Y(5.7),'1.4 倍',1,rust);
 })],
'past-structural-dynamics-113-4':[
 fig('彎矩','彎矩','距左端 x 的切面',196,'每公尺重量是 w，兩端反力各 wL/2。在 x 處切開，反力往上、左邊的重量往下，對切面取力矩就得到彎矩。',k=>{
  const a=60,c=210,y=88;k.beam(a,c,y,8);k.guide(`M${c+56} ${y}H340`);k.load(a,c,y-4,'w',{h:20});k.line([[c,46],[c,128]],blue,2,'6 5');k.force(a,140,a,y+6,'wL/2',teal,[a,158]);k.turn(c+4,y,false,'M',{r:22,color:rust,from:120,to:240,at:[c+36,y+5]});k.force(c+14,y-32,c+14,y-6,'',grey);k.across(a,c,184,'x');k.text(c+8,42,'切面',blue,'start');
 })]
};
