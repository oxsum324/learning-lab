import assert from 'node:assert/strict';

const digits={'⁰':0,'¹':1,'²':2,'³':3,'⁴':4,'⁵':5,'⁶':6,'⁷':7,'⁸':8,'⁹':9,'⁻':'-'};
export const number=s=>Number(String(s).replace('−','-'));

// Read a printed substitution the way a calculator user would key it in.
export function evaluate(text){
 let js=text.replace(/[⁻⁰¹²³⁴-⁹]+/g,m=>'**('+[...m].map(c=>digits[c]).join('')+')')
  .replace(/(sin|cos|tan)([\d.]+)°/g,(_,f,x)=>`Math.${f}(${x}*Math.PI/180)`)
  .replace(/√([\d.]+)/g,'Math.sqrt($1)').replaceAll('√(','Math.sqrt(')
  .replace(/\bexp\(/g,'Math.exp(').replace(/\ba(sin|cos|tan)\(/g,'(180/Math.PI)*Math.a$1(')
  .replaceAll('π','Math.PI').replaceAll('×','*').replaceAll('−','-');
 js=js.replace(/^-([\d.]+)\*\*/,'-1*$1**');
 assert.match(js,/^(?:Math\.(?:sqrt|exp|a?sin|a?cos|a?tan|PI)|[\d.+\-*/() ])+$/,text);
 return Function('return '+js)();
}
export const near=(a,b,where,rel=1e-3)=>assert.ok(Math.abs(a-b)<=Math.max(rel*Math.abs(b),1e-9),`${where}: ${a} vs ${b}`);


// Numbers used in a substitution that the reader has not met yet.
export const numbers=t=>(String(t).replaceAll('−','-').match(/\d+(?:\.\d+)?/g)??[]).map(Number);
export function strayNumbers(steps,intro){
 const known=new Set(intro.flatMap(numbers)),stray=[];
 const learn=t=>numbers(t).forEach(x=>known.add(x));
 for(const s of steps){
  [s.why,s.formula,...(s.more??[])].forEach(t=>t&&learn(t));
  for(const x of numbers(s.put??''))
   if(!(known.has(x)||Number.isInteger(x)&&x<=10||x===1000||x===100))stray.push(s.title+': '+x);
  [s.result,s.after].forEach(t=>t&&learn(t));
  if(s.table)[...s.table.rows.flat(),...(s.table.foot??[])].forEach(learn);
 }
 return stray;
}
export function answersOf(steps){
 const got={};
 for(const s of steps){if(s.answer)got[s.answer]=number(s.result);Object.assign(got,s.table?.answers,s.answers);}
 return got;
}
