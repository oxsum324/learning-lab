import {ink,teal,rust,blue,grey,water,pale,sand} from './case-art.js?v=0.51.0';

function beam(g){
 const {id,p,alt,worked,guide,path,dot,text,arrow,moment,support,uniform,dim,val}=g;
 const a=42,b=318,y=108,L=b-a;
 const ends={
  udl:alt?['fixed-left','free']:['pin','roller'],
  cantilever:['fixed-left','free'],
  propped:['fixed-left',alt?'free':'roller'],
  'force-flexibility':['fixed-left','free'],
  settlement:['fixed-left','vertical'],
  plastic:alt?['fixed-left','fixed-right']:['pin','roller']
 };
 const [left,right]=ends[id]??['pin','roller'];
 path('M42 108H318',teal,6);
 support(a,y+2,left);support(b,y+2,right);
 text(a,155,'A');text(b,155,'B');
 dim(a,b,185,val('L'));
 if(id==='settlement'){
  const target=alt?63:147;
  guide(`M42 108Q180 108 318 ${target}`);
  arrow(273,y,273,target,'settlement',blue);
  text(180,32,val('delta','|δ|'),blue);
  if(worked)arrow(239,y,239,alt?68:143,'reaction-change',teal);
  return alt?'B 向上移位，鉛直連桿可承拉壓':'B 向下沉陷，鉛直連桿可承拉壓';
 }
 if(['udl','beam-deflection','force-flexibility','propped','service'].includes(id)){
  uniform(a,b,53,102);
  text(180,31,val('q'),rust);
 }else if(id==='two-loads'){
  for(const i of [0,1]){
   const x=a+L*(p.x1==null?(i+1)/3:p['x'+(i+1)]/p.L),k=alt?2-i:i+1;
   text(p.x1==null?(i?263:97):Math.max(78,Math.min(x,282)),30,val('P'+k,'P'+(k===1?'₁':'₂')),rust,15);
   arrow(x,41,x,102,'P'+k);
  }
  const stops=p.x1==null?[0,1,2,3]:[0,p.x1,p.x2,p.L];
  for(let i=0;i<3;i++)dim(a+L*stops[i]/stops[3],a+L*stops[i+1]/stops[3],83,p.x1==null?'L/3':Number((stops[i+1]-stops[i]).toFixed(3))+' m');
 }else{
  const r=p.r===undefined?(id==='cantilever'?1:.5):alt?1-p.r:p.r;
  const x=a+L*r;
  arrow(x,39,x,102,'P');
  text(Math.max(84,Math.min(276,x)),26,id==='plastic'?'P':val('P'),rust);
  if(id==='point'||id==='influence'){
   const dist=p.a!==undefined?val('a'):alt?'(1−r)L':'rL';
   dim(a,x,83,dist);
   dim(x,b,83,p.a!==undefined?'L − a':alt?'rL':'(1−r)L');
  }
 }
 if(worked){
  if(id==='force-flexibility'){
   arrow(b,141,b,114,'redundant',teal);
   text(273,136,'RB',teal);
  }else if(id==='plastic'){
   for(const x of alt?[a,180,b]:[180])dot(x,y,6,rust);
   return alt?'兩端固定，端部與跨中形成塑鉸':'簡支梁，跨中形成塑鉸';
  }else{
   if(left==='fixed-left')moment(83,136,false);
   else arrow(a-19,144,a-19,111,'RA',teal);
   if(right==='roller')arrow(b+19,144,b+19,111,'RB',teal);
   if(left==='fixed-left')arrow(a-21,144,a-21,111,'RA',teal);
  }
 }
 return ({
  udl:alt?'A 固定，B 自由':'A 鉸支承，B 水平面滾支承',
  point:p.a!==undefined?'a 自 A 量至集中力作用線':alt?'自 A 量距，集中力已鏡射':'a = rL，自 A 向右量',
  influence:alt?'鏡射後 x = (1−r)L，起點仍為 A':'移動力位置 x = rL，自 A 起算',
  'two-loads':alt?'已交換兩力，左 P₂、右 P₁':'左 P₁、右 P₂，皆向下',
  cantilever:alt?'A 固定，B 自由，勁度取 2EI':'A 固定，B 自由，端力向下',
  'beam-deflection':alt?'兩構件共同變形，總勁度 2EI':'滿跨均佈，向下撓度為正',
  'point-deflection':alt?'集中力在跨中，開裂後取 EI/2':'跨中向下集中力',
  service:alt?'開裂後取原有效勁度的一半':'全跨服務均佈載重',
  propped:alt?'B 支承已移除，右端自由':'A 固定，B 滾支承',
  'force-flexibility':(worked?'B 端向上贅力':'解除 B 約束的基本系統')+(alt?'，取 2EI':''),
  plastic:alt?'A、B 兩端固定，跨中受力':'A 鉸、B 滾，跨中受力'
 })[id];
}

