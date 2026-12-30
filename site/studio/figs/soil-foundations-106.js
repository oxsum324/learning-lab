import {fig,ink,teal,rust,blue,grey,pale,steel,sand} from '../step-parts.js?v=0.70.0';

export const FIGURES={
'past-soil-foundations-106-1':[
 fig('含水量','第二步','夯實曲線的乾側和濕側',206,'最高點左邊是乾側，土比較強、比較透水。右邊是濕側，黏土比較軟，裂了能自己癒合。改良型用力較大，曲線往左上移。',k=>{
  const {X,Y,plot}=k.axes({x:[0,10],y:[0,10],left:46,right:336,top:26,bottom:158,xName:'含水量',yName:'乾單位重'}),f=(x,a,b,w)=>b-(x-a)**2*w;k.poly([[X(1.4),Y(0)],[X(5.6),Y(0)],[X(5.6),Y(9.6)],[X(1.4),Y(9.6)]],'#fbf3e4');k.poly([[X(5.6),Y(0)],[X(9.6),Y(0)],[X(9.6),Y(9.6)],[X(5.6),Y(9.6)]],'#e6eef8');plot(x=>f(x,5.6,5.8,.3),1.8,9.2);plot(x=>f(x,4.2,8.4,.4),1.4,7.6,rust);k.dot(X(5.6),Y(5.8),5,teal);k.dot(X(4.2),Y(8.4));k.guide(`M${X(5.6)} ${Y(0)}V${Y(5.8)}`);k.text(X(3.3),Y(1),'乾側');k.text(X(7.8),Y(1),'濕側',blue);k.text(X(8.8),Y(4.4),'標準型',teal);k.text(X(6.6),Y(7.9),'改良型',rust,'start');
 }),
 fig('答案','答案表','七種工程放在哪一格',206,'先看要不要很強，決定用力大小。再看要不要擋水，決定乾側或濕側。只有壩心要放濕側。',k=>{
  const x=[72,214],y=[36,108],t=[[['整地、道路','跑道、壩殼'],['']],[['牆背、濾砂'],['壩心']]];['乾側','濕側'].forEach((n,i)=>k.text(x[i]+66,28,n,grey));['改良型','標準型'].forEach((n,j)=>k.text(62,y[j]+38,n,grey,'end'));for(let j=0;j<2;j++)for(let i=0;i<2;i++){k.box(x[i],y[j],132,64,t[j][i][0]?(i?'#dce8f6':pale):'#fff',t[j][i][0]?(i?blue:teal):grey);t[j][i].forEach((s,n)=>s&&k.text(x[i]+66,y[j]+(t[j][i].length>1?28+22*n:38),s,i?blue:ink));}k.text(280,72,'沒有工程用',grey);k.text(214,196,'上排重強度，下排怕壓過頭',grey);
 })],
'past-soil-foundations-106-2':[
 fig('最高點','最大乾土單位重','夯實曲線',206,'把五個試體的點連起來，最高的地方是 18.6。對應的含水量 12%，就是最佳含水量。',k=>{
  const {X,Y}=k.axes({x:[7,19],y:[16.9,19],left:52,right:336,top:26,bottom:158,xName:'含水量（%）',yName:'乾單位重（kN/m³）'}),P=[[8,17.2],[10,18.2],[12,18.6],[16,18.3],[18,17.3]];k.line(P.map(([a,b])=>[X(a),Y(b)]),teal,3);P.forEach(([a,b],i)=>{k.dot(X(a),Y(b),4.5,i===2?rust:teal);k.text(X(a),176,String(a),i===2?rust:ink);});k.guide(`M${X(12)} ${Y(16.9)}V${Y(18.6)}`);k.text(X(12),Y(18.6)-10,'18.6',rust);k.text(X(8)+8,Y(17.2)+6,'17.2',ink,'start');k.text(X(10)-6,Y(18.2)-6,'18.2',ink,'end');k.text(X(16)+6,Y(18.3)-6,'18.3',ink,'start');k.text(X(18)-10,Y(17.3)+6,'17.3',ink,'end');
 }),
 fig('取比較高的','結論','CBR 至少 10 需要的密度',206,'同樣是 CBR 10，乾側要壓到 98.6%，濕側只要 97.0%。工地兩邊都可能遇到，所以取比較高的 98.6%。',k=>{
  const {X,Y}=k.axes({x:[91,101],y:[3,13],left:46,right:336,top:26,bottom:158,xName:'乾單位重／最大值（%）',yName:'CBR'}),p=g=>g/18.6*100,L=(P,c)=>k.line(P.map(([g,b])=>[X(p(g)),Y(b)]),c,3);L([[17.2,4],[18.2,9],[18.6,12]],teal);L([[18.6,12],[18.3,11],[17.3,7]],blue);for(const [g,b] of [[17.2,4],[18.2,9],[18.6,12],[18.3,11],[17.3,7]])k.dot(X(p(g)),Y(b),4,ink);k.guide(`M${X(91)} ${Y(10)}H${X(100.6)}`);k.text(X(91)-6,Y(10)+5,'10',ink,'end');for(const [v,t,c] of [[98.565,'98.6',rust],[97.043,'97.0',blue]]){k.guide(`M${X(v)} ${Y(3)}V${Y(10)}`);k.dot(X(v),Y(10),5,c);}k.text(X(98.565)+8,176,'98.6',rust,'start');k.text(X(97.043)+4,176,'97.0',blue,'end');k.text(X(95),Y(5.4),'乾側',teal,'start');k.text(X(93.6),Y(8.6),'濕側',blue);
 })],
'past-soil-foundations-106-3':[
 fig('小板對應的壓力','平鈑對應的壓力','平板載重試驗的曲線',226,'從圖上讀三個點。壓力 111.35 時，小板沉 0.8 cm。沉 1.3225 cm 時，壓力約 150。沉 2.54 cm 時約 220，當作極限。',k=>{
  const X=p=>56+1*p,Y=d=>40+40*d,P=[[0,0],[50,.28],[111.35,.8],[150,1.3225],[190,1.98],[220,2.54],[240,3.2],[250,4]];k.line([[56,40],[330,40]],ink,2);k.line([[56,40],[56,206]],ink,2);k.path(P.map(([p,d],i)=>`${i?'L':'M'}${X(p)} ${Y(d)}`).join(''),teal,3.2);for(const [p,d,a,b,c] of [[111.35,.8,'111.35','0.8',blue],[150,1.3225,'150','1.3225',teal],[220,2.54,'220','2.54',rust]]){k.guide(`M${X(p)} 40V${Y(d)}`);k.guide(`M56 ${Y(d)}H${X(p)}`);k.dot(X(p),Y(d),4.5,c);k.text(X(p),32,a,c);k.text(50,Y(d)+5,b,c,'end');}k.text(334,60,'壓力 kPa',grey,'end');k.text(64,202,'沉陷 cm',grey,'start');
 }),
 fig('取小的','表 3-1','兩種控制方式的容許柱力',146,'承載力控制只能放 2969.4 kN，沉陷控制可以放到 4000 kN。兩個都要滿足，所以取小的。',k=>{
  k.compare([['承載力',2969.4,'2969.4 kN',rust],['沉陷 1 cm',4000,'4000 kN']],{x:88,y:24,scale:.044,step:44,h:24});
 })],
'past-soil-foundations-106-4':[
 fig('水流的路徑','最高流線的長度','水沿著板樁繞過去',226,'水從外面的水位往下走 13 m，繞過樁尖，再往上走 6 m 到坑底。路越長，水流越慢，坑底越安全。',k=>{
  const Y=m=>18+13*m,w=180;k.box(24,Y(0),w-24,Y(15.4)-Y(0),'#f3ead8');k.box(w,Y(8),150,Y(15.4)-Y(8),'#f3ead8');k.line([[24,Y(0)],[w,Y(0)]],ink,2);k.line([[w,Y(8)],[330,Y(8)]],ink,2);k.line([[w,Y(-.4)],[w,Y(14)]],ink,7);k.line([[24,Y(1)],[w-14,Y(1)]],blue,2,'7 5');k.text(30,Y(1)+18,'外面水位 1 m',blue,'start');k.line([[w-12,Y(1)],[w-12,Y(14.4)],[w+12,Y(14.4)]],blue,3);k.force(w+12,Y(14.4),w+12,Y(8.1),'',blue);k.upright(w-34,Y(1),Y(14),'13 m',-1);k.upright(w+40,Y(8),Y(14),'6 m');k.text(262,Y(8)-8,'坑底 8 m');k.text(w+26,Y(14)+14,'樁尖 14 m',ink,'start');
 }),
 fig('下面的水壓','往上頂的水壓','坑底的土被水往上頂',216,'坑底下面還有 2.32 m 不透水的土，只能往下壓 4.32。砂層的水往上頂 9.32，頂的力大很多，坑底會被頂破。單位 tf/m²。',k=>{
  k.box(60,70,170,46,'#d9cbb0',ink);k.box(60,116,170,62,sand);for(const x of [60,230])k.line([[x,24],[x,150]],ink,6);k.text(145,98,'黏性土');k.upright(258,70,116,'2.32 m');for(const x of [90,145,200])k.force(x,154,x,120,'',blue);for(const x of [110,180])k.force(x,42,x,66,'',teal);k.text(145,36,'土重 4.3152',teal);k.text(145,172,'水壓 9.32',blue);k.text(248,150,'砂層有水壓',blue,'start');k.text(180,204,'往上的力比較大，不安全',rust);
 }),
 fig('滑動圓弧的半徑','圓弧的半徑','坑底隆起的滑動圓弧',236,'外面的土太重，會沿著圓弧擠進坑底。圓心在最低支撐，半徑到樁尖是 10.5 m。坑內這邊的圓弧角是 64.6°。',k=>{
  const Y=m=>14+13*m,w=170,R=13*10.5,c=[w,Y(3.5)],a=64.623;k.box(18,Y(0),w-18,Y(3.5)-Y(0),'#f3ead8');k.line([[18,Y(0)],[w,Y(0)]],ink,2);k.line([[w,Y(8)],[342,Y(8)]],ink,2);k.arc(...c,R,-180,-90+a,rust,3);k.line([[w,Y(0)],[w,Y(14)]],ink,6);k.dot(...c,5,rust);k.line([[w-22,c[1]],[w+90,c[1]]],grey,5);k.text(w+98,c[1]+5,'最低支撐',grey,'start');k.guide(`M${c[0]} ${c[1]}L${c[0]+R*Math.sin(a*Math.PI/180)} ${c[1]+R*Math.cos(a*Math.PI/180)}`);k.arc(...c,34,-90,-90+a,blue);k.text(w+34,c[1]+46,'64.6°',blue,'start');k.guide(`M${c[0]-R} ${c[1]}H${c[0]}`);k.across(c[0]-R,c[0],Y(3.5)-10,'10.5 m');k.text(w+134,Y(8)-6,'坑底');k.force(w-60,Y(6),w-60,Y(9.5),'',teal);k.text(w-68,Y(8),'土重',teal,'end');k.force(w+60,Y(12.6),w+60,Y(9.2),'',teal);
 })]
};
