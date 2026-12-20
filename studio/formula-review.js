import {depthRule} from '../beam-depth.js?v=0.30.0';
import {barTable} from '../rebar.js?v=0.30.0';
import {MODELS,evaluate} from './models.js?v=0.30.0';
import {beamResults} from './variant-bank.js?v=0.30.0';
import {formulaNode} from './formula-notation.js?v=0.30.0';

export function relatedFormulas(c){
 const m=MODELS[c.model];
 if(!m)return [];
 const results=c.model==='two-loads'?beamResults(c.params,c.condition):evaluate(c.model,c.params,!!c.condition);
 const rules=results.map(r=>r.formula);
 return [...new Set([m.formula,...rules,c.application,...barReference(c.prompt)].filter(Boolean))];
}

export function barReference(text){
 return /(?<![A-Za-z])D(?:10|13|16|19|22|25|29|32)(?!\d)/.test(text)?[...(/保護層至箍筋外緣/.test(text)?[depthRule]:[]),'查表後依各層支數計算 As＝n Ab。剪力 Av 按有效肢數計，扭力 At 取單肢。',barTable]:[];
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
