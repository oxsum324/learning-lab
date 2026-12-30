import {fig,ink,teal,rust,blue,grey,pale,steel,peach} from '../step-parts.js?v=0.68.0';

export const FIGURES={
'past-steel-structures-113-1':[
 fig('四塊外帶的 I','四塊外帶的慣性矩','先降伏的四塊外帶',220,'翼板兩側外帶原本就有殘餘壓應力，外加壓力到 0.5Fy 就先降伏，之後不再提供剛度。剩下中間部分抵抗挫屈，剛度剩 0.485 倍。',k=>{
  const s=.42,cx=150,y=30,b=400*s,d=400*s,t=12;k.H(cx,y,b,d,t,8);for(const Y of[y,y+d-t])for(const x of[cx-b/2,cx+b/2-113.5*s])k.box(x,Y,113.5*s,t,rust,rust);k.across(cx-b/2,cx-b/2+113.5*s,22,'113.5');k.across(cx+b/2-113.5*s,cx+b/2,22,'113.5');k.across(cx-86.5*s,cx+86.5*s,22,'173');k.guide(`M${cx-b/2-14} ${y+d/2}H${cx+b/2+60}`);
  k.upright(cx+b/2+18,y+t/2,y+d/2,'18.95 cm',1);k.text(cx-b/2+6,y+d/2-8,'強軸',grey,'start');k.text(cx+b/2+26,y+d-2,'先降伏',rust,'start');
 }),
 fig('四段連起來','圖形的特徵','有殘餘應力的柱強度曲線',252,'虛線是沒有殘餘應力的曲線。實線在 0.5 有一段平台：外帶一降伏，剛度突然掉到 0.485 倍，柱就挫屈。更短的柱才走變軟後的曲線。',k=>{
  const g=k.axes({x:[0,2.1],y:[0,1.18],xName:'λ',yName:'Fcr/Fy',left:44,right:334}),e=.48541;g.plot(x=>1/x/x,1,Math.SQRT2,grey,2,'6 5');k.line([[g.X(e**.5),g.Y(1)],[g.X(1),g.Y(1)]],grey,2,'6 5');
  k.line([[g.X(0),g.Y(1)],[g.X(e**.5),g.Y(1)]],teal,3.2);g.plot(x=>e/x/x,e**.5,.9853,teal,3.2);k.line([[g.X(.9853),g.Y(.5)],[g.X(Math.SQRT2),g.Y(.5)]],teal,3.2);g.plot(x=>1/x/x,Math.SQRT2,2.08,teal,3.2);
  for(const [x,y,t] of[[.69671,1,'0.697'],[.9853,.5,'0.985'],[1.4142,.5,'1.414']]){k.dot(g.X(x),g.Y(y),4,rust);k.guide(`M${g.X(x)} ${g.Y(y)}V${g.Y(0)}`);k.text(g.X(x),g.Y(0)+18,t,rust);}
  k.text(38,g.Y(1)+5,'1',ink,'end');k.text(38,g.Y(.5)+5,'0.5',ink,'end');k.text(g.X(1.2),g.Y(.5)-9,'平台',teal);k.text(g.X(1.8),g.Y(.45),'1/λ²',teal);k.text(g.X(.64),g.Y(.62),'0.485/λ²',teal,'end');k.text(g.X(1.34),g.Y(.86),'無殘餘應力',grey,'start');
 })],
'past-steel-structures-113-2':[
 fig('扣掉開槽','淨斷面積','開槽端的圓管斷面',216,'十字板插進圓管，管壁在四個位置被切開。每個槽末端的圓孔寬 22 mm，管壁厚 10 mm，所以要扣四塊。單位 mm。',k=>{
  const cx=132,cy=108,R=84,r=76;k.ring(cx,cy,R,steel,ink,2);k.ring(cx,cy,r,'#fff',ink,2);for(const [x,y,w,h] of[[cx-104,cy-6,208,12],[cx-6,cy-104,12,208]])k.box(x,y,w,h,'#cfd9df');for(const [x,y,w,h] of[[cx-R-1,cy-7,10,14],[cx+r-1,cy-7,10,14],[cx-7,cy-R-1,14,10],[cx-7,cy+r-1,14,10]])k.box(x,y,w,h,rust,rust);
  k.text(256,50,'紅色要扣掉',rust,'start');k.text(256,82,'每塊 22×10',rust,'start');k.text(256,128,'管徑 273',blue,'start');k.text(256,160,'板厚 20',blue,'start');k.guide(`M${cx+R+4} ${cy-8}L252 80`);
 }),
 fig('銲道總長','銲道總長','縱向銲道的位置',206,'十字板有四片伸出管外，每片兩側各銲一條，共 8 條。每條長度等於管徑 273 mm，合計 218.4 cm。',k=>{
  k.box(24,40,196,124,'#dfe7ec');k.box(80,62,260,80,'#f4f7f8');for(const y of[62,142])k.line([[80,y],[208,y]],rust,6);for(const y of[96,108])k.line([[80,y],[208,y]],rust,5);k.guide('M208 102H226');k.ring(214,102,5);k.across(80,208,30,'273 mm',rust);k.text(280,106,'圓管',ink);k.text(50,106,'十字板',ink);k.force(340,186,300,186,'',grey);k.text(180,190,'這一面看到 4 條，背面還有 4 條',grey);
 })],
'past-steel-structures-113-3':[
 fig('Cb','Cb','兩個側撐點之間的彎矩',214,'側撐只在 A、B 兩端，中間滾支擋不住側移，所以未側撐長度是整整 6 m。彎矩在中間 42、四分點 21、兩端 0，不均勻，Cb 才會大於 1。',k=>{
  const X=m=>40+47*m,y=56;k.beam(X(0),X(6),y,8);k.support(X(0),y+4,'pin');k.support(X(3),y+4,'roller');k.text(X(0),y-14,'×',rust);k.text(X(6),y-14,'×',rust);k.text(X(0)+14,y-14,'A 側撐',rust,'start');k.text(X(6)-14,y-14,'B 側撐',rust,'end');
  const Y=v=>116+1.35*v;k.diag([[0,0],[3,42],[6,0]],X,Y);for(const [m,v,d] of[[1.5,21,-8],[4.5,21,8]]){k.guide(`M${X(m)} ${Y(0)}V${Y(v)}`);k.dot(X(m),Y(v),4,teal);k.text(X(m)+d,Y(v)+18,'21',teal,d<0?'end':'start');}k.mark(X(3),Y(42),'42 tf·m',teal,10,8);k.across(X(0),X(6),206,'');k.text(X(5.4),200,'6 m',blue);
 }),
 fig('6 m 的彎矩','內插位置','強軸彎矩強度與側撐間距',234,'側撐越疏，梁越容易側向扭轉，強度越低。600 cm 落在兩個界限之間，用直線內插。再乘 Cb 後超過塑性彎矩，所以最多取 72.85。',k=>{
  const g=k.axes({x:[0,1400],y:[0,92],xName:'側撐間距 (cm)',yName:'M_n (tf·m)',left:46,right:330}),Mp=72.845,Mr=46.076,a=374.11,b=1159.3;k.line([[g.X(0),g.Y(Mp)],[g.X(a),g.Y(Mp)],[g.X(b),g.Y(Mr)]],grey,2.6);g.plot(x=>Mr*(b/x)**1.35,b,1390,grey,2.6);k.line([[g.X(0),g.Y(Mp)],[g.X(600),g.Y(Mp)]],teal,3.2);
  k.guide(`M${g.X(a)} ${g.Y(Mp)}V${g.Y(0)}`);k.guide(`M${g.X(b)} ${g.Y(Mr)}V${g.Y(0)}`);k.text(g.X(a),g.Y(0)+18,'374',grey);k.text(g.X(b),g.Y(0)+18,'1159',grey);k.line([[g.X(600),g.Y(0)],[g.X(600),g.Y(85.7)]],rust,2,'6 5');k.dot(g.X(600),g.Y(65.144),4,rust);k.dot(g.X(600),g.Y(85.716),4,rust);k.dot(g.X(600),g.Y(Mp),4,teal);
  k.text(g.X(600)+8,g.Y(85.7)+4,'乘 C_b：85.72',rust,'start');k.text(g.X(600)+34,g.Y(67),'取 72.85',teal,'start');k.text(g.X(600),g.Y(0)+18,'600',rust);k.text(g.X(b)+4,g.Y(Mr)-8,'46.08',grey);k.text(g.X(600)-8,g.Y(56),'內插',rust,'end');
 }),
 fig('Sy','Sy','同一根梁，兩種擺法',214,'左邊站著，翼板離中性軸遠，斷面模數大。右邊躺平，材料靠近中性軸，斷面模數只剩約五分之一，所以弱軸擋不住 42 tf·m。',k=>{
  k.H(92,28,75,122,5,4);k.guide('M30 89H156');k.text(92,174,'強軸彎曲',ink);k.text(92,198,'S_x＝2792.5 cm³',teal);const x=206,y=52;k.box(x,y,5,75,steel);k.box(x+117,y,5,75,steel);k.box(x+5,y+35.5,112,4,steel);k.guide('M190 89H346');k.text(267,174,'弱軸彎曲',ink);k.text(267,198,'S_y＝540.3 cm³',rust);k.force(92,2,92,25,'',rust);k.force(267,24,267,84,'',rust);
 })],
'past-steel-structures-113-4':[
 fig('作答方式','作答時的總表','接頭的四個檢查區',232,'梁翼板的拉力和壓力，經過柱面傳到柱內的橫隔板。腹板的螺栓傳剪力。四個區各有不同的銲接方式，也就有不同的壞法。',k=>{
  k.box(70,16,92,200,steel);k.box(80,16,72,200,'#fff');for(const y of[72,152]){k.box(80,y,72,7,'#b9c6ce');k.box(162,y,170,7,steel);k.box(78,y-2,6,11,blue,blue);k.box(148,y-2,6,11,blue,blue);k.poly([[162,y-3],[174,y],[174,y+7],[162,y+9]],rust,rust);}k.box(162,79,170,73,'#f4f7f8');k.box(162,88,26,54,'#d8e3e9');for(let i=0;i<4;i++)k.dot(177,96+i*13,3.4,teal);
  k.text(190,64,'一：翼板工地銲',rust,'start');k.text(62,64,'二',blue,'end');k.text(62,82,'隔板銲',blue,'end');k.text(198,120,'三：剪力板與螺栓',teal,'start');k.text(116,112,'四',ink);k.text(116,132,'交會區',ink);k.text(116,206,'箱柱',grey);k.text(270,182,'H 型梁',grey);
 }),
 fig('作答方式','作答時的總表','下翼板銲道的起裂點',204,'把第一區放大。背襯板留著時，它和柱面之間的縫就像現成的裂縫，受拉時從根部往銲道裡裂。扇形開孔的端點也有應力集中。',k=>{
  k.box(40,16,40,176,steel);k.box(108,96,226,28,steel);k.poly([[80,88],[124,96],[108,124],[80,124]],'#c9b8a8',ink);k.box(80,124,66,14,'#9fb0ba');k.path('M108 16V70Q128 72 134 96H334V16Z',ink,1.8,'#f4f7f8');k.line([[80,138],[80,124],[88,112],[92,102]],rust,3.6);k.line([[134,96],[142,108]],rust,3.6);
  k.text(60,186,'柱面',ink);k.text(230,60,'梁腹板',grey);k.text(260,115,'下翼板',ink);k.text(156,146,'背襯板',ink,'start');k.text(96,166,'根部起裂',rust,'start');k.guide('M92 160L84 132');k.text(148,88,'扇形孔端',rust,'start');
 })]
};
