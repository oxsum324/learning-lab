import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {beamTorsion} from '../site/rc-torsion.js';
import {rcCurrentDay,rcShearDay} from '../site/rc-units.js';
import {practiceCourse,appliedCase} from '../site/studio/applied-practice.js';
import {variant} from '../site/studio/variant-bank.js';
import {workedSteps} from '../site/studio/worked-steps.js';
import {relatedFormulas} from '../site/studio/formula-review.js';
import {assess} from '../site/core.js';
import {personalFields,currentSubmission,correctionSet} from '../site/studio/corrections.js';

const read=name=>JSON.parse(readFileSync(new URL('../site/'+name+'.json',import.meta.url)));
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6*Math.max(1,Math.abs(b)),a+' vs '+b);
const bank=topic=>practiceCourse(read('studio/content/'+topic));
const rc=bank('reinforced-concrete');
const hidden=stem=>assert.doesNotMatch(stem,/(?:At|Aoh|Ao|ph|φ?Tn|φ|Al)\s*(?:[=＝]|取|為)\s*\d|0\.85Aoh|已是剪流面積|縱筋足夠/);
const cases=l=>[...l.cases,...Array.from({length:8},(_,i)=>appliedCase(variant(l.cases[0],i%4,i>=4),l.day))];

test('read torsion givens from all 26 prompts, recompute in mm, and distinguish both strength controls and spacing',()=>{
 const controls=new Set(),spacing=new Set(),margins=new Set();
 let count=0;
 for(const day of [8,26])for(const c of cases(rc.lessons[day-1])){
  const stem=c.prompt,get=re=>Number(stem.match(re)[1]);
  hidden(stem+' '+c.drawing.labels.join(' '));
  const b=get(/梁寬 b＝(\d+)/),h=get(/梁深 h＝(\d+)/),s=get(/間距 s＝(\d+)/);
  const cover=get(/保護層 cover＝(\d+)/)+(stem.includes('增加 20 mm')?20:0);
  const [diameter,leg]=({10:[9.53,71.33],13:[12.7,126.7]})[get(/封閉箍筋 D(\d+)/)];
  const fy=get(/強度 fy＝(\d+)/),fc=get(/強度 f′c＝(\d+)/);
  const longitudinal=get(/縱筋 (\d+)-D16/)*198.6;
  const w=b-2*cover-diameter,d=h-2*cover-diameter,P=2*(w+d);
  const qT=fy/100*leg/s,qL=fy/100*longitudinal/P;
  const torque=1.7*w*d*Math.min(qT,qL)/1e6;
  const demandOrMargin=.75*torque-(c.unknown?get(/φTn−Tu＝([-\d.]+)/):get(/需求 Tu＝([\d.]+)/));
  const answers=[demandOrMargin,leg/100,w*d/100,.0085*w*d,P/10,torque,.75*torque,.75*torque/get(/力臂 ([\d.]+) m/)];
  assert.equal(c.fields.length,8);
  for(const field of c.fields)near(field.value,answers[Number(field.id[1])]);
  const r=beamTorsion(c.params,c.condition);
  near(r.threshold,.75*.265*Math.sqrt(fc)*(b*h/100)**2/((b+h)/5)/1e5);
  near(r.sMax,Math.min(P/8,300)/10);
  const steps=workedSteps(c).join(' ');
  for(const term of ['保護層','單肢','0.85×','Tn,t','Tn,l','10⁵','表 21.2.1','φTth','§9.7.6.3.3'])assert.ok(steps.includes(term),term);
  assert.ok(steps.includes('先達上限的是'+(qT<qL?'封閉箍筋':'縱向鋼筋')));
  assert.ok(steps.includes(s>P/8?'超過上限':'未超過上限'));
  assert.ok(relatedFormulas(c).some(t=>t.includes('CNS 560')));
  const values=Object.fromEntries(answers.map((x,i)=>['s'+i,x]));
  assert.equal(assess(c.fields,values).correct,8);
  for(const mistake of [{s1:leg/50},{s2:b*h/100},{s3:w*d/100},{s4:2*(b+h)/10},{s6:torque}])
   assert.equal(assess(c.fields,{...values,...mistake}).correct,7);
  controls.add(qT<qL);spacing.add(s>P/8);margins.add(r.design>=c.params.T);count++;
 }
 assert.equal(count,26);
 for(const outcomes of [controls,spacing,margins])assert.equal(outcomes.size,2);
});

test('D14 keeps the archived v7 grading and the punching check, v8 requires six independent torsion values',()=>{
 const l=rc.lessons[13],source=l.original;
 const past=rcShearDay(source),now=rcCurrentDay(source);
 assert.equal(past.fields.length,4);
 near(past.fields[0].value,4.0743696);
 assert.match(past.problem,/Aoh=120,000/);
 hidden(now.problem);
 assert.deepEqual(now.fields.map(a=>a.id),['at','aoh','ao','ph','tn','phi_tn','vc','phi_vc']);
 assert.deepEqual(now.fields.slice(-2),past.fields.slice(-2));
 assert.doesNotMatch(now.guide.worked.join(' '),/102000|4\.0743696|3\.0557772/);
 const entry={values:{at:'.7133',tn:'4.0743696'},assessment:{checks:[]}};
 assert.equal(personalFields({...entry,rcUnitSystem:'kgf-tf-v7'},l).length,1);
 assert.equal(personalFields({...entry,rcUnitSystem:'kgf-tf-v8'},l).length,2);
 const current=rc.lessons[7].cases[0],group={kind:'studio',topic:'reinforced-concrete'};
 const saved=snapshot=>({correctionSet,studio:{workspaces:{[current.id]:{snapshot}}}});
 assert.ok(currentSubmission(group,current,saved(current)));
 assert.ok(!currentSubmission(group,current,saved({...current,prompt:'舊版已知 Ao'})));
 const invalid={...rc.lessons[7].cases[0].params};
 for(const change of [{s:0},{cover:200},{tieSize:11},{fy:5600}])assert.throws(()=>beamTorsion({...invalid,...change}));
});

test('reconstruct the four other subjects’ graded intermediate answers from the text alone',()=>{
 let n=0;
 for(const topic of ['structural-analysis','steel-structures','structural-dynamics','soil-foundations']){
  for(const l of bank(topic).lessons){
   if(!['beam-deflection','point-deflection','bolt','period','effective'].includes(l.cases[0].model))continue;
   for(const c of cases(l)){
    const stem=c.prompt,get=re=>Number(stem.match(re)[1]);
    const [v,key,unit]=c.model==='period'?[get(/W＝([\d.]+)/)/get(/g＝([\d.]+)/),'m','kN·s²/m']:
     c.model==='effective'?[get(/填土厚 ([\d.]+)/)*get(/、單位重 ([\d.]+)/),'q','kPa']:
     c.model==='bolt'?[get(/剪應力 ([\d.]+)/)*Math.PI*(get(/栓徑 (\d+)/)/20)**2,'Rn','tf']:
     [get(/E＝(\d+)/)*get(/寬 (\d+)/)*get(/梁深 (\d+)/)**3/12e9,'EI','kN·m²'];
    assert.doesNotMatch(stem+' '+c.drawing.labels.join(' '),/(?:^|\s)(?:EI|Rn|m|q)＝[\d.]+ (?:kN·m²|tf|kN·s²\/m|kPa)/);
    const field=c.fields.find(f=>f.id==='s5');
    near(field.value,v);near(c.params[key],v);
    assert.equal(field.unit,unit);
    assert.ok(workedSteps(c).join(' ').includes(field.label+'＝'));
    n++;
   }
  }
 }
 assert.equal(n,143);
});
