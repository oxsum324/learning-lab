import assert from 'node:assert/strict';
import test from 'node:test';
import {TOPICS} from '../site/topics.js';
import {allFormulaCards} from '../site/studio/formulas.js';
import {FORMULA_DRAWERS,mnemonicLines,pickFormulaDiagram} from '../site/studio/formula-diagrams.js';

const topics=Object.keys(TOPICS);
const cards=topics.flatMap(t=>allFormulaCards(t));

// Record drawing content without the title, frame or mnemonic. Those vary
// between cards even when a wrong shared illustration slips through.
function inspect(draw){
 class Shape{
  constructor(tag){this.tag=tag;this.attrs={};this.children=[];}
  setAttribute(k,v){this.attrs[k]=v;}
  append(...items){this.children.push(...items);}
 }
 const original=globalThis.document;
 try{
  globalThis.document={createElementNS:(_,tag)=>new Shape(tag)};
  const svg=new Shape('svg');
  draw(svg);
  const collect=n=>n.tag==='g'||n.tag==='svg'?n.children.flatMap(collect):[n];
  const nodes=collect(svg);
  const text=nodes.filter(n=>n.tag==='text').map(n=>n.textContent).join(' ');
  const shapes=nodes.filter(n=>n.tag!=='text'&&n.tag!=='g');
  return {text,shapes};
 }finally{
  if(original===undefined)delete globalThis.document;
  else globalThis.document=original;
 }
}

test('each formula explicitly selects a distinct illustrated explanation',()=>{
 const used=new Map();
 for(const topic of topics){
  for(const card of allFormulaCards(topic)){
   const key=pickFormulaDiagram(topic,card);
   assert.equal(key,card.diag);
   const {text,shapes}=inspect(FORMULA_DRAWERS[key]);
   assert.ok(shapes.length&&text.length,key);
   const signature=JSON.stringify([text,shapes]);
   assert.ok(!used.has(signature),key+' repeats '+used.get(signature));
   used.set(signature,key);
  }
 }
 assert.equal(used.size,cards.length);
 assert.throws(()=>pickFormulaDiagram('steel-structures',{name:'鋼材彈性常數',diag:'missing'}),/缺少公式圖解/);
});

test('steel constants, resistance factors and ASD comparison have separate figures',()=>{
 const steel=allFormulaCards('steel-structures');
 const read=prefix=>inspect(FORMULA_DRAWERS[steel.find(c=>c.name.startsWith(prefix)).diag]);
 const material=read('鋼材彈性'),factors=read('LRFD 強度'),methods=read('臺灣 ASD');
 assert.match(material.text,/E = 2040.*G = 810.*ν = 0\.30.*tf\/cm².*F_\{y\}.*F_\{u\}/);
 assert.doesNotMatch(material.text,/φ|0\.90|0\.85|0\.75/);
 assert.match(factors.text,/0\.90.*降伏.*受彎.*腹板剪力.*0\.85.*受壓.*0\.75.*斷裂.*填角銲/);
 assert.doesNotMatch(factors.text,/2040|810|tf\/cm²/);
 assert.match(methods.text,/ASD 0\.60 F_\{y\}.*LRFD φ = 0\.90.*ASD 0\.50 F_\{u\}.*LRFD φ = 0\.75/);
 assert.notDeepEqual(material.shapes,factors.shapes);
 assert.notDeepEqual(factors.shapes,methods.shapes);
});

test('beam ends, column sign, soil grading and modal combination use the intended models',()=>{
 for(const [title,expected] of [
  ['撐梁',/左固定，右滾支.*−3PL\/16/],
  ['兩端固定梁跨中集中力',/−PL\/8.*\+PL\/8.*−PL\/8/],
  ['長細柱臨界載重',/0\.6 − 0\.4/],
  ['顆粒級配',/D_\{10\}.*D_\{30\}.*D_\{60\}/],
  ['多振態反應組合',/SRSS.*CQC/]
 ]){
  const c=cards.find(c=>c.name.includes(title));
  assert.match(inspect(FORMULA_DRAWERS[c.diag]).text,expected,c.name);
 }
});

test('mnemonics preserve numbers and scripts at line breaks',()=>{
 for(const c of cards){
  const lines=mnemonicLines(c.mnemonic);
  assert.equal(lines.join(''),c.mnemonic);
  for(const line of lines)assert.doesNotMatch(line.replace(/[_^]\{[^{}]+\}/g,''),/[_^]\{|\}$/);
 }
 const phi=cards.find(c=>c.diag==='st-resistance');
 const lines=mnemonicLines(phi.mnemonic);
 assert.ok(lines.length>1);
 assert.match(lines.at(-1),/0\.75。$/);
});
