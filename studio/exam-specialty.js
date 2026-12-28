import {canvas,ink,blue,grey,teal,rust,pale,sand} from './case-art.js?v=0.62.0';

// These are worked diagrams, never prompt graphics. Geometry follows the
// stated free body or the displacement normalization used in the solution.
function series(fn,n=80){
 return 'M'+Array.from({length:n+1},(_,i)=>fn(i/n).join(' ')).join('L');
}

function modes(g,columns,caption){
 const {path,guide,text,dot,finish}=g;
 const width=348/columns.length;
 const k=(width/2-14)/Math.max(...columns.flat().map(Math.abs));
 columns.forEach((column,j)=>{
  const x=6+width*(j+.5);
  guide(`M${x} 34V182`);
  text(x,23,'ϕ'+(j+1),ink);
  const p=[0,...column].map((d,i)=>[x+k*d,179-135*i/column.length]);
  path('M'+p.map(a=>a.join(' ')).join('L'),teal,3);
  for(const [u,v] of p){path(`M${x} ${v}H${u}`,blue,1.4);dot(u,v,3);}
 });
 return finish(caption);
}

function floors(g,values,title,caption){
 const {path,arrow,text,finish}=g,step=165/values.length;
 path('M42 29V188M21 188H64',ink,3);
 values.forEach((v,i)=>{
  const y=184-step*(i+.65),x=42+158*v/Math.max(...values);
  text(22,y+6,i+1);
  arrow(42,y,x,y,'story-force',blue);
  text(217,y+6,String(+v.toFixed(3)),teal,15,'start');
 });
 text(122,20,title);
 return finish(caption);
}

function dynamics(g,k,v){
 const {path,text,guide,arrow,box,finish}=g;
 switch(k){
 case 1051:case 1082:return modes(g,[[1,2],[1,-1]],'首層取 1 · 二階上下反向');
 case 1053:return modes(g,[[1,2,3],[-1,-1,2],[1,-1,1]],'題給向量 · 三對無法同時正交');
 case 1054:case 1103:return modes(g,[[1,Math.sqrt(3),2],[1,0,-1],[1,-Math.sqrt(3),2]],'首層取 1 · 層差決定層剪力');
 case 1063:case 1084:{
  const rows=k===1063?[.5,.5,.75,1]:[.45,1];
  rows.forEach((h,i)=>{
   const x=40+268*i/(rows.length-1),y=50+h*115;
   guide(`M${x} 50V165`);
   if(y<165)box(x-15,y,30,165-y,sand);
   path(series(t=>[x+22*t*t*(3-2*t),y-115*h*t]),teal,3);
   text(x,187,k===1063?(v[i]*100).toFixed(1)+'%':i?'長柱':'短柱',blue);
  });
  path('M40 50H346',ink,4);arrow(131,23,221,23,'drift');
  return finish('同層側移 · 淨高越短，分剪越大');
 }
 case 1064:
  guide('M90 36V173');path('M62 173H141',ink,4);
  path(series(t=>[90+120*t*t,173-134*t]),teal,3);box(190,25,40,21);
  text(260,108,'ϕ＝(x/L)²',blue);text(64,45,'L');
  return finish('假設振態 · 柱腳位移與轉角皆零');
 case 1092:return modes(g,[[.46346,.86379,1],[-1.24698,-.55496,1],[1.80194,-2.24698,1]],'依原卷向量 · 屋頂均取 1');
 case 1111:
  guide('M53 177V68H278');path('M53 177V68H278',ink,4);
  box(43,58,20,20);box(268,58,20,20);arrow(58,40,140,40,'horizontal');
  arrow(278,149,278,84,'vertical',blue);
  text(175,44,'u₁');text(228,126,'u₂');text(103,101,'1 kg');text(305,44,'2 kg');
  text(165,175,'B 端外力 sin(5t) ↑',blue);
  return finish('凝縮前 · 兩端轉角無集中轉動慣量');
 case 1114:return floors(g,[300/14,1200/14,2700/14],'冪次型樓層力（kN）','高度平方加權 · 合力 300 kN');
 case 1121:case 1134:{
  const compare=k===1134;
  for(let j=0;j<2;j++){
   const y=46+j*90;
   guide(`M33 ${y}H330`);
   path(series(t=>[33+297*t,y+43*(compare&&j?3.2*(t-2*t**3+t**4):Math.sin((1+2*j)*Math.PI*t))]),j?rust:teal,3);
   text(29,y-17,j?(compare?'靜撓線':'第三振態'):'第一振態',ink,15,'start');
  }
  return finish(compare?'跨中歸一 · 比較變形形狀':'跨中向下為正 · 偶數階不受激');
 }
 case 1122:return modes(g,[[1,(38-v[0]**2)/18],[1,(38-v[1]**2)/18]],'首層取 1 · 以質量矩陣檢查正交');
 case 1131:return modes(g,v.slice(0,3).map(w=>[(2-w*w)*(1-w*w/2)-1,1-w*w/2,1]),'屋頂取 1 · 由頂層向下回代');
 case 1141:return floors(g,v.slice(1,9),'設計橫力（kN）','樓層由下往上 · 屋頂含集中力');
 case 1142:return modes(g,[[1,v[2]],[1,v[6]]],'首層取 1 · 先辨識節點反向');
 }
}

