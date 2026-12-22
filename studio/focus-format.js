// Each item is solved from its own inputs. Round only for display.
// The three subquestions total 25 points. No solution values go into the prompts.
import {problem,part} from './exam-format.js?v=0.59.2';

export const f=x=>Number(x.toPrecision(8)).toString().replace('e-','×10^-');
export const sub=(ask,fields,...lines)=>({ask,fields,lines});
export function build(title,code,refs,prompt,rule,questions,check){
 const parts=questions.map(({ask,fields,lines},i)=>part([8,9,8][i],ask,fields,[
  ...lines,'>'+fields.map(([label,unit,value])=>label+'＝'+f(value)+(unit?' '+unit:'')).join('，')
 ].join('\n')));
 const exams=refs.split(' ').map(s=>[Number(s.slice(0,3)),Number(s[3])]);
 return {...problem('',title,...exams[0],'',[],prompt,parts,check),exams,code,rule,focus:true};
}
