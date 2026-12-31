import {fig,ink,teal,rust,blue,grey,pale,steel,sand} from '../step-parts.js?v=0.72.0';

const U=T=>{let s=0;for(let m=1;m<40;m+=2)s+=8/(m*m*Math.PI**2)*Math.exp(-m*m*Math.PI**2*T/4);return 1-s;};

export const FIGURES={
'past-soil-foundations-107-1':[
 fig('200 天','200 天的時間因數','完成比例和時間因數',206,'試驗說 200 天完成 30%，從這條線讀出時間因數 0.0707。時間因數和天數成正比，其他年份照比例放大。',k=>{
  const {X,Y,plot}=k.axes({x:[0,.62],y:[0,1],left:46,right:336,top:26,bottom:158,xName:'時間因數',yName:'完成幾成'});plot(t=>U(t),.0005,.6,teal,3,'none',200);k.guide(`M${X(0)} ${Y(.3)}H${X(.0707)}`);k.guide(`M${X(.0707)} ${Y(0)}V${Y(.3)}`);k.dot(X(.0707),Y(.3));k.text(X(0)-6,Y(.3)+5,'30%',rust,'end');k.text(X(.0707),176,'0.0707',rust);for(const [t,u,n] of [[.129,.40527,'1 年'],[.258,.57084,'2 年'],[.387,.68803,'3 年'],[.516,.77309,'4 年']]){k.dot(X(t),Y(u),4.5,blue);k.text(X(t)+6,Y(u)+20,n,blue,'start');}
 }),
 fig('第 4 年底','整理成表','四年的沉陷',216,'剛開始沉得快，後來越來越慢。第 4 年底沉 603 mm，離總量 780 mm 還有一段。',k=>{
  const X=t=>46+62*t,y=s=>44+.17*s;k.line([[X(0),44],[X(4.7),44]],grey,2);k.line([[X(0),44],[X(0),190]],grey,2);k.curve(i=>{const t=4.6*i*i;return [X(t),y(780*U(.129002*t+1e-6))];},0,1,teal,3.2,'none',120);k.guide(`M${X(0)} ${y(780)}H${X(4.6)}`);k.text(X(3.4),y(780)+18,'總量 780',grey);k.dot(X(200/365),y(234));k.text(X(200/365)+8,y(234)-2,'200 天 234',rust,'start');for(const [t,s,n] of [[1,316.11,'316'],[2,445.26,'445'],[3,536.66,'537'],[4,603.01,'603']]){k.dot(X(t),y(s),4.5,blue);k.text(X(t)-8,y(s)+17,n,blue,'end');k.text(X(t),36,t+' 年');k.guide(`M${X(t)} 44V${y(s)}`);}k.text(X(0)+8,198,'沉陷（mm）',grey,'start');
 })],
'past-soil-foundations-107-2':[
 fig('有效摩擦角','有效內摩擦角','總應力和有效應力的摩爾圓',226,'兩個圓一樣大，只差孔隙水壓 67。扣掉水壓後，圓往左移，切線變陡，所以有效摩擦角比較大。單位 kPa。',k=>{
  const s=1.28,x0=48,b=168,X=v=>x0+s*v,C=(a,z,c,f)=>k.path(`M${X(a)} ${b}A${s*(z-a)/2} ${s*(z-a)/2} 0 0 1 ${X(z)} ${b}Z`,c,2.6,f);C(100,185,blue,'#dce8f6');C(33,118,teal,pale);k.line([[x0,b],[336,b]],ink,2);k.line([[x0,b],[x0,30]],ink,2);const L=(d,n,c)=>k.line([[x0,b],[x0+n*Math.cos(d*Math.PI/180),b-n*Math.sin(d*Math.PI/180)]],c,2.4);L(34.257,190,teal);L(17.352,286,blue);k.text(212,62,'34.3°',teal,'start');k.text(330,76,'17.4°',blue,'end');for(const [v,c] of [[33,teal],[118,teal],[100,blue],[185,blue]])k.text(X(v)+(v===100?-7:v===118?7:0),b+18,String(v),c);k.force(X(100),206,X(33),206,'',rust);k.text(X(108),211,'扣掉水壓 67',rust,'start');k.text(X(75.5),b-14,'有效',teal);k.text(X(148),b-14,'總應力',blue);
 }),
 fig('破壞面和水平的夾角','夾角','試體裡的破壞面',206,'破壞面和水平的夾角，是 45° 加上有效摩擦角的一半。上下壓得比較用力，試體就沿著這個斜面滑開。',k=>{
  const x=130,w=74,y=34,h=140,a=62.129*Math.PI/180,m=[x+w/2,y+h/2],d=w/2*Math.tan(a);k.box(x,y,w,h,'#eee5d5',ink);k.line([[x,m[1]+d],[x+w,m[1]-d]],rust,3.4);k.guide(`M${x} ${m[1]+d}H${x+w+70}`);k.arc(x,m[1]+d,30,0,62.1,blue);k.text(x+36,m[1]+d-12,'62.1°',blue,'start');k.force(m[0],6,m[0],y-2,'',teal);k.force(m[0],y+h+26,m[0],y+h+2,'',teal);k.text(m[0]+10,20,'大主應力',teal,'start');for(const v of [70,104,138]){k.force(x-38,v,x-3,v,'',blue);k.force(x+w+38,v,x+w+3,v,'',blue);}k.text(x-46,109,'小主應力',blue,'end');k.text(x+w+46,109,'破壞面',rust,'start');
 })],
'past-soil-foundations-107-3':[
 fig('每一階降多少','每一格損失的水頭','水頭一階一階往下降',226,'上下游差 6.3 m，分成 9 階，每過一階就少 0.7 m。a 到 e 在哪一階，就知道那裡還剩多少水頭。',k=>{
  const {X,Y}=k.axes({x:[0,9.6],y:[0,7],left:46,right:336,top:26,bottom:176,xName:'走過幾階',yName:'剩下的水頭（m）'});k.line([[X(0),Y(6.3)],[X(9),Y(0)]],teal,3);for(let i=1;i<10;i++)k.dot(X(i),Y(6.3-.7*i),3,teal);k.text(X(0)-6,Y(6.3)+5,'6.3',ink,'end');[['a',4.5],['b',5],['c',6],['d',7],['e',8]].forEach(([n,i])=>{k.dot(X(i),Y(6.3-.7*i));k.text(X(i)+9,Y(6.3-.7*i)-5,n,rust,'start');});k.guide(`M${X(1)} ${Y(5.6)}H${X(2)}V${Y(4.9)}`);k.text(X(2)+8,Y(5.25)+2,'每階 0.7 m',blue,'start');k.text(X(9),194,'9');
 }),
 fig('數法不同會有差異','方向','壩底受到的上揚水壓',226,'水壓往上頂，靠上游的 a 最大，越往下游越小。壩底本來就在下游水面下 1.6 m，所以 e 也不會是零。單位 kPa。',k=>{
  const X=m=>40+5.6*m,b=92,P=[['a',2.6,46.598,'46.6'],['b',11.3,43.164,'43.2'],['c',23.7,36.297,'36.3'],['d',36.6,29.43,'29.4'],['e',45.9,22.563,'22.6']],s=1.6;k.poly([[X(0),b],[X(0),46],[X(5),32],[X(18),44],[X(34),70],[X(50),76],[X(50),b]],steel,ink,2.4);k.text(X(13),74,'壩');k.box(X(0)-26,58,26,20,'#cfe3f5');k.line([[X(0)-28,58],[X(0),58]],blue,2);k.poly([[X(2.6),b],...P.map(p=>[X(p[1]),b+p[2]*s]),[X(45.9),b]],'#dce8f6',blue,1.8);for(const [n,m,v,t] of P){k.force(X(m),b+v*s,X(m),b+3,'',blue);k.text(X(m),b+v*s+18,t,blue);k.text(X(m)+(n==='a'?10:8),b+20,n,rust,'start');}k.text(180,212,'箭頭向上，是頂壩的方向',grey);
 })],
'past-soil-foundations-107-4':[
 fig('踵上的土','踵上方的土','五塊重量各在哪裡',236,'牆踵上面的土最重，有 467 kN。它離牆趾也遠，是防止牆傾倒的主力。單位 kN/m。',k=>{
  const X=m=>96+36*m,Y=m=>204-18.6*m,t=.96;k.poly([[X(2.1),Y(t)],[X(5.6),Y(t)],[X(5.6),Y(t+7.5)],[X(2.1),Y(t+7.5)]],sand);k.poly([[X(2.1),Y(t+7.5)],[X(5.6),Y(t+7.5)],[X(5.6),Y(t+7.5+3.5*Math.tan(12*Math.PI/180))]],'#eadbb8',ink,1.6);k.box(X(0),Y(t),36*5.6,18.6*t,steel,ink);k.poly([[X(1.5),Y(t)],[X(2.1),Y(t)],[X(2.1),Y(t+7.5)],[X(1.7),Y(t+7.5)]],steel,ink);
  k.text(X(3.85),Y(4.6),'467.25',teal);k.text(X(5.6)+8,Y(t+7.5)-4,'23.174',teal,'start');k.text(X(2.8),Y(t/2)+5,'126.60',ink);k.text(X(1.5)-8,Y(5.2),'牆身等厚 70.65',ink,'end');k.text(X(1.5)-8,Y(3.2),'三角形 17.663',ink,'end');k.across(X(0),X(5.6),226,'5.6 m');k.text(X(0)-8,Y(t/2)+5,'牆趾',rust,'end');
 }),
 fig('傾倒力矩','傾覆力矩','土推牆的力',236,'坡面斜 12°，推力也斜 12°，作用在受壓高度的三分之一處。水平分力讓牆傾倒，垂直分力反而幫忙壓住。',k=>{
  const X=m=>60+34*m,Y=m=>206-18*m,t=.96,h=9.2039;k.box(X(0),Y(t),34*5.6,18*t,steel,ink);k.poly([[X(1.5),Y(t)],[X(2.1),Y(t)],[X(2.1),Y(t+7.5)],[X(1.7),Y(t+7.5)]],steel,ink);k.line([[X(2.1),Y(t+7.5)],[X(5.6),Y(h)]],ink,2);k.guide(`M${X(5.6)} ${Y(0)}V${Y(h)}`);const y=Y(h/3),a=12*Math.PI/180;k.force(X(5.6)+72*Math.cos(a),y-72*Math.sin(a),X(5.6)+2,y,'',rust);k.text(X(5.6)+76,y-24,'246.93',rust,'end');k.guide(`M${X(5.6)} ${y}H350`);k.text(X(5.6)+76,y-3,'12°',blue,'start');k.upright(X(5.6)+16,y,Y(0),'三分之一');k.upright(X(5.6)-10,Y(h),Y(0),'受壓 9.204 m',-1);k.dot(X(0),Y(0),5);k.text(X(0)-8,Y(0)+4,'牆趾',rust,'end');
 })]
};