function analysis(g,k,v){
 const {path,guide,dot,box,text,arrow,finish}=g;
 switch(k){
 case 1064:
  for(let i=0;i<3;i++){
   const x=11+117*i,c=x+51;
   box(x,68,102,84,'white');
   const r=i?c:x+10;
   path(`M${r} 85v50M${r-9} 110h25`,blue,5);
   if(i===2)for(const u of [x+5,x+97])path(`M${u} 72v20M${u} 128v20`,blue,5);
   arrow(c,28,c,100,'force');dot(c,110,4);text(c,179,['偏心','集中','分散'][i]);
  }
  return finish('平面示意 · 牆線與樓層合力位置');
 case 1104:
  guide('M49 54H293V173H49Z');
  path('M58.6 8.4L302.6 37.2L283.4 156.2L39.4 127.4Z',teal,3);
  for(const [x,y] of [[49,54],[293,54],[293,173],[49,173]]){
   dot(x,y,4,ink);arrow(x,y,x+(y===54?9.6:-9.6),y-(x===49?45.6:16.8),'displacement');
  }
  dot(252,113,4,blue);text(251,97,'剛心',blue);arrow(171,115,171,60,'resultant');
  text(166,143,'108 kN');return finish('剛版右旋 · 角點箭頭示位移方向');
 case 1124:
  guide('M24 177L153 93H180L309 177M24 177V93H309V177');
  path('M24 177L45 93L174 125M309 177L330 93L201 61',teal,3);
  path('M24 177L174 125M309 177L201 61',teal,3);
  path('M174 125L201 61',rust,5);
  text(178,24,'層間側移 Δ');arrow(135,42,215,42,'drift');
  text(100,138,'剛塊 θ');text(222,144,'連梁 γ',rust);
  return finish('局部放大 · 連梁兩端相對轉角');
 case 1144:
  path('M47 134L103 41H309L253 134',ink,4);
  path('M47 134Q77 91 103 81Q206 124 309 81Q285 86 253 134',teal,3,'none','6 3');
  for(let i=0;i<6;i++)arrow(120+34*i,9,120+34*i,39,'w');
  for(const x of [47,253])arrow(x,184,x,139,'reaction',blue);
  text(86,178,'wL/2',blue);text(294,178,'wL/2',blue);
  text(86,37,'b');text(328,37,'c');text(25,131,'a');text(230,131,'d');
  return finish('虛線示下撓 · 側臂另承受扭矩');
 }
}

