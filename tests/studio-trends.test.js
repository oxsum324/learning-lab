import test from 'node:test';
import assert from 'node:assert/strict';
import {TREND_CASES} from '../site/studio/trends.js';
import {MODEL_INSIGHTS} from '../site/studio/insights.js';
import {DEEP_GUIDES,TREND_GUIDE_MAP,deepGuideForModel,deepGuideForTrend} from '../site/studio/deep-guides.js';
import {VISUAL_GROUPS,MODEL_VISUAL_MAP,visualForModel} from '../site/studio/guide-visuals.js';
import {allFormulaCards,RC_CODE_DIFFS} from '../site/studio/formulas.js';
import {FORMULA_DRAWERS,pickFormulaDiagram} from '../site/studio/formula-diagrams.js';
import {TOPICS} from '../site/topics.js';

const near=(actual,expected,tol=0.005)=>assert.ok(Math.abs(actual-expected)<=tol*Math.max(1,Math.abs(expected)),`${actual} != ${expected}`);

test('all five subjects provide 3 complete trend composite cases with valid unit boundaries',()=>{
 let total=0;
 for(const topic of Object.keys(TOPICS)){
  const list=TREND_CASES[topic];
  assert.ok(Array.isArray(list)&&list.length===3,topic);
  for(const tc of list){
   total++;
   assert.ok(tc.id&&tc.title&&tc.trendTag&&tc.diff&&tc.prompt&&tc.pitfall&&tc.plain);
   assert.ok(Array.isArray(tc.fields)&&tc.fields.length>=2);
   assert.ok(Array.isArray(tc.steps)&&tc.steps.length>=5);
   assert.ok(Array.isArray(tc.relatedDays)&&tc.relatedDays.every(d=>Number.isInteger(d)&&d>=1&&d<=30));
   const text=JSON.stringify(tc);
   if(['reinforced-concrete','steel-structures'].includes(topic)){
    assert.doesNotMatch(text,/\bMPa\b|\bkN\b/,`${topic} ${tc.id} must use gravity units`);
   }else{
    assert.doesNotMatch(text,/\bkgf\b|\btf\b/,`${topic} ${tc.id} must use SI units`);
   }
  }
 }
 assert.equal(total,15);
});

test('independent engineering recomputation validates all 15 trend composite cases',()=>{
 const byId=Object.fromEntries(Object.values(TREND_CASES).flat().map(c=>[c.id,c.fields.map(f=>f.value)]));
 // sa-t1: P-Delta
 const d1=120/6000*1000,theta=3000/(6000*4),d2=d1/(1-theta);
 near(byId['sa-t1'][0],d1);near(byId['sa-t1'][1],theta);near(byId['sa-t1'][2],d2);
 // sa-t2: propped cantilever + settlement
 const rb0=3/8*16*6,dq=16*6**4/(8*20000),fbb=6**3/(3*20000),rb=(dq-0.018)/fbb,ma=16*36/2-rb*6;
 near(byId['sa-t2'][0],rb0);near(byId['sa-t2'][1],rb);near(byId['sa-t2'][2],ma);
 // sa-t3: moving two-axle influence line
 const yc=4*8/12,mc1=60*yc+40*(yc*6/8),mc2=40*yc+60*(yc*2/4);
 near(byId['sa-t3'][0],yc);near(byId['sa-t3'][1],Math.max(mc1,mc2));
 // rc-t1: slender column magnification
 const ec=15000*Math.sqrt(280),ig=40*40**3/12,pc=Math.PI**2*0.25*ec*ig/(480**2)/1000,dns=0.85/(1-180/(0.75*pc));
 near(byId['rc-t1'][0],pc);near(byId['rc-t1'][1],dns);near(byId['rc-t1'][2],dns*12);
 // rc-t2: seismic beam Mpr & Ve
 const a=1.25*20*4200/(0.85*280*40),mpr=1.25*20*4200*(54-a/2)/1e5,ve=2*mpr/6+3*6/2;
 near(byId['rc-t2'][0],mpr);near(byId['rc-t2'][1],ve);
 // rc-t3: prestress losses & bottom fiber stress
 const pe=120*0.8,ms=2.5*144/8,A=1800,S=18000,fb=pe*1000/A+pe*1000*15/S-ms*1e5/S;
 near(byId['rc-t3'][0],pe);near(byId['rc-t3'][1],ms);near(byId['rc-t3'][2],fb);
 // st-t1: B1 & LRFD interaction
 const pe1=Math.PI**2*2040*12000/(400**2),b1=Math.max(1,0.85/(1-60/pe1)),ir=60/200+(8/9)*(b1*18)/36;
 near(byId['st-t1'][0],pe1);near(byId['st-t1'][1],b1);near(byId['st-t1'][2],ir);
 // st-t2: eccentric fillet weld
 const fv=24/40,ip=2*(20**3/12+20*6**2),T=24*15,ftx=T*10/ip,fty=T*6/ip,fR=Math.hypot(ftx,fv+fty),fw=fR/(0.707*0.8);
 near(byId['st-t2'][0],fv);near(byId['st-t2'][1],fR);near(byId['st-t2'][2],fw);
 // st-t3: two-span plastic collapse
 const p1=6*24/6,p2=(8*24/8)/1.5;
 near(byId['st-t3'][0],p1);near(byId['st-t3'][1],p2);near(byId['st-t3'][2],Math.min(p1,p2));
 // sd-t1: 2-DOF shear building
 const lam1=(3-Math.sqrt(5))/2,w1=Math.sqrt(lam1*4e6/10000),t1=2*Math.PI/w1,phiRatio=1/(1-lam1);
 near(byId['sd-t1'][0],w1);near(byId['sd-t1'][1],t1);near(byId['sd-t1'][2],phiRatio);
 // sd-t2: seismic base shear & distribution
 const V=(1/(1.4*1.5))*(0.6/2.4)*8000,f4=V*(16/(4+8+12+16));
 near(byId['sd-t2'][0],V);near(byId['sd-t2'][1],f4);
 // sd-t3: base isolation
 const M=12000/9.81,weff=Math.sqrt(7500/M),teff=2*Math.PI/weff,dd=(0.35/1.4)*12000/7500*1000;
 near(byId['sd-t3'][0],teff);near(byId['sd-t3'][1],dd);
 // sf-t1: OC two-stage consolidation & drainage time
 const sc=(0.08*4/2*Math.log10(120/80)+0.40*4/2*Math.log10(200/120))*1000,t50=0.197*(2**2)/2;
 near(byId['sf-t1'][0],sc);near(byId['sf-t1'][1],t50);
 // sf-t2: active earth pressure + hydrostatic + sliding FS
 const ka=1/3,sa2=18*2*ka,sa6=(18*2+(20-9.81)*4)*ka,pa=0.5*sa2*2+0.5*(sa2+sa6)*4,pw=0.5*9.81*16,ptot=pa+pw,fsSlide=0.55*280/ptot;
 near(byId['sf-t2'][0],ptot);near(byId['sf-t2'][1],fsSlide);
 // sf-t3: uplift FS & infinite slope with seepage
 const fsUp=19*5/(9.81*8),fsSlope=((20-9.81)/20)*(Math.tan(34*Math.PI/180)/Math.tan(20*Math.PI/180));
 near(byId['sf-t3'][0],fsUp);near(byId['sf-t3'][1],fsSlope);
});

