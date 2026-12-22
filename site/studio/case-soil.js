import {ink,teal,rust,blue,grey,pale,water,sand} from './case-art.js?v=0.59.1';

function drainage({alt,box,arrow,depth,path,text,val}){
 box(55,49,171,112,sand);
 box(55,34,171,15,water);
 if(alt)path('M55 161H226',ink,7);
 else box(55,161,171,15,water);
 for(const x of [93,140,187]){
  arrow(x,alt?154:105,x,23,'drain-top',blue);
  if(!alt)arrow(x,105,x,187,'drain-bottom',blue);
 }
 depth(241,49,161,val('H'));
 text(140,112,alt?'僅頂面排水':'雙面排水');
 return alt?'底部不透水，排水長 H':'上下透水，最長排水距離 H/2';
}
function footing({id,p,alt,box,text,guide,uniform,val,arrow,path,dim}){
 const eccentric=id==='footing-eccentric',bearing=id==='bearing';
 box(45,97,270,70,eccentric?'white':sand);
 box(68,75,224,22);
 dim(68,292,189,val('B'));
 if(eccentric){
  const s=alt?-1:1,x=180+s*224*p.e/p.B;
  guide('M180 41V161');arrow(x,30,x,74,'P');text(180,21,val('P'),rust);
  text(alt?84:276,52,val('e','e',s),blue);
  for(let i=-3;i<=3;i++)arrow(180+i*36,140+s*i*5,180+i*36,99,'soil-reaction',teal);
  path(`M72 ${140-15*s}L288 ${140+15*s}`,teal);
  text(329,110,'+',blue,21);
  return val('L')+'，固定檢核右側（＋）';
 }
 uniform(68,292,42,73);
 if(bearing){
  text(180,27,'地表淺基礎');text(180,139,'D = 0，c = 0');
  return val('FS','安全係數',alt?1.5:1);
 }
 text(180,27,val('q'));arrow(180,103,180,153,'settlement',blue);text(224,139,'沉陷',blue);
 return val('I','沉陷影響係數 I',alt?.8:1);
}
export const soil={
 'layer-k'({alt,box,arrow,text}){
  box(55,45,250,61,sand);box(55,106,250,61,water);
  for(const [y,name] of [[75,'k₁'],[136,'k₂']]){
   text(110,y+6,name);
   if(!alt)arrow(142,y,283,y,'parallel',blue);
  }
  if(alt)arrow(201,23,201,188,'normal',blue);
  return alt?'等厚土層，垂直穿越兩層':'等厚土層，平行層面滲流';
 },
 phase({alt,p,box,text,val,depth}){
  const saturated=alt||p.S===1,S=alt?1:p.S??p.w*p.Gs/p.e;
  const top=30+65*(1-S);
  if(!saturated){box(64,30,123,top-30,'white');text(39,42,'氣');}
  box(64,top,123,95-top,water);text(126,(top+95)/2+6,'水',blue);
  box(64,95,123,85,sand);text(126,142,'土粒');
  depth(203,30,95,val('e','孔隙 e'));
  depth(203,95,180,'固體 1');
  return val('Gs')+'，'+(saturated?'飽和 S = 1':p.w?val('w') :val('S'));
 },
 effective({p,alt,box,uniform,text,dot,depth,val}){
  box(33,76,195,105,sand);box(33,76,195,6,water,blue);
  uniform(33,228,40,74);text(130,26,p.blanket?'填土厚 '+p.blanket+' m':val('q'),rust);text(285,76,'地下水位',blue);
  dot(125,154);depth(244,76,154,val('z'));text(125,123,alt?'抽水後 u = 0':'靜水壓 u',blue);
  return alt?'總應力不變，指定點表壓歸零':'超載與土重共同形成總應力';
 },
 darcy({alt,box,arrow,text,dim,val}){
  for(const y of alt?[65,123]:[95]){
   box(65,y-19,230,38,sand);arrow(80,y,204,y,'flow',blue);text(249,y+5,val('A'),blue);
  }
  text(180,26,val('dh','Δh'));text(31,101,'高');text(328,101,'低');
  dim(65,295,181,val('L'));return alt?'兩平行路徑，總通水面積 2A':'由高水頭流往低水頭';
 },
 seepage({alt,arrow,box,text,val}){
  box(39,53,282,122,sand);box(39,34,282,19,water);
  arrow(113,150,113,alt?33:72,'seepage',blue);arrow(242,67,242,158,'weight');
  text(113,174,'滲流力',blue);text(242,49,'浮重',rust);
  return val('i','向上水力坡降 i',alt?1.5:1);
 },
 compaction({alt,text,box,arrow,val}){
  box(88,31,184,52,sand);text(180,62,val('gamma','γ',alt?.95:1));
  arrow(180,84,180,130,'convert',teal);text(245,110,val('w'));
  box(88,132,184,47);text(180,162,'現地乾單位重 γd');
  return val('gdmax','試驗最大乾單位重');
 },
 'stress-increment'({alt,box,arrow,guide,dot,dim,depth,text,val}){
  const x=alt?118:205;
  box(31,76,297,102,sand);arrow(118,33,118,75,'P');text(118,26,val('P'));
  guide('M118 76V168');dot(x,156);depth(235,76,156,val('z'));
  if(!alt)dim(118,x,127,val('r'));
  return alt?'觀測點在載重軸上，r = 0':'r 自載重軸量至觀測點';
 },
 'oc-consolidation'({alt,path,text,guide,dot}){
  path('M34 27V152H330');text(19,33,'e');text(168,190,'log σ′ →');
  path('M47 45L193 76L301 142',teal,3);
  for(const [x,y,label] of [[67,49,'100'],[193,76,'150'],alt?[124,61,'120']:[278,128,'220']]){
   guide(`M${x} ${y}V152`);dot(x,y);text(x,167,label,blue);
  }
  text(193,59,'pc');text(107,35,'Cr');text(290,95,'Cc');
  return alt?'終值 120 kPa，僅再壓縮':'終值 220 kPa，跨越先期壓力';
 },
 'consolidation-time':drainage,
 mohr({alt,path,text,guide,dot,val}){
  const x=alt?148:256,y=alt?102:61;
  path('M40 31V160H331');path('M40 143L316 38',teal,3);guide(`M${x} ${y}V160`);
  dot(x,y);text(22,36,'τ');text(323,180,'σ′');text(23,144,'c′');text(180,49,val('phi','φ′'));
  return val('sn','有效正應力 σ′',alt?.5:1);
 },
 triaxial({alt,arrow,box,text,val}){
  box(125,56,110,92,sand);arrow(180,14,180,54,'sigma1');arrow(180,190,180,150,'sigma1');
  arrow(37,102,123,102,'sigma3');arrow(323,102,237,102,'sigma3');
  text(80,87,'σ₃');text(280,87,'σ₃');text(254,35,'σ₁ = σ₃ + q');
  text(180,108,alt?'u = 0':val('u'),blue,15);
  return val('s3','σ₃')+'，'+val('q');
 },
 consolidation({alt,box,uniform,text,depth,val}){
  box(50,84,180,88,sand);uniform(50,230,alt?58:35,82);
  text(140,25,val('ds','Δσ′',alt?.5:1));text(140,130,val('s0','σ′₀'));
  depth(245,84,172,val('H'));return '正規壓密，增量自初始應力算起';
 },
 bearing:footing,'footing-eccentric':footing,'elastic-settlement':footing,
 pile({alt,box,arrow,text,depth,dim,val}){
  box(28,54,202,136,sand);box(99,47,60,105);
  arrow(129,12,129,46,'load');text(75,32,'外載');
  for(const x of [89,169])for(const y of [80,124])arrow(x,y+(alt?-16:16),x,y+(alt?16:-16),'skin',alt?rust:teal);
  arrow(129,189,129,154,'tip',teal);text(188,178,'端承',teal);
  depth(242,47,152,val('L'));dim(99,159,113,'D');text(266,32,val('D'));
  return alt?'負摩擦向下，端承向上':'正摩擦與端承皆向上';
 },
 'pile-group'({alt,box,dot,text,val}){
  box(30,32,150,150,sand);
  for(const x of [55,105,155])for(const y of [57,107,157])dot(x,y,12,teal);
  text(266,69,'平面示意');text(266,105,val('n'));text(266,141,val('eta','η',alt?.75:1));
  return val('Q','單樁容許力');
 },
 earth({alt,box,path,arrow,depth,text,val}){
  box(145,58,187,120,sand);box(128,58,17,120);path('M145 58L293 178',rust);
  for(let i=1;i<=4;i++)arrow(145+i*37,58+30*i,146,58+30*i,'earth-pressure');
  arrow(137,32,alt?210:64,32,'wall-motion',blue);text(280,38,'牆移動',blue);
  depth(15,58,178,val('H'));return alt?'牆推向土體，動員被動土壓':'牆離開土體，動員主動土壓';
 },
 wall({alt,box,arrow,text,val}){
  box(83,123,192,24);box(137,39,25,84);
  arrow(295,76,165,76,'thrust');text(254,64,val('P'));
  arrow(109,44,109,121,'effective-normal');text(109,27,val('W','N',alt?.7:1));
  arrow(108,156,252,156,'friction',teal);text(180,182,'底面摩擦力',teal);
  return alt?'上舉後，有效法向力取 0.7W':'底面摩擦抵抗水平推力';
 },
 uplift({alt,box,arrow,text,val}){
  box(45,86,270,24);box(45,110,270,75,water);arrow(180,34,180,85,'weight');
  text(180,26,val('W'));text(258,64,val('A'));
  for(let i=0;i<5;i++)arrow(65+i*57,alt?178:155,65+i*57,112,'uplift',blue);
  return val('h','底面水頭 h',alt?1.5:1);
 },
 slope({alt,path,guide,arrow,text,val}){
  path('M38 148L311 30V70L38 188Z',ink,2,alt?water:sand);
  guide('M38 148H315');text(141,137,'β');text(83,70,val('beta','β'));text(253,177,val('phi','φ′'));
  if(alt)arrow(264,71,112,137,'seepage',blue);
  return alt?'飽和滲流平行坡面向下':'乾坡，滑動面平行坡面';
 },
 liquefaction({alt,box,text,val}){
  box(53,28,254,60);text(180,64,val('CRR','基準 CRR'));
  box(53,111,254,60,sand);text(180,146,val('CSR','需求 CSR',alt?1.25:1));
  return val('MSF')+'，修正係數作用在能力端';
 }
};