function concrete(g,k,v){
 const {path,text,dot,box,guide,arrow,finish}=g;
 const sections={
  1081:[70,v[0],[63]],1082:[70,v[0],[7,63]],1091:[70,v[0]/.85,[64]],
  1102:[50,14.5,[6.5,25,43.5]],1111:[60,v[0],[6.225,48.58,53.46]],
  1122:[70,v[0],[6.395,57.71,63.43]],1132:[60,v[0],[8,52]],1133:[40,32,[8,20,32]]
 };
 if(sections[k]){
  const [h,c,depths]=sections[k],y=d=>39+136*d/h,axis=219;
  const a=.85*c,flange=k===1091?10:k===1122?15:0;
  if(flange){
   box(54,39,46,136,'white');box(16,39,122,y(flange)-39,'white');
   box(16,39,122,y(Math.min(a,flange))-39,sand,rust);
   if(a>flange)box(54,y(flange),46,y(a)-y(flange),sand,rust);
  }else{box(33,39,88,136,'white');box(33,39,88,y(a)-39,sand,rust);}
  guide(`M10 ${y(c)}H342M${axis} 39V175`);
  text(78,23,'等值壓力塊',rust);text(241,23,'壓縮 ← ε → 拉伸',blue);
  const e=d=>axis+Math.min(54,106*c/(h-c))*(d/c-1);
  path(`M${e(0)} 39L${e(h)} 175`,teal,3);
  for(const d of depths){
   for(const x of [63,91])dot(x,y(d),3.5,ink);
   path(`M${axis} ${y(d)}H${e(d)}`,blue,2);dot(e(d),y(d),3);
  }
  text(148,y(c)+6,'c',teal);
  return finish(k===1132?`由下緣起量 c＝${+c.toFixed(3)} cm · 上下翻繪`:`自壓緣量 c＝${+c.toFixed(3)} cm · 點示鋼筋層`);
 }
 if(k===1071||k===1143){
  box(32,22,108,154,'white');box(44,34,84,130,pale,blue);
  if(k===1071)path('M74 34V164M104 34V164',grey,3);
  arrow(59,34,116,34,'flow');arrow(128,49,128,145,'flow');arrow(110,164,55,164,'flow');arrow(44,143,44,56,'flow');
  text(249,58,'沿外圈封閉箍',blue);text(249,90,'單肢面積 At',rust);text(249,129,k===1071?'內肢分擔剪力':'中心線圍成 Aoh');
  return finish('剪流循外圈 · 方向依外加扭矩而定');
 }
 if(k===1053){
  guide('M170 21V173');path(series(t=>[170+70*(2*t-7*t*t+5*t**3),21+152*t]),teal,3);
  text(80,43,'35 tf·m');text(267,167,'40 tf·m');text(258,97,'反曲區',rust);
  return finish('雙曲率示意 · 端矩異號，跨內反曲');
 }
}

function steel(g,k){
 const {path,guide,box,dot,arrow,text,finish}=g;
 if(k===1144){
  guide('M36 66H324');path('M36 66L180 155L324 66',teal,4);
  for(const [x,y] of [[36,66],[180,155],[324,66]])dot(x,y,6);
  arrow(180,21,180,138,'P');text(204,45,'P');text(180,182,'2θ');
  text(86,57,'θ');text(274,57,'θ');return finish('兩端固定梁 · 三塑鉸形成機構');
 }
 if(k===1054||k===1141||k===1143){
  function h(x,y,angle,tint){
   const p=(a,b)=>[x+a*Math.cos(angle)-b*Math.sin(angle),y+b*Math.cos(angle)+a*Math.sin(angle)].join(' ');
   path(`M${p(-34,-54)}L${p(34,-54)}M${p(0,-54)}L${p(0,54)}M${p(-34,54)}L${p(34,54)}`,tint,5);
  }
  h(75,103,0,grey);guide('M245 40V174');h(257,103,.39,blue);arrow(127,94,175,94,'shift');
  text(75,24,'原斷面');text(254,24,'側移與扭轉',blue);
  return finish('強軸彎曲下的側扭挫屈模式');
 }
 if(k===1123||k===1092){
  box(113,34,126,12);box(171,46,10,108);box(135,154,82,12);
  guide('M44 92H316');path('M44 75H316',rust,2);
  text(74,63,'PNA',rust);text(76,115,'形心',blue);
  return finish('塑性中性軸使兩側降伏合力相等');
 }
}

