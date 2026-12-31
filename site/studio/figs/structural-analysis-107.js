import {fig,ink,teal,rust,blue,grey,pale} from '../step-parts.js?v=0.73.0';

export const FIGURES={
'past-structural-analysis-107-1':[
 fig('剪力牆','剪力牆','單獨變形時的樣子',226,'構架下層移動多、上層移動少；牆剛好相反。連桿逼兩者每層移動一樣多，所以下層由牆拉住構架，上層由構架拉住牆。',k=>{
  const y=z=>190-150*z,W=70;
  for(const [x,f,n,c] of [[60,z=>W*(1.6*z-.6*z*z),'構架',blue],[220,z=>W*(z*z*(6-4*z+z*z)/3),'剪力牆',teal]]){
   k.guide(`M${x} ${y(0)}V${y(1)}`);k.curve(z=>[x+f(z),y(z)],0,1,c,4.5);for(let i=1;i<=8;i++)k.line([[x,y(i/8)],[x+f(i/8),y(i/8)]],grey,1.2);k.ground(x-24,x+40,y(0));k.text(x+34,218,n,c);
  }
  k.text(136,150,'下層移動多',blue,'start');k.text(136,80,'上層移動多',teal,'start');
 }),
 fig('示例數值','各層整理','每層水平力的分配',262,'虛線是外力 F。同一層的兩個點加起來一定等於 F：牆在底層最大、到頂層變成負的，構架左右相反。',k=>{
  const w=[3.23,1.46,.68,.34,.23,.28,.52,-.88],f=[-2.23,-.46,.32,.66,.77,.72,.48,1.88],X=v=>160+48*v,Y=i=>206-24*i;
  k.line([[X(0),Y(-.4)],[X(0),Y(7.5)]],ink,1.6);k.line([[X(1),Y(-.4)],[X(1),Y(7.5)]],rust,2,'6 5');k.line(f.map((v,i)=>[X(v),Y(i)]),blue,3);k.line(w.map((v,i)=>[X(v),Y(i)]),teal,3);
  f.forEach((v,i)=>k.dot(X(v),Y(i),3.5,blue));w.forEach((v,i)=>k.dot(X(v),Y(i),3.5,teal));
  k.text(X(1),20,'F',rust);k.text(X(0),20,'0');k.text(X(3.23)-4,Y(0)-14,'牆 3.23',teal);k.text(X(-2.23)+4,Y(0)-14,'構架 −2.23',blue,'middle');k.text(X(-.88)-8,Y(7)+5,'−0.88',teal,'end');k.text(X(1.88)+8,Y(7)+5,'1.88',blue,'start');
  k.text(28,Y(7)+5,'8 樓',grey);k.text(28,Y(3)+5,'4 樓',grey);k.text(334,Y(0)+22,'1 樓',grey);k.text(180,252,'各層分到的力，單位 F',grey);
 })],
'past-structural-analysis-107-2':[
 fig('三個未知數','左柱 AB（u、θB）','三個自由度',226,'柱和梁都不伸縮，所以 B、C 只能一起左右移動，再各自轉動。水平移動一個、轉角兩個，總共三個未知數。',k=>{
  const A=[84,46],B=[84,122],C=[264,122],D=[264,196];k.frame([A,B,C,D]);k.line([[61,46],[107,46]],ink,2.5);for(let x=66;x<108;x+=8)k.line([[x,46],[x+6,37]],ink,2);k.support(...D,'fixed');
  k.force(174,72,174,117,'P',rust,[188,88]);k.force(272,122,312,122,'uL',blue,[318,112]);k.turn(84,122,true,'θ_B',{r:22,at:[54,152]});k.turn(264,122,true,'θ_C',{r:22,at:[264,92]});k.dot(...B);k.dot(...C);
  k.text(118,60,'A');k.text(60,122,'B');k.text(248,146,'C');k.text(294,200,'D');k.across(84,174,176,'L/2');k.across(174,250,176,'L/2');
 }),
 fig('畫圖','畫圖','彎矩圖',236,'畫在受拉側。兩根柱整根一樣大，都是 PL/24。梁兩端上緣受拉 PL/24，跨中下緣受拉 5PL/24。',k=>{
  const s=250,A=[84,36],B=[84,106],C=[264,106],D=[264,186],e=s/24;
  k.along(A,B,[[0,e],[1,e]]);k.along(B,C,[[0,e],[.5,-5*e],[1,e]]);k.along(C,D,[[0,e],[1,e]]);k.frame([A,B,C,D]);
  k.line([[61,36],[107,36]],ink,2.5);k.support(...D,'fixed');k.text(102,66,'PL/24',teal,'start');k.text(282,150,'PL/24',teal,'start');k.text(174,180,'5PL/24',teal);k.text(300,98,'PL/24',teal);
  k.text(50,42,'A');k.text(66,112,'B');k.text(252,126,'C',ink,'end');k.text(296,194,'D');
 })],
'past-structural-analysis-107-3':[
 fig('AB 段','AB 段','兩條索和 100 kN',216,'D 往下壓，梁左邊會想翹起來。索把它往下拉：AE 出 X，BF 出 Y。索只能受拉，算出負的就代表索鬆掉。',k=>{
  const X=m=>42+18*m,y=74;k.beam(X(0),X(15),y);k.frame([[X(10),y],[X(10),166]]);k.support(X(10),166,'fixed');
  k.line([[X(0),y],[X(0),166]],grey,2,'6 5');k.line([[X(5),y],[X(5),166]],grey,2,'6 5');k.ground(X(0)-18,X(0)+18,166);k.ground(X(5)-18,X(5)+18,166);
  k.force(X(0),80,X(0),122,'X',blue,[X(0)+14,112]);k.force(X(5),80,X(5),122,'Y',blue,[X(5)+14,112]);k.force(X(15),28,X(15),68,'100 kN',rust,[X(15)-10,28,'end']);
  k.text(X(0),60,'A');k.text(X(5),60,'B');k.text(X(10),60,'C');k.text(X(15)+4,96,'D');k.text(X(0)+26,170,'E',ink,'start');k.text(X(5)+26,170,'F',ink,'start');k.text(X(10)+30,170,'G',ink,'start');
  k.across(X(0),X(5),206,'5 m');k.across(X(5),X(10),206,'5 m');k.across(X(10),X(15),206,'5 m');
 }),
 fig('確認 AE 真的鬆','檢查 A 點的位移（乘 EI）','AE 鬆掉後的梁',206,'BF 拉緊時，B 只翹起一點。B 左邊沒有彎矩，梁是直線，順著斜下去，A 反而比原來低一點，索 AE 當然是鬆的。形狀已放大。',k=>{
  const X=m=>40+26*m,y=106,s=48;k.guide(`M${X(0)} ${y}H${X(10)}`);
  k.curve(u=>[X(10-u),y-s*(.7311*u-.35377*(u*u/2-u**3/30))],0,5,ink,4.5);k.line([[X(5),y-s*.7075],[X(0),y+s*.059]],ink,4.5);
  k.support(X(10),y+3,'pin');k.line([[X(5),y-s*.7075],[X(5),180]],blue,3);k.line([[X(0),y+4],[X(0)-7,130],[X(0)+7,154],[X(0),180]],grey,2.4);
  k.dot(X(0),y+s*.059);k.dot(X(5),y-s*.7075);k.ground(X(0)-16,X(0)+18,180);k.ground(X(5)-18,X(5)+18,180);
  k.text(X(0),y-14,'A');k.text(X(5),y-s*.7075-12,'B');k.text(X(10)+8,y-14,'C');k.text(X(0)+18,150,'AE 鬆',grey,'start');k.text(X(5)+10,150,'BF 拉緊',blue,'start');
 }),
 fig('畫圖','畫圖','AD 彎矩圖',206,'全部是上緣受拉，畫在上方，單位 kN·m。C 處的跳動 146.23 就是柱子承受的彎矩。',k=>{
  const X=m=>40+19*m,Y=v=>156-.24*v;k.diag([[0,0],[5,0],[10,353.77],[10,500],[15,0]],X,Y);
  k.text(X(10)-8,Y(353.77)-4,'353.77',teal,'end');k.text(X(10)+10,Y(500)+4,'500',teal,'start');k.text(X(10)+8,Y(410)+38,'差 146.23',rust,'start');k.line([[X(10),Y(353.77)],[X(10),Y(500)]],rust,4);
  ['A','B','C','D'].forEach((t,i)=>k.text(X(5*i),176,t));k.text(X(2.5),148,'0',teal);
 })],
'past-structural-analysis-107-4':[
 fig('B 轉角','B 點轉角乘 EI','C 放 1 kN 時的左半邊',226,'1 kN 讓 B 點往順時針方向轉。三根桿一起抵抗：BA 0.6、BF 0.8、BD 0.2，固定端矩 1.25 除以總和就是轉角。',k=>{
  const X=m=>40+26*m,y=92,F=[X(2),y+84];k.beam(X(0),X(11),y);k.line([[X(5),y],F],ink,5);k.support(X(0),y+3,'roller');k.line([[F[0]-20,F[1]+12],[F[0]+18,F[1]-15]].map(([a,b])=>[a,b]).map(([a,b],i)=>i?[F[0]+20,F[1]+14]:[F[0]-20,F[1]-14]),ink,2.6);
  k.force(X(10),42,X(10),y-5,'1 kN',rust,[X(10)+8,46,'start']);k.turn(X(5),y,true,'轉角 0.78',{r:22,at:[X(5),54]});k.dot(X(5),y);
  k.text(X(0)-4,78,'A');k.text(X(5)+30,84,'B');k.text(X(10)+14,82,'C');k.text(F[0]+34,F[1]+18,'F');k.text(X(1.7),116,'0.6',blue);k.text(X(3.9)+10,150,'0.8',blue,'start');k.text(X(8),116,'0.2',blue);
  k.across(X(0),X(5),216,'5 m');k.across(X(5),X(10),216,'5 m');
 }),
 fig('形狀','形狀','C 點向下位移影響線',206,'向下是正，畫在下方。力走在外跨時 C 會往上一點點；走到 C 正上方時最大。數值單位 mm/kN（0.0089518 m＝8.95 mm）。',k=>{
  const X=m=>40+14*m,s=11,y=70,L=x=>.78125*(x**3/25-x)/2/.8,M=u=>(.78125*u+1.09375*u*u/2-u**3/12)/.8;
  k.line([[X(0),y],[X(20),y]],ink,1.6);k.curve(x=>[X(x),y+s*L(x)],0,5,teal);k.curve(x=>[X(20-x),y+s*L(x)],0,5,teal);k.curve(u=>[X(5+u),y+s*M(u)],0,5,teal);k.curve(u=>[X(15-u),y+s*M(u)],0,5,teal);
  k.dot(X(2.8868),y+s*L(2.8868));k.dot(X(17.1132),y+s*L(2.8868));k.dot(X(10),y+s*M(5));
  k.text(X(2.9),y-18,'−0.94',teal);k.text(X(17.1),y-18,'−0.94',teal);k.text(X(10),y+s*M(5)+20,'8.95',teal);
  ['A','B','C','D','E'].forEach((t,i)=>k.text(X(5*i),i===2?y-8:y+(i%4?-8:18),t));k.across(X(0),X(2.8868),130,'2.89 m');k.across(X(17.1132),X(20),130,'2.89 m');
 })]
};
