import {fig,ink,teal,rust,blue,grey,pale,steel} from '../step-parts.js?v=0.72.0';

export const FIGURES={
'past-reinforced-concrete-109-1':[
 fig('有效翼寬','翼寬上限一','翼板能算多寬',196,'梁距雖然有 400 cm，但離腹板太遠的版幫不上忙。三個上限取最小，是跨長的四分之一，125 cm。',k=>{
  const s=.7,x=180,X=c=>x+s*c;k.poly([[X(-225),46],[X(225),46],[X(225),60],[X(25),60],[X(25),130],[X(-25),130],[X(-25),60],[X(-225),60]],'#eef2f4',ink,2);k.poly([[X(-62.5),46],[X(62.5),46],[X(62.5),60],[X(25),60],[X(25),130],[X(-25),130],[X(-25),60],[X(-62.5),60]],pale,teal,2.4);k.bars(X(-18),X(18),120,4);
  k.across(X(-62.5),X(62.5),32,'125');k.across(X(-105),X(105),152,'210');k.across(X(-200),X(200),182,'400，梁中心距');k.guide(`M${X(-105)} 62V154`);k.guide(`M${X(105)} 62V154`);k.text(X(150),106,'單位 cm',grey);
 }),
 fig('壓力塊深 a','壓力塊深度','壓力塊超出翼板',246,'翼板只有 10 cm 厚，壓力塊要 12.72 cm，已經進到腹板。把壓力分成兩側翼板和中間腹板兩塊來算。',k=>{
  const s=2.7,x=116,t=44,Y=d=>t+s*d,w=1.6,X=c=>x+w*c;k.poly([[X(-62.5),Y(0)],[X(62.5),Y(0)],[X(62.5),Y(10)],[X(25),Y(10)],[X(25),Y(70)],[X(-25),Y(70)],[X(-25),Y(10)],[X(-62.5),Y(10)]],'#eef2f4',ink,2);k.box(X(-62.5),Y(0),37.5*w,10*s,'#f3c9b8',rust);k.box(X(25),Y(0),37.5*w,10*s,'#f3c9b8',rust);k.box(X(-25),Y(0),50*w,12.725*s,pale,teal);k.bars(X(-18),X(18),Y(64),5);
  k.guide(`M${X(25)} ${Y(12.725)}H244`);k.upright(236,Y(0),Y(12.725),'a＝12.72');k.text(X(-44),Y(6),'133.9',rust);k.text(X(44),Y(6),'');k.text(X(0),Y(8),'113.6',teal);k.across(X(-62.5),X(62.5),30,'125');k.text(250,Y(30),'兩側翼板',rust,'start');k.text(250,Y(38),'共 133.9 tf',rust,'start');k.text(250,Y(48),'中間腹板',teal,'start');k.text(250,Y(56),'113.6 tf',teal,'start');
 })],
'past-reinforced-concrete-109-2':[
 fig('三個條件','條件二','載重作用在梁底附近',216,'載重放在梁頂時，支承附近的載重會斜斜壓進支承。這題載重放在下面的翼板，會把梁底往下拉，沒有這條捷徑，所以要用支承面的剪力。',k=>{
  k.box(24,40,140,84,'#f4f7f8',ink);k.box(24,100,140,24,steel,ink);k.box(24,124,28,30,'#c7d3d9',ink);k.load(56,164,98,'',{h:18});k.line([[52,124],[96,42]],rust,2.8,'6 5');k.text(120,56,'斜裂縫',rust);k.text(96,178,'立面');k.text(118,150,'15 tf/m',rust);
  k.poly([[244,30],[284,30],[284,100],[334,100],[334,130],[194,130],[194,100],[244,100]],steel,ink);k.force(214,66,214,98,'',rust);k.force(314,66,314,98,'',rust);k.force(254,104,254,56,'',blue);k.force(274,104,274,56,'',blue);k.text(264,178,'斷面');k.text(264,156,'要靠箍筋往上吊',blue);
 }),
 fig('設計剪力','支承面的設計剪力','用支承面還是 d 處的剪力',206,'支承面剪力 60 tf。如果可以用離支承 64 cm 處的剪力，只有 50.4 tf。本題不符合條件，要用 60。',k=>{
  const X=m=>58+66*m,y=150,s=1.7;k.poly([[X(0),y],[X(0),y-60*s],[X(4),y]],pale,teal);k.line([[X(0),y],[X(4.2),y]],ink,2);k.line([[X(.64),y],[X(.64),y-50.4*s]],blue,2.4,'5 4');k.dot(X(0),y-60*s);k.dot(X(.64),y-50.4*s,5,blue);k.text(X(0)+10,y-60*s-4,'60 tf',rust,'start');k.text(X(.64)+10,y-50.4*s-2,'50.4 tf',blue,'start');k.across(X(0),X(.64),176,'64 cm');k.text(X(4),y+20,'跨中');k.text(X(0)-8,y+5,'支承',ink,'end');
 })],
'past-reinforced-concrete-109-3':[
 fig('臨界周長','臨界周長','沖切面和承受的範圍',246,'柱子承受 8 m×9 m 範圍的載重，扣掉沖切框裡面那一塊，就是沖切剪力。沖切框每邊 135 cm，四邊共 540 cm。',k=>{
  const s=20,cx=180,cy=112;k.poly([[cx-80,cy-90],[cx+80,cy-90],[cx+80,cy+90],[cx-80,cy+90]],'#eef2f4',ink,2);const q=(h,f,c,w)=>k.poly([[cx-h*s,cy-h*s],[cx+h*s,cy-h*s],[cx+h*s,cy+h*s],[cx-h*s,cy+h*s]],f,c,w);q(.94,'#f8e3da',rust,2.6);q(.62,'#c7d3d9',ink,2);k.across(cx-80,cx+80,226,'8 m');k.upright(76,cy-90,cy+90,'9 m',-1);
  k.text(284,84,'沖切框',rust,'start');k.text(284,104,'135 cm',rust,'start');k.guide(`M${cx+19} ${cy-10}L280 88`);k.text(284,142,'柱 100 cm',ink,'start');k.guide(`M${cx+12} ${cy+6}L280 138`);k.text(cx,cy+58,'4.6 tf/m²',blue);
 }),
 fig('一圈箍筋面積','一圈箍筋的面積','十字配置的箍筋',236,'四個方向各放一排雙肢箍筋。離柱同樣遠的那一圈共有 8 肢，每肢 1.267 cm²，合起來 10.136 cm²。',k=>{
  const cx=150,cy=112;k.box(cx-24,cy-24,48,48,'#c7d3d9',ink);for(const a of [0,1,2,3])for(const q of [-12,12]){const R=(u,v)=>a===0?[cx+u,cy+v]:a===1?[cx-u,cy+v]:a===2?[cx+v,cy+u]:[cx+v,cy-u];k.line([R(24,q),R(92,q)],grey,1.4);for(let i=0;i<6;i++){const p=R(33+11*i,q);k.dot(p[0],p[1],i?2.8:4.6,i?blue:rust);}}
  k.poly([[cx-33,cy-33],[cx+33,cy-33],[cx+33,cy+33],[cx-33,cy+33]],'none',rust,1.6);k.text(262,70,'紅點是一圈',rust,'start');k.text(262,92,'共 8 肢',rust,'start');k.text(262,140,'10.136 cm²',teal,'start');k.text(cx,226,'俯視圖',grey);
 })],
'past-reinforced-concrete-109-4':[
 fig('跨中矩','D、E 點彎矩','鋼腱形狀對準彎矩圖',246,'鋼腱的偏心和載重彎矩成同樣比例：B 點 45 對 35 cm，跨中 22.5 對 17.5 cm。預力就能把載重彎矩完全抵消。',k=>{
  const X=m=>40+9.4*m,f=m=>{const x=m<15?m:30-m;return 1.6*(7.5*x*2/2-x*x/2)-45*x/15;},P=Array.from({length:61},(_,i)=>[i/2,f(i/2)]);k.diag(P,X,v=>74-.95*v,{});k.text(X(15),134,'−45',rust);k.text(X(6),42,'22.5',teal);k.text(X(24),42,'22.5',teal);k.text(X(15),30,'載重彎矩 tf·m',grey);
  k.box(X(0),160,282,56,'#eef2f4',ink);k.guide(`M${X(0)} 188H${X(30)}`);k.curve(u=>[X(30*u),188+.75*f(30*u)*35/45*.8],0,1,blue,3);k.text(X(15),158,'');k.text(X(15)+22,178,'35',blue,'start');k.text(X(7.5),211,'17.5',blue);k.text(X(22.5),211,'17.5',blue);k.text(X(0)-8,192,'A',ink,'end');k.text(X(30)+8,192,'C',ink,'start');k.text(X(15),234,'鋼腱偏心 cm，B 在中間',grey);
 }),
 fig('上緣','上緣應力','B 斷面的應力',216,'剛施力時預力比較大，除了抵消載重，還多出一點力矩。鋼腱在 B 點偏上，所以上緣壓得比較多。單位 kgf/cm²。',k=>{
  const t=40,b=156,s=1.1,D=(x,a,c)=>{k.line([[x,t],[x,b]],ink,2);k.poly([[x,t],[x+a*s,t],[x+c*s,b],[x,b]],pale,teal,1.8);};k.box(20,t,44,b-t,'#eef2f4',ink);k.dot(42,t+18,6,blue);D(88,35.714,35.714);D(188,16.667,-16.667);D(274,52.381,19.047);k.text(148,102,'＋',grey);k.text(240,102,'＝',grey);k.text(108,178,'35.71');k.text(190,30,'16.67');k.text(186,178,'−16.67');k.text(302,30,'52.38',rust);k.text(290,178,'19.05',rust);k.text(108,204,'平均',grey);k.text(190,204,'多出的力矩',grey);k.text(296,204,'相加',grey);
 })]
};
