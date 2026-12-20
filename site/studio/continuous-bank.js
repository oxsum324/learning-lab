import {name,spanName,units,fmt} from './continuous.js?v=0.44.0';
import {designLayout} from '../rc-redesign.js?v=0.44.0';
import {designCuts,depthMm} from './continuous-cuts.js?v=0.44.0';
import {redesignAnswer,planLabel} from './redesign-bank.js?v=0.44.0';

// New practice cases. D0 excludes the beam. Eccentricities are signed cm.
function span(L,dead,live,e,b,h,top,bottom,size,spacing){
 return {L,dead,live,e,b,h,top,bottom,topSize:size,bottomSize:size,sideSize:16,sides:1,tieSize:13,legs:2,spacing};
}
function exercise(id,title,fc,supports,...plans){
 const materials=`常重實心矩形梁，無軸力、無預力。保護層 40 mm 至最外箍筋外緣，骨材最大粒徑 20 mm。f′c＝${fc}、fy＝fyt＝4200、Es＝2040000 kgf/cm²。`;
 return {id:'rc-cont-'+id,title,interaction:true,continuous:true,materials,plans,fc,supports};
}
export const continuousCases=[
 exercise(1,'兩跨等長梁｜比較滿載與單跨載重',280,[450,600,450],
  span(6,3.8,3,10,340,600,3,3,22,180),span(6,3.8,3,10,340,600,3,3,22,180)),
 exercise(2,'兩跨不等長梁｜短跨卸載與支承反力',350,[500,650,550],
  span(4.6,2.8,2.4,12,370,650,4,3,25,160),span(7.2,4.2,3.6,9,330,590,3,3,25,160)),
 exercise(3,'三跨邊梁｜長中跨與隔跨載重',350,[450,650,700,500],
  span(5.2,3.2,2.8,14,320,590,3,3,22,170),span(7,4.4,3.2,10,360,640,4,3,25,170),
  span(5.8,3.4,2.7,14,350,600,3,3,22,180)),
 exercise(4,'三跨轉向偏載｜追蹤扭矩變號',420,[600,750,650,500],
  span(6.4,4,3.6,16,330,590,3,3,22,190),span(5,3.5,2.8,-12,400,680,4,4,25,140),
  span(6.8,4.2,3.5,13,340,600,3,3,25,160)),
 exercise(5,'三跨變斷面｜內支承兩側分別設計',350,[500,800,650,600],
  span(7.2,4.7,3.4,12,310,570,3,3,22,200),span(5.6,3.1,2.2,7,400,690,4,4,25,150),
  span(6.6,4.5,3.7,16,340,600,3,3,22,170))
];

// One feasible design per question. Reanalyse all spans before checking.
const sizes=[
 [[400,680],[400,680]],
 [[410,680],[430,730]],
 [[390,670],[440,730],[410,690]],
 [[440,730],[410,690],[450,740]],
 [[460,760],[430,730],[450,740]]
];
export function referencePlans(tc){
 return tc.plans.map((s,i)=>{
  const [b,h]=sizes[continuousCases.findIndex(c=>c.id===tc.id)][i];
  const [top,bottom,bottomSize]={
   'rc-cont-2':i?[5,5,29]:[5,4,25],
   'rc-cont-4':i===1?[4,4,25]:[4,4,29],
   'rc-cont-5':i===0?[4,5,29]:[4,4,29]
  }[tc.id]??[4,4,25];
  return {...s,b,h,top,topSize:29,bottom,bottomSize,sideSize:19,sides:2,tieSize:16,legs:4,spacing:110};
 });
}
export function schedule(s){
 return `${s.b} × ${s.h} mm，頂 ${s.top}-D${s.topSize}、底 ${s.bottom}-D${s.bottomSize}、每側 ${s.sides}-D${s.sideSize}，${s.legs} 肢 D${s.tieSize} @ ${s.spacing} mm`;
}
const field=(id,label,unit,value,precision=3)=>({id,label,unit,value,absoluteTolerance:.500001*10**-precision});
export function propertyFields({spans}){
 return spans.flatMap(({g,I,J,r},i)=>{
  const prefix=spanName(i)+' ';
  return [field('g'+i,prefix+'自重','tf/m',g),field('I'+i,prefix+'慣性矩 I','10⁻³ m⁴',I*1000),
   field('J'+i,prefix+'扭轉常數 J','10⁻³ m⁴',J*1000),...(i?[field('r'+i,prefix+'相對勁度 r','',r)]:[])];
 });
}
export function loadFields({loads,ends,TA,system}){
 return [...loads.flatMap(({w,m},i)=>[field('w'+i,spanName(i)+' 垂直分布 w','tf/m',w),
  field('m'+i,spanName(i)+' 扭矩分布 m','tf·m/m',m)]),
  ...system.u.map((v,i)=>field('u'+i,'縮放轉角 u'+name(i),'tf·m',v)),
  ...ends.slice(1).map(({ML},i)=>field('end'+i,spanName(i)[1]+' 支承彎矩','tf·m',ML)),
  field('TA','A 右側內扭矩','tf·m',TA)];
}
export function envelopeFields({bounds,rows,exterior}){
 const choices=rows.map(r=>r.code);
 return Object.keys(units).flatMap(key=>{
  if(exterior&&key==='M')return [];
  const {min,max,controls}=bounds[key],accepted=controls.map(c=>choices.indexOf(c)+1);
  return [field(key+'min',key+'u 下界',units[key],min),field(key+'max',key+'u 上界',units[key],max),
   {id:key+'case',label:'最大 |'+key+'u| 的配置',choices,integer:true,accepted,value:accepted[0]}];
 });
}