function soil(g,k,v){
 const {path,text,guide,arrow,box,dot,finish}=g;
 if([1053,1054,1074,1143].includes(k)){
  const angled=k===1074||k===1054;
  const ratio=k===1053?60/(60+6*18):0;
  const angle=k===1074?12:k===1054?Math.atan(2/8)*180/Math.PI+15:0;
  // Triangle centroid at H/3, uniform surcharge at H/2.
  const z=k===1053?(18*6*6/2*2+60*6*3)/(18*6*6/2+60*6)/6:1/3;
  const y=162-128*z;
  const p=({1053:684*v[0],1054:v[0],1074:v[2],1143:v[1]})[k];
  path('M18 162H342',ink,2);
  path('M144 34V162H303L'+(144+159*ratio)+' 34Z',blue,2,'#dceaf8');
  for(let i=1;i<6;i++){
   const t=i/6;
   arrow(144+159*(t+(1-t)*ratio),34+128*t,146,34+128*t,'pressure',blue);
  }
  arrow(144,y,58,y+86*Math.tan(angle*Math.PI/180),'thrust');
  text(179,21,'Pa ＝ '+p.toFixed(2)+' kN/m',ink);
  text(72,92,angled?angle.toFixed(1)+'°':'水平',rust);
  text(182,186,k===1053?'重心距底 '+(6*z).toFixed(3)+' m':'作用點距底 H/3',teal);
  return finish(k===1054?'靜態分布示意 · 地震增量另取矩':'藍示壓力大小 · 紅為合力方向');
 }
 if(k===1091||k===1101){
  const cap=k===1091;
  const nodes=cap?[[0,0,0],[2.1,v[0],0],[2.1,v[0],v[1]],[3,v[3],0],[4.9,v[4],v[4]-v[5]]]:
   [[0,0,0],[1,18,0],[3,58,19.62],[6,115,58.86],[9,172,98.1]];
  const xy=([z,s])=>[74+s*(cap?2.8:1.48),39+z*(cap?28:15.5)];
  path('M74 34V184',ink,1);
  for(const [z] of nodes.filter(([z],i)=>!i||z!==nodes[i-1][0])){
   const y=xy([z,0])[1];if(z||cap)text(23,y+5,z);path(`M42 ${y}H340`,'#ced9dc',1);
  }
  for(const [i,tint] of [ink,blue,rust].entries()){
   text(95+98*i,20,['總應力','孔隙水壓','有效應力'][i],tint);
   const data=nodes.map(([z,s,u])=>xy([z,[s,u,s-u][i]]));
   path('M'+data.map(p=>p.join(' ')).join('L'),tint,2.6,'none',i===0?'5 3':'none');
   for(const p of data)dot(...p,2,tint);
  }
  return finish('深度 m 向下 · 應力 kPa 向右為正');
 }
 if([1103,1123,1134].includes(k)){
  const uplift=k===1103;
  for(const [i,x] of [91,260].entries()){
   if(i&&!uplift)break;
   box(x-14,46,28,112);
   const direction=i?-1:1;
   arrow(x,29-18*direction,x,29+14*direction,'applied');
   for(const dx of [-26,26])for(const y of [73,128])arrow(x+dx,y+17*direction,x+dx,y-17*direction,'shaft',teal);
   if(!i)arrow(x,189,x,160,'tip',blue);
   text(x+49,33,i?'上拔':'下壓');
  }
  if(!uplift){text(242,85,'側阻 Qs',teal);text(242,150,'端阻 Qp',blue);}
  return finish(uplift?'土壤阻力方向 · 抗拔不計端阻':'承壓樁 · 外力由樁側及樁端分擔');
 }
 if([1122,1132,1104].includes(k)){
  const a=(k===1122?45:k===1132?42:30)*Math.PI/180;
  const c=Math.cos(a),s=Math.sin(a),x=185,y=135;
  path(`M${x-75*c} ${y+75*s}L${x+134*c} ${y-134*s}`,ink,3);
  arrow(x-40*s,y-40*c-55,x-40*s,y-40*c+38,'weight');
  arrow(x,y,x-90*s,y-90*c,'normal',blue);arrow(x,y,x+90*c,y-90*s,'resist',teal);
  text(64,80,'法向反力',blue);text(181,26,'W',rust);text(277,121,'沿面抗剪',teal);
  return finish(k===1104?'切片示意 · 孔壓合力垂直片底':'重力沿面向下 · 抗剪方向沿坡向上');
 }
 if(k===1114){
  path('M96 30V181',ink,3);
  path('M96 30L182 71L281 153L96 174Z',blue,2,'#d6edfa');
  guide('M52 71H296M52 153H296');text(47,39,'頂面');text(43,78,'水位');
  text(40,159,'開挖面');text(78,186,'E');text(235,31,'淨側壓力');
  arrow(260,119,97,119,'resultant');text(278,105,'P',rust);
  return finish('取至零壓點 E · 其下被動區另算');
 }
 if(k===1144){
  path('M57 105H125V37H193V105H261V173H57Z',teal,2,pale);
  guide('M17 105H339M125 16V191');
  dot(125,105,4);text(105,92,'A');text(297,63,'z＝40 m');
  text(159,72,'1×1');text(159,148,'3×1');
  return finish('以深度為單位 · T 形覆蓋區分兩塊');
 }
}

