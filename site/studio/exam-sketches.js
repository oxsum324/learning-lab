// 題設示意圖僅標示已知條件，避免在閉卷作答前揭露未知量。
import {focusSketch} from './focus-sketches.js?v=0.59.1';
const ink='#213f50',teal='#14695f',accent='#ad4927',pale='#e1efea',sand='#f4e4c9',blue='#296b92';
export function examSketch(id){
 const el=(name,attributes)=>{
  const e=document.createElementNS('http://www.w3.org/2000/svg',name);
  for(const [key,value] of Object.entries(attributes))e.setAttribute(key,value);
  return e;
 };
 const svg=el('svg',{viewBox:'0 0 340 206',class:'exam-sketch',role:'img'});
 const path=(d,c=ink,w=2,dash=false,meta={})=>svg.append(el('path',{d,fill:'none',stroke:c,'stroke-width':w,'stroke-dasharray':dash?'5 4':'none','stroke-linejoin':'round',...meta}));
 const rect=(x,y,width,height,fill=pale,stroke=teal)=>svg.append(el('rect',{x,y,width,height,stroke,fill,'stroke-width':1.6}));
 const dot=(cx,cy,r=4,fill=ink)=>svg.append(el('circle',{cx,cy,r,fill,stroke:ink}));
 const label=(x,y,value,fill=ink)=>{
  const t=el('text',{x,y,fill,'text-anchor':'middle','font-size':15,'font-weight':600});
  t.textContent=value;svg.append(t);
 };
 const arrow=(x,y,u,v,c=accent)=>{
  const a=Math.atan2(v-y,u-x),dx=8*Math.cos(a),dy=8*Math.sin(a);
  path('M'+x+' '+y+'L'+u+' '+v+'M'+(u-dx+dy/2)+' '+(v-dy-dx/2)+'L'+u+' '+v+'L'+(u-dx-dy/2)+' '+(v-dy+dx/2),c,2.5,false,{'data-vector':'exam','data-dir':(v===y?'':v>y?'向下':'向上')+(u===x?'':u>x?'向右':'向左')});
 };
 const pin=(x,y,roller=false)=>{
  path('M'+(x-10)+' '+(y+15)+'l10 -15l10 15Z',ink,2,false,{'data-support':roller?'roller':'pin'});
  if(roller)for(const dx of [-6,6])dot(x+dx,y+19,3);
 };
 const bars=(x,y,n,dx)=>{for(let i=0;i<n;i++)dot(x+i*dx,y,4,accent);};
 const datum=(x,y,u,v)=>path('M'+x+' '+y+'L'+u+' '+v,blue,1.5,true);
 let title='';
 if(id.startsWith('focus:')){
  title=focusSketch(id.slice(6),{path,rect,dot,label,arrow,pin,bars,datum,ink,teal,accent,sand,blue});
  svg.setAttribute('aria-label',title+'（示意，尺寸依題設）');
  return svg;
 }
 switch(id){
  case 'sa-e1':
  case 'sa-e5':{
   const rigid=id==='sa-e5';
   title=rigid?'剛梁門架與柱端塑性容量，單位 kN·m':'兩端固定的單跨門架';
   path('M83 164V50H254V164',teal,4);
   path('M254 50V164',teal,7);path('M83 50H254',teal,rigid?10:5);
   path('M65 165H101M236 165H272',ink,5,false,{'data-support':'fixed'});
   arrow(16,50,77,50);label(45,37,rigid?'P':'126 kN',accent);
   label(168,32,rigid?'剛性頂梁':'6 m');label(39,114,'4 m');
   if(rigid){
    label(168,112,'端矩容量');label(110,77,'120');label(225,77,'240');label(110,155,'60');label(225,155,'240');label(168,193,'單位 kN·m');
   }else{
    label(83,190,'A');label(87,33,'B');label(254,33,'C');label(254,190,'D');label(168,109,'左、右柱 EI');label(168,133,'1 ︰ 2',teal);
   }
   break;
  }
  case 'sa-e2':
   title='三桿桁架，右支承下沉';
   path('M74 162L170 34L266 162Z',teal,4);pin(74,162);pin(266,162,true);
   arrow(170,6,170,29);label(222,22,'120 kN',accent);
   label(170,66,'C');label(55,161,'A');label(280,152,'B');label(170,189,'6 m');label(96,86,'e ?');datum(44,34,44,162);label(22,105,'4 m');label(170,149,'ΔT ?');
   arrow(302,115,302,161);label(292,102,'10 mm',accent);break;
  case 'sa-e3':
   title='內鉸 C 兩側的梁及車行方向';
   path('M28 116H308',teal,5);pin(28,116);pin(148,116,true);pin(308,116,true);dot(188,116,6,'white');
   path('M88 99V131',accent,2);label(88,94,'E',accent);
   for(const [x,s] of [[28,'A'],[148,'B'],[188,'C'],[308,'D']])label(x,99,s);
   for(const [x,s] of [[28,'0'],[88,'3'],[148,'6'],[188,'8'],[308,'14 m']])label(x,163,s);
   arrow(106,57,106,85);arrow(146,57,146,85);label(83,44,'80 kN',accent);label(166,44,'40 kN',accent);arrow(208,55,278,55);label(244,40,'車行',accent);label(126,22,'軸距 2 m');break;
  case 'sa-e4':
   title='變斷面梁、導向端及彈簧';
   path('M42 45V115',ink,6,false,{'data-support':'fixed-left'});path('M42 80H162',teal,9);path('M162 80H282',teal,4);
   label(43,33,'A');label(105,62,'8,000');label(215,62,'4,000');label(104,109,'2 m');label(219,109,'2 m');
   arrow(282,28,282,74);label(282,20,'37 kN',accent);
   rect(275,75,14,12);path('M292 58V109M282 87v9l-9 6 18 9-18 9 18 9-9 7v10M265 146H299');
   label(249,95,'B');label(209,141,'400 kN/m');arrow(313,146,313,175);label(268,179,'10 mm',accent);
   label(104,181,'EI（kN·m²）');break;
  case 'rc-e1':
   title='雙筋 T 形梁的上下鋼筋位置';
   rect(128,42,84,136);rect(58,38,224,22);
   bars(140,57,4,20);bars(146,150,3,24);bars(146,164,3,24);label(170,26,'80 cm');label(170,197,'30 cm');
   label(68,96,'壓筋 4-D22');label(68,118,'d′ 待求');label(66,158,'拉筋 6-D32');label(265,85,'翼厚 8 cm');label(266,158,'h＝65 cm');break;
  case 'rc-e2':
   title='柱三層縱向鋼筋與距受壓緣深度';
   rect(48,26,128,160);label(112,18,'受壓緣',accent);label(251,19,'40 × 50 cm');
   for(const [y,s] of [[42,'4-D22 · 5 cm'],[106,'2-D22 · 25 cm'],[170,'4-D22 · 45 cm']]){
    datum(177,y,223,y);label(267,y+5,s);
    if(y===106)bars(67,y,2,90);else bars(67,y,4,30);
   }break;
  case 'rc-e3':
   title='兩柱面間的耐震梁及上下筋';
   rect(25,45,31,122);rect(284,45,31,122);rect(56,79,228,56);
   path('M42 88H298M42 126H298',accent,3);
   for(let x=77;x<271;x+=31)arrow(x,45,x,74);
   label(170,31,'5.8 tf/m',accent);label(170,112,'5-D29  /  4-D25');label(170,157,'淨跨 6 m');label(170,186,'頂筋 / 底筋，h＝62 cm');break;
  case 'rc-e4':
   title='預力梁跨中偏心距';
   rect(56,21,69,168);datum(40,105,268,105);dot(91,149,6,accent);
   path('M95 149H198',accent,1.5);arrow(172,107,172,146);
   label(228,37,'40 × 100 cm');label(222,92,'形心軸');label(225,134,'e（向下）',accent);label(228,174,'鋼腱位置');break;
  case 'rc-e5':
   title='獨立基腳平面與柱面，未標檢核線';
   rect(28,30,160,160);rect(97,99,22,22,sand,ink);label(108,22,'3 m');
   path('M119 110H205V77');label(266,66,'中央柱');label(262,98,'40 × 40 cm');dot(108,110,8,'white');path('M103 105l10 10m0 -10l-10 10',accent);label(263,150,'軸壓 216 tf',accent);break;
  case 'st-e1':
   title='一道弱軸側撐分割鋼柱';
   path('M130 25V177',teal,8);path('M130 108H211',accent,4);dot(130,108);label(249,113,'側撐',accent);
   label(169,61,'720−h');label(162,151,'h');label(60,104,'720 cm');
   arrow(130,3,130,22);arrow(130,201,130,180);label(244,38,'兩軸 K＝1');break;
  case 'st-e2':
   title='兩螺栓線的端距與孔距';
   rect(34,36,236,138);
   for(const y of [70,140])for(const x of [69,121])dot(x,y,7,'white');
   datum(69,30,69,145);datum(121,30,121,145);
   label(49,24,'e');label(99,24,'6 cm');label(192,110,'線距 12 cm');
   arrow(269,105,322,105);label(301,84,'64 tf',accent);label(74,194,'自由端');break;
  case 'st-e3':
   title='四片組合斷面，各板寬乘高';
   rect(46,23,120,8);rect(104,31,4,144);rect(66,175,80,8);rect(66,183,80,8,sand,accent);
   label(246,32,'30 × 2 cm');label(246,96,'1 × 36 cm');label(246,164,'20 × 2 cm');label(246,188,'20 × 2 cm',accent);break;
  case 'st-e4':
   title='跨中側撐位置與簡支梁';
   path('M34 125H306',teal,6);pin(34,125);pin(306,125,true);
   for(let x=42;x<=300;x+=32)arrow(x,64,x,113);
   label(170,36,'D＝2 tf/m，活載 wL',accent);datum(170,52,170,150);
   label(170,166,'選配跨中側撐（無鉛直反力）');label(170,190,'10 m');break;
  case 'st-e5':
   title='兩條鉛直銲道與偏心載重';
   datum(35,106,311,106);datum(137,25,137,181);
   path('M85 28V184M189 28V184',teal,6);dot(137,106);label(154,94,'O');arrow(137,54,137,18,blue);label(160,29,'+y',blue);arrow(211,106,261,106,blue);label(243,91,'+x',blue);
   label(41,88,'24 cm');label(137,198,'16 cm');label(240,127,'e＝24 cm');arrow(293,39,293,104);label(293,27,'24 tf',accent);break;
  case 'sd-e1':
  case 'sd-e2':
  case 'sd-e5':{
   title='樓層位移由下往上編號';
   const n=id==='sd-e2'?3:2;
   path('M24 177H212',ink,5);path('M52 177V'+(177-52*n)+'M182 177V'+(177-52*n),teal,3);
   for(let i=1;i<=n;i++){
    const y=177-52*i;
    path('M40 '+y+'H194',ink,7);arrow(200,y,264,y);label(286,y+5,'u'+i,accent);
   }
   if(id==='sd-e5'){
    path('M118 73v20M102 93h32M100 88v23h36V88M118 111v14',accent,3);
    label(117,49,'層間消能器',accent);
   }else if(id==='sd-e1'){
    label(166,21,'m（kN·s²/m），k（kN/m）');
    label(116,59,'m₂＝100');label(116,107,'m₁＝200');
    label(263,102,'k₂＝10,000');label(263,159,'k₁＝20,000');
    label(119,198,'地面固定，初速為零');
   }else label(119,198,n===2?'初速為零':'地表同向輸入');
   break;
  }
  case 'sd-e3':
   title='受簡諧力的彈簧阻尼系統';
   path('M33 39V161',ink,6);rect(164,66,66,70);label(197,106,'m');
   path('M33 79h30l7 -10 10 20 10 -20 10 20 10 -20 7 10H164',teal);
   path('M33 119H90M90 108V130M80 106H114V132H80M114 119H164',teal);
   arrow(230,100,310,100);label(278,78,'F(t)',accent);label(90,55,'k');label(90,155,'c');label(179,185,'6、12 rad/s');break;
  case 'sd-e4':
   title='第三層三道構架與偏心方向，平面圖';
   rect(32,45,276,110);
   for(const [x,s] of [[66,'−6 m'],[170,'0'],[274,'6 m']]){
    path('M'+x+' 57v85',teal,x===170?8:4);label(x,178,s);
   }
   arrow(196,129,196,68);label(221,105,'V₃',accent);
   datum(144,129,144,68);path('M139 76L144 68L149 76',blue);
   label(170,199,'偏心 ＋1.5 m 或 −1.5 m（虛線）',blue);
   label(170,30,'構架勁度比 1 ︰ 2 ︰ 1');break;
  case 'sf-e1':
   title='三軸壓縮試驗的主應力與量測孔壓';
   rect(126,59,88,105,sand,ink);label(170,119,'u',blue);
   arrow(170,23,170,56);arrow(170,192,170,167);label(223,32,'σ₃＋q',accent);
   arrow(76,112,121,112);arrow(264,112,219,112);label(56,117,'σ₃');label(284,117,'σ₃');break;
  case 'sf-e2':
   title='兩次載重的增量與觀察時間';
   path('M40 29V157H313');path('M62 157V118H168V42H274',teal,4);
   datum(274,42,274,157);label(110,103,'＋40');label(226,30,'再加 80 kPa');
   label(62,182,'第 0 年');label(168,182,'第 1 年');label(274,182,'第 2 年');break;
  case 'sf-e3':
   title='趾端、踵端與水位，牆底揚壓由左向右增加';
   rect(149,51,170,102,sand,sand);rect(149,103,170,50,'#cce5ee','#cce5ee');
   path('M47 153L90 51H149V153Z',teal,3);path('M30 153H320');
   datum(149,103,320,103);label(245,92,'砂土');label(256,132,'水位高 h',blue);
   for(const x of [155,195,235,275,315])arrow(x,24,x,49);
   label(234,18,'q＝12 kPa',accent);
   for(const y of [66,89,113,141])arrow(151+(y-30)*.54,y,151,y);
   arrow(100.55,64,100.55,145);label(80,39,'480 kN/m',accent);
   label(32,179,'趾');label(165,192,'踵');label(38,95,'6 m');label(95,198,'4 m');label(253,181,'重心距趾 2.1 m');
   for(const x of [72,98,124,149])arrow(x,156+(x-47)*.28,x,154,blue);break;
  case 'sf-e4':
   title='單樁土層與臨界深度';
   rect(26,18,284,30,'#e5e7dd',ink);rect(26,48,284,88,sand,ink);rect(26,136,284,57,'#d7e8eb',ink);
   rect(68,8,26,162,ink,ink);datum(96,114,310,114);
   for(const x of [58,104]){
    arrow(x,20,x,46);arrow(x,90,x,54,teal);arrow(x,131,x,98,teal);arrow(x,169,x,141,teal);
   }
   arrow(81,199,81,172,teal);label(209,39,'填土 0～3 m　負摩擦 ↓',accent);
   label(206,75,'砂土 3～15 m');label(206,106,'臨界 12 m',blue);label(206,170,'黏土 15 m 以下');break;
  case 'sf-e5':
   title='上橫板與直肢的平面位置';
   rect(92,17,156,52,sand,accent);rect(144,69,52,104);
   datum(33,95,308,95);datum(170,4,170,181);dot(170,95);label(119,112,'O');
   label(211,49,'200');label(231,140,'150');path('M182 135H211');
   label(292,74,'y＝2');label(292,29,'y＝6');label(243,181,'y＝−6');label(170,200,'尺寸 m，壓力 kPa');label(66,49,'寬 12');label(74,151,'寬 4');break;
  case 'sa-e1-1':
   title='共同側移 d 與兩個順時針轉角 b、c';
   path('M63 172V64H237V172',ink,2,true);
   path('M63 172C63 136 82 98 88 64C146 73 204 49 262 64C253 99 237 136 237 172',teal,4);
   datum(63,31,63,64);datum(88,31,88,64);arrow(63,31,88,31);label(77,23,'d',accent);
   for(const [x,s] of [[88,'b'],[262,'c']]){
    path('M'+(x-20)+' 55a22 22 0 1 1 39 20l1 -8m-1 8l8 -2',accent);
    label(x+30,45,s,accent);
   }
   label(151,151,'虛線為原位');break;
  case 'sa-e3-1':
   title='A 反力與 E 彎矩的單位力影響線';
   path('M30 71H315M30 144H315',ink,1.5);
   for(const [x,s] of [[32,'A'],[92,'E'],[152,'B'],[192,'C'],[312,'D']]){
    datum(x,33,x,175);label(x,195,s);
   }
   path('M32 26L192 86L312 71',teal,3);path('M32 144L92 99L192 174L312 144',accent,3);
   label(32,20,'1',teal);label(224,40,'Rₐ',teal);label(219,98,'−1/3',teal);
   label(65,97,'1.5',accent);label(220,181,'−1',accent);label(267,126,'Mᴇ (m)',accent);break;
  case 'sa-e5-2':
   title='降伏後的側推曲線，斜率逐段減小';
   path('M40 23V171H321');
   for(const [x,y,s] of [[115,99,'10'],[190,45,'20'],[265,39,'30']]){
    datum(x,y,x,171);dot(x,y,4,accent);label(x,191,s);
   }
   path('M40 171L115 99L190 45L265 39H318',teal,3);
   label(73,20,'P (kN)');label(89,93,'90');label(158,38,'157.5');label(265,29,'165');label(300,151,'d (mm)');break;
  case 'rc-e1-3':
   title='等值壓力塊分為外伸翼板和中央腹板，縱向放大';
   rect(15,36,50,64,sand,accent);rect(95,36,50,64,sand,accent);rect(65,36,30,74);
   bars(68,92,4,10);datum(28,123,155,123);
   label(82,24,'壓緣');label(80,149,'中性軸',blue);
   label(239,51,'翼板合力 y＝4');label(238,80,'腹板 y＝4.906');label(234,109,'壓筋 y＝6.38');label(240,154,'拉筋 y＝55.01');label(170,189,'y 從頂緣量起（cm）');break;
  case 'rc-e2-3':
   title='偏心距固定時的載重線與兩點間的近似交點';
   path('M39 20V177H312');path('M39 177L282 46.82',blue,2);
   path('M216 103.2L231 45.95',teal,4);
   dot(216,103.2);dot(231,45.95);dot(222.3,78.8,5,accent);
   label(69,23,'P (tf)');label(267,196,'M (tf·m)');label(172,49,'平衡點');
   label(254,126,'第二點');label(136,84,'交點',accent);path('M157 79H215',accent,1.5);
   label(161,159,'M＝0.32P',blue);break;
  case 'rc-e3-1':
   title='負彎矩時下緣受壓，正彎矩時上緣受壓';
   for(const [x,y,h,s] of [[45,125,35,'負彎矩'],[215,40,22,'正彎矩']]){
    rect(x,40,80,120);rect(x,y,80,h,sand,accent);bars(x+10,50,5,15);bars(x+13,150,4,18);label(x+40,27,s);
   }
   label(170,188,'橘色區為等值壓力塊',accent);break;
  case 'rc-e4-2':
   title='偏心距可行範圍，兩段重合才可行';
   label(50,52,'移交');label(50,98,'使用');label(50,144,'交集');
   path('M98 47H238M218 93H302',teal,8);path('M218 139H238',accent,9);
   datum(218,28,218,161);datum(238,28,238,161);
   label(98,76,'15');label(302,120,'32');label(187,179,'25');label(277,179,'26.667 cm');break;
  case 'rc-e5-2':
   title='平面圖上分清單向切線與封閉沖切周界，取 d＝50 cm';
   rect(24,30,144,144);rect(86.4,92.4,19.2,19.2,ink,ink);
   path('M74.4 80.4H117.6V123.6H74.4Z',accent,2.5,true);datum(129.6,30,129.6,174);
   label(247,61,'單向剪力',blue);label(247,87,'外移 50 cm');label(247,128,'沖切周界',accent);label(247,154,'外移 25 cm');break;
  case 'st-e2-1':
   title='直線淨斷面與包住四孔的塊狀剪斷路徑';
   rect(43,30,210,144);
   for(const y of [66,138])for(const x of [67,103])dot(x,y,6,'white');
   datum(67,30,67,174);path('M43 66H103V138H43',accent,3,true);
   label(188,62,'剪線',accent);label(181,108,'橫向拉線',accent);label(187,146,'剪線',accent);
   arrow(257,102,314,102);label(97,195,'淨斷面',blue);break;
  case 'st-e3-2':
   title='塑性中性軸切過腹板，兩側壓拉面積相等';
   rect(22,20,120,8);rect(80,28,4,112);rect(80,140,4,32,sand,accent);
   rect(42,172,80,16,sand,accent);
   rect(226,20,60,120);rect(166,140,60,48,sand,accent);datum(20,140,311,140);
   label(164,85,'30 cm');label(255,58,'＋Fy');label(196,172,'−Fy',accent);break;
  case 'sd-e1-2':
   title='第一振態同向，第二振態反向';
   path('M15 167H325');datum(56,32,56,167);datum(250,32,250,167);
   path('M56 167L93 103L130 39',teal,3);path('M250 167L287 103L213 39',accent,3);
   for(const [x,y,s] of [[93,103,'1'],[130,39,'2'],[287,103,'1'],[213,39,'−1']]){
    dot(x,y);label(x+15,y-9,s);
   }
   label(98,192,'第一振態');label(251,192,'第二振態');break;
  case 'sf-e1-1':
   title='甲乙兩有效應力莫爾圓上半部與共同切線';
   path('M26 17V166H325');label(18,19,'τ');label(316,187,'σ′');
   for(const [x,r,s] of [[107,45,'甲'],[215,99,'乙']]){
    path('M'+(x-r)+' 166a'+r+' '+r+' 0 0 1 '+(2*r)+' 0',teal,2.6);
    dot(x,166,3);label(x,155,s);
    const end=x-r/2,y=166-r*Math.sqrt(3)/2;
    datum(x,166,end,y);dot(end,y,4,accent);
   }
   path('M26 160.804L270 19.93',accent,2);label(115,45,'τ＝c′＋σ′tanφ′',accent);
   label(107,187,'180');label(215,187,'420');break;
  case 'sf-e2-2':
   title='孔隙比與有效應力對數的分段關係';
   path('M43 24V167H316');label(26,31,'e');
   datum(54,39,54,167);datum(165,53,165,167);datum(305,148,305,167);
   path('M54 39L165 53',teal,3);path('M165 53L305 148',accent,3);dot(165,53);
   label(88,77,'Cs＝0.08',teal);label(257,64,'Cc＝0.36',accent);
   label(54,186,'80');label(165,186,'120');label(292,186,'200');label(128,141,'log₁₀ σ′');break;
  case 'sf-e4-1':
   title='砂層有效覆土應力與有上限的單位側阻';
   path('M39 41H160M39 41V169M192 41H321M192 41V169');
   path('M39 41L71.4 41L143.4 161H39',teal,2.7);
   path('M192 41H233.47L302.59 131V161H192',accent,2.7);datum(39,131,318,131);
   label(17,46,'3');label(17,136,'12');label(17,166,'15');label(20,191,'m');label(103,26,'σ′v (kPa)');label(253,26,'fs (kPa)');
   label(127,187,'174',teal);label(283,187,'46.08',accent);break;
  case 'sf-e5-1':
   title='橫板用大矩形扣除空白，直肢分成上下兩矩形，以右半面示意';
   rect(35,31,102,102,sand,accent);rect(35,99,102,34,'white',ink);dot(35,133);
   rect(207,64,34,34,sand,accent);rect(207,98,34,102);dot(207,98);
   label(86,66,'橫板保留區');label(85,122,'扣 6 × 2');label(33,156,'O');label(86,23,'原矩形 6 × 6');label(191,104,'O');
   label(282,84,'2 × 2');label(282,159,'2 × 6');label(224,43,'直肢');break;
  default:
   if(/-\d$/.test(id))return null;
   throw Error('未設定題圖 '+id);
 }
 svg.setAttribute('aria-label',title);
 return svg;
}
