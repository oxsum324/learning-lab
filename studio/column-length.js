// 臺灣鋼結構極限設計法規範及解說 §4.8 圖 C4.8-1 (a)–(f).
// Order follows the Taiwan figure. A numeric K alone does not identify the end restraints.
export const endCases=[
 {id:'a',short:'雙固',ends:'兩端固定，無側移',theory:0.5,design:0.65},
 {id:'b',short:'固鉸',ends:'下固定、上鉸接，無側移',theory:0.7,design:0.8},
 {id:'c',short:'雙鉸',ends:'兩端鉸接，無側移',theory:1,design:1},
 {id:'d',short:'下固上滑',ends:'下固定、上端可側移但禁轉',theory:1,design:1.2},
 {id:'e',short:'懸臂',ends:'下端固定、上端自由',theory:2,design:2.1},
 {id:'f',short:'下鉸上滑',ends:'下鉸接、上端可側移但禁轉',theory:2,design:2}
];
export const kText=k=>k.toFixed(2).replace(/0$/,'');
export const columnEnd=changed=>endCases.find(row=>row.id===(changed?'e':'c'));
export const columnLabel=row=>row.ends+'，理論 K＝'+kText(row.theory);
export const columnChange='由雙鉸柱改為理想懸臂柱，L 與 EI 不變。';
export const kNote='固定－自由的理論 K＝2.0。端部接近理想束制、題目指定採設計建議值時才改用 2.1。兩值擇一，已給 KL 就直接用。';
export function columnSteps(p,inverse=false){
 const n=v=>String(Number(v.toPrecision(8)));
 return [
  ...(inverse?['反算柱長 L＝π√(EI/Pcr) ÷ K，再代回有效長度驗算。']:[]),
  '有效長度 Lₑ＝KL＝'+kText(p.K)+' × '+n(p.L)+'＝'+n(p.K*p.L)+' cm。K 只代一次。',
  'Euler 臨界軸力 Pcr＝π² × '+n(p.E)+' × '+n(p.I)+' ÷ '+n(p.K*p.L)+'²，單位為 tf。'
 ];
}
// Pre-update conditional snapshots stored the original K and the final length.
// Respect the archived result and units without assigning undocumented supports.
export function columnData(c){
 const row=endCases.find(r=>r.id===c.columnEnd&&(c.basis==='design'?r.design:r.theory)===c.params.K);
 const unit=c.drawing?.labels?.find(t=>t.includes(' L＝'))?.trim().split(/\s+/).at(-1);
 const priorLength=c.condition&&!row?c.fields?.find(f=>f.label==='有效長度'):null;
 return {row,k:priorLength?priorLength.value/c.params.L:c.params.K,unit:priorLength?.unit||unit||'cm'};
}
