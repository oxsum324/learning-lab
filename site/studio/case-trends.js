import {canvas,ink,teal,rust,blue,sand,water} from './case-art.js?v=0.50.0';
import {capacity} from './case-structure.js?v=0.50.0';

// The fifteen multi-part questions have independent loads and boundary conditions.
function column({id,arrow,moment,text,path,depth}){
 const rc=id==='rc-t1';
 path('M158 51V158',teal,8);arrow(158,11,158,45,'compression');arrow(158,190,158,163,'compression');
 moment(120,55,false);moment(120,155,true);
 text(51,60,rc?'−7.5':'18');text(51,160,rc?'12':'18');
 text(239,29,rc?'Pu = 180 tf':'Pu = 60 tf');
 depth(193,51,158,rc?'lu = 4800 mm':'L = 400 cm');
 return '單曲率，端矩單位 tf·m，段內無橫載';
}

const trends={
 'sa-t1'({path,arrow,depth,text}){
  path('M103 170V78H278V170M81 172H299',teal,5);
  arrow(19,78,98,78,'V');arrow(190,35,190,73,'P');text(66,57,'120 kN');text(190,24,'3000 kN');
  depth(291,78,170,'4 m');text(190,133,'K = 6000 kN/m');
  return '總垂直載重與水平側力作用於頂層';
 },
 'sa-t2'({path,uniform,text,dim,arrow,support}){
  path('M44 98H292',teal,6);uniform(44,292,44,91);support(44,98,'fixed-left');support(292,101,'roller');
  arrow(324,100,324,150,'settlement');arrow(267,149,267,105,'RB',blue);
  text(230,140,'RB',blue);text(304,174,'18 mm',rust);text(171,30,'q = 16 kN/m');
  dim(44,292,186,'6 m');return 'A 固定，B 滾支承下沉，贅力向上';
 },
 'sa-t3'({path,arrow,text,dim,support}){
  path('M30 104H330',teal,6);support(30,107,'pin');support(330,107,'roller');
  arrow(130,53,130,100,'rear');arrow(180,53,180,100,'front');arrow(242,59,313,59,'motion',blue);
  text(96,34,'後 60 kN');text(211,34,'前 40 kN');text(155,79,'2 m');text(130,130,'C');
  dim(30,130,160,'4 m');dim(30,330,188,'12 m');return '車行向右，示後軸到達 C 斷面';
 },
 'rc-t1':column,'st-t1':column,
 'rc-t2':capacity,
 'rc-t3'({box,guide,path,support,uniform,text,dim,depth,arrow}){
  box(46,72,268,62);uniform(46,314,36,69);text(180,24,'w = 2.5 tf/m');
  guide('M46 103H314');path('M46 119H314',rust,3);depth(120,103,119,'e');
  support(46,134,'pin');support(314,134,'roller');dim(46,314,187,'12 m');
  arrow(13,119,44,119,'prestress');arrow(347,119,316,119,'prestress');
  return '直線鋼腱在形心軸下方 150 mm';
 },
 'st-t2'({path,guide,text,arrow,dim,depth,dot}){
  path('M89 53V163M155 53V163',teal,6);guide('M122 29V174M76 108H319');dot(122,108);
  depth(69,53,163,'d',-1);dim(89,155,189,'120 mm');
  dim(122,204.5,34,'e = 150 mm');arrow(204.5,58,204.5,108,'P');text(263,81,'24 tf');
  arrow(155,53,190,53,'torsion-x',blue);arrow(155,53,155,85,'torsion-y',blue);
  return '兩道銲長 d 各 200 mm，藍色為扭剪';
 },
 'st-t3'({path,arrow,text,support,dim}){
  path('M32 99H326',teal,6);
  support(32,102,'roller');support(158,102,'pin');support(326,99,'fixed-right');
  arrow(95,44,95,95,'P');arrow(242,44,242,95,'1.5P');text(95,30,'P');text(242,30,'1.5P');
  for(const [x,s] of [[32,'A'],[158,'B'],[326,'C']])text(x,148,s);
  dim(32,158,184,'6 m');dim(158,326,184,'8 m');
  return '兩跨跨中載重，B 處梁連續，C 固定';
 },
 'sd-t1'({path,box,arrow,text}){
  path('M76 177H272M98 177V52M251 177V52',teal,4);
  for(const [y,label] of [[51,'u₂'],[114,'u₁']]){
   box(84,y-12,179,24);text(174,y+6,'10 000 kg');arrow(264,y,311,y,label,blue);text(330,y+6,label);
   text(175,y+38,'4000 kN/m');
  }
  return '兩樓質量相等，兩層勁度相等';
 },
 'sd-t2'({path,arrow,text}){
  path('M65 181H231M85 181V29M195 181V29',ink,4);
  for(let i=1;i<=4;i++){
   const y=181-i*38;
   path('M74 '+y+'H206',teal,7);arrow(207,y,207+26*i,y,'F'+i);
   text(39,y+5,4*i+' m');text(331,y+6,'F'+i);
  }
  return '每層 2000 kN，高度自基面累計';
 },
 'sd-t3'({path,box,arrow,text}){
  box(62,39,183,83);text(154,86,'W = 12 000 kN');arrow(247,81,319,81,'displacement',blue);text(281,61,'D');
  for(const x of [86,174])for(let i=0;i<4;i++)box(x,123+9*i,46,8,water);
  path('M41 161H272',ink,5);return '隔震層 Keff = 7500 kN/m';
 },
 'sf-t1'({box,text,depth,arrow}){
  box(55,42,218,118,sand);
  for(const x of [100,226]){
   arrow(x,88,x,19,'drain-top',blue);arrow(x,114,x,184,'drain-bottom',blue);
  }
  text(162,106,'排水長 2 m');depth(295,42,160,'4 m');
  return '雙面排水，80 → 120 → 200 kPa';
 },
 'sf-t2'({box,arrow,text,depth}){
  box(127,29,202,40,sand);box(127,69,202,80,water);box(101,29,26,120);box(63,149,176,17);
  for(let i=1;i<=4;i++)arrow(132+16*i,29+28*i,129,29+28*i,'earth-pressure');
  for(let i=1;i<=3;i++)arrow(239+24*i,69+24*i,239,69+24*i,'water-pressure',blue);
  arrow(76,46,76,144,'weight');arrow(96,181,205,181,'friction',teal);
  depth(14,29,149,'6 m');text(261,52,'水位深 2 m');text(268,88,'水壓',blue);
  return '自重 280 kN/m，底面無上舉水壓';
 },
 'sf-t3'({box,path,text,arrow,guide}){
  box(19,57,140,79,sand);box(19,136,140,41,water);
  arrow(89,28,89,87,'weight');text(89,115,'黏土厚 5 m');
  for(const x of [42,89,136])arrow(x,173,x,137,'uplift',blue);
  path('M183 111L337 55V108L183 164Z',ink,2,water);
  arrow(321,86,204,129,'seepage',blue);guide('M183 111H340');text(293,158,'β = 20°');
  return '左圖總水頭 8 m，右圖順坡滲流';
 }
};
export function trendDiagram(item){
 const draw=trends[item.id];
 if(!draw)return null;
 const load=item.id==='rc-t2'?{params:{q:3,L:6000},units:{q:'tf/m',L:'mm'}}:{};
 const g=canvas({model:item.id,title:item.title,...load},true);
 return g.finish(draw(g));
}