function forceSketch(g,subject,key,v){
 const {arrow,path,box,text,guide,dot,finish}=g;
 if(subject==='reinforced-concrete'){
  if(key===1063||key===1093){
   const slab=key===1093;
   box(19,15,166,166,'white');box(82,78,40,40,pale);
   path('M68 64H136V132H68Z',rust,2,'none','5 3');
   path('M122 15V181',blue);
   if(!slab)path('M150 15V181',teal);
   text(269,51,'柱面彎矩',blue);text(269,97,'沖切距 d/2',rust);
   text(269,143,slab?'外圈另檢核':'單向剪距 d',teal);
   return finish('柱周臨界面 · 由柱面向外量');
  }
  if(key===1103){
   box(31,20,165,165,'white');box(96,85,35,35);
   for(const x of [55,172])for(const y of [44,161])dot(x,y,11,x===55?blue:rust);
   arrow(112,102,148,102,'eccentricity');text(118,80,'e');
   text(273,56,'左列 R−',blue);text(273,103,'右列 R＋',rust);text(273,153,'各 2 樁');
   return finish('平面 · 載重右偏，右列反力增加');
  }
  if(key===1072){
   box(131,45,87,106);path('M131 14V182M218 14V182M218 45H335M218 151H335');
   arrow(213,64,324,64,'tension');arrow(193,25,91,25,'column',blue);
   arrow(126,108,36,108,'joint',teal);text(277,98,'Tpr',rust);
   text(50,32,'V柱',blue);text(68,138,'Vu',teal);
   return finish('切開上半接頭 · Vu＝Tpr－V柱');
  }
  if(key===1062||key===1083){
   box(65,45,225,114);
   if(key===1062){
    for(const x of [111,244]){guide(`M${x} 45V159`);for(const y of [78,102,126])path(`M${x-25} ${y}h50`,blue,3);}
    arrow(95,141,95,63,'shear');arrow(127,63,127,141,'shear');
    text(175,30,'原柱');text(62,183,'擴柱');text(290,183,'擴柱');
    return finish('界面成對剪力 · 植筋跨越新舊面');
   }
   arrow(84,30,271,30,'x');arrow(271,175,84,175,'x');arrow(306,141,306,63,'y');arrow(48,63,48,141,'y');
   path('M65 45L290 159',teal,4);text(180,90,'斜壓力',teal);
   return finish('版面剪力平衡 · 雙向鋼筋分別檢核');
  }
  if(key===1084){
   box(16,26,328,152,'white');guide('M16 102H344');
   for(const [i,e] of [45,-45].entries()){
    const f=(i?60:75)-e;
    path(series(t=>[16+328*t,102+.84*(e+4*f*t*(1-t))]),i?blue:rust,3);
   }
   text(177,21,'端錨間 36 m');text(178,71,'第二腱',blue);text(80,139,'第一腱',rust);
   return finish('下偏為正 · 端斜率大小 4f / 36');
  }
  if([1054,1074,1124,1154].includes(key)){
   const [d,h]=({1054:[45,60],1074:[55,70],1124:[22,25],1154:[80,100]})[key],y=29+142*d/h;
   box(45,29,106,142,'white');guide('M28 100H331');dot(98,y,7);
   arrow(304,y,157,y,'prestress');text(260,y-13,'P',rust);
   text(246,78,'形心軸');text(166,120,'e',blue);
   return finish('偏心預力分解為軸壓與彎矩 Pe');
  }
  if(key===1073){
   path('M27 29H332V58H215V179H145V58H27Z',ink,2,pale);
   for(let x=48;x<330;x+=24)dot(x,43,3,blue);
   for(let x=157;x<215;x+=21)path(`M${x} 30l-4 19 8 18 -6 21`,rust);
   text(77,105,'上緣受拉',blue);text(270,167,'下緣受壓');
   return finish('負彎矩示意 · 受拉鋼筋分布控制裂縫');
  }
  if(key===1114){
   path('M45 21V169H330',ink);
   path('M45 169L111 65L310 32',teal,3);
   for(const [x,y,label] of [[111,65,'降伏'],[210,48.5,'需求'],[310,32,'極限']]){
    dot(x,y,4);guide(`M${x} ${y}V169`);text(x,y+34,label);
   }
   text(24,33,'M');text(176,190,'曲率 φ');
   return finish('P＝270 tf · 需求位於塑性段中點');
  }
 }
 if(subject==='steel-structures'){
  if(key===1064){
   path('M151 29H39V168H151',teal,6);guide('M67 22V179M302 22V179');
   dot(67,98,4);text(116,105,'銲群心');arrow(302,40,302,154,'P');text(328,101,'P');
   path('M67 58H302',blue);text(213,48,'e＝800 mm',blue);
   return finish('偏心剪力移至銲群心 · 另加 Pe');
  }
  if(key===1082){
   box(21,17,316,44,'white');box(21,17,316,v[0]*44/15,sand);
   path('M125 68H235M180 68V168M125 168H235',ink,9);
   arrow(108,27,42,27,'C');arrow(180,116,283,116,'T',blue);
   text(130,34,'C',rust);text(307,121,'T',blue);
   return finish('合成正彎矩 · 壓力塊在混凝土版內');
  }
  if([1073,1084,1094].includes(key)){
   path('M70 36H193M132 36V158M70 158H193',ink,9);
   if(key===1084){box(48,15,166,14,sand);arrow(225,30,311,30,'flow');text(252,76,'q＝VQ/I');}
   else{
    arrow(193,36,301,36,'flange');arrow(301,158,193,158,'flange');
    text(259,99,'翼板力偶',rust);
   }
   arrow(105,63,105,134,'web',blue);text(60,103,'V',blue);
   return finish(key===1084?'蓋板與翼板間沿梁長傳剪':'腹板分剪 · 彎矩分配依題設');
  }
  if([1063,1072,1121,1122].includes(key)){
   guide('M113 20V178');path(series(t=>[113+62*Math.sin(Math.PI*t),20+158*t]),teal,3);
   dot(113,20);dot(113,178);path('M215 20V178M206 20H224M206 178H224',blue);
   text(267,95,'KL',blue);text(273,126,'等效長度');
   return finish('等效鉸支柱 · 依方向及拘束選 K');
  }
  if([1142,1112,1132].includes(key)){
   box(91,64,178,78,pale);
   if(key===1112)dot(139,103,24,'white');
   else guide('M130 64L175 103L130 142M230 64L185 103L230 142');
   arrow(88,103,17,103,'tension');arrow(272,103,343,103,'tension');
   text(180,38,'軸向拉力');text(180,175,key===1112?'孔邊另查剪出與承壓':'接合區傳力不均');
   return finish('受拉自由體 · 毛斷面與淨斷面分查');
  }
 }
 if(subject==='structural-dynamics'){
  if(key===1052||key===1081){
   guide('M25 69H335');
   path('M25 69L167 112',teal,4);dot(25,69);
   if(key===1052){
    path('M200 94L335 69',teal,4);dot(335,69);
    arrow(167,69,167,111,'u');arrow(200,69,200,94,'v');
    text(159,53,'u');text(212,53,'v');text(182,156,'耦合伸長 u－v');
    return finish('剛梁小轉角 · 中點位移為端點一半');
   }
   path('M167 112L321 159',teal,4);arrow(166,69,166,109,'mid');arrow(321,69,321,153,'end');
   text(143,47,'Lθ');text(301,47,'2Lθ');text(110,165,'球另有獨立位移');
   return finish('取左端鉸為轉動中心');
  }
  if(key===1101){
   box(30,49,300,111,'white');box(137,78,86,58);
   path('M30 108H46L56 93L77 123L98 93L119 108H137M223 108H240L250 93L271 123L292 93L313 108H330',teal,2);
   arrow(125,66,66,66,'spring');arrow(300,66,241,66,'spring');text(180,115,'m');
   arrow(145,24,240,24,'support',blue);text(117,30,'d',blue);
   return finish('x＝y－d＞0 · 兩彈簧合力向左');
  }
  if([1055,1074].includes(key)){
   path('M31 104Q180 228 329 104',ink,4);
   dot(251,152,9);arrow(251,144,251,186,'weight');
   arrow(247,141,213,54,'normal',blue);arrow(238,153,149,176,'restoring',teal);
   text(113,95,'回復分量',teal);text(193,40,'正向力',blue);text(287,181,'W');
   return finish('右移後重力沿切向分量指向低點');
  }
  if([1073,1113,1144].includes(key)){
   for(const [x,drifts] of [[56,[62,64,66]],[225,[21,42,63]]]){
    guide(`M${x} 38V165`);
    path(`M${x} 165`+drifts.map((d,i)=>`L${x+d} ${123-i*42}`).join(''),teal,3);
    drifts.forEach((d,i)=>dot(x+d,123-i*42,3));
   }
   text(98,22,'軟層集中');text(255,22,'分散變形');
   return finish('層間位移示意 · 檢視薄弱層');
  }
 }
}

