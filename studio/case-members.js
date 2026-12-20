import {beamLayout} from '../beam-depth.js?v=0.35.0';
import {kText} from './column-length.js?v=0.35.0';
import {ink,teal,rust,blue,grey,pale,water,sand} from './case-art.js?v=0.35.0';

function flexure({id,p,alt,worked,box,path,text,dot,depth,dim,val,arrow}){
 const t=id==='tbeam',b=t?p.bf:p.b*(alt?2:1),w=t?218:alt?181:115;
 const left=145-w/2,hf=t?p.hf*(alt?.5:1):0,web=t?w*p.bw/b:w;
 const layout=beamLayout(p),top=54,scale=layout?127/p.h:107/p.d,bar=top+scale*p.d,h=t?Math.max(11,Math.round(scale*hf)):0;
 if(t){
  box(145-web/2,top+h,web,127-h);
  box(left,top,w,h);
  text(301,22,val('hf','hf',alt?.5:1),blue,14);
  path(`M${145+w/2} ${top+h/2}h13V33`,blue,1.5);
  text(145,124,val('bw'),blue,14);
 }else box(left,top,w,127);
 dim(left,left+w,34,val(t?'bf':'b',t?'bf':alt?'2b':'b',!t&&alt?2:1));
 if(layout)depth(17,top,181,'h');
 depth(t?266:249,top,bar,'d');
 text(278,184,layout?(worked?'d = '+Number(p.d.toFixed(3))+' mm':'h = '+p.h+' mm'):val('d'),blue,14);
 if(layout){
  const inset=(p.cover+layout.tieDiameter/2)*scale;
  box(145-web*.41,top+inset,web*.82,127-2*inset,'none',grey);
  const slots=layout.layers[0].count-1;
  for(const r of layout.layers){
   const y=top+127-scale*r.y;
   if(!p.outerCount)path('M'+(145-web*.31)+' '+y+'h'+web*.62,teal,3);
   else for(let i=0;i<r.count;i++){
    // Place upper bars directly above bars in the row below.
    const slot=Math.round(i*slots/Math.max(1,r.count-1));
    dot(145+(slot-slots/2)*web*.62/Math.max(1,slots),y,4,teal);
   }
  }
 }else if(!p.As||(!p.barCount&&worked))path('M'+(145-web*.31)+' '+bar+'h'+web*.62,teal,3);
 else{
  const n=p.barCount??3,per=t?3:4,rows=Math.ceil(n/per),last=n-(rows-1)*per;
  for(let j=0;j<rows;j++){
   const k=Math.min(n-j*per,per);
   for(let i=0;i<k;i++)dot(145+(i-(k-1)/2)*web*.63/Math.max(1,k-1),bar+((rows-1)*(per*(rows-2)/2+last)/n-j)*10,4,teal);
  }
 }
 if(worked){
  // Calculate block location from this instance, including the flange branch.
  const area=p.As*p.fy/(.85*p.fc),a=t&&area>b*hf?hf+(area-b*hf)/p.bw:area/b;
  if(Number.isFinite(a)){
   const y=scale*a;
   box(left,top,w,t?Math.min(y,h):y,sand,rust);
   if(t&&y>h)box(145-web/2,top+h,web,y-h,sand,rust);
  }
  arrow(left-22,top+6,left-2,top+6,'compression');
  arrow(145+web/2+1,bar,145+web/2+32,bar,'tension',teal);
 }
 return worked?'橘色為等值壓力塊，d 量至拉筋形心':p.barCount?'受拉筋 '+p.barCount+'-D'+p.barSize:val('As','受拉 As');
}