function truss({id,p,alt,worked,path,text,arrow,support,dot,guide,val}){
 const theta=id==='truss'&&alt?60:p.theta;
 const dx=99/Math.tan(theta*Math.PI/180);
 for(const sign of [-1,1]){
  const x=180+sign*dx;
  support(x,47,'ceiling');
  path(`M${x} 47L180 146`,teal,4);dot(x,47,4,'white');
  if(worked)arrow(180,146,180+sign*dx*.6,86.6,'tension',rust);
 }
 guide('M39 47H321');
 text(180,23,'上方兩端鉸接');text(58,89,'θ = '+theta+'°',blue);
 if(p.L)text(288,90,val('L'),blue);
 dot(180,146,5,'white');arrow(180,153,180,186,'P');text(260,174,val('P'),rust,15);
 return id==='truss-displacement'&&alt?'兩桿均取 2EA，夾角自水平量起':'兩桿對稱，θ 自水平量起';
}

function frame({alt,worked,path,text,dim,depth,support,arrow,moment,val}){
 const x=alt?300:196;
 path(`M92 173V73H${x}`,teal,6);support(92,173,'fixed');
 arrow(x,30,x,67,'P');text(Math.min(264,x-10),21,val('P'),rust);
 dim(92,x,120,val('a',alt?'2a':'a',alt?2:1));depth(67,73,173,'h',-1);text(65,45,val('h'),blue);
 if(worked){arrow(120,175,120,136,'RA',teal);moment(167,157,false);}
 return '底部固定，臂端自由，轉角處剛接';
}

function stability({alt,p,val,path,text,dot}){
 path('M77 139V49H283V139',teal,5);
 for(const x of [77,283])for(const y of [49,139])dot(x,y);
 for(let i=1;i<p.m-2;i++)dot(77+206*i/(p.m-2),49);
 text(180,28,val('m'));text(180,88,val('j'));
 text(180,172,alt?'r = '+(p.r+1)+'（新增一個約束）':val('r'));
 return '只標桿件與節點，支承型式未指定';
}

function joint({alt,path,text,dot,moment,worked}){
 path(alt?'M39 111H180':'M39 111H321',teal,6);
 dot(180,111,6);moment(180,72,true);
 text(180,30,'外加節點彎矩 M');
 text(97,146,'k₁');text(264,146,alt?'k₂ = 0':'k₂',alt?rust:ink);
 if(worked){moment(91,77,false);if(!alt)moment(267,77,false);}
 return alt?'右桿已移除，左桿承擔全部力矩':'節點不平移，遠端條件已計入勁度';
}

function axial({alt,box,support,text,val,dim,arrow}){
 const ys=alt?[82,126]:[104];
 for(const y of ys){box(55,y-8,207,16);support(55,y,'fixed-left');}
 box(262,68,10,72,teal);arrow(273,104,334,104,'P');
 text(286,51,val('P'),rust);dim(55,262,178,val('L'));
 text(150,32,val('EA',alt?'每桿 EA':'EA'),blue,15);
 return alt?'兩根並聯，右端共同位移':'左固定，右端僅能沿桿軸移動';
}

export function capacity({alt,worked,path,uniform,arrow,text,dim,moment,val}){
 path('M68 115H292',teal,6);uniform(68,292,48,99,7);text(180,28,val('q'),rust);
 // In a free body the end couples are in the same sense. Reverse both
 // together. Gravity stays down. Report shear along the moment-induced pair.
 for(const x of [36,324]){moment(x,114,!alt);text(x,76,'Mpr',rust);}
 if(worked){
  arrow(91,alt?159:120,91,alt?120:159,'VM-left',blue);
  arrow(269,alt?120:159,269,alt?159:120,'VM-right',blue);
 }
 dim(68,292,187,val('L','淨跨'));
 return worked?(alt?'藍箭頭為 VM，右端取 VM − Vg':'藍箭頭為 VM，右端取 VM + Vg'):(alt?'端矩同步反向，重力仍向下':'兩端等大同向力偶，重力向下');
}

export const structure={
 udl:beam,point:beam,cantilever:beam,'beam-deflection':beam,'point-deflection':beam,service:beam,
 propped:beam,'force-flexibility':beam,settlement:beam,influence:beam,'two-loads':beam,plastic:beam,
 stability,frame,joint,truss,'truss-displacement':truss,axial,capacity,'rc-capacity':capacity,'steel-capacity':capacity
};
