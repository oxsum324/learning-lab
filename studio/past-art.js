import {canvas,ink,teal,rust,blue,sand,grey} from './case-art.js?v=0.71.0';

// Only given geometry is drawn on the question side.
export function paperFigure(q){
 const {box,arrow,dim,depth,dot,guide,path,support,text,uniform,finish}=canvas({model:q.figure,title:q.title});
 switch(q.figure){
  case 'settlement':
   uniform(30,330,47,91,12);text(180,32,'w');
   path('M30 94H330',ink,5);
   for(let i=0;i<4;i++){
    const x=30+100*i;
    support(x,94,i?'roller':'pin');text(x,142,'ABCD'[i]);
    if(i<3)dim(x,x+100,183,'L');
    if(i===1||i===2){arrow(x+22,99,x+22,139,'settle');text(x+37,125,'Δ',rust);}
   }
   return finish('各跨 EI 相同 · 兩內支承下沉');
  case 'portal':
   path('M102 168V34H236V168',ink,5);
   for(const x of [102,236])support(x,168,'fixed');
   arrow(236,34,309,34,'point');text(326,40,'P',rust);
   text(168,24,'L');text(80,109,'L');text(168,104,'EI');
   return finish('兩柱及梁皆為剛接');
  case 'influence':
   path('M32 92H328',ink,4);support(32,92,'fixed-left');
   for(let i=0;i<5;i++){
    const x=32+i*74;
    text(x,51,'ABCDE'[i]);
    if(i===1||i===3)dot(x,92,6,'white');
    if(i===2||i===4)support(x,92,'roller');
    if(i<4)dim(x,x+74,167,'4 m');
   }
   guide('M143 67V118');text(143,138,'F',rust);return finish('空心圓為內鉸 · F 在 BC 中點');
  case 'stepped':
   path('M24 95H336',ink,5);path('M128 95H232',teal,10);
   arrow(180,29,180,86,'point');text(203,36,'P',rust);
   text(24,76,'A');text(336,76,'B');
   for(let i=0;i<3;i++){
    text(76+104*i,129,i===1?'2EI':'EI');
    dim(24+104*i,128+104*i,176,'L/3');
   }
   return finish('集中力作用在跨中');
  case 'grid':
   path('M256 168V46H113V168',ink,5);
   support(113,168,'fixed');support(256,168,'fixed');
   for(let i=0;i<=5;i++){const x=113+i*28.6;dot(x,46,8,'white');path(`M${x-4} 42l8 8m-8 0l8 -8`,rust,2);}
   text(185,24,'w（−z）');text(277,50,'b');text(91,50,'c');text(277,156,'a');text(91,156,'d');
   arrow(31,121,80,121,'x',blue);arrow(31,121,31,75,'y',blue);
   text(73,143,'x');text(31,61,'y');text(184,108,'L');
   return finish('平面圖 · 三桿等長 · ⊗ 向紙內');
  case 'rc-beam':
   box(83,17,124,172);box(92,26,106,154,'white');
   for(const [n,y] of [[8,35],[6,170]])for(let i=0;i<n;i++)dot(99+92*i/(n-1),y,4);
   depth(53,17,35,'9',-1);depth(228,17,170,'76');
   text(291,40,'8-D32');text(291,177,'6-D32');
   return finish('柱面 · 梁寬 60 cm · 筋心深度');
  case 'rc-twist':
   box(123,10,106,182);box(135,22,82,158,'white');
   for(const x of [144,208])dot(x,31,5);
   for(let i=0;i<4;i++)dot(144+i*64/3,170,5.5);
   text(72,36,'2-D29');text(72,177,'4-D32');depth(252,10,192,'70 cm');
   text(176,105,'D13',teal);return finish('寬 40 cm · 淨保護層 4 cm');
  case 'h':
   box(109,15,126,6);box(169,21,6,157);box(109,178,126,6);
   depth(251,21,178,'42 cm');text(75,100,'1.5 cm');
   return finish('翼寬 30 cm · 三片板同厚');
  case 'weld':
   box(160,21,131,160,sand);box(63,68,156,72,'white');
   path('M160 68H219V140H160',rust,5);dim(160,219,53,'3 cm');depth(238,68,140,'L');
   arrow(63,104,18,104,'pull');arrow(291,104,337,104,'pull');
   text(32,88,'P');text(321,88,'P');text(111,111,'2 cm');text(254,163,'1 cm');
   return finish('俯視 · 紅線為銲道 · 板內標厚度');
  case 'shear':
   path('M103 169V26H226V169M103 97H226',ink,3);
   for(const x of [103,226])support(x,169,'fixed');
   for(let i=0;i<2;i++){
    const y=97-71*i;
    box(96,y-7,137,14);text(164,y+5,'m'+(i+1));
    arrow(236,y,291,y,'floor');text(316,y+6,'u'+(i+1));text(78,y+43,'k'+(i+1));
   }
   return finish('兩自由度 · 位移向右為正');
  case 'wall':
   box(215,38,131,138,sand);path('M95 176V156H115L175 38H215V176Z',ink,2,'#d9efe8');
   path('M22 176H347');depth(71,38,176,'7 m',-1);dim(175,215,31,'2 m');
   text(278,110,'砂土');text(163,172,'6 m');
   return finish('黏土基底 · 每延米');
  case 'plate':
   path('M65 164V89H140V14H215V89H290V164Z',ink,2,'#d9efe8');dot(140,89,5);text(126,77,'A',rust);
   text(176,56,'40 m');text(176,127,'120 m');depth(300,89,164,'40 m');
   return finish('載重平面 · 數格見上方原題');
 }
}

