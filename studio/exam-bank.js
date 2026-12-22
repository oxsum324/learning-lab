import {readDiagram} from './read-diagram.js?v=0.59.5';
import analysis from './exam-analysis.js?v=0.59.5';
import concrete from './exam-concrete.js?v=0.59.5';
import steel from './exam-steel.js?v=0.59.5';
import dynamics from './exam-dynamics.js?v=0.59.5';
import soil from './exam-soil.js?v=0.59.5';

export const EXAM_CASES={
 'structural-analysis':analysis,
 'reinforced-concrete':concrete,
 'steel-structures':steel,
 'structural-dynamics':dynamics,
 'soil-foundations':soil
};

import {stepRow} from './step-row.js?v=0.59.5';

export function examSolution(part,check,node,diagram,context){
 const det=node('details',undefined,'exam-solution');
 // The additional width check would otherwise disclose which sections fail.
 const caption=node('summary',context?.interaction?'逐步詳解':'逐步詳解 · '+part.steps.length+' 步');
 const list=node('ol'),controls=node('div',undefined,'exam-more');
 const next=node('button','下一步'),all=node('button','顯示本小題全部','exam-all secondary');
 next.type=all.type='button';
 controls.append(next,all);
 const progress=node('span',undefined,'exam-progress');
 progress.setAttribute('role','status');
 det.append(caption,list,controls,progress);
 const rows=part.steps.map(s=>stepRow(s,node));
 list.append(...rows);
 const plot=node('figure',undefined,'exam-plot');
 if(diagram){
  plot.append(diagram.querySelectorAll?readDiagram(diagram,context):diagram,node('figcaption',diagram.getAttribute('aria-label')));
  det.append(plot);
 }
 const verify=node('div',undefined,'exam-verify');
 if(check){
  verify.append(node('strong','整題驗算'),node('p',check));
  det.append(verify);
 }
 function reveal(n){
  rows.forEach((row,i)=>row.hidden=i>=n);
  controls.hidden=n===rows.length;
  progress.textContent='已顯示 '+n+' / '+rows.length+' 步';
  verify.hidden=plot.hidden=!controls.hidden;
 }
 next.onclick=()=>{
  const n=rows.findIndex(r=>r.hidden)+1;
  reveal(n);
  if(controls.hidden)caption.focus({preventScroll:true});
  rows[n-1].scrollIntoView({block:'nearest'});
 };
 all.onclick=()=>reveal(rows.length);
 reveal(1);
 return {det,expand:()=>reveal(rows.length),complete:()=>det.open&&controls.hidden};
}