export function trial(tc,s,row,zeroTop=false){
 const {M,V,T}=row,top=M<0||zeroTop;
 const p={fc:tc.fc,cover:40,fy:4200,Es:2040000,continuous:true,zeroTop,Mu:M,Vu:Math.abs(V),Tu:Math.abs(T)};
 const {b,h,tieSize,legs,spacing,sideSize,sides}=s;
 const q={b,h,tieSize,legs,spacing,sideSize,sides,inner:0,gap:30,tSize:top?s.topSize:s.bottomSize,
  outer:top?s.top:s.bottom,oppSize:top?s.bottomSize:s.topSize,opp:top?s.bottom:s.top};
 return {p,q,row,face:top?'頂':'底',x:designLayout(p,q)};
}
export function checkSpan(tc,beam,i,s){
 const tests=beam.cases.flatMap(c=>designCuts(tc,s,i,c).flatMap(row=>
  row.M===0?[trial(tc,s,row),trial(tc,s,row,true)]:[trial(tc,s,row)]));
 const peak=tests.reduce((a,b)=>b.x.g.demand>a.x.g.demand?b:a);
 const ok=tests.every(t=>t.x.ok===true);
 const depth=size=>depthMm(s,size)/10;
 const fields=[field('dTop','頂筋受拉 d','cm',depth(s.topSize)),field('dBottom','底筋受拉 d','cm',depth(s.bottomSize)),
  field('stress','全跨指定切面最大剪扭合成應力','kgf/cm²',peak.x.g.demand)];
 const complete=tests.every(t=>t.x.m);
 if(complete)fields.push(field('rate','所需箍筋量 R 最大值','cm²/cm',Math.max(...tests.map(t=>t.x.m.rate))),
  field('limit','沿梁長間距上限取小（取整前）','mm',Math.min(...tests.map(t=>10*t.x.m.ceiling))));
 const longitudinal=[];
 if(tests.every(t=>t.x.flex)){
  for(const [face,id] of [['頂','topNeed'],['底','bottomNeed']]){
   const demand=t=>t.x.face+(t.face===face?t.x.flex.as:0);
   const control=tests.reduce((a,b)=>demand(b)>demand(a)?b:a);
   fields.push(field(id,face+'排彎扭合計需求取大','cm²',demand(control)));
   longitudinal.push({face,control});
  }
 }
 fields.push({id:'ok',label:'此跨所有指定切面與配置',integer:true,choices:['均足夠','須調整'],value:ok?1:2});
 return {tests,peak,ok,fields,longitudinal};
}
export function trialName(t){
 return t.row.label+' · '+t.row.code+' · '+t.face+'筋';
}
export function trialSteps(t){
 const {p,q,x,row}=t;
 const answer=redesignAnswer(p,q);
 return [`${trialName(t)}。從該跨左支承中心量 x＝${fmt(row.x)} m。同時內力 M＝${fmt(row.M)} tf·m、V＝${fmt(row.V)} tf、T＝${fmt(row.T)} tf·m。剪扭取絕對值。`+
  (row.M===0?'零彎矩處依題設輪流按兩面受拉檢核最低配筋與剪扭。':'依彎矩正負選定受拉面。'),
  ...(answer.steps?[answer.check.conversion,...answer.steps]:[...answer.check.steps,planLabel(p,q),...x.errors])];
}
