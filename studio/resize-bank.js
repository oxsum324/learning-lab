import {interactionSection} from '../rc-interaction.js?v=0.46.0';
import {sectionSteps} from './interaction-bank.js?v=0.46.0';

// Original section check and the learner's revision use the same fields.
// Even a failed trial remains a solvable exercise and has no spacing answer.
export function sectionCheck(p,g){
 const fmt=n=>Number(n.toPrecision(10));
 const conversion=`先統一單位。Vu＝${fmt(p.Vu)}×1000＝${fmt(g.V)} kgf，Tu＝${fmt(p.Tu)}×10⁵＝${Number(g.T.toPrecision(9))} kgf·cm。`;
 const field=(id,label,unit,value,opts)=>({part:0,id,label,unit,value,...opts});
 return {
  fields:[
   field('d','有效深度 d','cm',g.d,{absoluteTolerance:.00500001}),
   field('aoh','箍筋中心線面積 Aoh','cm²',g.Aoh),
   field('ph','箍筋中心線周長 ph','cm',g.ph),
   field('stress','剪扭合成應力','kgf/cm²',g.demand),
   field('vlim','應力上限','kgf/cm²',g.limit),
   field('section','斷面尺寸判斷','',g.ok?1:2,{integer:true,choices:['足夠，可續算配筋','不足，須調整斷面']})
  ],
  conversion,steps:[...g.section.steps,conversion,...sectionSteps(p,g)]
 };
}

const examples=[
 [310,560,40,25,13,280,32,4.5,28,3,4,19,150],
 [350,590,45,25,13,350,38,6.1,-31,3,4,19,140],
 [400,550,40,22,10,280,61,4.5,36,4,4,16,130],
 [320,610,40,25,16,280,42,5.8,-34,4,3,16,150],
 [380,650,45,25,13,420,47,6.9,37,3,4,19,180]
];
const titles=['外廊邊梁跨中','懸臂梁根部','轉換梁支承區','平臺邊梁支承面','樓板外梁跨中'];

function exercise([b,h,cover,mainSize,tieSize,fc,Vu,Tu,Mu,top,bottom,sideSize,spacing],i){
 const p={b,h,cover,mainSize,tieSize,fc,Vu,Tu,Mu,top,bottom,sideSize,spacing,fy:4200,Es:2040000};
 const prompt=[
  '常重實心非預力矩形梁。無軸力、無耐震特殊要求。正彎矩下緣受拉，負彎矩上緣受拉。已知同一斷面同時作用的因數化內力。',
  `原梁寬 b＝${b} mm、梁深 h＝${h} mm。四面保護層 ${cover} mm 量至箍筋外緣。垂直雙肢封閉箍筋 D${tieSize}，原間距 ${spacing} mm。`,
  `頂排 ${top}-D${mainSize}、底排 ${bottom}-D${mainSize}，均為單排且含角筋，兩側中點各一支 D${sideSize}。f′c＝${fc} kgf/cm²，fy＝fyt＝4200 kgf/cm²，Es＝2040000 kgf/cm²。`,
  `Mu＝${Mu} tf·m，Vu＝${Vu} tf，Tu＝${Tu} tf·m。採 112 年版規範。保留平衡扭矩全值，假設配箍達最小量，Vc 用表 22.5.5.1(a) 並於配筋後回驗。忽略彎角圓弧與壓筋貢獻。`,
  '原斷面尺寸不足時自行改寬或改深，足夠時可沿用。調整斷面及配筋後，以相同內力重算。此為固定內力練習，工程設計須重評自重與內力。'
 ].join('\n');
 const {fields,steps}=sectionCheck(p,interactionSection(p));
 return {id:'rc-size-'+(i+1),title:titles[i],prompt,params:p,interaction:true,combined:true,resize:true,
  trendTag:'斷面重設',relatedDays:[1,6,8,26],fields,
  parts:[{points:10,ask:'由受拉排與箍筋位置求原梁 d、Aoh 及 ph，檢核實心斷面的剪扭應力。深度算至小數第 2 位。',steps}],
  check:'尺寸判斷只處理斜壓及裂縫限制。請在第 2 小題驗算你選的梁斷面、縱筋與箍筋。'};
}
export const resizeCases=examples.map(exercise);
