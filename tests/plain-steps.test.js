import test from 'node:test';
import assert from 'node:assert/strict';
import {fullPapers} from '../site/studio/past-papers.js';
import {plainSteps,loadPlain} from '../site/studio/plain-steps.js';
import {sentences} from '../site/studio/past-panel.js';

const PLAIN=Object.assign({},...await Promise.all(Object.keys(fullPapers).map(loadPlain)));
const all=Object.values(fullPapers).flatMap(years=>Object.values(years).flat());
const questions=new Map(all.map(q=>[q.id,q]));
const digits={'⁰':0,'¹':1,'²':2,'³':3,'⁴':4,'⁵':5,'⁶':6,'⁷':7,'⁸':8,'⁹':9,'⁻':'-'};
const number=s=>Number(String(s).replace('−','-'));

// Read a printed substitution the way a calculator user would key it in.
function evaluate(text){
 let js=text.replace(/[⁻⁰¹²³⁴-⁹]+/g,m=>'**('+[...m].map(c=>digits[c]).join('')+')')
  .replace(/(sin|cos|tan)([\d.]+)°/g,(_,f,x)=>`Math.${f}(${x}*Math.PI/180)`)
  .replace(/√([\d.]+)/g,'Math.sqrt($1)').replaceAll('√(','Math.sqrt(')
  .replace(/\bexp\(/g,'Math.exp(').replace(/\ba(sin|cos|tan)\(/g,'(180/Math.PI)*Math.a$1(')
  .replaceAll('π','Math.PI').replaceAll('×','*').replaceAll('−','-');
 js=js.replace(/^-([\d.]+)\*\*/,'-1*$1**');
 assert.match(js,/^(?:Math\.(?:sqrt|exp|a?sin|a?cos|a?tan|PI)|[\d.+\-*/() ])+$/,text);
 return Function('return '+js)();
}
const near=(a,b,where,rel=1e-3)=>assert.ok(Math.abs(a-b)<=Math.max(rel*Math.abs(b),1e-9),`${where}: ${a} vs ${b}`);

test('every substitution reproduces its printed result',()=>{
 let n=0;
 for(const [id,entry] of Object.entries(PLAIN))for(const s of plainSteps(entry)){
  assert.ok(s.why,id+' '+s.title+' has no plain-language reason');
  if(!s.put)continue;
  near(evaluate(s.put),number(s.result),id+' '+s.title);n++;
 }
 assert.ok(n>=60,String(n));
});

test('short-form answers cover every graded value of the question',()=>{
 for(const [id,entry] of Object.entries(PLAIN)){
  const q=questions.get(id);assert.ok(q,id);
  const got={};
  for(const s of plainSteps(entry)){if(s.answer)got[s.answer]=number(s.result);Object.assign(got,s.table?.answers,s.answers);}
  assert.deepEqual(Object.keys(got).sort(),q.fields.map(f=>f.label).sort(),id);
  for(const f of q.fields)near(got[f.label],f.value,id+' '+f.label);
 }
});

test('every past-paper question has a short form',()=>{
 const missing=all.filter(q=>!PLAIN[q.id]).map(q=>q.id);
 assert.deepEqual(missing,[]);
 for(const [id,entry] of Object.entries(PLAIN)){
  assert.ok(entry.route&&entry.remember,id);
  assert.ok(plainSteps(entry).length>=6,id+' is too short to follow');
 }
});

test('a substitution only uses numbers already given, explained or worked out',()=>{
 const numbers=t=>(String(t).replaceAll('−','-').match(/\d+(?:\.\d+)?/g)??[]).map(Number),stray=[];
 for(const [id,entry] of Object.entries(PLAIN)){
  const q=questions.get(id),known=new Set([...numbers(q.title),...numbers(q.stem),...numbers(q.ask),...numbers(q.note)]);
  const learn=t=>numbers(t).forEach(x=>known.add(x));
  for(const s of plainSteps(entry)){
   learn(s.why);learn(s.formula);
   for(const x of numbers(s.put??''))
    if(!(known.has(x)||Number.isInteger(x)&&x<=10||x===1000||x===100))stray.push(`${id} ${s.title}: ${x}`);
   learn(s.result);
   if(s.table)[...s.table.rows.flat(),...(s.table.foot??[])].forEach(learn);
  }
 }
 assert.deepEqual(stray,[]);
});

test('tables agree with the relations their columns state',()=>{
 const tables=id=>plainSteps(PLAIN[id]).filter(s=>s.table).map(s=>s.table);
 const [truss]=tables('past-structural-analysis-112-2');
 let gap=0,flex=0;
 for(const [bar,L,p,n,pnL,n2L] of truss.rows){near(p*n*L,pnL,bar);near(n*n*L,n2L,bar);gap+=pnL;flex+=n2L;}
 near(gap,truss.foot[4],'gap');near(flex,truss.foot[5],'flexibility');
 near(gap/(flex-6.4031),57.2,'answer without the redundant bar');
 const [modes,shapes,drift,shear]=tables('past-structural-dynamics-105-4');
 [Math.sqrt(3),0,-Math.sqrt(3)].forEach((s,i)=>{
  const [,,w,T]=modes.rows[i];near(Math.sqrt(230*(2-s)),w,'ω');near(2*Math.PI/w,T,'T');
  near(shapes.rows[1][i+1],s,'ϕ₂');near(shapes.rows[2][i+1],s*s-1,'ϕ₃');
  for(let f=0;f<3;f++){
   const u=shapes.rows[f][i+1]*drift.rows[0][i+1];
   assert.ok(Math.abs(u-drift.rows[f][i+1])<.01,'u '+f+i);
   const below=f?drift.rows[f-1][i+1]:0;
   assert.ok(Math.abs(1.15*(drift.rows[f][i+1]-below)-shear.rows[f][i+1])<.01,'V '+f+i);
  }
 });
 for(const row of [...drift.rows,...shear.rows])near(Math.hypot(...row.slice(1,4)),row[4],'SRSS '+row[0]);
});

test('tables of the 105 to 110 papers can be recomputed row by row',()=>{
 const tables=id=>plainSteps(PLAIN[id]).filter(s=>s.table).map(s=>s.table.rows);
 const [cuts,forces]=tables('past-soil-foundations-110-4'),rad=Math.PI/180;
 cuts.forEach(([no,b,h,wet,angle],i)=>{
  const a=angle*rad,L=b/Math.cos(a),W=b*(18*(h-wet)+20*wet),N=W*Math.cos(a)-9.81*wet*L;
  near(forces[i][1],W,'W '+no);near(forces[i][2],W*Math.sin(a),'T '+no);near(forces[i][3],10*L+N*Math.tan(36*rad),'R '+no);
 });
 for(const [name,force,arm,moment] of tables('past-soil-foundations-107-4')[0])near(force*arm,moment,name);
 for(const [name,,total,water,effective] of tables('past-soil-foundations-109-1')[0])assert.ok(Math.abs(total-water-effective)<.011,name);
 for(const [name,frame,wall,sum] of tables('past-structural-analysis-109-4')[0])assert.equal(frame+wall,sum,name);
 for(const [name,frame,wall] of tables('past-structural-analysis-107-1')[0])near(frame+wall,1,'樓層 '+name);
});

test('splitting a solution into sentences keeps every character',()=>{
 for(const q of all)for(const [,...lines] of q.steps)for(const line of lines){
  const parts=sentences(line);
  assert.equal(parts.join(''),line,q.id);
  for(const p of parts)assert.equal((p.match(/（/g)??[]).length,(p.match(/）/g)??[]).length,q.id+' '+p);
 }
});
