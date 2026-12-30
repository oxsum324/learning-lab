import {canvas,ink,teal,blue,rust,grey} from './case-art.js?v=0.70.0';

// Solution figures are constructed only after opening the worked solution.
// Tick pairs allow a joint name instead of a numerical abscissa.
const pairs=(x,y)=>x.map((v,i)=>[v,y[i]]);
export const curve=(a,b,f,n=100)=>Array.from({length:n+1},(_,i)=>{
 const x=a+(b-a)*i/n;
 return [x,f(x)];
});
const tick=x=>Array.isArray(x)?x:[x,x];
export function chart(q,title,caption,xt,yt,series){
 const {path,text,dot,finish}=canvas({model:q.id,title:q.title},true);
 const xs=xt.map(tick),ys=yt.map(tick);
 const axis=(ticks,a,b)=>v=>a+(b-a)*(v-ticks[0][0])/(ticks.at(-1)[0]-ticks[0][0]);
 const x=axis(xs,62,330),y=axis(ys,158,35);
 text(15,21,title,ink,15,'start');
 for(const [v,label] of ys){
  path(`M62 ${y(v)}H330`,v===0?grey:'#d3e0e5',v===0?1.6:1);
  text(55,y(v)+5,String(label),ink,14,'end');
 }
 for(const [v,label] of xs){
  path(`M${x(v)} 35V162`,v===0?grey:'#d3e0e5',1);
  text(x(v),182,String(label),ink,14);
 }
 for(const [points,color=teal,dash='none',mark=false] of series){
  path('M'+points.map(([a,b])=>x(a)+' '+y(b)).join('L'),color,2.6,'none',dash);
  if(mark)for(const [a,b] of points)dot(x(a),y(b),3.3,color);
 }
 return finish(caption);
}

