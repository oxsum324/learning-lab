import test from 'node:test';
import assert from 'node:assert/strict';
import {fullPapers} from '../site/studio/past-papers.js';
import {loadPlain,loadDetail,plainSteps} from '../site/studio/plain-steps.js';
import {parse,markup,valueOf,sides,loosen} from '../site/studio/math-view.js';
import {evaluate} from './recompute.js';

const lines=[];
for(const [topic,years] of Object.entries(fullPapers)){
 const plain=await loadPlain(topic);
 for(const [year,questions] of Object.entries(years)){
  const detail=await loadDetail(topic,year);
  for(const q of questions)for(const entry of [plain[q.id],detail[q.id]])for(const s of [...plainSteps(entry),...(entry.verify??[])])if(s.formula)lines.push({topic,id:q.id,...s});
 }
}
const flat=t=>typeof t==='string'?t:t.children.map(flat).join('');
const show=(text,topic='')=>markup(parse(text,topic)).map(flat).join('');
const tree=(text,topic='')=>{
 const read=n=>typeof n==='string'?n:n.tag==='mfrac'?`{${n.children.map(read).join('|')}}`:n.tag==='msqrt'?`√{${n.children.map(read).join('')}}`:n.tag==='msub'?read(n.children[0])+'_'+read(n.children[1]):n.children.map(read).join('');
 return markup(parse(text,topic)).map(read).join('');
};

test('Setting a substitution as a stacked equation never changes its value',()=>{
 const puts=lines.filter(s=>s.put);
 assert.ok(puts.length>=6000,puts.length);
 for(const s of puts){
  const typed=evaluate(s.put),set=valueOf(parse(s.put,s.topic));
  assert.ok(Math.abs(typed-set)<=1e-9*Math.max(1,Math.abs(typed)),`${s.id} ${s.put}`);
 }
});

test('Every formula can be set, and no letter or digit is lost on the way',()=>{
 // Brackets around a whole numerator, denominator or radicand give way to the bar.
 const letters=t=>[...t.normalize('NFKC')].filter(c=>/[\p{L}\p{N}]/u.test(c)).sort().join('');
 for(const s of lines){
  const typed=s.formula.replaceAll('½','12').replace(/\ba(?=(?:sin|cos|tan)\()/g,'1').replace(/exp(?=\()/g,'e').replaceAll('ȳ','y').replaceAll('∛','3');
  assert.equal(letters(show(s.formula,s.topic)),letters(typed),`${s.id} ${s.formula}`);
 }
});

test('Fractions, roots and products follow the way the line was meant',()=>{
 const E=(text,want,topic)=>assert.equal(tree(text,topic),want,text);
 E('a/b×c','{a|b}×c');
 E('a/b/c','{a|b×c}');
 E('wL²/2EI','{wL2|2EI}','structural-analysis');
 E('(M/EI)x','({M|EI})x','structural-analysis');
 E('A＝Σ(m×φ×0.06)/Σ(m×φ²)','A={Σ(m×φ×0.06)|Σ(m×φ2)}','structural-dynamics');
 E('4EI/[L³(M＋0.2mL)]','{4EI|L3(M+0.2mL)}','structural-dynamics');
 E('σ＝P/A±M/S','σ={P|A}±{M|S}');
});

test('Letters that are multiplied are not printed as a subscript',()=>{
 const E=(text,want,topic)=>assert.equal(tree(text,topic),want,text+' '+topic);
 E('Xs²−ws³/2','Xs2−{ws3|2}','structural-analysis');
 E('Hh³/(3×2EI)','{Hh3|3×2EI}','structural-analysis');
 E('840/(Ld/Af)','{840|{Ld|A_f}}','steel-structures');
 E('γw(Gs＋Se)/(1＋e)','{γ_w(G_s+Se)|1+e}','soil-foundations');
 E('dt','dt','structural-analysis');
 E('0.003(dt−c)/c','{0.003(d_t−c)|c}','reinforced-concrete');
 E('FyAg','F_yA_g','steel-structures');
 E('Px','P_x','reinforced-concrete');
});

test('A formula and its numbers line up on one equals sign when there is just one',()=>{
 assert.deepEqual(sides('R＝P/A'),['R','P/A']);
 assert.equal(sides('8R＝36＋4X，X＝2'),null);
 assert.equal(sides('a/b＝c'),null);
});

test('A fraction too wide for a phone is opened up without changing its value',()=>{
 let opened=0;
 for(const s of lines.filter(s=>s.put)){
  const items=parse(s.put,s.topic),loose=loosen(items,24);
  if(loose.length===items.length)continue;
  opened++;
  // Rebuild the brackets that were opened, then evaluate again.
  const stack=[[]];
  for(const n of loose){
   if(n.k==='fence'&&'([{'.includes(n.v)){stack.push([]);continue;}
   if(n.k==='fence'){const items=stack.pop();stack.at(-1).push({k:'group',open:'(',close:')',body:{k:'row',items}});continue;}
   stack.at(-1).push(n);
  }
  assert.equal(stack.length,1,s.put);
  const typed=evaluate(s.put);
  assert.ok(Math.abs(valueOf(stack[0])-typed)<=1e-9*Math.max(1,Math.abs(typed)),`${s.id} ${s.put}`);
 }
 assert.ok(opened>100,opened);
});
