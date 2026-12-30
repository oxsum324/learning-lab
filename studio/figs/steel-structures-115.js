import {fig,ink,teal,rust,blue,grey,pale,steel,peach} from '../step-parts.js?v=0.69.0';

export const FIGURES={
'past-steel-structures-115-1':[
 fig('受剪長度','一條剪力線的長度','翼板兩側被撕走',228,'每片翼板有兩行螺栓。從端部沿兩行孔剪開，長度＝40＋3×60，就是 22 cm。再從最後一孔往邊緣拉斷，外側兩塊就被扯走。單位 mm。',k=>{
  const s=.68,x=52,y=26,w=250*s,X=v=>x+v*s,rows=[y+60*s,y+190*s];k.box(x,y,270,w,steel);k.box(X(0),y,220*s,60*s,peach);k.box(X(0),y+190*s,220*s,60*s,peach);
  for(const r of rows){k.line([[X(0),r],[X(220),r]],rust,3,'7 4');for(const v of[40,100,160,220])k.ring(X(v),r,6.5);}k.line([[X(220),y],[X(220),rows[0]]],blue,3.4);k.line([[X(220),rows[1]],[X(220),y+w]],blue,3.4);
  k.across(X(0),X(40),214,'40');k.across(X(40),X(220),214,'3×60');k.upright(x-12,y,rows[0],'60',-1);k.upright(x-12,rows[0],rows[1],'130',-1);k.force(X(370)-6,y+w/2,X(400)+20,y+w/2,'',rust);k.text(X(230),rows[0]-14,'拉斷',blue,'start');k.text(X(130),y+w/2+5,'一片翼板，寬 250',ink);k.text(X(130),rows[0]-16,'剪斷',rust);
 }),
 fig('三個都不夠','設計拉力強度','三種破壞的設計強度',166,'三種強度都比需要的 270 少一點，其中塊狀撕裂最小。所以這支拉桿不合格，最小的差大約 4%。單位 tf。',k=>{
  k.compare([['全斷面降伏',267.24,'267.24'],['淨斷面拉斷',260.21,'260.21'],['塊狀撕裂',258.93,'258.93',rust]],{x:96,y:22,scale:.8,step:36,inside:true,limit:[270,'需要 270']});
 })],
'past-steel-structures-115-2':[
 fig('怎麼取 K','弱軸的細長比','柱的擺放與斜撐方向',236,'H 柱的腹板朝上下。往左右倒是繞弱軸彎，這個方向有斜撐，不會側移，K 小。往上下倒是繞強軸彎，沒有斜撐，會側移，K 大。',k=>{
  const xs=[86,180,274],ys=[62,162];k.line([[xs[0],ys[0]],[xs[2],ys[0]]],grey,1.6);k.line([[xs[0],ys[1]],[xs[2],ys[1]]],grey,1.6);for(const x of xs){k.line([[x,ys[0]],[x,ys[1]]],grey,1.6);for(const y of ys)k.H(x,y-12,24,24,4,3.4,{fill:ink});}
  for(const y of ys)k.line([[xs[0]+14,y],[xs[1]-14,y]],teal,5);k.text(xs[0]+47,ys[0]-9,'斜撐',teal);k.text(xs[0]+47,ys[1]+22,'斜撐',teal);['A','B','C'].forEach((t,i)=>k.text(xs[i],36,t,grey));k.text(312,ys[0]+5,'1',grey);k.text(312,ys[1]+5,'2',grey);
  k.arrow(130,210,96,210,'force',teal);k.arrow(130,210,164,210,'force',teal);k.text(176,215,'繞弱軸，K＝0.65',teal,'start');k.arrow(42,112,42,78,'force',rust);k.arrow(42,112,42,146,'force',rust);k.text(227,108,'繞強軸',rust);k.text(227,128,'K＝1.2',rust);
 })],
'past-steel-structures-115-3':[
 fig('Cb','Cb','均布載重的彎矩圖',196,'未側撐長度就是全跨 6 m。取四分點和跨中三個彎矩代入公式。彎矩不是到處都最大，所以 Cb 比 1 大一點。',k=>{
  const X=m=>48+44*m,Y=v=>76+1.9*v,f=x=>30*x-5*x*x;k.load(X(0),X(6),52,'10 tf/m',{h:14});k.beam(X(0),X(6),56);k.poly([[X(0),Y(0)],...Array.from({length:31},(_,i)=>[X(i/5),Y(f(i/5))]),[X(6),Y(0)]],pale);k.line([[X(0),Y(0)],[X(6),Y(0)]],ink,1.6);k.curve(x=>[X(x),Y(f(x))],0,6,teal,2.8);
  for(const [m,t] of[[1.5,'33.75'],[3,'45'],[4.5,'33.75']]){k.guide(`M${X(m)} ${Y(0)}V${Y(f(m))}`);k.dot(X(m),Y(f(m)),4,rust);k.text(X(m)+(m<3?-12:m>3?12:0),Y(f(m))+(m===3?18:14),t,rust,m<3?'end':m>3?'start':'middle');}k.text(X(6)-6,Y(0)+42,'tf·m',grey);
 }),
 fig('放大係數','放大係數','壓力讓彎矩變大',194,'梁先被均布載重壓彎。軸壓力 120 作用在彎掉的梁上，會多出「壓力乘撓度」的彎矩，梁又更彎一點。這裡只放大 1.032 倍。',k=>{
  const a=66,b=294,y=84;k.guide(`M${a} ${y}H${b}`);k.flex([a,y],[b,y],[230,110],[230,-110]);k.curve(t=>[a+(b-a)*t,y+4*20*t*(1-t)],0,1,grey,2,'6 5');k.dot(a,y);k.dot(b,y);k.force(14,y,a-8,y,'120 tf',rust,[32,y-12]);k.force(346,y,b+8,y,'120 tf',rust,[326,y-12]);k.load(a,b,54,'10 tf/m',{h:14});k.upright(180,y,y+28,'撓度',1,teal);k.text(180,144,'虛線是只有均布載重，實線再加上軸壓力',grey);k.across(a,b,176,'6 m');
 })],
'past-steel-structures-115-4':[
 fig('首層壓力','一樓的壓力','側力往右時的斜撐力',256,'每層一根受拉、一根受壓。受壓比受拉大 1.15 倍，而且越下層斜撐越大。算柱軸力時，由上往下把斜撐的垂直分力一層一層加進來。單位 tf。',k=>{
  const a=98,b=262,m=180,y=[36,102,168,234];k.frame([[a,y[0]],[a,y[3]]],[[b,y[0]],[b,y[3]]]);for(const Y of y.slice(0,3))k.line([[a,Y],[b,Y]],ink,8);[['60.06','69.07'],['120.12','138.14'],['180.18','207.21']].forEach(([t,c],i)=>{k.line([[a,y[i+1]],[m,y[i]]],blue,3);k.line([[b,y[i+1]],[m,y[i]]],rust,3);k.text(a-10,(y[i]+y[i+1])/2+5,'拉 '+t,blue,'end');k.text(b+10,(y[i]+y[i+1])/2+5,'壓 '+c,rust,'start');});k.support(a,y[3],'fixed');k.support(b,y[3],'fixed');k.force(48,y[0],88,y[0],'側力',teal,[62,y[0]-10]);k.text(180,222,'8 m',blue);
 }),
 fig('為什麼','屋頂梁','梁中央多出往上的力',196,'受壓斜撐把梁往上頂，受拉斜撐把梁往下拉。壓的比較大，剩下的往上力由左右兩柱各分一半，讓柱受拉。圖為三樓斜撐，單位 tf。',k=>{
  const a=50,b=310,m=180,y=60;k.beam(a,b,y,10);k.line([[a,160],[m,y]],blue,3);k.line([[b,160],[m,y]],rust,3);k.arrow(m-8,y+7,m-52,y+41,'force',blue);k.arrow(m+52,y+41,m+8,y+7,'force',rust);k.text(134,136,'拉 60.06',blue,'start');k.text(226,120,'壓 69.07',rust,'end');k.force(m,y-6,m,18,'剩餘往上',teal,[m+10,26,'start']);k.force(a,y+8,a,y+44,'3.185',rust,[a-10,y+34,'end']);k.force(b,y+8,b,y+44,'3.185',rust,[b+10,y+34,'start']);k.text(180,176,'斜撐與水平夾 45°，垂直分力乘 0.707',grey);
 })]
};