export function archivePlots(q){
 const v=q.fields.map(f=>f.value);
 const draw=(...args)=>chart(q,...args);
 const poly=(title,caption,x,y,points)=>draw(title,caption,x,y,[[points,teal,'none',true]]);
 switch(q.id.slice(5)){
 case 'structural-analysis-115-2':{
  const ordinate=(L,s)=>s*(s*s-L*L)/(56*L);
  return [draw('B 截面矩影響線（m）','B 處左右斜率差 1 · 下向為正',[[0,'A'],[12,'B'],[28,'C']],[0,-1,-1.8],
   [ [curve(0,12,x=>ordinate(12,x))],[curve(12,28,x=>ordinate(16,28-x))],
    [[[12-v[0],v[1]]],rust,'none',true],[[[12+v[2],v[3]]],rust,'none',true] ])];
 }
 case 'structural-analysis-105-1':
  return [poly('M（kN·m）','沿剛架各桿展開 · 每段 2 m',pairs([0,1,2,3,4],'ABCDE'),[-50,-25,0,25],pairs([0,1,2,3,4],[0,-2*v[0],0,2*v[0],-v[2]]))];
 case 'structural-analysis-105-2':
  return [draw('C 支承反力影響線','載重位置 t＝x/L',[0,.25,.5,.75,1],[0,.5,1],[[curve(0,1,x=>v[0]*x+v[1]*x*x+v[2]*x**3)],[[[.5,v[3]]],rust,'none',true]])];
 case 'structural-analysis-107-1':{
  const p=[-2.23,-.46,.32,.66,.77,.72,.48,1.88];
  return [draw('樓層 · 構架實線、牆點線','水平分力 / F · 垂直虛線為 1',[-2.5,-1,0,1,2,3.5],[1,3,5,8],[
   [[[1,1],[1,8]],grey,'5 6'],[p.map((a,i)=>[a,i+1]),teal,'none',true],[p.map((a,i)=>[1-a,i+1]),rust,'3 4',true]])];
 }
 case 'structural-analysis-107-2':
  return [poly('24M / (PL)','順 A 至 D 各桿展開',pairs([0,1,1.5,2,3],['A','B','跨中','C','D']),[-1,0,2,5],[[0,-1],[1,-1],[1.5,5],[2,-1],[3,-1]])];
 case 'structural-analysis-107-3':
  return [poly('M（kN·m）','C 左右斷面分別取值',pairs([0,5,10,15],'ABCD'),[-500,-350,0],[[0,0],[5,0],[10,v[2]],[10,v[3]],[15,0]])];
 case 'structural-analysis-107-4':
  return [draw('C 撓度影響線（mm/kN）','載重距 A（m）',[0,5,10,15,20],[-2,0,4,9],[[curve(0,20,t=>{
   const x=Math.min(t,20-t),s=x-5;
   return x<=5?1000*.78125*(x**3/25-x)/1600:1000*(.78125*s+1.09375*s*s/2-s**3/12)/800;
  })],[[[v[1],1000*v[2]],[10,1000*v[0]],[20-v[1],1000*v[2]]],rust,'none',true]])];
 case 'structural-analysis-108-1':
  return [poly('P（kN）','EA·UB（kN·m）· 等力跳移',[0,6000,9300,15200],[0,327,533.34],[[0,0],[6048,v[0]],[28.5*v[0],v[0]],[v[2],v[1]]])];
 case 'structural-analysis-108-2':{
  const bar=(title,caption,labels,values,moment)=>draw(title,caption,[[0,''],...labels.map((l,i)=>[i+.5,l]),[values.length,'']],moment?[-200,0,200]:[-120,0,120],
   values.map((a,i)=>[[[i,a],[i+1,moment?-a:a]],i%2?rust:teal,'none',true]));
  return [bar('下弦 N（kN）','上弦對應軸力反號',['AB','BC','CD','DE'],[50,v[0],v[0],50],false),
   bar('上下弦 V（kN）','各弦承擔一半格剪力',['AB','BC','CD','DE'],[75,25,-25,-75],false),
   bar('上下弦 M（kN·m）','各格獨立取端值',['AB','BC','CD','DE'],[-150,-50,50,150],true),
   bar('腹桿 N（kN）','受拉為正',['AF','BG','CH','DI','EJ'],[-75,50,50,50,-75],false),
   bar('腹桿 M（kN·m）','各腹桿由下至上',['AF','BG','CH','DI','EJ'],[150,200,0,-200,-150],true)];
 }
 case 'structural-analysis-109-3':
  return [draw('b 反力影響線','載重距 a（m）',[0,2,3,4,7],[0,.5,1.12],[[curve(0,7,x=>{
   const t=Math.min(x,4-x),r=7-x;
   return x<=4?v[2]*x/4+6/17*t*(12-t*t)/12:v[2]*r*r*(9-r)/54;
  },140)],[[[2,1],[3,v[0]],[4,v[2]]],rust,'none',true]])];
 case 'structural-analysis-110-1':
  return [poly('M（kN·m）','距 a（m）· b 在 4 m',[0,2,4,8,10],[-6,0,15,33],[[0,0],[2,33],[4,v[3]],[8,0],[10,v[4]]])];
 case 'structural-analysis-110-2':
  return [poly('上弦 M（kN·m）','節點左右的圖值分開標',pairs([0,3,9,12],'abef'),[-10,0,10],[[0,0],[3,-10],[3,10],[9,-10],[9,10],[12,0]])];
 case 'structural-analysis-110-3':
  return ['ax','Nab','Nbg'].map((name,i)=>poly(name+' 影響線','單位力位置',pairs([0,1,2,3,4],'abcde'),[-.625,0,.563],pairs([0,1,2,3,4],[[0,.375,.5625,.375,0],[0,.1875,-.1875,-.1875,0],[0,.3125,-.625,-.3125,0]][i])));
 case 'structural-analysis-111-2':
  return [poly('M（kN·m）','沿桿展開 · cd 為常數',[[0,'a'],[2,'b'],[4,'c'],[8,'d'],[10,'中點'],[12,'e']],[0,30,60],[[0,0],[2,60],[4,60],[8,60],[10,60],[12,0]])];
 case 'structural-analysis-111-3':{
  const rows=Array.from({length:11},(_,i)=>{
   const x=i*3,e=Math.max(0,x-21)/9,c=x<=12?0:1-e,a=(12-x+6*c+18*e)/12;
   return [a,1-e-c-a,c,(6*a-Math.max(0,6-x))/4,(a-(x<=6?1:0))/.8];
  });
  return ['Ra','Rb','Rc','Nmn','Nnk'].map((name,i)=>poly(name+' 影響線','載重節點 · 每格 3 m',[0,2,4,6,8,10],[-.625,0,.5,1],rows.map((row,j)=>[j,row[i]])));
 }
 case 'structural-analysis-113-4':
  return [poly('P（kN）','水平位移 Δ（mm）',[0,10,19.22,33.06],[0,50,100,126],[[0,0],[v[1],v[0]],[v[3],v[2]]])];
 case 'reinforced-concrete-113-4':
  return [draw('形心偏心距（cm）','x / L · 實線壓力線、虛線原腱',[0,.25,.5,.75,1],[-16,0,15,28],[
   [curve(0,1,t=>25-135*t+110*t*t),rust,'6 4'],[curve(0,1,t=>27.5-137.5*t+110*t*t)]])];
 case 'steel-structures-105-3':{
  const s=Math.PI*Math.sqrt(2040/2.5/27),e=v[1]/Math.sqrt(27);
  return [draw('Fcr（tf/cm²）','L/r · 中帶殘拉調至 Fy/2 時',[0,20,60,104,160,200],[0,1,1.875,2.5],[
   [[[0,2.5],[s,2.5],...curve(s,e,x=>2040*Math.PI**2/27/x**2),[v[1],v[0]],...curve(v[1],200,x=>2040*Math.PI**2/x**2)]]
  ])];
 }
 case 'steel-structures-109-1':{
  const {path,text,dot,box,finish}=canvas({model:q.id,title:q.title},true);
  box(42,18,28,166);
  for(const y of [53,145])dot(188,y,6,rust);
  path('M70 40H320M70 66H320M71 32H149L166 40M71 74H149L166 66',ink,3);
  path('M70 132H140Q188 155 236 132H320M70 158H140Q188 135 236 158H320',blue,3);
  text(272,28,'蓋板補強');text(272,120,'翼板削弱');
  // Moments divided by the beam plastic moment. The demand falls linearly from
  // the column face to the inflection point and touches the capacity at the hinge.
  const strong=x=>1.25*(1-x),cut=x=>Math.abs(x-.2)<.1?.7+30*(x-.2)**2:1;
  const zone=curve(.1,.3,cut),[h,k]=zone.map(([x,m])=>[x,m/(1-x)]).reduce((a,b)=>b[1]<a[1]?b:a);
  const weak=x=>k*(1-x);
  const at=[[0,'柱面'],[.2,'塑鉸'],[1,'反曲點']];
  return [finish('紅點為預定塑鉸 · 削弱式採平面圖'),
   draw('補強式　M / Mp','實線容量、虛線需求 · 兩線在補強末端外相接',at,[0,.5,1,1.4],[
    [[[0,1.4],[.2,1.4],[.2,1],[1,1]]],[curve(0,1,strong),rust,'6 4'],[[[.2,1]],rust,'none',true]]),
   draw('削弱式　M / Mp','實線容量、虛線需求 · 兩線在切削處相接',at,[0,.5,1,1.4],[
    [[[0,1],...zone,[1,1]]],[curve(0,1,weak),rust,'6 4'],[[[h,cut(h)]],rust,'none',true]])];
 }
 case 'steel-structures-110-2':{
  const {path,text,box,arrow,finish}=canvas({model:q.id,title:q.title},true);
  for(const y of [32,123]){
   box(29,y,246,53);arrow(275,y+26,328,y+26,'load');text(342,y+31,'P');
  }
  path('M121 32V85M121 123V176',rust,3,'none','6 5');
  path('M121 123H266M121 176H266',blue,4);
  text(29,24,'構材 20 mm　拉斷',ink,16,'start');text(29,115,'接合板 25 mm　塊剪',ink,16,'start');
  return [finish('藍實線平行荷重 · 紅虛線垂直荷重')];
 }
 case 'steel-structures-113-1':
  return [draw('Fcr / Fy','無因次細長比 λ',[0,.70,.99,1.41,2.2],[0,.5,1],[
   [[[0,1],...curve(v[1],v[2],x=>v[0]/x**2),...curve(v[3],2.2,x=>1/x**2)]],
   ...[[v[1],1],[v[2],.5],[v[3],.5]].map(pt=>[[pt],rust,'none',true])])];
 case 'structural-dynamics-109-1':
  return ['位移放大 D','加速度傳導 Tr'].map((name,i)=>draw(name+'（對數縱軸）','r · 綠實線 1%、紅虛線 5%、藍點線 20%',[0,.5,1,1.414,2,3],
   [.1,1,10,50].map(a=>[Math.log10(a),a]),[.01,.05,.20].map((z,j)=>[
    curve(0,3,r=>Math.log10(Math.sqrt(1+i*(2*z*r)**2)/Math.hypot(1-r*r,2*z*r)),450),
    [teal,rust,blue][j],['none','7 4','2 4'][j]])));
 case 'soil-foundations-106-2':
  return [poly('乾單位重（kN/m³）','含水量（%）',[8,10,12,16,18],[17,17.5,18,18.6],pairs([8,10,12,16,18],[17.2,18.2,18.6,18.3,17.3]))];
 case 'soil-foundations-108-4':{
  const {arrow,text,finish}=canvas({model:q.id,title:q.title},true);
  const vertices=[[181,21],[181,178],[225,149],[213,111],[89,60],[181,21]];
  for(let i=0;i<5;i++)arrow(...vertices[i],...vertices[i+1],'force',i>2?teal:rust);
  text(204,85,'W');text(242,177,'c·AB');text(259,132,'ca·AD');text(125,99,'R');text(123,29,'P');
  return [finish('向量首尾閉合 · 方向依題示角度修正')];
 }
 case 'soil-foundations-109-2':
  return [draw('深度（m）向下 · 主動實線、水壓虛線','水平壓力（kPa）',[0,10,20,30,35],[10,7,4,0],[
   [[[0,0],[3.12,.5],[15.42,4],[13.17,4],[32.77,10]]],[[[0,0],[0,.5],[34.3,4],[34.3,10]],blue,'6 4']]),
   poly('深度（m）向下','被動土壓力（kPa）',[0,60,120,176.4],[10,7,4,0],[[0,4],[176.4,10]])];
 case 'soil-foundations-111-1':
  return [poly('乾單位重（kN/m³）','含水量（%）',[5.3,7.8,9.7,12.9,17],[15,16,17,18.1],pairs([5.3,7.8,9.7,12.9,13.8,17],v))];
 case 'soil-foundations-111-2':{
  const {path,dot,text,finish}=canvas({model:q.id,title:q.title},true);
  path('M11 181H346M46 181V30H345',ink,3);
  for(const y of [56,86,116,146]){
   path(`M46 ${y}H325`,teal,3);dot(46,y,4,rust);
  }
  path('M46 181L205 30',rust,2.5,'none','6 4');
  text(113,23,'活動區');text(274,23,'錨定區');
  text(103,74,'筋材');text(260,105,'有效長 Le');
  text(24,98,'面');text(24,121,'板');text(218,170,'潛在破壞面');
  path('M166 165L104 126',rust,1.5);
  return [finish('紅點為接頭 · 虛線右側提供抗拔')];
 }
 case 'soil-foundations-113-1':{
  const {path,dot,text,finish}=canvas({model:q.id,title:q.title},true);
  path('M30 97H342M30 11V184',grey);
  const x=30+v[1]*.7,y=97-v[2]*.7;
  path('M100 97a84 84 0 1 1 168 0a84 84 0 1 1 -168 0',teal,2.5);
  path(`M184 97L${x} ${y}M30 79.5L${x} ${y}`,rust);
  dot(x,y,4);text(62,21,'τ（kPa）');text(80,70,'c＝25');text(211,23,'切點');
  text(100,118,'100');text(184,118,'220');text(268,118,'340');text(308,86,'σ′');
  return [finish('σ′（kPa）· 切點半徑與破壞線垂直')];
 }
 case 'soil-foundations-113-3':{
  const {path,text,guide,finish}=canvas({model:q.id,title:q.title},true);
  path('M34 18V176H336',grey);text(18,30,'e');text(291,165,'log σ′');
  path('M46 33C80 34 115 36 134 46C153 56 175 85 207 108L300 174',teal,3);
  guide('M134 46H310M134 46L306 136.53M207 108L121 46.97');
  const m=Math.tan(Math.atan(10/19)/2),x=(46-108+207*66/93-134*m)/(66/93-m);
  path(`M134 46L280 ${46+146*m}`,blue);guide(`M${x} ${46+(x-134)*m}V176`);
  text(242,37,'水平線');text(x,193,'σ′p',rust);text(277,71,'角平分線',blue);
  return [finish('Casagrande 作圖法 · 定性示意')];
 }
 case 'soil-foundations-113-4':
  return [poly('黏土 · 深度（m）向下','單位側阻（kPa）',[0,20,37.2],[39.16,20,0],[[37.2,0],[37.2,v[0]]]),
   poly('砂土 · 深度（m）向下','單位側阻（kPa）',[0,10,20,27.64],[58.03,30,15,0],[[0,0],[v[2]/Math.PI,15],[v[2]/Math.PI,v[3]]])];
 default:return [];
 }
}
