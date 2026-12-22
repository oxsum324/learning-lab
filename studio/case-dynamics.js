import {ink,teal,rust,blue,pale,water} from './case-art.js?v=0.55.0';

function oscillator({p,id,alt,worked,path,box,arrow,text,support,val}){
 const forced=id==='harmonic',impulse=id==='impulse',iso=id==='isolation';
 support(39,107,'fixed-left');path('M39 53V161',ink,4);
 const y=forced?86:107;
 path(`M39 ${y}h19l8 -11 12 22 12 -22 12 22 12 -22 12 22 8 -11H155`,teal,3);
 text(93,y-24,iso&&alt?'k / 2':'k',teal);
 if(forced){
  path('M39 133H101M101 121V145M80 117H113V149H80M113 133H155',blue);
  text(99,170,'c',blue);
 }
 box(155,67,90,80);text(200,113,id==='period'&&alt?'2m':'m');
 if(forced||impulse){
  arrow(246,107,332,107,impulse?'impulse':'excitation');
  text(291,88,impulse?(alt?'2I':'I'):'F(t)',rust);
 }else{
  arrow(156,43,243,43,'displacement',blue);text(200,31,iso?'D':'u',blue);
  if(iso&&worked)arrow(228,162,156,162,'restoring');
 }
 if(id==='period'){
  text(180,179,val('k'));return p.weight?'原重 W＝'+p.weight+' kN':val('m',alt?'2m':'m',alt?2:1);
 }
 if(iso)return val('D')+'，'+val('k','k',alt?.5:1);
 return forced?(alt?'簡諧激振，r = 1':val('r','激振頻率比 r')):val('I','總衝量',alt?2:1);
}

function vibration({id,alt,p,path,guide,dot,text,val}){
 const decay=id==='damping',cycles=decay&&alt?2:1;
 const missing=decay?p.ratio===undefined:p.u0===undefined;
 const r=decay?Math.log(p.ratio??1.45)/(2*Math.PI*cycles):0;
 const slope=decay?r:alt?0:p.v0/(p.omega*(p.u0??.025));
 path('M36 30V181M30 108H333',ink,1.6);
 text(18,35,'u');text(336,130,'t');
 const pts=[];
 for(let i=0;i<=128;i++){
  const a=2*Math.PI*cycles*i/128;
  const u=55*Math.exp(-r*a)*(Math.cos(a)+slope*Math.sin(a));
  pts.push((i?'L':'M')+(36+i*2.16).toFixed(2)+' '+(108-u).toFixed(2));
 }
 path(pts.join(''),teal,3);dot(36,53);
 if(decay){
  const y=108-55/(p.ratio??1.45);
  dot(312.48,y);guide(`M36 53V108M312.48 ${y}V108`);
  text(54,34,'x₁');text(303,y-15,'x₂');
  text(180,188,alt?'間隔 2 個完整週期':'間隔 1 個完整週期');
  return missing?'僅示同向取峰，峰值比待求':val('ratio','x₁ / x₂');
 }
 text(91,26,val('u0','u₀'));text(257,26,alt?'v₀ = 0':val('v0','v₀'));
 return missing?'振幅示意，初位移待求':alt?'正位移靜止釋放，起始斜率為零':'無阻尼，起始斜率為正';
}

function floors({id,p,alt,path,support,box,arrow,text,depth,val}){
 const base=id==='base-shear',y1=base&&alt?132:109;
 path('M122 179V42M224 179V42',teal,4);
 for(const x of [122,224])support(x,179,'fixed');
 for(const [y,i] of [[42,2],[y1,1]]){
  box(105,y-8,136,16,water);
  arrow(241,y,241+(base&&i===1?65*p.w1/(p.w2*(alt?3:2)):65),y,(base?'F':'u')+i,base?rust:blue);
  text(326,y+5,(base?'F':'u')+(i===1?'₁':'₂'),base?rust:blue);
  if(base)text(174,y-16,val('w'+i,'W'+(i===1?'₁':'₂')),ink,14);
  else text(174,y+5,'m');
 }
 if(base){
  depth(24,42,179,alt?'3h':'2h');depth(81,y1,179,'h',-1);
  arrow(128,182,54,182,'base-reaction',blue);text(41,184,'V',blue);
  return val('h')+'，樓層高度自地面量起';
 }
 for(const y of [78,149])text(76,y,alt?'2k':'k');
 return val('k','每層 k',alt?2:1);
}

