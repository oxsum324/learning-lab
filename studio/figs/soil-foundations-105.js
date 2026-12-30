import {sheet,ink,teal,rust,blue,grey,pale,sand} from '../step-figures.js?v=0.69.0';

const wall=(k,X,Y)=>{
 k.area(`M${X(3)} ${Y(8)}H350V${Y(0)}H${X(5)}Z`,sand);
 k.path(`M${X(0)} ${Y(0)}V${Y(8)}H${X(3)}L${X(5)} ${Y(0)}Z`,ink,2.4,'#e8edf0');
 k.line([[X(0)-30,Y(0)],[350,Y(0)]],grey,1.6);k.line([[X(3),Y(8)],[350,Y(8)]],grey,1.6);
};
export const FIGURES={
'past-soil-foundations-105-4':[
 {plain:'推力和水平的夾角',detail:'推力和水平的夾角',
  caption:'推力作用在離底 H/3 的牆背上。牆背本來就斜 14.04°，再加壁摩擦角 15°，所以往下偏 29.0°。力的單位是 kN/m。',
  draw(){
   const k=sheet('擋土牆的重量與土壓力',244),X=m=>64+20*m,Y=m=>192-19*m,px=X(5-8/12),py=Y(8/3),a=29.036*Math.PI/180;
   wall(k,X,Y);
   k.guide(`M${X(3)} ${Y(3.9)}V${Y(8)}`);k.guide(`M${X(3)} ${Y(0)}V${Y(2.8)}`);
   k.force(X(1.5),Y(5.6),X(1.5),Y(3.2),'564',teal,[X(1.5),Y(5.6)-6]);k.force(X(3.667),Y(2.9),X(3.667),Y(.5),'188',teal,[X(3.55)-2,Y(3.1)-2]);
   k.guide(`M${px} ${py}H${px+96}`);k.force(px+92*Math.cos(a),py-92*Math.sin(a),px,py,'P_a＝238.9',rust,[px+92*Math.cos(a)+8,py-92*Math.sin(a)-8]);
   k.path(`M${px+58} ${py}A58 58 0 0 0 ${px+58*Math.cos(a)} ${py-58*Math.sin(a)}`,blue,1.8);k.text(px+64,py-10,'29.0°',blue,'start');
   k.upright(X(0)-20,Y(8),Y(0),'8 m',-1);k.across(X(0),X(3),26,'3 m');k.across(X(0),X(5),222,'5 m');
   k.upright(px+118,py,Y(0),'H/3',1);k.text(X(0)-14,Y(0)+20,'前趾',rust);
   return k.done();
  }},
 {plain:'偏心',detail:'偏心距',
  caption:'合力不在底面中央，偏向前趾 e。承載力只算以合力為中心的有效寬度 B′＝B−2e。',
  draw(){
   const k=sheet('偏心與有效寬度',206),X=m=>50+52*m,y=104,c=2.5,r=c-.794;
   k.box(X(0),y-34,X(5)-X(0),34,'#e8edf0');k.area(`M${X(0)} ${y}H${X(3.412)}V${y+22}H${X(0)}Z`,pale,teal);
   k.force(X(r),24,X(r),y-2,'867.97 kN/m',rust,[X(r)-8,20]);k.guide(`M${X(c)} 40V${y+30}`);
   k.text(X(c)+8,46,'底面中心',grey,'start');k.line([[X(r),62],[X(c),62]],blue,2);k.text((X(r)+X(c))/2,57,'e',blue);
   for(const m of [.3,.9,1.5,2.1,2.7,3.2])k.arrow(X(m),y+40,X(m),y+24,'pressure',teal);
   k.text(X(0)-24,y-10,'前趾',rust);
   k.across(X(0),X(3.412),168,'B′＝3.41 m',teal);k.across(X(0),X(5),196,'B＝5 m');
   return k.done();
  }},
 {plain:'作用點高度',detail:'合力的高度',
  caption:'靜態的推力作用在 H/3，地震多出來的推力作用在 0.6H。兩個力對牆底取力矩，再除以總推力，就得到合力高度。力的單位是 kN/m，括號內是離牆底的高度。',
  draw(){
   const k=sheet('地震推力的作用高度',212),X=m=>46+17*m,Y=m=>196-20*m,back=h=>X(5-h/4);
   wall(k,X,Y);
   const row=(h,t,color,down)=>{k.force(190,Y(h),back(h)+2,Y(h),'',color);k.text(198,Y(h)+down,t,color,'start');};
   row(4.8,'地震增加 57.3（0.6H）',rust,5);row(8/3,'靜態 238.9（H/3）',blue,17);row(3.0795,'合計 296.3（3.08 m）',teal,0);
   k.upright(X(0)-8,Y(8),Y(0),'8 m',-1);
   return k.done();
  }}
]};
