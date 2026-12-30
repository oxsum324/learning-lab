import {sheet,ink,teal,rust,blue,grey,pale} from '../step-figures.js?v=0.69.0';

export const FIGURES={
'past-structural-analysis-110-1':[
 {plain:'對 a 取力矩',detail:'左梁對 a 點取力矩',
  caption:'在內鉸 c 拆開。右段給左段向上的力 R，左段就給右段一樣大、向下的 R。',
  draw(){
   const k=sheet('內鉸拆開後的兩段自由體圖',226),y=92,X=m=>34+26*m;
   k.line([[X(0),y],[X(8),y]],ink,5);k.line([[X(8)+34,y],[X(10)+34,y]],ink,5);
   k.support(X(0),y+3,'roller');k.support(X(10)+34,y,'fixed-right');
   k.force(X(2),44,X(2),y-5,'36 kN');k.force(X(4),44,X(4),y-5,'36 kN');
   k.force(X(4),136,X(4),y+6,'X',teal);k.force(X(8),136,X(8),y+6,'R',blue);k.force(X(8)+34,44,X(8)+34,y-5,'R',blue);
   k.hinge(X(8),y);k.hinge(X(8)+34,y);
   k.text(X(0)-12,y-12,'a');k.text(X(4)+13,y+20,'b');k.text(X(8)-14,y-12,'c');k.text(X(8)+50,y+22,'c');k.text(X(10)+22,y-14,'d');
   k.across(X(0),X(2),190,'2 m');k.across(X(2),X(4),190,'2 m');k.across(X(4),X(8),190,'4 m');k.across(X(8)+34,X(10)+34,190,'2 m');
   return k.done();
  }},
 {plain:'傳到 b 點剩一半',detail:'第一項：c 下沉帶動 b',
  caption:'b 的下沉分兩份：c 下沉時整段跟著傾斜，b 在中間所以是 δ_c 的一半；再加上 ac 段自己的彎曲。圖中畫的是假設的正方向。',
  draw(){
   const k=sheet('b 點下沉的兩個來源',206),a=34,c=242,d=304,b=(a+c)/2,y=46,drop=66;
   k.guide(`M${a} ${y}H${d}`);k.line([[a,y],[c,y+drop]],blue,1.8,'6 5');
   k.path(`M${a} ${y}C${a+50} ${y+78} ${b+34} ${y+104} ${c} ${y+drop}`,ink,3.6);
   k.path(`M${c} ${y+drop}C${c+22} ${y+24} ${d-26} ${y} ${d} ${y}`,ink,3.6);
   k.support(a,y+3,'roller');k.support(d,y,'fixed-right');k.hinge(c,y+drop);
   k.line([[b,y],[b,y+drop/2]],blue,2.6);k.line([[b,y+drop/2],[b,y+78]],rust,2.6);k.dot(b,y+drop/2,3.5,blue);k.dot(b,y+78,3.5,rust);
   k.line([[c,y],[c,y+drop-6]],blue,2.6);
   k.text(b+8,y+20,'δ_c/2',blue,'start');k.text(b+10,y+62,'自己彎曲',rust,'start');k.text(c-8,y+22,'δ_c',blue,'end');
   k.text(a,y-14,'a');k.text(b,y-14,'b');k.text(c,y-14,'c');k.text(d-4,y-14,'d');
   k.across(a,b,190,'4 m');k.across(b,c,190,'4 m');k.across(c,d,190,'2 m');
   return k.done();
  }},
 {plain:'畫圖',detail:'畫圖',
  caption:'每段沒有分布載重，所以彎矩圖都是直線。鉸 c 的彎矩一定是 0。正值（下緣受拉）畫在上方。',
  draw(){
   const k=sheet('彎矩圖',216),X=m=>30+30*m,Y=v=>118-2.3*v,p=[[0,0],[2,33],[4,-6],[8,0],[10,3]];
   k.area('M'+p.map(([m,v])=>X(m)+' '+Y(v)).join('L')+'L'+X(10)+' '+Y(0)+'L'+X(0)+' '+Y(0)+'Z',pale);
   k.line([[X(0),Y(0)],[X(10),Y(0)]],ink,2);k.line(p.map(([m,v])=>[X(m),Y(v)]),teal,3);
   p.forEach(([m,v])=>k.dot(X(m),Y(v),3.5,teal));k.hinge(X(8),Y(0));
   k.text(X(2),Y(33)-9,'33',teal);k.text(X(4),Y(-6)+20,'−6',teal);k.text(X(8),Y(0)-12,'0',teal);k.text(X(10)-2,Y(3)-9,'3',teal);
   k.text(X(6),30,'單位 kN·m',grey);
   ['a','','b','c','d'].forEach((t,i)=>t&&k.text(X([0,2,4,8,10][i]),172,t));
   k.across(X(0),X(2),200,'2 m');k.across(X(2),X(4),200,'2 m');k.across(X(4),X(8),200,'4 m');k.across(X(8),X(10),200,'2 m');
   return k.done();
  }}
]};