export const dynamics={
 period:oscillator,harmonic:oscillator,impulse:oscillator,isolation:oscillator,
 free:vibration,damping:vibration,'two-dof':floors,'base-shear':floors,
 spectrum({alt,path,guide,dot,text,val}){
  const x=alt?252:137;
  path('M43 28V161H327');path('M76 73H307',teal,4);guide(`M${x} 73V161`);dot(x,73);
  text(158,54,val('Sa','Sa'));text(x,184,val('T',alt?'2T':'T',alt?2:1),blue);
  return alt?'同一 Sa 平台，週期改為 2T':'以指定週期與擬加速度換算';
 },
 rayleigh({alt,p,path,guide,dot,text,val}){
  path('M38 35V153H326');
// ζ(ω) / ζ₀ = (ω + ω₁ω₂/ω) / (ω₁+ω₂)
  path(Array.from({length:75},(_,i)=>{
   const w=p.w1+(i-6)*(p.w2-p.w1)/60;
   return (i?'L':'M')+(66+(i-6)*218/60)+' '+(153-83*(w+p.w1*p.w2/w)/(p.w1+p.w2));
  }).join(''),teal,3);
  guide('M66 154V70H284V154');dot(66,70);dot(284,70);
  text(180,48,val('z','ζ',alt?2:1));text(89,176,val('w1','ω₁'),blue,14);text(260,176,val('w2','ω₂'),blue,14);
  return '兩個目標頻率的阻尼比相同';
 },
 modal({p,alt,path,dot,guide,text,val}){
  const x=166+(alt?-1:1)*p.r*68;
  path('M23 176H332');guide('M166 32V176M40 42H315M40 109H315');
  path(`M166 176L234 109L${x} 42`,teal,4);dot(234,109);dot(x,42);
  text(266,139,'一樓 +1');text(x,25,val('r','二樓',alt?-1:1),rust);
  return alt?'二樓分量反向，振形保留正負號':'兩樓同向，虛線為未變形位置';
 },
 srss({alt,text,arrow,box,val}){
  box(32,31,128,56);box(200,31,128,56,water);
  text(96,65,val('R1','R₁'),teal,15);text(264,65,val('R2','R₂'),blue,15);
  arrow(96,95,158,143,'combine-1',teal);arrow(264,95,202,143,'combine-2',blue);
  text(180,171,alt?'相關組合':'平方和開根號');
  return alt?val('rho','ρ'):'未相關，ρ = 0';
 },
 newmark({alt,p,path,guide,text,dot,dim,val}){
  const x=alt?174:297,y=p.a0===undefined?null:140-84*p.a0/p.a1;
  path('M49 26V140H329');guide(`M${x} 56V140`);
  if(y!==null){guide('M62 '+y+'V140');dot(62,y);text(79,y-14,val('a0','a₀'),ink,14);}
  else text(91,97,'a₀ = ?');
  dot(x,56);text(x,37,val('a1','a₁'),ink,14);text(29,28,'a');
  dim(62,x,179,alt?'Δt/2':'Δt');text(292,126,'時間');
  return val('dt','本步長',alt?.5:1)+(y===null?'，反算步初加速度':'，兩端加速度已知');
 },
 drift({alt,path,guide,arrow,depth,text,val}){
  const d=alt?68:34;
  guide('M73 175V71H200V175');
  path(`M73 175l${d} -104h127l-${d} 104`,teal,4);path("M53 175H220",ink,3);
  arrow(73,49,73+d,49,'drift',blue);
  arrow(180,19,180,65,'P');arrow(41,71,70+d,71,'V');
  text(197,33,'P');text(25,76,'V');text(89,36,alt?'2Δ':'Δ',blue);
  depth(289,71,175,'h');text(254,192,val('h'));
  return val('delta',alt?'邊緣位移':'形心位移',alt?2:1);
 },
 bridge({alt,path,box,support,arrow,text,val,depth,dot}){
  box(91,48,177,31);text(180,69,'m');
  for(const x of alt?[127,233]:[180]){
   path(`M${x} 79V175`,teal,6);support(x,175,'fixed');dot(x,79,4,'white');
  }
  arrow(269,63,330,63,'displacement',blue);text(307,44,'u',blue);
  depth(72,79,175,'L',-1);text(180,27,val('L'));
  return alt?'雙柱同位移，柱底均固定':'單懸臂柱，基底固定、頂端可轉動';
 }
};
