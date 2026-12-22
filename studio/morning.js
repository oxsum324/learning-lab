import {matrixReview} from './matrix-review.js?v=0.55.0';
import analysis from './morning-analysis.js?v=0.55.0';
import concrete from './morning-concrete.js?v=0.55.0';
import steel from './morning-steel.js?v=0.55.0';
import dynamics from './morning-dynamics.js?v=0.55.0';
import soil from './morning-soil.js?v=0.55.0';

const applications={...analysis,...concrete,...steel,...dynamics,...soil};

// Use the diagram ID as the stable key. Keep names, figures, constants
// and the original Leitner card identity out of the assessment prompt.
export function morningExercise(plan,index=plan.index){
 const {card}=plan;
 const [values,question,target,solve,working]=applications[card.diag];
 const x=values[index];
 const fill=text=>text.replaceAll('@',String(x));
 return {index,derivation:matrixReview(card.diag,x),givens:fill(typeof question==='function'?question(x):question),step:{
  label:fill(target),unit:'',integer:card.diag==='st-composite'||card.diag==='sa-count',
  value:solve(x),expression:fill(typeof working==='function'?working(x):working),rule:'先辨認適用條件，確認係數、符號與單位後再代入。'
 }};
}
