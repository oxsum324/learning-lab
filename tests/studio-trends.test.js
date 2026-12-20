import test from 'node:test';
import assert from 'node:assert/strict';
import {examLink} from '../site/studio/advanced-trends.js';
import {TREND_CASES,trendNumber} from '../site/studio/trends.js';
import {MODEL_INSIGHTS} from '../site/studio/insights.js';
import {DEEP_GUIDES,TREND_GUIDE_MAP,deepGuideForModel,deepGuideForTrend} from '../site/studio/deep-guides.js';
import {VISUAL_GROUPS,MODEL_VISUAL_MAP,visualForModel} from '../site/studio/guide-visuals.js';
import {allFormulaCards,RC_CODE_DIFFS} from '../site/studio/formulas.js';
import {FORMULA_DRAWERS,pickFormulaDiagram} from '../site/studio/formula-diagrams.js';
import {TOPICS} from '../site/topics.js';

const near=(actual,expected,tol=0.005)=>assert.ok(Math.abs(actual-expected)<=tol*Math.max(1,Math.abs(expected)),`${actual} != ${expected}`);

test('trend input supports signed answers and the grouping used in worked solutions',()=>{
 for(const [input,value] of [['－７５',-75],['−75',-75],['158,033.78',158033.78],['６，３００',6300],['0',0],['.6',0.6],['6.3e3',6300]]){
  assert.equal(trendNumber(input),value);
 }
 for(const input of ['',' ','-','1,5','1,20,000','0x10','6 kN','1.2.3'])assert.ok(Number.isNaN(trendNumber(input)));
 for(const tc of Object.values(TREND_CASES).flat())for(const f of tc.fields){
  assert.equal(trendNumber(String(f.value)),f.value);
  if(f.value<0)assert.ok(f.signed,tc.id);
 }
});