function steelH({p,alt,path,text,dim,depth,guide,val}){
 const w=138,x=143,y=49,H=124,t=H*p.tf/(p.h||300),web=w*p.tw*(alt?2:1)/p.b;
 path(`M${x-w/2} ${y}h${w}v${t}H${x+web/2}V${y+H-t}h${(w-web)/2}v${t}h-${w}v-${t}H${x-web/2}V${y+t}H${x-w/2}Z`,ink,2,water);
 guide('M36 111H237');text(31,105,'x',blue);text(239,105,'x',blue);
 dim(74,212,33,val('b',p.H?'bf':'b'));depth(306,49,173,p.H?'H':'h');
 text(289,187,val('h',p.H?'H':'h'),blue,14);
 path(`M${x+web/2} 134H176L191 151`,blue,1.5);text(238,157,val('tw','tw',alt?2:1),blue,14);
 path('M212 54H228L239 36',blue,1.5);text(279,29,val('tf'),blue,14);
 return 'x 軸通過形心，平行翼板';
}

function column({id,alt,worked,p,basis,columnInfo,support,path,arrow,box,dot,dim,guide,text,moment,val}){
 if(id==='rc-column'){
  box(97,66,166,81);
  const n=(p.barCount??6)/2;
  for(let i=0;i<n;i++)for(const y of [80,133])dot(111+138*i/(n-1),y,5,teal);
  text(180,111,val('Ag'),blue);
  text(180,40,p.barCount?'全柱 '+p.barCount+'-D'+p.barSize:val('Ast'));
  return '全斷面同心受壓，α = '+(alt?'0.80':'0.85');
 }
 if(id==='buckling'){
  const {row,k}=columnInfo,free=row?.id==='e';
  path('M164 50V167',teal,6);
  arrow(164,9,164,44,'compression');
  text(231,26,'軸心壓力',rust);
  text(75,111,basis&&p.L===undefined?'柱長 L':val('L'),blue);
  text(275,99,'K = '+(row?kText(k):Number(k.toPrecision(6))),blue,19);
  text(275,129,row?(k===1?'Lₑ = L':'Lₑ = '+k+'L'):'Lₑ = KL',teal);
  if(!row){
   arrow(164,190,164,172,'compression');
   return '舊題依指定有效長度，未指定支承';
  }
  if(worked)path(free?'M164 167C164 116 179 82 206 50':'M164 167C211 128 211 89 164 50',blue,2.5,'none','5 4');
  support(164,167,free?'fixed':'pin');
  if(!free){support(164,50,'column-top');dot(164,167,4,'white');}
  text(103,56,free?'自由端':'鉸接',ink);
  text(103,174,free?'固定端':'鉸接',ink);
  if(basis==='design')return '固定－自由 · 設計建議值';
  return free?'理想懸臂柱 · 上端可側移、可轉動':'理想雙鉸柱 · 兩端皆無側移';
 }
 path('M167 54V164',teal,7);arrow(167,12,167,49,'compression');arrow(167,190,167,169,'compression');
 const slender=id==='magnify';
 if(slender){
  moment(130,57,false);moment(130,158,true);
  text(67,59,'M₁',rust);text(67,163,'M₂',rust);
 }else{
  guide('M145 109H187');moment(113,109,true);text(67,113,'M',rust);
 }
 text(254,30,slender?val('r','Pu/Pc',alt?1.5:1):val('Pu'),rust,15);
 if(slender){
  text(257,111,'m = '+String(p.m).replace('-','−'));
  if(worked)path('M167 54Q226 109 167 164',blue,2,'none','4 4');
  return '無側移，單曲率，柱間無橫載';
 }
 text(257,108,val('Mr','彎矩比',alt?1.5:1),blue,15);
 return '壓彎示意，端矩分布未指定';
}

function prestress({id,alt,path,text,dot,arrow,guide,box,depth,val}){
 const range=id==='prestress-range',y=!range&&alt?66:148;
 box(95,34,152,146);guide('M61 107H272');
 text(170,99,'形心軸',blue);dot(171,y,5);
 arrow(39,y,93,y,'prestress-left');arrow(307,y,249,y,'prestress-right');
 depth(207,Math.min(107,y),Math.max(107,y),range?'e':val('e','e',alt?-1:1));
 text(170,22,val('P'),rust);
 return range?(alt?'下緣壓應力上限減半':'下偏心距 e ≥ 0'):(alt?'向下為正，預力線在形心上方':'預力線位於形心下方');
}

