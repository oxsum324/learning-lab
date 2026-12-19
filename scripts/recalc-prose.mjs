// Check explicit numeric equalities in the displayed solution after formatting.
// Symbolic expressions and engineering unit conversions are covered by the
// independent model checks; here, only evaluate complete arithmetic expressions.
export function evaluateText(s){
 const txt=s.replaceAll(/\s/g,'').replaceAll('−','-').replaceAll('＋','+').replaceAll('×','*').replaceAll('÷','/')
  .replaceAll('（','(').replaceAll('）',')').replaceAll('[','(').replaceAll(']',')')
  .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,w=>'^'+Array.from(w,c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join(''));
 let i=0;
 function atom(){
  if(txt[i]==='-'){i++;return -atom();}
  if(txt[i]==='√'){i++;return Math.sqrt(atom());}
  let v;
  if(txt[i]==='('){i++;v=sum();if(txt[i++]!==')')return NaN;}
  else if(txt[i]==='π'){i++;v=Math.PI;}
  else{
   const n=txt.slice(i).match(/^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?/);
   if(!n)return NaN;
   i+=n[0].length;v=Number(n[0]);
  }
  if(txt[i]==='^'){i++;v=v**atom();}
  return v;
 }
 function product(){
  let v=atom();
  while(i<txt.length){
   if(txt[i]==='*'){i++;v*=atom();}
   else if(txt[i]==='/'){i++;v/=atom();}
   else if('π(√'.includes(txt[i]))v*=atom();
   else break;
  }
  return v;
 }
 function sum(){
  let v=product();
  while(i<txt.length&&'+-'.includes(txt[i])){const op=txt[i++];v+=op==='+'?product():-product();}
  return v;
 }
 const v=sum();
 return i===txt.length?v:NaN;
}
let total=0;
const problems=new Map();
export function inspect(key,rows){
 const rx=/(?:^|[＝=，。：>≈])\s*([0-9.√×*\/÷＋−()（）\[\] +\-π⁰¹²³⁴⁵⁶⁷⁸⁹]+?)\s*[＝=≈]\s*([−-]?[\d.]+(?:e-?\d+)?)(?=[ \t]*[a-zA-Z°。%％，、；）)]|[ \t]*$)/gm;
 for(const m of rows.matchAll(rx)){
  const lhs=m[1].trim(),rhs=m[2].replace('−','-');
  const v=evaluateText(lhs);
  if(!Number.isFinite(v)||!Number.isFinite(+rhs)||!/[√×*\/÷＋−()（）+π²³]/.test(lhs))continue;
  total++;
  const tol=.501*10**(-(rhs.split('.')[1]?.length??0))+Math.max(1,Math.abs(v))*1e-5;
  if(Math.abs(v-Number(rhs))>tol){
   const id=key+lhs;
   if(!problems.has(id))problems.set(id,[key,m[0].slice(0,100),v]);
  }
 }
}
export function totals(){return [total,problems.size,[...problems.values()].slice(0,19)]}
