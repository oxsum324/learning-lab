import {fig,ink,teal,rust,blue,grey,pale,steel,sand} from '../step-parts.js?v=0.71.0';

export const FIGURES={
'past-soil-foundations-108-1':[
 fig('圖的意思','示範的破壞面角度','摩爾圓碰到破壞線',206,'斜線是土的強度，截距是凝聚力，斜率來自摩擦角。圓還在線下面就安全，剛好碰到線時，土就破壞。',k=>{
  const b=160,x0=52,c=30,p=30*Math.PI/180,m=x0+158,r=(158*Math.tan(p)+c)*Math.cos(p),q=(98*Math.tan(p)+c)*Math.cos(p)*.62;k.line([[x0,b],[340,b]],ink,2);k.line([[x0,b],[x0,26]],ink,2);k.path(`M${m-r} ${b}A${r} ${r} 0 0 1 ${m+r} ${b}Z`,rust,2.6,'#f8e3da');k.path(`M${x0+98-q} ${b}A${q} ${q} 0 0 1 ${x0+98+q} ${b}Z`,teal,2.4,pale);k.line([[x0,b-c],[x0+178,b-c-178*Math.tan(p)]],ink,3);k.dot(m-r*Math.sin(p),b-r*Math.cos(p),5);k.text(x0-8,b-c/2+5,'c′',blue,'end');k.guide(`M${x0} ${b-c}H${x0+84}`);k.text(x0+42,b-c-5,'φ′',blue);k.text(x0+98,b-10,'安全',teal);k.text(m+34,b-24,'破壞',rust);k.text(334,184,'有效正向應力',grey,'end');k.text(x0+8,30,'剪應力',grey,'start');
 }),
 fig('怎麼形成','形成的原因','雨水帶走矽，留下鐵和鋁',216,'又熱又多雨的地方，雨水往下滲，把矽和鹽類帶走。鐵和鋁的氧化物留在上層，所以土變成紅褐色。',k=>{
  for(const x of [70,110,150,190,230])k.line([[x,22],[x-6,38]],blue,2.4);k.text(262,36,'多雨',blue,'start');k.box(50,48,200,52,'#d99a78',ink);k.box(50,100,200,46,'#e8c9a4',ink);k.box(50,146,200,38,steel,ink);k.text(150,79,'紅土：鐵、鋁');k.text(150,128,'風化中的土');k.text(150,170,'岩石');k.force(280,60,280,160,'',blue);k.text(290,106,'矽和鹽類',blue,'start');k.text(290,126,'被帶走',blue,'start');k.text(150,206,'越上面風化越久',grey);
 })],
'past-soil-foundations-108-2':[
 fig('要沉到幾成','需要的壓密度','預壓可以縮短時間',226,'永久載重最後會沉 261.75 mm，但要等很久。先壓重一點，曲線比較陡，300 天就沉到同樣的量，再把多的載重移走。',k=>{
  const T=[[0,0],[.05,.31],[.1,5.07],[.15,13.58],[.2,22.77],[.25,31.46],[.3,39.32],[.4,52.55],[.5,62.92],[.6,71.03],[.7,77.36],[.8,82.31],[.9,86.18],[1,89.2],[1.5,96.86]],X=d=>48+.37*d,Y=s=>40+.36*s,L=(q,c)=>k.line(T.map(([t,u])=>[X(t*500),Y(q*u/100)]),c,3);k.line([[48,40],[334,40]],grey,2);k.line([[48,40],[48,190]],grey,2);L(261.75,blue);L(368.53,rust);k.guide(`M48 ${Y(261.75)}H334`);k.guide(`M${X(299.97)} 40V${Y(261.75)}`);k.dot(X(299.97),Y(261.75));k.text(X(299.97),32,'300 天',rust);k.text(56,Y(261.75)+18,'261.75',ink,'start');k.text(X(560),Y(210),'永久載重',blue);k.text(X(560),Y(345),'預壓',rust);k.text(56,196,'沉陷（mm）',grey,'start');k.text(334,32,'時間',grey,'end');
 }),
 fig('排水距離','排水距離','上下兩面都能排水',206,'黏土上下都是砂，水可以往兩邊跑。最中間的水要走最遠，只有 2 m，所以排水距離用厚度的一半。',k=>{
  k.box(60,30,200,28,sand,ink);k.box(60,58,200,96,'#dfe7ec',ink);k.box(60,154,200,28,sand,ink);k.text(160,49,'砂');k.text(160,173,'砂');k.line([[60,106],[260,106]],grey,1.8,'6 5');for(const x of [90,130,190,230]){k.force(x,98,x,64,'',blue);k.force(x,114,x,148,'',blue);}k.text(160,96,'黏土');k.upright(280,58,106,'2 m');k.upright(280,106,154,'2 m');k.upright(40,58,154,'4 m',-1);
 })],
'past-soil-foundations-108-3':[
 fig('乾單位重','夯實前的乾單位重','孔隙比在最鬆和最密之間',156,'相對密度 50%，就是在最鬆和最密的正中間，所以孔隙比是 0.75。越往右越密，乾單位重越大。',k=>{
  const X=e=>50+650*(.95-e);k.line([[X(.95),70],[X(.55),70]],ink,3);for(const [e,t,n,c] of [[.95,'0.95','最鬆',grey],[.75,'0.75','夯實前 50%',rust],[.55,'0.55','最密',teal]]){k.line([[X(e),60],[X(e),80]],c,3);k.text(X(e),50,t,c);k.text(X(e),102,n,c);}k.force(130,134,230,134,'越來越密',grey,[180,126]);
 }),
 fig('壓實後的高度','夯實後的高度','土的重量不變，高度變小',206,'土粒沒有增加也沒有減少，壓實只是把孔隙擠掉。原來 2 m 厚，壓完剩 1.865 m，少了 0.135 m。',k=>{
  const b=166,s=62,D=(x,h,c,t)=>{k.box(x,b-h*s,104,h*s,c,ink);k.text(x+52,b-h*s/2+5,t,teal);};k.ground(30,330,b);D(48,2,sand,'14.855');D(192,1.86468,'#cfb98c','15.933');k.guide(`M152 ${b-2*s}H326`);k.upright(36,b-2*s,b,'2 m',-1);k.force(156,110,188,110,'壓實',rust,[172,100]);k.text(244,b-2*s-8,'少 0.135 m',rust);k.text(302,112,'1.865 m',ink,'start');k.text(180,196,'綠字是乾單位重，單位 kN/m³',teal);
 })],
'past-soil-foundations-108-4':[
 fig('範圍','土楔重量 W','土楔和它受的五個力',246,'灰色牆後面的土沿著 AB 往下滑。裂縫裡沒有凝聚力，所以滑動面和牆面的長度都只算到裂縫底。',k=>{
  const s=23,o=[104,206],P=(x,y)=>[o[0]+s*x,o[1]-s*y],r=Math.PI/180,H=6,th=10*r,al=10*r,be=52*r,Z=1.5,A=P(0,0),E=P(-H*Math.tan(th),H),x=(H*(1+Math.tan(th)*Math.tan(al))-Z)/(Math.tan(be)-Math.tan(al)),B=P(x,x*Math.tan(be)),F=P(x,H+Math.tan(al)*(x+H*Math.tan(th))),h=H-Z/(1+Math.tan(th)*Math.tan(al)),D=P(-h*Math.tan(th),h),G=P(8.6,H+Math.tan(al)*(8.6+H*Math.tan(th)));
  k.poly([A,E,F,B],sand,ink,2.4);k.poly([A,E,[E[0]-24,E[1]],[E[0]-34,A[1]]],steel,ink);k.line([F,G],ink,2.4);k.line([[A[0]-54,A[1]],[A[0]+150,A[1]]],grey,1.8);k.guide(`M${D[0]} ${D[1]}L${B[0]} ${B[1]}`);
  for(const [p,n,dx,dy] of [[A,'A',4,18],[E,'E',-2,-8],[F,'F',4,-10],[B,'B',14,6],[D,'D',-10,4]])k.text(p[0]+dx,p[1]+dy,n);k.arc(...A,30,0,52,blue);k.text(A[0]+44,A[1]-12,'β',blue);
  const m=[(A[0]+B[0])/2,(A[1]+B[1])/2],w=P(.7,4.2);k.force(...w,w[0],w[1]+42,'W',teal,[w[0]+8,w[1]+18,'start']);k.force(m[0]+16+0,m[1]+4,m[0]+16+38*Math.cos(be),m[1]+4-38*Math.sin(be),'凝聚力',rust,[m[0]+34,m[1]+12,'start']);const R=(90+52-28)*r,q=[A[0]+.3*(B[0]-A[0]),A[1]+.3*(B[1]-A[1])];k.force(q[0]-52*Math.cos(R),q[1]+0+52*Math.sin(R),q[0],q[1],'R',rust,[q[0]+30,q[1]+34,'start']);
  const u=[(A[0]+E[0])/2,(A[1]+E[1])/2+22];k.force(u[0]-56*Math.cos(30*r),u[1]+56*Math.sin(30*r),u[0],u[1],'P',rust,[u[0]-56,u[1]+34]);k.force(u[0]-8,u[1]-16,u[0]-14,u[1]-52,'黏著力',blue,[50,u[1]-40,'end']);
 }),
 fig('第四步','畫圖的步驟','五個力頭尾相接',246,'先畫土重，再接凝聚力和黏著力。這三個都已知。最後從兩端畫出 R 和 P 的方向線，交點決定大小。',k=>{
  const s=.68,o=[196,28],r=Math.PI/180,seq=[[277.393,-90],[56.4802,58],[20.9865,100],[194.11,118],[74.8752,30]];let p=o.slice();const pts=[p];for(const [f,a] of seq){p=[p[0]+s*f*Math.cos(a*r),p[1]-s*f*Math.sin(a*r)];pts.push(p);}
  const c=[teal,rust,blue,rust,rust];pts.slice(0,-1).forEach((a,i)=>k.force(...a,...(i===4?o:pts[i+1]),'',c[i]));k.guide(`M${o[0]} ${o[1]}V26`);k.text(o[0]+10,122,'① W',teal,'start');k.text(pts[2][0]+10,pts[2][1]+22,'② 凝聚力',rust,'start');k.text(pts[3][0]+10,pts[3][1]+6,'③ 黏著力',blue,'start');k.text((pts[3][0]+pts[4][0])/2-12,(pts[3][1]+pts[4][1])/2+10,'④ R',rust,'end');k.text((pts[4][0]+o[0])/2-8,(pts[4][1]+o[1])/2-8,'⑤ P',rust,'end');k.dot(...pts[4],5,ink);k.text(pts[4][0]-10,pts[4][1]+16,'交點',ink,'end');k.dot(...o,4,ink);
 })]
};
