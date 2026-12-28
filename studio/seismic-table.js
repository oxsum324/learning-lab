import {formulaNode} from './formula-notation.js?v=0.61.0';

// 建築物耐震設計規範及解說（113 年 3 月 1 日修正）第 1.2、2.2、2.9、2.10 節。
export const allowable=(R,basin=false)=>1+(R-1)/(basin?2:1.5);
// x＝T/T₀ᴰ，式 (2-12)。最大考量地震以 R 代 Ra。
export function reduction(ra,x){
 const a=Math.sqrt(2*ra-1);
 if(x>=1)return ra;
 if(x>=.6)return a+(ra-a)*(x-.6)/.4;
 if(x>=.2)return a;
 return a+(a-1)*(x-.2)/.2;
}
// 式 (2-2) 的下標 m 修正。
export const modified=s=>s<=.3?s:s<.8?.52*s+.144:.7*s;

const f=x=>x.toFixed(2);
export const FORCES=[
 ['回歸期','約 30 年','475 年','2500 年'],
 ['目標','結構體保持彈性','可修復，韌性需求不超過 R_{a}','不崩塌，韌性需求可達 R'],
 ['譜加速度係數','S_{aD}，近斷層工址不計近斷層效應','S_{aD}','S_{aM}，近斷層工址須計近斷層效應'],
 ['折減','乘回 F_{u}，再除 4.2（臺北盆地 3.5）','F_{u}，由 R_{a} 求','F_{uM}，式子相同但以 R 代 R_{a}'],
 ['總橫力','V^{*}＝[I F_{u}/(4.2α_{y})]·(S_{aD}/F_{u})_{m}·W；臺北盆地 4.2 改 3.5','V＝[I/(1.4α_{y})]·(S_{aD}/F_{u})_{m}·W','V_{M}＝[I/(1.4α_{y})]·(S_{aM}/F_{uM})_{m}·W'],
 ['何時控制','S_{aD} 相同時，V^{*}/V＝F_{u}/3（臺北盆地 F_{u}/2.5），F_{u} 超過 3（2.5）便大於 V','韌性較低、F_{u} 較小時常控制','S_{aM} 與 F_{uM} 同時變大，須算出才知道']
];
export const REDUCTION=[
 ['T ≥ T_{0}','F_{u}＝R_{a}','等位移'],
 ['0.6T_{0} ～ T_{0}','F_{u}＝A＋(R_{a}−A)(T−0.6T_{0})/(0.4T_{0})','直線內插'],
 ['0.2T_{0} ～ 0.6T_{0}','F_{u}＝A＝√(2R_{a}−1)','等能量'],
 ['T ≤ 0.2T_{0}','F_{u}＝A＋(A−1)(T−0.2T_{0})/(0.2T_{0})','T＝0 時為 1']
];
export const CAPACITY=[4.8,4,3.2,2.4].map(R=>{
 const a=allowable(R),b=allowable(R,true);
 return [f(R),f(a),f(reduction(a,.4)),f(b),f(reduction(b,.4)),f(reduction(R,.4))];
});

function table(node,caption,heads,rows){
 const wrap=node('div',undefined,'coeff-wrap'),t=node('table',undefined,'coeff-table seismic-table'),top=node('thead'),hr=node('tr'),body=node('tbody');
 for(const h of heads)hr.append(formulaNode('th',h));
 top.append(hr);
 for(const row of rows){
  const tr=node('tr');
  tr.append(...row.map(v=>formulaNode('td',v)));
  body.append(tr);
 }
 t.append(node('caption',caption),top,body);
 wrap.append(t);
 wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label',caption);
 return wrap;
}

export function seismicTables(node){
 return [
  formulaNode('p','順序：查 R → 求 R_{a} → 依 T 求 F_{u} → 修正 (S_{aD}/F_{u})_{m} → 算 V、V^{*}、V_{M} → 取最大值。'),
  table(node,'三種地震水準的最小總橫力',['項目','中小度 V^{*}','設計 V','最大考量 V_{M}'],FORCES),
  formulaNode('p','R_{a}＝1＋(R−1)/1.5，臺北盆地改除 2.0。下標 m 的修正：比值 ≤0.3 不變，0.3～0.8 取 0.52 倍加 0.144，≥0.8 取 0.70 倍。'),
  table(node,'折減係數 Fu 的四段',['週期範圍','F_{u}','依據'],REDUCTION),
  table(node,'R 換算對照（平台段為 0.2～0.6T₀）',['R','R_{a} 一般','F_{u} 平台','R_{a} 盆地','F_{u} 盆地平台','F_{uM} 平台'],CAPACITY),
  formulaNode('p','長週期 T ≥ T_{0} 時，F_{u} 就是 R_{a}，F_{uM} 就是 R。α_{y}：鋼構容許應力設計可採 1.2，鋼構極限設計 1.0，RC 採 1.5（地震載重因子取 1.0 設計者取 1.0）。'),
  node('p','依《建築物耐震設計規範及解說》第 1.2、2.2、2.9、2.10 節，113 年 3 月 1 日修正版。','muted')
 ];
}

const USES=new Set(['109-4','113-3','114-1','114-4']);
export function seismicReference(q,node){
 if(q.topic!=='structural-dynamics'||!USES.has(q.year+'-'+q.no))return;
 const box=node('details',undefined,'past-elimination');
 box.append(node('summary','R、Ra、Fu 與 V、V*、VM 對照表'),...seismicTables(node));
 return box;
}