function weld({alt,box,path,dim,text,val,guide}){
 box(50,142,260,21);box(161,38,28,104);
 for(const side of alt?[-1,1]:[-1]){
  const x=175+14*side;
  path(`M${x} 142v-53l${53*side} 53Z`,rust,2,sand);
  path(`M${x} 142l${26.5*side} -26.5`,teal,3);
 }
 guide('M134 115H98');text(71,119,'te',teal);
 dim(108,161,189,'w');text(85,58,val('w'),rust,15);text(264,65,val('L'),blue,15);
 return alt?'對稱雙道，每道有效長 L':'單道角銲，綠線為有效喉厚';
}

function eccentric({p,alt,worked,box,path,dot,guide,arrow,text,dim,val}){
 const x=180+(alt?-1:1)*57*p.e/p.a;
 box(100,41,160,144);guide('M180 23V188M84 113H276');
 for(const u of [123,237])for(const y of [55,171])dot(u,y,7,u===237&&y===55?rust:'white');
 arrow(x,52,x,145,'V');text(x,167,'V ↓',rust);
 dim(Math.min(180,x),Math.max(180,x),31,val('e','e',alt?-1:1));
 text(166,106,'O');dot(180,113,3,ink);text(180,134,val('a'),blue,14);text(180,157,val('b'),blue,14);
 if(worked){
  arrow(237,55,alt?201:273,55,'torsion-x',blue);
  arrow(237,55,237,alt?34:90,'torsion-y',blue);
 }
 return worked?'藍箭頭僅示上右栓扭矩分量':'橘點為指定上右栓 (+a, +b)';
}

