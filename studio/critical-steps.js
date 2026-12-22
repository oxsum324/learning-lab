import {atSection,spanName,name,fmt as f} from './continuous.js?v=0.55.1';
import {peakCut,peakEnvelope,endCuts} from './continuous-cuts.js?v=0.55.1';
import {trial} from './continuous-bank.js?v=0.55.1';
import {sectionCheck} from './resize-bank.js?v=0.55.1';
import {bars} from '../rebar.js?v=0.55.1';

export const criticalRules=[
 '支承寬 a 沿梁軸量。L 為支承中心距，矩陣沿用 L，不縮成淨跨。若寬度以 mm 給定，左、右支承面座標分別為 xL＝a左/2000、xR＝L−a右/2000，x 以 m 計。',
 '對 M(x) 微分得 V＝VL−wx，二次微分為 −w。向下均布載重下 w＞0，故 M 為凹向下的拋物線。比較淨跨兩端與區間內的零剪力點 x₀＝VL/w，取代數最大值。若最大值不大於零，該配置沒有正彎矩。',
 '定位 d 依支承面彎矩選受拉排。d＝h−保護層−箍筋直徑−主筋直徑/2。面上 M＝0 時按較小 d 定位。左內移 xL＋d，右內移 xR−d，先統一為 m。到達新切面後依當地彎矩重新選擇受拉面。零彎矩時兩面均驗，剪扭合成應力取大。',
 '非預力梁依 §9.4.3.2，反力使梁端受壓、載重在頂面或近頂面且支承面至 d 間無集中力時，該段剪力才得採 d 處值。§9.4.4.3 另須查有無集中扭矩，若有，扭力須回到支承面。本題各自核算兩處實際內力，不作替代。'
];

function faceX(tc,s,i,side){
 return side?`${s.L}−${tc.supports[i+1]}/2000`:`${tc.supports[i]}/2000`;
}
function moments(c,i,r){
 const {ML,VL}=c.ends[i],{w}=c.loads[i];
 return `M(${f(r.x)})＝${f(ML)}＋(${f(VL)})×${f(r.x)}−${f(w)}×${f(r.x)}²/2＝${f(r.M)} tf·m`;
}
function ordinates(c,i,r){
 const {VL}=c.ends[i],{w,cum,m}=c.loads[i];
 return `V＝${f(VL)}−${f(w)}×${f(r.x)}＝${f(r.V)} tf。T＝${f(c.TA)}−(${f(cum)})−(${f(m)})×${f(r.x)}＝${f(r.T)} tf·m。`;
}
export function peakSteps(tc,beam,c){
 return [`${c.code} 組。由第 2 步的矩陣解取各跨左端內力。M′＝V，M″＝−w＜0，故極大點若不在淨跨內，要比較兩支承面。`,
  ...beam.spans.flatMap((s,i)=>{
   const {left,right,peak,positive,root}=peakCut(tc,s,i,c);
   const a=atSection(c,i,left),b=atSection(c,i,right),mid=c.cuts[3*i+1];
   const {VL,ML,MR}=c.ends[i],{w}=c.loads[i];
   const outside=root<left||root>right;
   return [
    `${spanName(i)}　左面 xL＝${faceX(tc,s,i,0)}＝${f(left)} m，右面 xR＝${faceX(tc,s,i,1)}＝${f(right)} m。`,
    `跨內平衡得 VL＝${f(w)}×${s.L}/2＋[${f(MR)}−(${f(ML)})]/${s.L}＝${f(VL)} tf。解 VL−wx＝0，x₀＝${f(VL)}/${f(w)}＝${f(root)} m。`,
    `左面 ${moments(c,i,a)}。右面 ${moments(c,i,b)}。`,
    outside?'零剪力點落在淨跨外，捨去外插結果，取兩端較大者。':'零剪力點落在淨跨內，代回比較。'+moments(c,i,peak)+'。',
    `淨跨最大值在 x＝${f(peak.x)} m，距左支承面 ${f(peak.x-left)} m。最大 M＝${f(peak.M)} tf·m。`+
     (positive?'存在正彎矩，依底筋受拉設計。':'整段無正彎矩。保留實際最大值，不能將負值取絕對值。'),
    `幾何跨中 x＝${s.L/2} m 的 M＝${f(mid.M)} tf·m，兩者相差 ${f(peak.M-mid.M)} tf·m。極值切面的同時內力為 ${ordinates(c,i,peak)}`
   ];
  })];
}
export function peakEnvelopeSteps(tc,beam){
 return beam.spans.flatMap((s,i)=>{
  const {rows,max,controls}=peakEnvelope(tc,beam,i);
  return [spanName(i)+'　先在各組淨跨內找最大 M，再於各組之間比較。',
   ...rows.map(r=>`${r.code}　x＝${f(r.x)} m，M＝${f(r.M)} tf·m。`),
   `最大 M＝${f(max)} tf·m，控制組為 ${controls.map(r=>r.code+'（x＝'+f(r.x)+' m）').join('、')}。`+
    (max>0?'有正彎矩。配筋時還要保留該處同一配置的剪力、扭矩。':'所有配置均無正彎矩。')];
 });
}
// The shortest d controls the stress at a zero-moment cut. Both faces
// are still checked independently for reinforcement in checkSpan.
export function supportExercise(tc,s,i,c,side){
 const end=endCuts(tc,s,i,c,side);
 const checks=[end.face,end.offset].map(row=>trial(tc,s,row,row.M===0&&s.topSize>s.bottomSize));
 return {end,checks};
}
export function supportSteps(tc,s,i,c,{end,checks}){
 const {face,side,d,size,offset,reaction}=end;
 const dir=side?'−':'＋',faceNote=face.M===0?'零彎矩取較小 d':face.M<0?'負彎矩取頂筋':'正彎矩取底筋';
 return [`${c.code} 組 ${spanName(i)}，由左支承中心起算。${face.label} x＝${faceX(tc,s,i,side)}＝${f(face.x)} m。${moments(c,i,face)}。`,
  `${faceNote}。D${s.tieSize} 箍筋與 D${size} 主筋查標稱直徑，定位 d＝${s.h}−40−${bars(1,s.tieSize).diameter}−${bars(1,size).diameter}/2＝${f(d)} mm＝${f(d/10)} cm。`,
  `由${side?'右':'左'}面往跨內量。x＝${f(face.x)}${dir}${f(d)}/1000＝${f(offset.x)} m。${moments(c,i,offset)}。兩處各依當地 M 定受拉排。`,
  `${name(i+side)} 支承反力＝${f(reaction)} tf。`+(reaction<=0?'反力未使梁端受壓，不能以 d 處剪力取代面上剪力。':'仍須核對梁端是否受壓及荷重傳入方式。')+
   '本題兩切面間無集中力或集中扭矩，兩處均用實際內力驗算，取絕對值進入剪扭式。各支承的荷重與約束條件須分別判斷。',
  ...checks.flatMap(({row,face:bar,p,q,x})=>[
   row.label+'　'+ordinates(c,i,row)+'此切面按'+bar+'筋計算有效深度。',...sectionCheck({...p,...q},x.g).steps
  ])];
}
