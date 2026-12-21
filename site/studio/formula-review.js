import {engineeringInput} from './engineering-inputs.js?v=0.49.0';
import {torsionRule} from '../rc-torsion.js?v=0.49.0';
import {shearRule as beamShearRule} from '../rc-shear.js?v=0.49.0';
import {phiRule,betaRule,shearRule} from '../rc-strength.js?v=0.49.0';
import {depthRule} from '../beam-depth.js?v=0.49.0';
import {barTable} from '../rebar.js?v=0.49.0';
import {MODELS,evaluate} from './models.js?v=0.49.0';
import {beamResults} from './variant-bank.js?v=0.49.0';
import {formulaNode} from './formula-notation.js?v=0.49.0';

export function relatedFormulas(c){
 const m=MODELS[c.model];
 if(!m)return [];
 if(c.model==='torsion'&&!c.params.tieSize)return c.steps?.filter(s=>s.includes('Ao'))??[];
 const results=c.model==='two-loads'?beamResults(c.params,c.condition):evaluate(c.model,c.params,!!c.condition);
 const rules=results.map(r=>r.formula);
 return [...new Set([engineeringInput(c.model,c.params)?.rule,m.formula,...rules,c.application,...barReference(c.prompt)].filter(Boolean))];
}

export function barReference(text){
 const hasBars=/(?<![A-Za-z])D(?:10|13|16|19|22|25|29|32)(?!\d)/.test(text);
 // A mode shape φ in a shear building is unrelated to an RC strength factor.
 if(!hasBars&&!/f[′']c|箍筋|牛腿/.test(text))return [];
 const lines=[];
 if(/抗扭|§22\.7\.6/.test(text))lines.push(torsionRule);
 if(/保護層至箍筋外緣/.test(text))lines.push(depthRule);
 if(/β[₁1]|控制區/.test(text))lines.push(betaRule,phiRule);
 else if(/一般橫箍筋柱/.test(text))lines.push(phiRule);
 if(/表 9.6.3.4|一般梁剪力/.test(text))lines.push(beamShearRule,shearRule);
 else if(/剪力.*φ|φv/.test(text))lines.push(shearRule);
 if(hasBars){
  lines.push('查表後依各層支數計算 As＝n Ab。剪力 Av 按有效肢數計，扭力 At 取單肢。',barTable);
 }
 return lines;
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