test('every core (freq>=7) and boss (diff>=4) model plus all 15 trend cases have complete deep guides',()=>{
 for(const [model,info] of Object.entries(MODEL_INSIGHTS)){
  if(info.freq>=7||info.diff>=4){
   const g=deepGuideForModel(model);
   assert.ok(g,`missing deep guide for core/boss model ${model}`);
   assert.ok(g.concept.length>=15&&g.workflow.length>=3&&g.checkpoints.length>=3&&g.extensions.length>=12,model);
  }
 }
 for(const [topic,list] of Object.entries(TREND_CASES)){
  const guides=new Set(),visuals=new Set();
  for(const tc of list){
   const g=deepGuideForTrend(tc.id);
   assert.ok(g,`missing deep guide for trend ${tc.id}`);
   guides.add(TREND_GUIDE_MAP[tc.id]);
   visuals.add(MODEL_VISUAL_MAP[TREND_GUIDE_MAP[tc.id]]);
  }
  assert.equal(guides.size,3,`${topic} trend guides must be distinct`);
  assert.equal(visuals.size,3,`${topic} trend SVG visuals must be distinct`);
 }
 assert.ok(Object.keys(DEEP_GUIDES).length>=53);
 for(const model of Object.keys(DEEP_GUIDES)){
  const vis=visualForModel(model);
  assert.ok(vis&&vis.coeffs.length>=3&&typeof vis.draw==='function',`missing visual for ${model}`);
 }
 assert.ok(Object.keys(VISUAL_GROUPS).length>=19);
});

test('all five subjects provide unit-compliant formula and memory flashcards',()=>{
 let total=0;
 for(const topic of Object.keys(TOPICS)){
  const cards=allFormulaCards(topic);
  assert.ok(Array.isArray(cards)&&cards.length>=40,`${topic} expected >=40 cards, got ${cards.length}`);
  const usedDiagrams=new Set();
  for(const c of cards){
   total++;
   assert.ok(['公式','常數','門檻'].includes(c.cat)&&c.name&&c.formula&&c.note&&c.plain&&c.mnemonic);
   assert.doesNotMatch(c.plain,/^核心觀念：/,`boilerplate plain text in ${topic} ${c.name}`);
   assert.doesNotMatch(c.mnemonic,/^速記焦點：/,`boilerplate mnemonic in ${topic} ${c.name}`);
   assert.notEqual(c.plain.trim(),c.note.trim(),`plain duplicates note in ${topic} ${c.name}`);
   const dk=pickFormulaDiagram(topic,c);
   assert.ok(Object.hasOwn(FORMULA_DRAWERS,dk),`missing formula diagram ${dk} for ${topic} ${c.name}`);
   usedDiagrams.add(dk);
   const txt=JSON.stringify(c);
   if(['reinforced-concrete','steel-structures'].includes(topic)){
    assert.doesNotMatch(txt,/\bMPa\b|\bkN\b/,`${topic} formula ${c.name} must use gravity units`);
   }else{
    assert.doesNotMatch(txt,/\bkgf\b|\btf\b/,`${topic} formula ${c.name} must use SI units`);
   }
  }
  assert.ok(usedDiagrams.size>=9,`${topic} expected >=9 distinct formula diagrams, got ${usedDiagrams.size}`);
 }
 assert.ok(total>=200);
 assert.ok(Object.keys(FORMULA_DRAWERS).length>=70);
 assert.ok(Array.isArray(RC_CODE_DIFFS)&&RC_CODE_DIFFS.length>=24);
 for(const row of RC_CODE_DIFFS){
  assert.ok(row.item&&row.oldVal&&row.newVal&&row.tip);
  assert.doesNotMatch(JSON.stringify(row),/\bMPa\b|\bkN\b/,'RC code diffs must stay in Taiwan gravity units');
 }
});
