import {fig,ink,teal,rust,blue,grey,pale,steel,peach,mint} from '../step-parts.js?v=0.73.0';

export const FIGURES={
'past-structural-dynamics-112-1':[
 fig('小段上下平衡','豎向力平衡','切一小段梁來看',206,'小段左右各有剪力和彎矩，上面有外力，慣性力和加速度方向相反。向下為正，把上下的力加起來等於零，就得到運動方程。',k=>{
  const a=120,b=240,y=70,h=60;k.box(a,y,b-a,h,steel);k.load(a,b,y,'外力',{h:14});k.force(a-8,y+h-6,a-8,y+10,'V',rust,[a-18,y+34,'end']);k.force(b+8,y+10,b+8,y+h-6,'V＋dV',rust,[b+14,y-6,'start']);k.turn(a-10,y+h/2,true,'',{r:40,from:120,to:240});k.turn(b+10,y+h/2,true,'',{r:40,from:300,to:420});k.text(62,y+34,'M',teal,'end');k.text(b+60,y+68,'M＋dM',teal,'start');k.force(180,168,180,y+h+4,'慣性力',blue,[192,162,'start']);k.across(a,b,192,'dx');
 }),
 fig('模態荷重','振態載重函數','跨中集中力推得動哪些振態',224,'集中力作用在跨中，只看那一點的振態值。第一振態是 1，第二振態剛好是 0，第三振態是 −1。所以偶數振態推不動。',k=>{
  const X=t=>70+240*t;[[1,46,'1',1],[2,112,'0',0],[3,178,'−1',-1]].forEach(([n,y,t,v])=>{k.guide(`M${X(0)} ${y}H${X(1)}`);k.curve(s=>[X(s),y+22*Math.sin(n*Math.PI*s)],0,1,teal,3);k.dot(X(0),y,3.5);k.dot(X(1),y,3.5);k.dot(X(.5),y+22*v,5,rust);k.text(X(.5)+(v<0?-12:12),y+(v>0?14:v<0?-10:-10),t,rust,v<0?'end':'start');k.text(50,y+5,'n＝'+n,ink,'end');});k.guide('M190 20V214');k.text(190,16,'P 的位置',rust);
 })],
'past-structural-dynamics-112-2':[
 fig('第一列對角項','一樓的勁度','只讓一樓移動 1 單位',214,'一樓右移時，上下兩層的柱都被拉歪，所以要用兩層勁度相加的力去推。二樓沒動，但會被上層柱往右帶，需要往左扶住。單位 N/m。',k=>{
  const x=118,y=180,h=66,d=30;k.guide(`M${x} ${y}V${y-2*h}M${x+110} ${y}V${y-2*h}`);for(const X of[x,x+110]){k.flex([X,y],[X+d,y-h],[0,-h],[0,-h]);k.flex([X+d,y-h],[X,y-2*h],[0,-h],[0,-h]);k.support(X,y,'fixed');}k.line([[x+d,y-h],[x+d+110,y-h]],ink,8);k.line([[x,y-2*h],[x+110,y-2*h]],ink,8);
  k.force(x-34,y-h,x+d-8,y-h,'380000',rust,[x-40,y-h+5,'end']);k.force(x+160,y-2*h,x+118,y-2*h,'180000',blue,[x+166,y-2*h+5,'start']);k.text(x+150,y-32,'200000',grey,'start');k.text(x+150,y-h-22,'180000',grey,'start');k.across(x+110,x+110+d,y-h-14,'',teal);k.text(x+116,y-h-22,'1',teal);
 }),
 fig('第一振態阻尼比','第一振態的阻尼比','阻尼比隨頻率的變化',232,'阻尼由兩部分相加。質量項在低頻很大，勁度項隨頻率增加。指定 1 Hz 是 0.03、5 Hz 是 0.05，但第一振態只有 0.433 Hz，落在左邊，變成 5.21%。',k=>{
  const g=k.axes({x:[0,6],y:[0,.082],xName:'頻率 (Hz)',yName:'阻尼比',left:50,right:332}),a=.26180,b=.0029178,w=f=>2*Math.PI*f;g.plot(f=>a/2/w(f),.27,5.9,grey,1.8,'6 5');g.plot(f=>b*w(f)/2,0,5.9,grey,1.8,'6 5');g.plot(f=>a/2/w(f)+b*w(f)/2,.29,5.9,teal,3);
  for(const [f,z,t,u,dx,dy] of[[1,.03,'0.03','1',4,22],[5,.05,'0.05','5',-4,-12],[.4332,.052063,'5.21%','0.433',12,0]]){k.guide(`M${g.X(f)} ${g.Y(z)}V${g.Y(0)}`);k.mark(g.X(f),g.Y(z),t,f<.5?rust:blue,dx,dy);k.text(g.X(f)+(f<.5?-6:f===1?4:0),g.Y(0)+18,u,f<.5?rust:blue);}k.text(g.X(3.4),g.Y(.012)+2,'質量項',grey);k.text(g.X(3.6),g.Y(.026),'勁度項',grey);
 })],
'past-structural-dynamics-112-3':[
 fig('最大應變能','最大應變能','迴圈面積與應變能',224,'橢圓的面積是搖一圈耗掉的能量 50。右上的三角形是位移最大時存的應變能 80。阻尼比就是兩者相除再除以 4π。單位 kN·m。',k=>{
  const O=[180,110],sx=300,sy=.2,D=.4;k.arrow(30,O[1],336,O[1],'axis',grey);k.arrow(O[0],206,O[0],16,'axis',grey);const e=50/(Math.PI*.4)/400;k.poly([O,[O[0]+D*sx,O[1]],[O[0]+D*sx,O[1]-400*sy]],pale,teal);const pts=Array.from({length:61},(_,i)=>{const t=i*Math.PI/30,u=D*Math.cos(t),f=1000*u+e*400*Math.sin(t)*1;return [O[0]+u*sx,O[1]-f*sy];});k.poly(pts,'none',rust,2.8);
  k.line([[O[0]-D*sx,O[1]+400*sy],[O[0]+D*sx,O[1]-400*sy]],grey,1.6,'6 5');k.text(O[0]+D*sx-28,O[1]-16,'80',teal);k.text(O[0]-60,O[1]+28,'一圈 50',rust,'end');k.text(O[0]+D*sx,O[1]+20,'0.4 m',blue);k.text(330,O[1]+38,'位移',grey,'end');k.text(O[0]+8,24,'力',grey,'start');k.text(O[0]+D*sx-14,O[1]-88,'400 kN',blue,'end');
 }),
 fig('怎麼查','規範的要求','抗傾倒的檢查',204,'地震力往旁邊推，自重往下壓。對傾倒側的底角取力矩：地震力放大 1.5 倍，自重只算 0.9 倍，這樣還穩才算合格。',k=>{
  k.box(110,30,130,112,steel);k.ground(80,290,170);for(const x of[128,175,222])k.box(x-12,146,24,20,'#59676f',ink);k.line([[104,143],[246,143]],ink,5);k.force(60,70,106,70,'1.5 倍地震力',rust,[62,56]);k.force(175,64,175,120,'0.9 倍自重',blue,[175,52]);k.dot(234,166,5,rust);k.text(234,194,'轉動點',rust);k.turn(234,166,true,'',{r:34,from:250,to:330,color:rust});k.text(280,122,'傾倒',rust);k.text(66,158,'隔震支承',grey);
 })],
'past-structural-dynamics-112-4':[
 fig('阻尼比','四組的阻尼比','圖 a 的迴圈',206,'力半軸是 5ρΩ。頻率加倍，迴圈長高一倍，面積也加倍，和黏滯阻尼器一模一樣。所以不管頻率、振幅，阻尼比都是 0.199。',k=>{
  const one=(x,b,t,n)=>{k.arrow(x-72,104,x+76,104,'axis',grey);k.arrow(x,182,x,22,'axis',grey);k.poly(Array.from({length:49},(_,i)=>[x+52*Math.cos(i*Math.PI/24),104-b*Math.sin(i*Math.PI/24)]),peach,rust,2.4);k.text(x+8,104-b-8,t,rust,'start');k.text(x+58,122,'ρ',blue,'start');k.text(x,200,n);};one(94,30,'5ρΩ','低頻');one(264,60,'5ρΩ','高頻');
 }),
 fig('低頻大幅','低頻大幅的阻尼比','圖 c 的迴圈',206,'力固定是 0.4π。振幅加倍，面積只加倍。黏滯阻尼器的面積會變四倍，所以換算出的阻尼比反而減半：1.013 變成 0.507。',k=>{
  const one=(x,w,t,n,z)=>{k.arrow(x-76,96,x+80,96,'axis',grey);k.arrow(x,158,x,26,'axis',grey);k.box(x-w,60,2*w,72,peach,rust);k.text(x+8,52,'0.4π',rust,'start');k.text(x+w+4,114,t,blue,'start');k.text(x,180,n);k.text(x,200,z,teal);};one(94,26,'0.01','小幅','1.013');one(258,52,'0.02','大幅','0.507');
 })]
};
