import {fig,ink,teal,rust,blue,grey,pale,steel} from '../step-parts.js?v=0.71.0';

// One mode shape on a vertical line. ys: floor levels, vals: mode values, s: scale.
const mode=(k,x,base,ys,vals,s,name,color=teal,label=v=>String(v).replace('-','−'))=>{
 k.guide(`M${x} ${base}V${ys.at(-1)-8}`);k.ground(x-20,x+20,base);k.line([[x,base],...ys.map((y,i)=>[x+vals[i]*s,y])],color,3);
 ys.forEach((y,i)=>{const v=vals[i],l=v<0;k.dot(x+v*s,y,4.5,color);k.text(x+v*s+(l?-8:8),y+5,label(v),color,l?'end':'start');});k.text(x,base+28,name,ink);
};

export const FIGURES={
'past-structural-dynamics-105-1':[
 fig('第二振態的屋頂','第二振態的二樓','兩個振態的形狀',206,'第一振態兩層往同一邊，屋頂是一樓的 2 倍。第二振態兩層方向相反，屋頂是 −1。',k=>{
  k.box(28,40,64,14,steel,ink);k.box(28,98,64,14,steel,ink);for(const x of [34,86]){k.line([[x,54],[x,98]],ink,3);k.line([[x,112],[x,156]],ink,3);}k.ground(22,98,156);k.text(60,34,'m');k.text(60,92,'2m');k.text(102,80,'k',grey,'start');k.text(102,138,'2k',grey,'start');
  mode(k,178,156,[104,46],[1,2],20,'第一振態');mode(k,300,156,[104,46],[1,-1],24,'第二振態',rust);
 }),
 fig('總衝量','總衝量','力很短，振動很慢',216,'力只作用 0.2 秒，第一振態來回一次要 1.257 秒。力結束時樓房才剛動，所以只要看總衝量，也就是三角形的面積。',k=>{
  const {X,Y,plot}=k.axes({x:[0,1.4],y:[-1,1.25],left:36,right:336,top:26,bottom:166,xName:'時間（秒）',yName:''});k.line([[X(0),Y(0)],[X(1.35),Y(0)]],grey,1.4);k.poly([[X(0),Y(0)],[X(.1),Y(1.1)],[X(.2),Y(0)]],'#f8e3da',rust,2.2);plot(t=>.8*Math.sin(5*t),0,1.25664);k.text(X(.17),Y(1.05),'外力',rust,'start');k.text(X(.45),Y(.88),'第一振態的位移',teal,'start');k.guide(`M${X(1.25664)} ${Y(0)}V${Y(-1)}`);k.text(X(1.25664),184,'1.257');k.guide(`M${X(.2)} ${Y(0)}V${Y(-1)}`);k.text(X(.2),184,'0.2');
 })],
'past-structural-dynamics-105-2':[
 fig('中點彈簧的貢獻','中點彈簧換算到自由端','梁轉動時各點的位移',196,'剛性梁繞著鉸轉。自由端下降 u 時，中點只下降一半，力也只有一半；換算到自由端再乘一半，所以只剩 0.25k。',k=>{
  const y=74;k.guide(`M50 ${y}H300`);k.line([[50,y],[300,y+44]],ink,6);k.support(50,y,'pin');k.spring(175,24,y+20);k.ground(155,195,22);k.text(192,54,'k',ink,'start');k.force(175,y+24,175,y+72,'',blue);k.line([[300,y],[300,y+40]],rust,2.4);k.text(308,y+26,'u',rust,'start');k.text(184,y+66,'中點 u/2',blue,'start');k.across(50,175,170,'ℓ/2');k.across(175,300,170,'ℓ/2');
 }),
 fig('ω₂','第二振態的 u₂/u₁','兩個振態的形狀',226,'頻率低的振態，兩個自由端往同一邊動。頻率高的振態，兩端往相反方向動，中間的彈簧被拉得很長。向下為正。',k=>{
  for(const [y,a,b,n,c,q] of [[58,1,1.618,'第一振態',teal,'1.618'],[160,1,-.618,'第二振態',rust,'−0.618']]){k.guide(`M80 ${y}H340`);k.line([[80,y],[206,y+22*a]],c,5);k.line([[340,y],[214,y+22*b]],c,5);k.dot(80,y,5);k.dot(340,y,5);k.dot(206,y+22*a,4.5,c);k.dot(214,y+22*b,4.5,c);k.text(12,y+5,n,ink,'start');k.text(192,y+22*a+18,'1',c,'end');k.text(226,y+22*b+(b>0?18:-8),q,c,'start');}
 })],
'past-structural-dynamics-105-3':[
 fig('第一和第二振態','第一和第二振態','三個振態的數值',216,'兩個振態同一層的數值相乘，再乘那一層的質量，三層加起來要等於零。兩組條件剛好解出 α 和 β。',k=>{
  const y=[126,82,38];mode(k,120,164,y,[1,2,3],14,'第一振態');mode(k,218,164,y,[-1,-1,2],17,'第二振態',blue);mode(k,310,164,y,[1,-1,1],19,'第三振態',rust);['α','β','1000'].forEach((t,i)=>k.text(12,y[i]+5,t,ink,'start'));k.text(12,196,'質量 kg',grey,'start');
 }),
 fig('應該是零','代入數字','三組正交檢查的結果',156,'用前兩組條件求出質量後，第二和第三振態應該也要是零，結果是 2750。表示題目給的三個振態彼此不一致，作答時要說明。',k=>{
  k.compare([['第一、二振態',0,'0'],['第一、三振態',0,'0'],['第二、三振態',2750,'2750 kg',rust]],{x:112,y:20,scale:.062,step:38,h:22});
 })],
'past-structural-dynamics-105-4':[
 fig('振態形狀','振態表','三個振態的形狀',206,'第一振態三層同方向。第二振態二樓不動，一樓和屋頂相反。第三振態相鄰兩層都相反。一樓都定為 1。',k=>{
  const y=[126,82,38];mode(k,56,164,y,[1,1.732,2],24,'第一振態');mode(k,180,164,y,[1,0,-1],26,'第二振態',blue);mode(k,284,164,y,[1,-1.732,2],18,'第三振態',rust);
 }),
 fig('讀反應譜','第三週期','三個週期在反應譜的位置',216,'用週期在橫軸找到位置，往上碰到曲線，再往左讀加速度。第一週期 0.80 秒，已經過了最高點。',k=>{
  const {X,Y}=k.axes({x:[0,2],y:[0,1.5],left:46,right:336,top:26,bottom:166,xName:'週期（秒）',yName:'S_a（g）'}),P=[[0,.6],[.1,.61],[.2,.68],[.3,.93],[.4,1.18],[.5,1.27],[.6,1.2],[.7,1.02],[.8,.8],[.9,.63],[1,.5],[1.2,.33],[1.5,.2],[2,.12]];k.path(P.map(([x,y],i)=>`${i?'L':'M'}${X(x)} ${Y(y)}`).join(''),teal,3);
  for(const [t,v,n,c] of [[.2145,.71,'0.21',rust],[.293,.91,'0.29',blue],[.8,.8,'0.80',teal]]){k.guide(`M${X(t)} ${Y(0)}V${Y(v)}`);k.dot(X(t),Y(v),4.5,c);}k.text(X(.2145)-9,184,'0.21',rust);k.text(X(.293)+12,184,'0.29',blue);k.text(X(.8),184,'0.80',teal);k.text(X(.8)+8,Y(.86),'第一振態',teal,'start');
 }),
 fig('一樓剪力合成','第一層合成','每一層的剪力',216,'每個振態先算自己的層剪力，再用平方和開根號合起來。越下面的樓層，剪力越大。單位 kN。',k=>{
  const y=[156,112,68,24];for(let i=0;i<3;i++){k.box(40,y[i+1]-6,96,12,steel,ink);k.line([[46,y[i+1]+6],[46,i?y[i]-6:y[i]]],ink,3);k.line([[130,y[i+1]+6],[130,i?y[i]-6:y[i]]],ink,3);}k.ground(32,144,156);[[91.44,'91.44'],[67.16,'67.16'],[25.71,'25.71']].forEach(([v,t],i)=>{k.box(168,y[i]-32,v*1.3,20,pale,teal);k.text(176+v*1.3,y[i]-17,t,teal,'start');});k.text(180,196,'層剪力，由下往上變小',grey);
 })],
'past-structural-dynamics-105-5':[
 fig('抬高多少','抬高的高度','球面上滑開會抬高',216,'房子沿著球面滑開 x，就會抬高 h。重力想把它拉回最低點，像盪鞦韆一樣，這就是回復力的來源。',k=>{
  const c=[150,20],R=130,a=.62,p=[c[0]+R*Math.sin(a),c[1]+R*Math.cos(a)];k.arc(...c,R,-140,-32,ink,4);k.dot(...c,4);k.guide(`M${c[0]} ${c[1]}V176`);k.line([c,p],grey,1.8);k.box(p[0]-15,p[1]-22,30,18,pale,teal);k.line([[c[0],c[1]+R],[c[0],c[1]+R]],ink,1);k.text(c[0]-10,76,'r',ink,'end');k.across(c[0],p[0],178,'x');k.guide(`M${p[0]} ${p[1]}V180`);k.guide(`M${c[0]} ${c[1]+R}H300`);k.guide(`M${p[0]} ${p[1]}H300`);k.upright(290,p[1],c[1]+R,'h');k.force(p[0]+44,p[1]-34,p[0]+18,p[1]-18,'',rust);k.text(p[0]+50,p[1]-38,'拉回來的力',rust,'start');
 }),
 fig('基礎隔震','效果一：延長週期','週期變長，地震力變小',206,'裝了隔震支承，房子的週期從左邊移到右邊。反應譜在長週期的地方低很多，地震力就跟著變小。',k=>{
  const {X,Y,plot}=k.axes({x:[0,4],y:[0,1.3],left:46,right:336,top:26,bottom:158,xName:'週期',yName:'加速度'}),f=t=>t<.2?.4+3*t:t<.8?1:.8/t;plot(f,0,4);k.dot(X(.5),Y(1));k.dot(X(2.84),Y(f(2.84)),5,blue);k.guide(`M${X(.5)} ${Y(0)}V${Y(1)}`);k.guide(`M${X(2.84)} ${Y(0)}V${Y(f(2.84))}`);k.text(X(.5),176,'一般',rust);k.text(X(2.84),176,'隔震',blue);k.force(X(1.1),Y(.98),X(2.6),Y(.46),'',grey);k.text(X(2.1),Y(.92),'延長週期',grey,'start');
 })]
};
