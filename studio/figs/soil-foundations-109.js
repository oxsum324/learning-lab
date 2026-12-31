import {fig,ink,teal,rust,blue,grey,pale,steel,sand} from '../step-parts.js?v=0.73.0';

export const FIGURES={
'past-soil-foundations-109-1':[
 fig('毛細區的砂','毛細區濕砂','三層土和水位',216,'水會沿著細縫往上爬，所以水位上面 0.9 m 的砂也是濕的。這一段的水是被吸上去的，孔隙水壓是負的。',k=>{
  const t=26,s=32,y=[0,2.1,3,4.9].map(d=>t+s*d),L=108,W=140;k.box(L,y[0],W,y[1]-y[0],sand,ink);k.box(L,y[1],W,y[2]-y[1],'#d9cfae',ink);k.box(L,y[2],W,y[3]-y[2],'#cfdde6',ink);k.box(L,y[3],W,10,'#b9c5cb',ink);k.text(L+W/2,y[0]+38,'乾砂 17.331');for(const x of [130,226])k.force(x,y[2]-2,x,y[1]+3,'',blue);k.text(L+W/2,y[1]+20,'濕砂 18.966');k.text(L+W/2,y[2]+36,'黏土 17.655');['A','B','C','D'].forEach((n,i)=>{k.dot(L,y[i],4);k.text(L-10,y[i]+5,n,rust,'end');});k.upright(270,y[0],y[1],'2.1 m');k.upright(270,y[1],y[2],'0.9 m');k.upright(270,y[2],y[3],'1.9 m');k.text(76,y[2]+5,'水位',blue,'end');k.text(180,210,'單位重 kN/m³',grey);
 }),
 fig('三條線','畫圖用的數值','總應力、水壓和有效應力',236,'水壓在 B 下面是負的，所以有效應力在 B 突然跳大。C 是水位，水壓是零，再往下水壓才變正。單位 kPa。',k=>{
  const t=40,s=33,y=[0,2.1,3,4.9].map(d=>t+s*d),q=.92,g=(x,pts,c,n)=>{k.line([[x,t-6],[x,y[3]]],ink,1.8);k.line(pts.map(([v,i])=>[x+q*v,y[i]]),c,3);k.text(x+(n==='水壓'?4:34),26,n,c);};for(let i=0;i<4;i++){k.guide(`M28 ${y[i]}H346`);k.text(16,y[i]+5,'ABCD'[i],rust);}
  g(40,[[0,0],[36.395,1],[53.464,2],[87.009,3]],ink,'總應力');g(170,[[0,0],[0,1],[-4.4145,1],[0,2],[18.639,3]],blue,'水壓');g(230,[[0,0],[36.395,1],[40.81,1],[53.464,2],[68.37,3]],teal,'有效應力');
  k.text(40+q*36.4+6,y[1]-6,'36.4',ink,'start');k.text(40+q*53.5+6,y[2]-6,'53.5',ink,'start');k.text(40+q*87+4,y[3]+18,'87.0',ink,'end');k.text(177,y[1]+20,'−4.41',blue,'start');k.text(170+q*18.6,y[3]+18,'18.6',blue);k.text(230+q*36.4+6,y[1]-6,'36.4',teal,'start');k.text(230+q*40.8+8,y[1]+17,'40.8',teal,'start');k.text(230+q*53.5+8,y[2]+17,'53.5',teal,'start');k.text(230+q*68.4,y[3]+18,'68.4',teal);
 })],
'past-soil-foundations-109-2':[
 fig('樁底的被動土壓','畫圖用的數值','板樁兩邊的壓力',256,'左邊是坑內，被動土壓往右撐。右邊是坑外，土壓和水壓都往左推。水壓在坑底最大，到樁尖兩邊相等，降到零。單位 kPa。',k=>{
  const t=24,s=18.6,Y=d=>t+s*d,x=140,a=.62;k.line([[x,Y(0)],[356,Y(0)]],grey,1.8);k.line([[20,Y(4)],[x,Y(4)]],grey,1.8);k.poly([[x-4,Y(4)],[x-4-a*176.4,Y(10)],[x-4,Y(10)]],pale,teal);const A=[[0,0],[3.1237,.5],[15.423,4],[13.167,4],[32.766,10]];k.poly([[x+4,Y(0)],...A.map(([p,d])=>[x+4+1.6*p,Y(d)]),[x+4,Y(10)]],'#f8e3da',rust);const w=246;k.line([[w,Y(0)],[w,Y(10)]],ink,2);k.poly([[w,Y(.5)],[w+1.6*34.3,Y(4)],[w,Y(10)]],'#dce8f6',blue);k.line([[x,Y(0)-6],[x,Y(10)]],ink,7);
  k.text(74,Y(10)+18,'176.4',teal);k.text(74,Y(5.2),'被動土壓',teal);k.text(x+8+1.6*15.4,Y(4)-2,'15.42',rust,'start');k.text(x+38,Y(4)+20,'13.17',rust,'start');k.text(x+4+1.6*32.8,Y(10)+18,'32.77',rust);k.text(x+48,Y(1.6),'主動土壓',rust);k.text(w+1.6*34.3+4,Y(4)+5,'34.3',blue,'start');k.text(w+42,Y(1.6),'淨水壓',blue,'start');k.text(74,Y(4)-8,'坑底');k.text(x,Y(10)+36,'樁尖 O');
 }),
 fig('力矩安全係數','力矩安全係數','推倒和撐住的力矩',146,'水壓的力矩比土壓還大。兩個加起來是推倒的力矩，被動土壓撐不住，所以安全係數小於 1。單位 kN·m/m。',k=>{
  const x=62,s=.19;k.text(x-8,46,'推倒',ink,'end');k.box(x,28,601.13*s,28,'#f8e3da',rust);k.box(x+601.13*s,28,841.78*s,28,'#dce8f6',blue);k.text(x+300*s,47,'土 601.13',rust);k.text(x+(601.13+421)*s,47,'水 841.78',blue);k.text(x-8,98,'撐住',ink,'end');k.box(x,80,1058.4*s,28,pale,teal);k.text(x+529*s,99,'被動 1058.4',teal);k.guide(`M${x+1058.4*s} 20V116`);k.text(x+1058.4*s+8,99,'不夠',rust,'start');
 })],
'past-soil-foundations-109-3':[
 fig('換成體積','孔隙比和體積的關係','同樣的土粒，三種體積',216,'三個狀態的土粒一樣多，差別只在孔隙。所以不用算孔隙比，直接比較體積，現在走了 200 中的 140，就是 70%。',k=>{
  const b=170,s=.21,v=314.81*s;k.ground(40,330,b);for(const [x,V,n,c] of [[62,640,'最鬆',grey],[152,500,'現在',rust],[242,440,'最密',teal]]){k.box(x,b-V*s,60,V*s-v,'#fff',c);k.box(x,b-v,60,v,'#e5d7bd',ink);k.text(x+30,b-v/2+5,'土粒');k.text(x+30,b-V*s-8,String(V),c);k.text(x+30,196,n,c);}k.guide(`M122 ${b-640*s}H322`);k.guide(`M212 ${b-500*s}H240`);k.upright(222,b-640*s,b-500*s,'140');k.upright(316,b-640*s,b-440*s,'200');
 }),
 fig('孔隙體積','孔隙的體積','現在的土分成三部分',206,'乾燥後少了 50 g，就是水的重量，等於 50 mL。水只占孔隙的 27%，所以孔隙有 185.19 mL，剩下的是土粒。',k=>{
  const t=26,h=150,s=h/500,v=314.81*s,w=50*s;k.box(130,t,90,h-v-w,'#fff',ink);k.box(130,t+h-v-w,90,w,'#cfe3f5',blue);k.box(130,t+h-v,90,v,'#e5d7bd',ink);k.text(175,t+(h-v-w)/2+5,'空氣',grey);k.text(175,t+h-v/2+5,'土粒');k.upright(104,t,t+h,'500 mL',-1);k.upright(236,t,t+h-v,'孔隙 185.19');k.text(230,t+h-v/2+5,'314.81 mL',teal,'start');k.guide(`M130 ${t+h-v-w/2}H86`);k.text(82,t+h-v-w/2+5,'水 50',blue,'end');
 })],
'past-soil-foundations-109-4':[
 fig('淨極限承載力','淨極限承載力','地基被壓壞的樣子',206,'壓得太重時，基礎下面的土往下、往兩邊擠，再從旁邊翹起來。黏土靠凝聚力撐住，強度乘 5.14 就是極限。',k=>{
  const c=180,y=70,B=40,r=B*Math.SQRT2;k.line([[20,y],[340,y]],grey,1.8);k.poly([[c-B,y],[c+B,y],[c,y+B]],pale,teal);for(const q of [1,-1]){const e=[c+q*B,y],P=[[c,y+B]];for(let i=0;i<=20;i++){const a=(135-90*i/20)*Math.PI/180;P.push([e[0]+q*r*Math.cos(a),y+r*Math.sin(a)]);}k.poly([e,...P],'#f3ead8',ink);k.poly([e,[e[0]+q*B,y+B],[e[0]+q*2*B,y]],'#e8edf0',ink);k.force(e[0]+q*B,y+28,e[0]+q*(B+10),y-14,'',rust);}k.box(c-B,y-18,2*B,18,steel,ink);k.force(c,14,c,y-20,'',rust);k.text(c+10,26,'牆重',rust,'start');k.text(c,y+20,'往下');k.text(306,48,'翹起來',rust);k.text(54,48,'翹起來',rust);k.text(180,166,'土的不排水強度 50 kPa',teal);k.text(180,188,'淨極限承載力 257 kPa',teal);
 }),
 fig('淨壓力','淨壓力','基礎底下真正增加的壓力',216,'牆重加基礎自重，除以寬度是 108。原來這裡就有 9.4 的土重，挖掉後放上基礎，只多壓了 98.6。單位 kPa。',k=>{
  const y=74,x=56,w=110;k.line([[14,y],[x+w+42,y]],grey,1.8);k.box(x,y,w,40,steel,ink);k.box(x+w/2-10,28,20,y-28,'#dfe5e9',ink);k.force(x+w/2,4,x+w/2,26,'',rust);k.text(x+w/2+16,20,'120 kN/m',rust,'start');k.text(x+w/2,y+25,'自重 15');k.across(x,x+w,196,'1.25 m');for(const i of [0,1,2,3,4])k.force(x+10+22*i,146,x+10+22*i,118,'',teal);k.text(x+w/2,164,'108',teal);
  k.box(252,164-108,40,108,pale,teal);k.box(252,164-9.4,40,9.4,'#cfb98c',ink);k.text(300,164,'土重 9.4',ink,'start');k.text(272,46,'108',teal);k.text(300,108,'98.6',rust,'start');k.text(286,200,'底下的壓力',grey);
 })]
};
