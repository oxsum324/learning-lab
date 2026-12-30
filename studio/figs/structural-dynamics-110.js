import {sheet,ink,teal,rust,blue,grey,pale} from '../step-figures.js?v=0.68.0';

export const FIGURES={
'past-structural-dynamics-110-4':[
 {plain:'取哪個週期',detail:'結構週期 0.3 秒的放大倍數',
  caption:'結構週期越接近地震的 0.3 秒，位移放大越多。題目給的範圍是 0.1～0.3 秒，最大值就在右邊界 0.3 秒，也就是共振。',
  draw(){
   const k=sheet('結構週期與放大倍數',230),{X,Y,plot}=k.axes({x:[0,.6],y:[0,7.6],left:40,yName:'放大倍數',xName:'結構週期 T (s)'});
   const D=T=>{const r=T/.3;return 1/Math.sqrt((1-r*r)**2+(.15*r)**2);};
   k.area(`M${X(.1)} ${Y(0)}V${Y(7)}H${X(.3)}V${Y(0)}Z`,pale);
   plot(D,0,.6,teal,2.8,'none',240);
   k.guide(`M${X(.3)} ${Y(0)}V${Y(6.667)}`);k.dot(X(.3),Y(6.667),4.5,rust);k.dot(X(.1),Y(D(.1)),4.5,blue);
   k.text(X(.3)+12,Y(6.667)+5,'共振 1/(2ζ)＝6.67',rust,'start');k.text(X(.2),Y(3.9),'題目的',teal);k.text(X(.2),Y(3.9)+18,'範圍',teal);
   k.text(X(.1),Y(0)+17,'0.1');k.text(X(.3),Y(0)+17,'0.3',rust);
   return k.done();
  }},
 {plain:'短週期用等能量法則',detail:'等能量法則',
  caption:'彈性結構吸收的能量是大三角形。降伏後力停在 R_y，只好多走一段位移。橘色和藍色面積相等，就是等能量法則。',
  draw(){
   const k=sheet('等能量法則的力與位移',236),{X,Y}=k.axes({x:[0,128],y:[0,2.95],left:40,yName:'力',xName:'位移 (mm)'}),uy=28.497,ue=74.47,um=111.56,f=ue/uy;
   k.area(`M${X(0)} ${Y(0)}L${X(uy)} ${Y(1)}H${X(um)}V${Y(0)}Z`,'#eef3f5');
   k.area(`M${X(uy)} ${Y(1)}L${X(ue)} ${Y(f)}V${Y(1)}Z`,'#f7d9cb',rust);k.area(`M${X(ue)} ${Y(1)}H${X(um)}V${Y(0)}H${X(ue)}Z`,'#cfe2f6',blue);
   k.line([[X(0),Y(0)],[X(ue),Y(f)]],rust,2.2,'6 5');k.line([[X(0),Y(0)],[X(uy),Y(1)],[X(um),Y(1)]],ink,3);
   k.dot(X(uy),Y(1),4,ink);k.dot(X(ue),Y(f),4.5,rust);k.dot(X(um),Y(1),4.5,blue);
   k.text(X(uy)-10,Y(1)-10,'降伏 R_y',ink,'end');k.text(X(ue)+9,Y(f)+6,'彈性 2.61R_y',rust,'start');k.text(X(um)+2,Y(1)-10,'實際',blue);
   k.text(X(60),Y(1.35),'面積',rust);k.text((X(ue)+X(um))/2,Y(.42),'等面積',blue);
   k.text(X(uy),Y(0)+17,'28.5');k.text(X(ue),Y(0)+17,'74.5',rust);k.text(X(um),Y(0)+17,'111.6',blue);
   return k.done();
  }}
]};
