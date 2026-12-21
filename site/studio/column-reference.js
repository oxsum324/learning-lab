import {endCases,kText,kNote} from './column-length.js?v=0.48.0';

function el(tag,text){
 const n=document.createElement(tag);
 if(text!==undefined)n.textContent=text;
 return n;
}
const number=n=>String(Number(n.toPrecision(8)));

// Always mounted behind the answer, so an inverse question never reveals L.
export function columnReference(item){
 const panel=el('details'),table=el('table'),head=el('thead'),tr=el('tr'),body=el('tbody');
 panel.className='column-reference';
 panel.append(el('summary','六種端部條件 · 理論與設計建議值'));
 const length=item?.params.L;
 const row=endCases.find(r=>r.id===item?.columnEnd);
 if(row){
  const note=el('p');
  note.append(el('strong','本題取理論 K＝'+kText(row.theory)+'。'),
   '柱長 L＝'+number(length)+' cm。下表以同一柱長比較各種支承，第二行為有效長度（cm）。');
  panel.append(note);
 }
 for(const title of ['端部條件','理論 K','設計建議 K']){
  const cell=el('th',title);cell.scope='col';tr.append(cell);
 }
 head.append(tr);
 for(const r of endCases){
  const line=el('tr'),title=el('th','('+r.id+') '+r.ends);
  title.scope='row';line.append(title);
  if(row===r)line.className='current-end';
  for(const k of [r.theory,r.design]){
   const cell=el('td',kText(k));
   if(row)cell.append(el('span',number(length*k)));
   line.append(cell);
  }
  body.append(line);
 }
 table.append(head,body);
 panel.append(table,el('p',kNote),el('p','《鋼結構極限設計法規範及解說》圖 C4.8-1 所列 SSRC 建議值供接近理想束制時參考。實際剛架須分方向考慮接合剛度與側移。Euler 彈性臨界力不能直接當作設計強度。'));
 return panel;
}

export function lengthHint(item,value){
 if(item.columnEnd!=='e'||item.unknown)return '';
 const k=value/item.params.L;
 if(Math.abs(k-2.1)<.022)return '你用了設計建議值 2.1。本題是理想懸臂柱，請改用理論 K＝2.0。';
 if(Math.abs(k-4)<.04)return '有效長度重複加倍了。K＝2.0 已含懸臂端部的影響，只乘一次柱長。';
 if(Math.abs(k-1)<.01)return '你填的是柱長 L。固定－自由的理論 K＝2.0，請計算有效長度 KL。';
 return '';
}
