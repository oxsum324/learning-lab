import {MODELS,evaluate} from './models.js?v=0.27.0';
import {beamResults} from './variant-bank.js?v=0.27.0';
import {formulaNode} from './formula-notation.js?v=0.27.0';

export function relatedFormulas(c){
 const m=MODELS[c.model];
 if(!m)return [];
 const results=c.model==='two-loads'?beamResults(c.params,c.condition):evaluate(c.model,c.params,!!c.condition);
 const rules=results.map(r=>r.formula);
 return [...new Set([m.formula,...rules,c.application].filter(Boolean))];
}

// Build only after an explicit request, so neither the question nor the
// collapsed disclosure exposes answers to a screen reader or text search.
export function formulaReview(title,lines,onRead,caption='複習相關公式'){
 const details=document.createElement('details'),summary=document.createElement('summary');
 details.className='review-formulas';
 summary.textContent=caption;
 details.append(summary);
 details.addEventListener('toggle',()=>{
  if(!details.open||details.childElementCount>1)return;
  onRead?.();
  details.append(formulaNode('strong',title));
  for(const line of lines)if(line)details.append(formulaNode('p',line,'preserve-lines'));
 });
 return details;
}