test('all five subjects provide 5 complete trend composite cases with valid unit boundaries',()=>{
 let total=0;
 for(const topic of Object.keys(TOPICS)){
  const list=TREND_CASES[topic];
  assert.ok(Array.isArray(list)&&list.length===5,topic);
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
 assert.equal(total,25);
 assert.equal(new Set(Object.values(TREND_CASES).flat().map(tc=>tc.id)).size,25);
});

test('independent engineering recomputation validates the original 15 trend composite cases',()=>{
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
 const ec=12000*Math.sqrt(280),ig=40*40**3/12,pc=Math.PI**2*(0.4/1.6)*ec*ig/(480**2)/1000,dns=Math.max(1,(.6-.4*(-7.5/12))/(1-180/(.75*pc)));
 near(byId['rc-t1'][0],pc);near(byId['rc-t1'][1],dns);near(byId['rc-t1'][2],dns*12);
 // rc-t2: seismic beam Mpr & Ve
 const a=1.25*4*5.067*4200/(0.85*280*40),mpr=1.25*4*5.067*4200*(60-4-1.27-1.27-a/2)/1e5,ve=2*mpr/6+3*6/2;
 near(byId['rc-t2'][0],mpr);near(byId['rc-t2'][1],ve);
 // rc-t3: prestress losses & bottom fiber stress
 const pe=120*0.8,ms=2.5*144/8,A=1800,S=18000,fb=pe*1000/A+pe*1000*15/S-ms*1e5/S;
 near(byId['rc-t3'][0],pe);near(byId['rc-t3'][1],ms);near(byId['rc-t3'][2],fb);
 // st-t1: B1 & LRFD interaction
 const pe1=Math.PI**2*2040*12000/(400**2),b1=Math.max(1,1.28*pe1/(pe1-60)-.32),ir=60/200+(8/9)*(b1*18)/36;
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

test('the ten advanced cases reference past exam papers and include four independently checked answers each',()=>{
 const cases=Object.entries(TREND_CASES).flatMap(([topic,list])=>list.slice(3).map(tc=>({topic,...tc})));
 const byId=new Map(cases.map(tc=>[tc.id,tc]));
 assert.equal(byId.size,10);
 for(const tc of cases){
  assert.equal(tc.fields.length,4);
  assert.equal(new Set(tc.fields.map(f=>f.id)).size,4);
  assert.ok(new Set(tc.exams.map(([year])=>year)).size>=3,tc.id);
  for(const [year,question] of tc.exams){
   assert.ok(year>=105&&year<=114&&Number.isInteger(question)&&question>0);
   const url=new URL(examLink(tc.topic,year));
   assert.equal(url.origin,'https://wwwq.moex.gov.tw');
   assert.equal(url.searchParams.get('code').slice(0,3),String(year));
   assert.match(url.searchParams.get('s'),/^03\d{2}$/);
  }
 }
 const verify=(id,...expected)=>{
  assert.equal(expected.length,4);
  byId.get(id).fields.forEach((f,i)=>near(f.value,expected[i],1e-6));
  byId.delete(id);
 };

 // Invert the assembled portal frame matrix. Recover the base moment by column equilibrium.
 const det=9000*120000-18000**2,dx=126*120000/det,rotation=126*18000/det;
 verify('sa-t4',126/dx,1000*dx,1000*rotation,126*4/2-6*36000/6*rotation);
 // Compute the truss displacement by compatibility of member extensions.
 const diagonal=-60/0.8,chord=-diagonal*0.6;
 const drop=temp=>(0.6*3*(chord/90000+12e-6*temp)-diagonal*5/150000)/0.8;
 verify('sa-t5',diagonal,chord,1000*drop(0),1000*drop(30));

 // Divide the T-section horizontally at the bottom of the flange.
 const q=0.85*280,web=(5*8.143*4200/q-80*8)/30,a=8+web,c=a/0.85;
 const depth=65-4-1.27-1.61-(3.22+3)*2/5;
 const mn=q*(80*8*(depth-4)+30*web*(depth-8-web/2))/1e5;
 verify('rc-t4',a,c,3*((65-4-1.27-1.61)/c-1),.9*mn);
 // Take moments about the compression edge before shifting to the centroid.
 const cb=45/(1+4200/(2.1e6*0.003)),ab=0.85*cb,cc=q*40*ab;
 const cs=4*5.067*(Math.min(4200,2.1e6*0.003*(1-5/cb))-q),t=4*5.067*4200,p=cc+cs-t;
 const mb=p*25-(cc*ab/2+cs*5-t*45);
 verify('rc-t5',cb,p/1000,mb/1e5,mb/p);

 const before=Math.max(600/6,600/4),after=Math.max(600/6,300/4);
 const euler=slender=>Math.PI**2*2040/slender**2;
 verify('st-t4',before,85*0.877*euler(before),after,85*2.5*Math.exp(-0.419*2.5/euler(after)));
 const straight=1.2*(20-2*2.3),zigzag=1.2*(20-3*2.3+2*4**2/(4*6));
 const design=Math.min(0.9*2.5*24,0.75*4*straight,0.75*4*zigzag);
 verify('st-t5',straight,zigzag,design,50/design);

 // Use the decay constant and dynamic stiffness instead of a frequency ratio.
 const decay=Math.log(16/8)/2,wn=Math.hypot(4*Math.PI,decay),k=1000*wn**2;
 verify('sd-t4',100*decay/wn,wn,k,1e6/Math.hypot(k-1000*12**2,2*1000*decay*12));
 const mode=(x,y,w2,sa)=>{
  const gamma=(x+y)/(x*x+y*y),force=100*gamma*sa;
  return {gamma,share:gamma*(x+y)/2,base:force*x+force*y,drift:1000*gamma*sa*(y-x)/w2};
 };
 const m1=mode(1,2,25,3),m2=mode(2,-1,150,6);
 verify('sd-t5',m1.gamma,100*m1.share,Math.hypot(m1.base,m2.base),Math.hypot(m1.drift,m2.drift));

 // Fit the common tangent to the two effective-stress Mohr circles.
 const sin=(190-110)/(370-210),phi=Math.asin(sin),intercept=110-210*sin;
 verify('sf-t4',(1+sin)/(1-sin),phi*180/Math.PI,intercept/Math.cos(phi),250+170-(170-intercept)/sin);
 const perimeter=0.8*Math.PI,tip=Math.PI*0.4**2*9*80;
 const sand=perimeter*0.3*(4*18*8+10*8**2/2),perMetre=perimeter*0.55*80;
 const length=(2.5*800-tip-sand)/perMetre;
 const allowable=depth=>(tip+sand+depth*perMetre)/2.5;
 verify('sf-t5',sand,tip,length,allowable(Math.ceil(length)));
 assert.ok(allowable(Math.floor(length))<800&&allowable(Math.ceil(length))>=800);
 assert.equal(byId.size,0);
});

test('every core (freq>=7) and boss (diff>=4) model plus all 25 trend cases have complete deep guides',()=>{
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
  assert.equal(guides.size,5,`${topic} trend guides must be distinct`);
  assert.equal(visuals.size,5,`${topic} trend SVG visuals must be distinct`);
 }
 assert.ok(Object.keys(DEEP_GUIDES).length>=63);
 for(const model of Object.keys(DEEP_GUIDES)){
  const vis=visualForModel(model);
  assert.ok(vis&&vis.coeffs.length>=3&&typeof vis.draw==='function',`missing visual for ${model}`);
 }
 assert.ok(Object.keys(VISUAL_GROUPS).length>=29);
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
