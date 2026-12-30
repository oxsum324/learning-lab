import {fig,ink,teal,rust,blue,grey,pale} from '../step-parts.js?v=0.68.0';

export const FIGURES={
'past-structural-analysis-112-1':[
 fig('E 下移','E 的下沉量','D 沉陷時梁的位置',176,'只有 D 沉下去時梁不會彎，整支繞 B 轉。E 比 D 遠，所以沉得更多。位移已放大。',k=>{
  const X=m=>36+24*m,y=60,s=13,f=m=>y+s*3*(m-2)/8;
  k.guide(`M${X(0)} ${y}H${X(12)}`);k.line([[X(0),f(0)],[X(12),f(12)]],ink,5);k.support(X(2),y+3,'roller');k.dot(X(10),f(10));k.dot(X(12),f(12));
  k.line([[X(10),y],[X(10),f(10)-4]],blue,2.4);k.line([[X(12),y],[X(12),f(12)-4]],rust,2.4);
  k.text(X(10)-6,y+16,'3 mm',blue,'end');k.text(X(12)-4,f(12)+22,'3.75 mm',rust);
  k.text(X(0),y-22,'A');k.text(X(2),y-14,'B');k.text(X(6),y-14,'C');k.text(X(10),y-14,'D');k.text(X(12),y-14,'E');
  k.across(X(2),X(10),156,'8 m');k.across(X(10),X(12),156,'2 m');
 }),
 fig('C 點的力偶','C 點的力偶','P＝1 kN 時的彎矩圖',252,'P 作用在梁上方 4 m，傳到 C 就是一個 4 kN·m 的力偶。梁的彎矩在 C 跳 4，左右各分到 2。',k=>{
  const X=m=>36+24*m,y=112;
  k.beam(X(0),X(12),y);k.frame([[X(6),y],[X(6),48]]);k.support(X(2),y+3,'roller');k.support(X(10),y+3,'pin');
  k.force(X(6)+4,48,X(6)+52,48,'P',rust,[X(6)+62,53]);k.text(X(6)-14,46,'F');k.upright(X(6)-10,48,y-6,'4 m',-1);k.turn(X(6),y,true,'4 kN·m',{r:18,at:[X(6)+26,y-20,'start']});
  k.text(X(0),y-12,'A');k.text(X(2),y-12,'B');k.text(X(6)-14,y+22,'C');k.text(X(10),y-12,'D');k.text(X(12),y-12,'E');
  k.diag([[2,0],[6,-2],[6,2],[10,0]],X,v=>200-16*v);k.text(X(6)-10,200+48,'−2',teal,'end');k.text(X(6)+10,200-32,'2',teal,'start');
  k.text(X(0),206,'彎矩',grey,'start');
 })],
'past-structural-analysis-112-2':[
 fig('AC 桿','AC，由 C 點垂直平衡','切斷 BD 後的桿力',214,'先把 BD 切斷，剩下的是靜定桁架，可以逐點平衡求出。正號受拉、負號受壓，單位 kN。',k=>{
  const X=m=>40+34*m,Y=m=>170-28*m,A=[X(0),Y(4)],B=[X(8),Y(4)],C=[X(5),Y(0)],D=[X(3),Y(0)];
  k.frame([A,B],[B,C],[C,D],[D,A],[A,C]);k.line([B,[X(5.9),Y(2.32)]],grey,3,'5 5');k.line([[X(5.1),Y(1.68)],D],grey,3,'5 5');
  k.dot(...A);k.dot(...B);k.dot(...C);k.dot(...D);
  k.text(X(4),Y(4)-9,'22.5',blue);k.text(X(1.5)-8,Y(2)+18,'−100',rust,'end');k.text(X(4),Y(0)+20,'−60',rust);k.text(X(6.4)+10,Y(1.6)+12,'−37.5',rust,'start');k.text(X(2.1),Y(2.7)-2,'48.02',blue,'start');
  k.text(A[0]-14,A[1]-4,'A');k.text(B[0]+14,B[1]-4,'B');k.text(C[0]+14,C[1]+16,'C');k.text(D[0]-14,D[1]+6,'D');
  k.force(B[0],B[1]+6,B[0],B[1]+44,'30',rust,[B[0]+14,B[1]+30]);k.force(D[0],206,D[0],176,'80',blue,[D[0]-20,204]);
 }),
 fig('AC 與 BD','AC 與 BD','在切口加一對單位力',190,'在 BD 的切口加一對 1 的拉力，其他桿會出現圖上的力。真正的桿力＝切斷時的桿力＋X×這張圖的數字。',k=>{
  const X=m=>40+34*m,Y=m=>160-28*m,A=[X(0),Y(4)],B=[X(8),Y(4)],C=[X(5),Y(0)],D=[X(3),Y(0)];
  k.frame([A,B],[B,C],[C,D],[D,A],[A,C]);k.line([B,D],teal,4);
  k.dot(...A);k.dot(...B);k.dot(...C);k.dot(...D);
  k.text(X(4),Y(4)-9,'−0.312',rust);k.text(X(1.5)-8,Y(2)+14,'−0.781',rust,'end');k.text(X(4),Y(0)+20,'−1.249',rust);k.text(X(6.7)+10,Y(2)+12,'−0.781',rust,'start');k.text(X(1.9),Y(2.75)-3,'1',blue,'start');k.text(X(5.9),Y(2.75)-3,'1',teal,'end');
  k.text(A[0]-14,A[1]-4,'A');k.text(B[0]+14,B[1]-4,'B');k.text(C[0]+14,C[1]+16,'C');k.text(D[0]-14,D[1]+16,'D');
 })],
'past-structural-analysis-112-3':[
 fig('修正 A 端','修正 A 端為鉸','A 端由固定改成鉸接',232,'先把兩端都當固定，各有 60。實際上 A 是鉸，要把 A 的 60 放掉，它的一半傳到 B，B 就變成 90。單位 kN·m。',k=>{
  const col=(x,pin)=>{k.frame([[x,52],[x,182]]);k.push(x,60,176,'',{dir:-1});k.support(x,182,pin?'pin':'fixed');k.line([[x-22,50],[x+22,50]],ink,3);
   k.turn(x,62,false,'',{r:20,color:teal});k.text(x-28,70,pin?'90':'60',teal,'end');if(!pin){k.turn(x,172,true,'',{r:20,color:teal,from:120,to:350});k.text(x-28,168,'60',teal,'end');}
   k.text(x-16,40,'B');k.text(x-26,200,'A');};
  col(82,false);col(262,true);k.text(148,122,'20 kN/m',rust);k.force(172,146,206,146,'',grey);
  k.text(90,224,'兩端固定',grey);k.text(270,224,'A 是鉸',grey);
 }),
 fig('Ax','A 的水平反力','AB 柱的自由體圖',222,'把 AB 柱拿出來，對 B 取力矩：均布力的力矩加上端矩，除以 6 m 就是 A 的水平反力。剩下的水平力由 B 上方的梁送到 D。',k=>{
  const x=170;k.frame([[x,48],[x,190]]);k.push(x,56,184,'20 kN/m',{dir:-1});k.dot(x,48);k.dot(x,190);
  k.force(x-62,190,x-6,190,'48.561 kN',blue,[x-68,195,'end']);k.force(x-62,48,x-6,48,'71.439 kN',blue,[x-68,53,'end']);k.turn(x,48,false,'68.636 kN·m',{r:18,at:[x+26,34,'start']});
  k.text(x+14,206,'A');k.text(x-16,68,'B');k.upright(308,48,190,'6 m');
 }),
 fig('Cy','C 的垂直反力','梁的垂直力',186,'整個架子上下平衡：往上的 50 和 0.68，等於往下的 41.70 和 C 的 8.98。C 要往下拉住梁。單位 kN。',k=>{
  const X=m=>50+33*m,y=92;k.beam(X(0),X(8),y);
  k.force(X(2),146,X(2),y+5,'50',rust);k.force(X(0),y+5,X(0),146,'41.70',blue,[X(0),164]);k.force(X(4),y+5,X(4),134,'8.98',blue,[X(4),152]);k.force(X(8),136,X(8),y+5,'0.68',blue,[X(8),154]);
  k.text(X(0),y-12,'B');k.text(X(4),y-12,'C');k.text(X(8),y-12,'D');k.across(X(0),X(4),50,'4 m');k.across(X(4),X(8),50,'4 m');k.text(X(0)+14,y+44,'由 A 傳來',grey,'start');
 })],
'past-structural-analysis-112-4':[
 fig('一樓層間位移','一樓層間位移','各層剪力與層間位移',232,'剪力由上往下累加，越下層越大。三層勁度相同，屋頂的 60 mm 就照剪力的比例分給三層。',k=>{
  const y=[196,146,96,46];k.line([[40,y[0]],[40,y[3]]],ink,1.8);
  [[2700,'2700'],[2100,'2100'],[1200,'1200']].forEach(([v,t],i)=>{k.box(40,y[i+1],v/22,50,pale,teal);k.text(40+v/44,y[i]-19,t,teal);});
  k.text(100,218,'層剪力 kN',grey);
  const X=[210,264,306,330];k.guide(`M210 ${y[0]}V${y[3]}`);k.line(X.map((x,i)=>[x,y[i]]),rust,3);X.forEach((x,i)=>k.dot(x,y[i]));
  ['27','21','12'].forEach((t,i)=>{k.guide(`M${X[i]} ${y[i]}V${y[i+1]}`);k.text((X[i]+X[i+1])/2-6,y[i+1]-6,t,rust);});
  k.text(270,218,'位移 mm',grey);
 }),
 fig('連梁傾斜','連梁弦線的傾角','剛塊轉動帶動連梁',204,'兩個剛塊都轉 θ。左塊內側往下 4θ，右塊內側往上 4θ，高低差 8θ 全由中間 0.6 m 的連梁吸收，所以連梁斜得很厲害。',k=>{
  const y=104,d=40,a=22,b=152,c=208,e=338;
  k.guide(`M${a} ${y}H${e}`);k.poly([[a,y],[b,y+d],[b-4,y+d+16],[a-4,y+16]],pale,teal);k.poly([[c,y-d],[e,y],[e-4,y+16],[c-4,y-d+16]],pale,teal);
  k.line([[b,y+d+6],[c,y-d+6]],rust,5);k.dot(b,y+d+6);k.dot(c,y-d+6);
  k.line([[b,y],[b,y+d]],blue,2.2);k.line([[c,y],[c,y-d]],blue,2.2);k.text(b-8,y+16,'4θ',blue,'end');k.text(c+8,y-8,'4θ',blue,'start');
  k.text(a+44,y+8,'θ',teal);k.text(e-42,y+4,'θ',teal);k.text(196,y+34,'連梁',rust,'start');
  k.across(a,b,190,'4 m');k.across(b,c,190,'0.6 m');k.across(c,e,190,'4 m');
 })]
};