export const members={
 'rc-flexure':flexure,tbeam:flexure,'rc-column':column,magnify:column,buckling:column,
 'steel-interaction':column,interaction:column,prestress,'prestress-range':prestress,
 'h-section':steelH,weld,eccentric,
 'rc-shear'({p,alt,worked,box,path,text,dot,dim,depth,val}){
  if(!p.fc){
   box(33,51,245,112);
   for(let x=48;x<=264;x+=36)path('M'+x+' 55v100',teal,2.5);
   path('M48 147l'+(alt?90*Math.sqrt(3):90)+' -90',rust,5);
   path('M48 147H253',ink);
   text(174,128,alt?'θ = 30°':'θ = 45°',rust);
   if(p.barCount)text(181,186,'每組有效肢 '+p.barCount+'-D'+p.barSize,teal,14);
   dim(156,192,38,'s');depth(291,57,147,'d');
   return val('s')+'　'+(p.mainSize?(worked?'d = '+p.d+' mm':'h = '+p.h+' mm'):val('d'));
  }
  const top=49,H=116,by=top+H*p.d/p.h,pitch=alt?60:30;
  box(14,top,178,H);
  for(let x=26;x<=181;x+=pitch)path('M'+x+' 54V158',teal,2.3);
  path('M20 '+by+'H186',ink,2.7);
  path('M33 '+by+'L'+(33+by-top)+' '+top,rust,4);
  text(137,127,'斜裂縫',rust,14);
  dim(86,86+pitch,34,alt?'2s':'s');
  depth(205,top,by,'d');
  text(100,186,'每組有效肢 '+p.barCount+'-D'+p.barSize,teal,14);
  const w=H*p.b/p.h,left=277-w/2,cover=(p.cover+beamLayout(p).tieDiameter/2)*H/p.h;
  dim(left,left+w,34,'b');depth(333,top,top+H,'h');
  box(left,top,w,H);
  box(left+cover,top+cover,w-2*cover,H-2*cover,'none',teal);
  if(p.barCount===4)box(277-w*.19,top+cover+2,w*.38,H-2*cover-4,'none',teal);
  for(let i=0;i<p.outerCount;i++)dot(277+(i-1.5)*w*.19,by,3.1,ink);
  text(277,186,'底筋 '+p.outerCount+'-D'+p.mainSize,ink,14);
  return (alt?'2s = '+(2*p.s)+' mm':val('s'))+'　'+(worked?'d = '+p.d+' mm':'h = '+p.h+' mm');
 },
 torsion({p,alt,box,arrow,text,val,dot,dim,depth,path}){
  if(p.tieSize){
   box(69,36,100,152);
   const d=alt?20:14,x=69+d,y=36+d,u=169-d,v=188-d;
   box(x,y,u-x,v-y,'none',teal);
   for(const a of [[x+4,y,u-4,y],[u,y+6,u,v-5],[u-4,v,x+4,v],[x,v-6,x,y+5]])arrow(...a,'shear-flow');
   for(const i of [x+8,u-8])for(const j of [y+8,112,v-8])dot(i,j,4,blue);
   dim(69,169,30,'b＝'+p.b);
   depth(58,36,188,'h',-1);
   text(263,44,'梁深 '+p.h+' mm',blue);
   path('M'+u+' '+y+' L199 73 H210',teal,1.2);
   text(272,79,'封閉 D'+p.tieSize,teal);
   text(263,115,'縱筋 6-D16',blue);
   text(263,150,'保護層 '+p.cover+' mm');
   if(alt)text(263,174,'再增加 20 mm',rust);
   return '箭頭示剪流方向，'+val('s');
  }
  box(72,27,216,152);box(99,53,162,100,'none',teal);
  for(const a of [[111,53,246,53],[261,62,261,141],[246,153,111,153],[99,141,99,62]])arrow(...a,'shear-flow');
  text(180,110,val('Ao','Ao',alt?.75:1),blue,15);
  return '封閉剪流方向示意，'+val('s');
 },
 development({p,box,path,arrow,text,dim,val,alt}){
  box(34,56,212,102);path('M65 106H301',teal,9);arrow(302,106,342,106,'tension');
  for(const x of [111,172,233])for(const y of [88,124])arrow(x,y,x-34,y,'bond',blue);
  dim(65,246,188,'埋入長度');text(150,34,p.barSize?'1-D'+p.barSize:val('db'));text(302,85,'拉力',rust);
  return alt?'可用黏結應力降為 0.8τ':'黏結應力抵抗鋼筋拉力';
 },
 slab({alt,path,support,uniform,text,dim,val}){
  const xs=alt?[28,180,332]:[28,332];
  path('M28 107H332',teal,6);uniform(28,332,54,101);
  xs.forEach((x,i)=>support(x,110,i?'roller':'pin'));
  dim(28,xs[1],177,val('L'));if(alt)dim(180,332,177,'L');text(180,32,val('q'),rust);
  return alt?'連續板帶，帶寬 1 m，係數 1/12':'簡支板帶，帶寬 1 m';
 },
 punch({alt,box,path,text,val}){
  box(52,23,256,154);box(153,79,54,42,sand);
  const w=alt?144:120;
  path(`M${180-w/2} ${100-w/3}h${w}v${w*2/3}h-${w}Z`,rust,3,'none','6 4');
  text(180,106,'柱');text(180,46,val('bo','bo',alt?1.2:1),rust);text(180,172,val('d'));
  return '平面示意，虛線為題給臨界周界';
 },
 loss({alt,box,text,arrow,val}){
  text(180,31,val('P0','施拉 P₀'));arrow(180,42,180,78,'time',blue);
  box(85,82,190,40);text(180,108,'傳遞時刻　即時損失');
  if(!alt){arrow(180,126,180,150,'time',blue);text(180,175,'使用階段　後續損失');}
  return alt?'只計即時損失':'兩階段依時間順序計算';
 },
 asdlrfd({alt,box,text,arrow,val}){
  text(180,38,val('Rn','名義容量 Rn'));arrow(175,53,90,98,'lrfd',teal);arrow(185,53,270,98,'asd',blue);
  box(18,110,149,65);box(193,110,149,65,water);
  text(92,135,'LRFD');text(92,159,val('phi','φ',alt?.8:1));text(267,135,'ASD');text(267,159,val('Omega','Ω'));
  return '各依題給係數換算可用容量';
 },
 'steel-tension'({alt,box,arrow,dot,path,text}){
  box(56,60,248,101,water);arrow(56,111,15,111,'tension');arrow(304,111,345,111,'tension');
  for(const y of [85,136])dot(218,y,9,'white');
  path('M122 60V161',teal,3);path('M218 60V161',rust,2,'none','5 4');
  text(122,47,'毛斷面 Ag',teal);text(218,184,'淨斷面 An',rust);
  return alt?'部分傳力，U = 0.80':'全肢傳力，U = 1';
 },
 block({alt,box,arrow,dot,path,text}){
  box(44,43,238,129,water);
  for(const x of [103,193])for(const y of [76,140])dot(x,y,8,'white');
  path('M44 76H193M44 140H193',teal,3,'none','5 3');path('M193 76V140',rust,3,'none','5 3');
  arrow(282,108,342,108,'tension');text(123,30,'沿力剪切',teal);text(236,114,'橫向拉裂',rust);
  return alt?'拉力淨面積改為 At / 2':'題給塊狀路徑，孔位僅示意';
 },
 torsional({alt,path,moment,text,guide,val}){
  guide('M100 37H254M177 37V158M100 158H254');
  path('M137 18L275 75M206 46L154 156M85 127L223 184',teal,6);moment(67,90);
  text(274,135,'扭轉',rust);
  return val('L','有效長 Lt',alt?2:1);
 },
 classification({alt,box,dim,text,val}){
  box(45,91,270,alt?13:26,water);
  dim(45,315,71,val('b'));text(180,154,val('t','t',alt?.5:1));
  return '板件寬厚比，題給界限 '+val('limit');
 },
 'steel-bending'({alt,path,guide,text}){
  guide('M180 29V175M65 102H295');
  path(alt?'M180 29H103L257 175H180Z':'M180 29H103V102H257V175H180Z',teal,2,pale);
  text(75,48,'壓');text(285,170,'拉');text(263,89,'中性軸',blue);
  return alt?'彈性應力分布，初降伏 My':'全塑性應力分布，塑性彎矩 Mp';
 },
 ltb({alt,guide,path,dim,text,val}){
  guide('M45 114H315');path(alt?'M45 114Q180 12 315 114':'M45 114Q112 53 180 114Q247 175 315 114',teal,4);
  for(const x of alt?[45,315]:[45,180,315])path(`M${x} 99v30`,ink,5);
  dim(45,alt?315:180,183,val('Lb','Lb',alt?2:1));text(180,32,'等彎矩區側向變形');
  return alt?'移除中間側撐，無側撐長度加倍':'兩相鄰側撐之間量 Lb';
 },
 'steel-shear'({alt,box,path,arrow,text,val}){
  box(97,37,166,19);box(97,147,166,19);box(168,56,24,91,sand);
  arrow(212,63,212,141,'web-shear');text(243,103,'V');text(132,104,'Aw');
  return '腹板剪力　'+val('Cv','Cv',alt?.8:1);
 },
 bolt({alt,box,arrow,text,dot,path,val}){
  box(24,48,130,122,water);
  for(const x of [60,118])for(const y of [74,144])dot(x,y,8,'white');
  arrow(89,28,89,104,'V');text(128,33,'V',rust);text(89,190,val('n','栓數 n'));
  box(198,67,95,24);box(226,91,104,24,water);
  if(alt)box(198,115,95,24);
  box(251,57,17,alt?92:68,grey);
  for(const y of alt?[91,115]:[91])path(`M212 ${y}H307`,rust,2,'none','5 3');
  text(264,177,alt?'雙剪面':'單剪面',rust);
  return '剪力通過群形心，右圖為單栓剖面';
 },
 fatigue({alt,box,arrow,text,val}){
  box(67,82,226,49,water);arrow(67,107,15,107,'range');arrow(293,107,345,107,'range');
  text(180,57,val('dF','軸力範圍 ΔF'));text(180,113,val('A','A',alt?.8:1));
  return '以力的變動範圍求應力範圍';
 }
};