export function answerFigures(q){
 if(q.topic==='reinforced-concrete'&&q.no===1){
  const {box,path,text,finish}=canvas({model:'footing-cut',title:'基腳臨界斷面'});
  box(16,17,160,160,'white');box(85,86,22,22);
  path('M107 17V177M16 86H176',blue,2);
  path('M72 73H120V121H72Z',rust,2,'none','5 3');
  text(267,67,'藍線 · 彎矩',blue);text(267,99,'虛線 · 穿孔',rust);text(267,131,'內框 · 柱面');
  return [finish('平面示意 · 彎矩各取一側示例')];
 }
 if(q.topic==='steel-structures'&&q.no===4){
  const {path,dot,text,arrow,support,finish}=canvas({model:'plastic-hinges',title:'兩端固定梁的塑性機構'});
  support(40,80,'fixed-left');support(320,80,'fixed-right');
  path('M40 80H320',grey,1.5,'none','5 4');
  path('M40 80L180 132L320 80',teal,3);
  for(const [x,y] of [[40,80],[180,132],[320,80]])dot(x,y,6);
  arrow(180,28,180,120,'load');text(196,42,'P');
  text(84,120,'θ',blue);text(276,120,'θ',blue);text(180,164,'2θ',blue);
  text(60,58,'Mp',rust);text(212,112,'Mp',rust);text(300,58,'Mp',rust);
  return [finish('紅點為塑鉸 · 三鉸成機構，P＝8Mp/L')];
 }
 if(q.figure!=='influence')return [];
 const lines=[['RA',1,1,0,-1,0],['RC',0,0,1,2,0],['RE',0,0,0,0,1],['MA (m)',0,4,0,-4,0],['VF',0,0,-.5,.5,0,-1,0]];
 return lines.map(([label,...v],i)=>{
  const {path,dot,text,finish}=canvas({model:'ord-'+i,title:label+' 影響線'});
  const xs=i===4?[28,104,142,142,180,256,332]:[28,104,180,256,332];
  const ys=v.map(y=>91-y*(i===3?13:i===1?26:47));
  path('M20 91H340',grey,1.5);
  let d='';
  xs.forEach((x,j)=>{d+=(j===0||x===xs[j-1]?'M':'L')+x+' '+ys[j];});
  path(d,teal,3);
  xs.forEach((x,j)=>{
   dot(x,ys[j],3);text(x,ys[j]+(v[j]<0?21:-11),v[j],blue);
  });
  for(let j=0;j<5;j++)text(28+76*j,188,'ABCDE'[j]);
  if(i===4)text(142,188,'F',rust);
  return finish(label+' 影響線 · 正值向上');
 });
}