// Diagrams use the same normalization and load directions as the worked text.
function figures115(g,q,v){
 const {path,text,guide,dot,box,arrow,finish}=g;
 switch(q.topic+'-'+q.no){
 case 'structural-dynamics-1':
  path('M30 28V171H333',ink);
  guide('M131 31V171');
  for(const [z,tint] of [[.15,rust],[.4,teal]]){
   path(series(t=>{
    const r=3*t,b=2*z*r;
    return [30+303*t,171-37*Math.hypot(1,b)/Math.hypot(1-r*r,b)];
   },150),tint,2.5);
  }
  text(236,36,'ξ＝0.15',rust);text(236,66,'ξ＝0.40',teal);
  text(34,21,'TR');text(131,190,'1');text(324,190,'β');
  return finish('傳遞率 · 虛線標出 β＝1');
 case 'structural-dynamics-2':
  for(const [j,a] of [2/3,-1].entries()){
   const y=48+89*j;
   guide('M55 '+y+'H327');
   text(22,y+6,'ϕ'+(j+1));
   for(const [x,d,label] of [[117,a,'3m'],[262,1,'2m']]){
    dot(x,y,6,blue);arrow(x,y-13,x+54*d,y-13,'motion');
    text(x,y+27,label);
   }
  }
  return finish('按原圖位置 · 左 u₂、右 u₁');
 case 'structural-dynamics-3':
  path('M39 19V166H332',ink);
  path('M39 118L61 46H151',teal,3);
  path(series(t=>[151+168*t,166-120/(1+1.5*t)]),blue,3);
  guide('M151 46V166');text(151,188,'T₀');text(329,188,'T');
  text(98,30,'SDS',teal);text(261,65,'SD1 / T',blue);
  return finish('一般工址 · 僅繪短、中週期交界');
 case 'structural-dynamics-4':
  box(114,39,94,45);guide('M161 61V177');path('M161 61L232 156',ink,3);
  dot(232,156,9);arrow(161,26,237,26,'x');arrow(232,156,232,191,'weight');
  arrow(161,157,218,157,'offset',teal);text(257,30,'x');text(193,143,'Lθ',teal);
  text(263,180,'mg',rust);text(73,61,'2kx',blue);arrow(113,74,42,74,'spring',blue);
  return finish('擺錘水平位移約為 x＋Lθ');
 case 'reinforced-concrete-1':
  box(28,29,145,145,'white');box(28,29,145,145*.85*v[0]/60,sand,rust);
  box(64.25,65.25,72.5,72.5,'white');
  guide('M17 76.58H333');
  for(let i=0;i<6;i++)dot(46+21.75*i,156,3,blue);
  for(const x of [46,155])dot(x,137.75,3,blue);
  arrow(296,49,184,49,'compression');arrow(184,151,296,151,'tension',blue);
  text(272,28,'Cc＋Cs',rust);text(245,99,'中性軸');text(236,136,'T',blue);
  return finish('壓力塊深入腹板 · 壓筋另計淨力');
 case 'reinforced-concrete-2':
  box(47,25,118,146,'white');box(47,25,118,146*.85*v[1]/50,sand,rust);
  for(let j=0;j<4;j++)for(const y of [44,152])dot(63+29*j,y,4,ink);
  guide('M23 173.36H325');
  path('M218 25L315 173.36',teal,3);path('M315 25V173.36',grey);
  text(254,106,'壓',rust);text(252,191,'中性軸在柱外');
  return finish('遠排在壓力塊外 · 應變仍為壓縮');
 case 'reinforced-concrete-3':
  box(36,19,163,163,'white');box(48,31,139,139,pale,blue);
  for(const i of [2,3]){
   const d=48+27.8*i;
   path('M48 '+(d-17)+'H187M'+d+' 31V170',teal,2.5);
  }
  for(let i=0;i<6;i++)for(const t of [0,5]){
   dot(48+27.8*i,31+27.8*t,3);
   if(i&&i<5)dot(48+27.8*t,31+27.8*i,3);
  }
  text(272,38,'北 ↑');text(272,83,'外閉合箍',blue);text(272,117,'各向兩繫筋',teal);
  text(272,154,'D13@10');
  return finish('20 支柱筋 · 僅示繫束位置，彎鉤略');
 case 'steel-structures-1':
  for(const x of [75,231]){
   box(x-18,22,36,156);
   for(const i of [0,1,2,3])for(const d of [-10,10])dot(x+d,56+30*i,3);
  }
  guide('M42 56H273');
  arrow(48,40,48,153,'pull',blue);arrow(262,40,262,153,'pull',blue);
  text(153,25,'兩翼栓接');text(153,81,'扣孔線');
  return finish('兩翼展開示意 · 每一橫列共扣四孔');
 case 'steel-structures-2':
  for(const x of [69,217]){
   guide('M'+x+' 48V168');
   path(series(t=>[x+50*(x===69?Math.sin(Math.PI*t)**2:(1+Math.cos(Math.PI*t))/2),48+120*t]),teal,3);
  }
  text(96,26,'有撐');text(238,26,'無撐');text(90,187,'K＝0.65');text(241,187,'K＝1.2');
  return finish('比較兩軸理想挫屈形狀與設計 K');
 case 'steel-structures-4':
  for(let i=0;i<3;i++){
   const y=178-i*52;
   path('M45 '+y+'v-52h104v52',ink,3);path('M45 '+y+'l52 -52 52 52',teal);
   text(247,y-18,v[i+1].toFixed(2)+' tf',blue);
  }
  arrow(245,21,311,21,'direction');
  return finish('右柱軸力 · 壓正拉負');
 case 'soil-foundations-1':
  box(45,23,93,150,'white');box(45,23+1.5*v[2],93,49.5,'#dbeaf9');
  box(45,173-1.5*v[0],93,1.5*v[0],sand);
  text(230,35,'空氣 '+v[2].toFixed(2));text(203,73,'水 33',blue);
  text(229,137,'土粒 '+v[0].toFixed(2));
  return finish('各相體積 cm³ · 補水排除空氣');
 case 'soil-foundations-4':
  path('M40 157V144H45L80 24H110V157Z',ink,2,sand);
  path('M110 24V157H298Z',blue,2,'#dceaf8');
  arrow(236,113,111,113,'thrust');arrow(81,52,81,135,'weight');
  arrow(59,176,165,176,'resistance',teal);
  text(226,91,'Pa',rust);text(60,107,'W',rust);text(217,182,'μN＋caB',teal);
  return finish('壓力算至底板底 · 土壓合力距底 2 m');
 case 'soil-foundations-2':
  box(46,43,116,116,sand);
  path('M28 160H178',ink,6);arrow(103,150,103,22,'drain',blue);
  text(255,48,'頂面排水',blue);text(254,100,'Hdr＝8 m');text(254,157,'不透水岩盤');
  return finish('單向排水 · 排水距離取全層厚');
 case 'soil-foundations-3':
  box(46,43,116,116,sand);
  guide('M35 115H191');dot(103,115,4);path('M31 43H183',blue,3);arrow(182,157,182,45,'head',blue);
  text(259,49,'新水位',blue);text(251,120,'觀察點 z');text(251,167,'原水位');
  return finish('示意 · 觀察點在原水位以上 2 m');
 }
}

export function specialtyFigure(q){
 const fn=({'soil-foundations':soil,'structural-analysis':analysis,'structural-dynamics':dynamics,'reinforced-concrete':concrete,'steel-structures':steel})[q.topic];
 const g=canvas({model:q.id,title:q.title},true),k=q.year*10+q.no,v=q.fields.map(f=>f.value);
 if(q.year===115)return figures115(g,q,v)??forceSketch(g,q.topic,k,v);
 return fn?.(g,k,v)??forceSketch(g,q.topic,k,v);
}
