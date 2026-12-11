import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TOPICS} from '../site/topics.js';
import {formulaNotationParts,plainFormulaNotation,truncateFormulaNotation} from '../site/studio/formula-notation.js';
import {allFormulaCards} from '../site/studio/formulas.js';
import {BOX_DAYS,MAX_BOX,memoryKey,cardId,localDay,addDays,emptyMemory,normalizeMemory,rateCard,logReview,dayTotal,streak,cardStatus,isWeak,statusLabel,memorySummary,matchesMemoryFilter,buildQueue,clozeFormula,pickDirection,mergeMemory,memoryMarkdown} from '../site/studio/formula-memory.js';

const at=day=>new Date(day+'T09:00:00');
const sequence=values=>{let i=0;return ()=>values[i++%values.length];};

test('every formula card has a stable, unique memory id within its subject',()=>{
 for(const topic of Object.keys(TOPICS)){
  const cards=allFormulaCards(topic),ids=new Set(cards.map(cardId));
  assert.equal(ids.size,cards.length,`${topic} formula card ids collide`);
  for(const id of ids)assert.match(id,/^f[0-9a-f]{8}$/);
 }
 assert.equal(cardId({name:'懸臂梁端集中力'}),cardId({name:'懸臂梁端集中力'}));
 assert.notEqual(cardId({name:'懸臂梁端集中力'}),cardId({name:'懸臂梁端彎矩'}));
});

test('correcting a published card title preserves its existing review history',()=>{
 const previousTitle='簡支梁歐拉臨界挫屈載重與有效長度';
 const priorId=cardId({name:previousTitle});
 const card=allFormulaCards('structural-analysis').find(c=>c.legacyName===previousTitle);
 assert.ok(card);
 assert.notEqual(card.name,previousTitle);
 assert.equal(cardId(card),priorId);
 const memory=emptyMemory();
 rateCard(memory,priorId,'good',at('2026-12-10'));
 assert.equal(memory.cards[cardId(card)].due,'2026-12-12');
});

test('sandbox and formal formula memory use separate storage keys',()=>{
 assert.equal(memoryKey('steel-structures'),'learning-lab:steel-structures:formula-memory:v1');
 assert.equal(memoryKey('steel-structures',true),'learning-lab:sandbox:steel-structures:formula-memory:v1');
});

test('local day arithmetic crosses month and year ends',()=>{
 assert.equal(localDay(at('2026-12-10')),'2026-12-10');
 assert.equal(addDays('2026-12-30',2),'2027-01-01');
 assert.equal(addDays('2027-03-01',-1),'2027-02-28');
});

test('remembered cards climb the five boxes at 1, 2, 4, 7 and 15 day gaps',()=>{
 assert.deepEqual(BOX_DAYS,[1,2,4,7,15]);
 const memory=emptyMemory(),id=cardId({name:'簡支梁均佈撓度'});
 let day='2026-12-10';
 // 新卡第一次就記得，直接進第 2 盒。
 for(const [box,gap] of [[2,2],[3,4],[4,7],[5,15],[5,15]]){
  const {entry,applied}=rateCard(memory,id,'good',at(day));
  assert.equal(applied,'good');assert.equal(entry.box,box);assert.equal(entry.due,addDays(day,gap));
  day=entry.due;
 }
 assert.equal(memory.cards[id].seen,5);assert.equal(memory.cards[id].lapses,0);assert.equal(MAX_BOX,5);
});

test('forgotten cards return to box 1 and vague recall keeps the box with a shorter gap',()=>{
 const memory=emptyMemory(),id=cardId({name:'LTB 分段'});
 for(const day of ['2026-12-01','2026-12-03','2026-12-07'])rateCard(memory,id,'good',at(day));
 assert.equal(memory.cards[id].box,4);
 const hard=rateCard(memory,id,'hard',at('2026-12-14')).entry;
 assert.equal(hard.box,4);assert.equal(hard.due,'2026-12-17');
 const again=rateCard(memory,id,'again',at('2026-12-17')).entry;
 assert.equal(again.box,1);assert.equal(again.due,'2026-12-18');assert.equal(again.lapses,1);assert.equal(again.seen,5);
 const fresh=rateCard(memory,cardId({name:'新卡模糊'}),'hard',at('2026-12-17')).entry;
 assert.equal(fresh.box,1);assert.equal(fresh.due,'2026-12-18');
});

test('a card answered after a hint cannot be promoted',()=>{
 const memory=emptyMemory(),id=cardId({name:'看過提示'});
 rateCard(memory,id,'good',at('2026-12-01'));
 const {entry,applied}=rateCard(memory,id,'good',at('2026-12-03'),true);
 assert.equal(applied,'hard');assert.equal(entry.box,2);assert.equal(entry.due,'2026-12-04');assert.equal(entry.lapses,0);
 assert.throws(()=>rateCard(memory,id,'perfect',at('2026-12-04')),/自評資料無效/);
 assert.throws(()=>rateCard(memory,'__proto__','good',at('2026-12-04')),/自評資料無效/);
});

test('status, weak-card rule and labels follow the due date',()=>{
 const today='2026-12-10';
 assert.equal(cardStatus(undefined,today),'new');
 assert.equal(cardStatus({box:3,due:'2026-12-10'},today),'due');
 assert.equal(cardStatus({box:3,due:'2026-12-11'},today),'learning');
 assert.equal(cardStatus({box:4,due:'2026-12-11'},today),'mastered');
 assert.equal(isWeak(undefined),false);
 assert.equal(isWeak({box:1,lapses:0}),true);
 assert.equal(isWeak({box:3,lapses:2}),true);
 assert.equal(isWeak({box:4,lapses:2}),false);
 assert.equal(isWeak({box:2,lapses:1}),false);
 assert.equal(statusLabel(undefined,today),'新卡');
 assert.equal(statusLabel({box:2,due:'2026-12-09'},today),'到期 · 第 2 盒');
 assert.equal(statusLabel({box:5,due:'2026-12-25'},today),'已熟 · 第 5 盒 · 12/25 再考');
 assert.equal(matchesMemoryFilter(undefined,'new',today),true);
 assert.equal(matchesMemoryFilter({box:1,lapses:1,due:'2026-12-11'},'weak',today),true);
 assert.equal(matchesMemoryFilter({box:4,lapses:0,due:'2026-12-11'},'due',today),false);
 assert.equal(matchesMemoryFilter({box:4,lapses:0,due:'2026-12-11'},'all',today),true);
});

test('the daily queue reviews due cards from the lowest box first, then adds new cards in textbook order',()=>{
 const cards=allFormulaCards('structural-analysis'),memory=emptyMemory(),today='2026-12-10';
 const [a,b,c,d]=cards.map(cardId);
 memory.cards[a]={box:3,due:'2026-12-10',seen:3,lapses:0,last:'2026-12-06T01:00:00.000Z'};
 memory.cards[b]={box:1,due:'2026-12-09',seen:2,lapses:1,last:'2026-12-08T01:00:00.000Z'};
 memory.cards[c]={box:2,due:'2026-12-20',seen:2,lapses:0,last:'2026-12-08T01:00:00.000Z'};
 const queue=buildQueue(cards,memory,{today,rng:sequence([.9,.1,.5])});
 assert.deepEqual(queue.slice(0,2).map(r=>r.id),[b,a]);
 assert.equal(queue.length,12);
 assert.deepEqual(queue.slice(2).map(r=>r.id),cards.slice(3,13).map(cardId));
 assert.ok(!queue.some(r=>r.id===c),'a card that is not due stays out of the daily queue');
 assert.equal(queue[2].id,d);
 assert.deepEqual(buildQueue(cards,memory,{today,limit:1}).map(r=>r.id),[b],'reviews take the limited seats before new cards');
 assert.deepEqual(buildQueue(cards,memory,{today,scope:'due'}).map(r=>r.id),[b,a]);
 assert.deepEqual(buildQueue(cards,memory,{today,scope:'weak'}).map(r=>r.id),[b]);
 const all=buildQueue(cards,memory,{today,scope:'all'});
 assert.equal(all.length,cards.length);assert.equal(new Set(all.map(r=>r.id)).size,cards.length);
 assert.deepEqual(buildQueue([],memory,{today}),[]);
});

test('summary counts add up to the deck size',()=>{
 const cards=allFormulaCards('soil-foundations'),memory=emptyMemory(),today='2026-12-10';
 rateCard(memory,cardId(cards[0]),'again',at('2026-12-09'));
 rateCard(memory,cardId(cards[1]),'good',at('2026-12-09'));
 for(const day of ['2026-11-20','2026-11-22','2026-11-26'])rateCard(memory,cardId(cards[2]),'good',at(day));
 const s=memorySummary(cards,memory,today);
 assert.deepEqual(s,{total:cards.length,fresh:cards.length-3,due:2,learning:1,mastered:0,weak:1,seen:3});
 assert.equal(s.fresh+s.due+s.learning+s.mastered,s.total);
 assert.equal(memorySummary(cards,memory,'2026-11-27').mastered,1);
});

test('coefficient cloze hides standalone numbers but keeps subscripts, bar sizes and code editions',()=>{
 assert.deepEqual(clozeFormula('θA = θB = w0·L³/(24EI)；Δmax = 5·w0·L⁴/(384EI)'),{text:'θA = θB = w0·L³/(▢EI)；Δmax = ▢·w0·L⁴/(▢EI)',blanks:3});
 assert.equal(clozeFormula("112 新版：常重 Ec = 12000√fc'；100 舊版：15000√fc'").text,"112 新版：常重 Ec = ▢√fc'；100 舊版：▢√fc'");
 assert.equal(clozeFormula('#3=0.71、#10=8.14 cm²').text,'#3=▢、#10=▢ cm²');
 assert.equal(clozeFormula("Sc = [Cc·H / (1 + e0)] · log10((σ'0 + Δσ) / σ'0)").text,"Sc = [Cc·H / (▢ + e0)] · log10((σ'0 + Δσ) / σ'0)");
 assert.equal(clozeFormula("σ'1 = σ'3·tan²(45°+φ'/2)").text,"σ'1 = σ'3·tan²(▢°+φ'/▢)");
 assert.equal(clozeFormula('B1 = Cm/(1−Pu/Pe1)≥1.0').text,'B1 = Cm/(▢−Pu/Pe1)≥▢');
 assert.equal(clozeFormula('SD420W 維持 h/db ≥ 20').text,'SD420W 維持 h/db ≥ ▢');
 assert.deepEqual(clozeFormula('RA = P·b/L；RB = P·a/L'),{text:'RA = P·b/L；RB = P·a/L',blanks:0});
 let clozable=0,total=0;
 for(const topic of Object.keys(TOPICS))for(const card of allFormulaCards(topic)){
  total++;const {text,blanks}=clozeFormula(card.formula);
  if(blanks){clozable++;assert.notEqual(text,card.formula);assert.equal(text.split('▢').length-1,blanks);}
  else assert.equal(text,card.formula);
 }
 assert.ok(clozable>=total*.8,`expected most cards to support coefficient cloze, got ${clozable}/${total}`);
});

test('question direction starts new cards with full recall and falls back when nothing can be blanked',()=>{
 const numeric={formula:'Δ = 5wL⁴/(384EI)'},symbolic={formula:'q = k·i·A'},seen={box:2};
 assert.equal(pickDirection('recall',seen,numeric),'recall');
 assert.equal(pickDirection('cloze',seen,numeric),'cloze');
 assert.equal(pickDirection('cloze',seen,symbolic),'recall');
 assert.equal(pickDirection('reverse',undefined,symbolic),'reverse');
 assert.equal(pickDirection('mixed',undefined,numeric,()=>.99),'recall');
 assert.equal(pickDirection('mixed',seen,numeric,()=>.5),'cloze');
 assert.equal(pickDirection('mixed',seen,numeric,()=>.99),'reverse');
 assert.equal(pickDirection('mixed',seen,symbolic,()=>.99),'reverse');
 assert.equal(pickDirection('mixed',seen,symbolic,()=>0),'recall');
});

test('daily log and streak count one review per card and tolerate a day not yet practised',()=>{
 const memory=emptyMemory();
 assert.equal(streak(memory,'2026-12-10'),0);
 logReview(memory,'good',at('2026-12-08'));logReview(memory,'again',at('2026-12-09'));logReview(memory,'hard',at('2026-12-09'));
 assert.equal(dayTotal(memory.days['2026-12-09']),2);
 assert.equal(streak(memory,'2026-12-09'),2);
 assert.equal(streak(memory,'2026-12-10'),2,'today has not been practised yet, so the chain still stands');
 assert.equal(streak(memory,'2026-12-11'),0);
 logReview(memory,'good',at('2026-12-10'));
 assert.equal(streak(memory,'2026-12-10'),3);
 assert.throws(()=>logReview(memory,'perfect',at('2026-12-10')),/自評資料無效/);
});

test('stored memory is sanitised before use',()=>{
 const good={box:2,due:'2026-12-12',seen:1,lapses:0,last:'2026-12-10T01:00:00.000Z'};
 const dirty={version:9,cards:{f00000001:good,'__proto__':good,f00000002:{...good,box:6},f00000003:{...good,due:'12/12'},f00000004:{...good,lapses:2},f00000005:{...good,last:'not a date'},f00000006:{...good,extra:'x'}},days:{'2026-12-10':{again:1,hard:0,good:2},'bad-day':{again:1,hard:0,good:0},'2026-12-11':{again:0,hard:0,good:0},'2026-12-12':{again:-1,hard:0,good:3}}};
 const clean=normalizeMemory(dirty);
 assert.deepEqual(Object.keys(clean.cards),['f00000001','f00000006']);
 assert.deepEqual(clean.cards.f00000006,good);
 assert.deepEqual(clean.days,{'2026-12-10':{again:1,hard:0,good:2}});
 assert.equal(clean.version,1);
 for(const junk of [null,undefined,'x',[],{cards:[]},{cards:null}])assert.deepEqual(normalizeMemory(junk),emptyMemory());
 assert.equal(Object.getPrototypeOf(clean.cards),Object.prototype);
});

test('merging two devices keeps the later review of each card and never doubles a day',()=>{
 const older={box:2,due:'2026-12-12',seen:1,lapses:0,last:'2026-12-10T01:00:00.000Z'},newer={box:1,due:'2026-12-12',seen:2,lapses:1,last:'2026-12-11T01:00:00.000Z'};
 const phone={version:1,cards:{f0000000a:older,f0000000b:newer},days:{'2026-12-10':{again:0,hard:0,good:2},'2026-12-11':{again:1,hard:0,good:0}}};
 const desktop={version:1,cards:{f0000000a:newer,f0000000c:older},days:{'2026-12-10':{again:0,hard:1,good:4}}};
 const merged=mergeMemory(phone,desktop);
 assert.deepEqual(merged.cards.f0000000a,newer);assert.deepEqual(merged.cards.f0000000b,newer);assert.deepEqual(merged.cards.f0000000c,older);
 assert.deepEqual(merged.days,{'2026-12-10':{again:0,hard:1,good:4},'2026-12-11':{again:1,hard:0,good:0}});
 assert.deepEqual(mergeMemory(merged,merged),merged,'re-importing the same backup changes nothing');
 assert.deepEqual(mergeMemory(merged,{cards:{f0000000a:{box:9}}}),merged,'invalid incoming entries are ignored');
 assert.deepEqual(phone.cards.f0000000a,older,'inputs are not mutated');
});

test('coach summary lists progress and weak cards only after real practice',()=>{
 const cards=allFormulaCards('steel-structures'),memory=emptyMemory();
 assert.equal(memoryMarkdown(cards,memory,'2026-12-10'),'');
 logReview(memory,rateCard(memory,cardId(cards[0]),'again',at('2026-12-10')).applied,at('2026-12-10'));
 logReview(memory,rateCard(memory,cardId(cards[1]),'good',at('2026-12-10')).applied,at('2026-12-10'));
 const md=memoryMarkdown(cards,memory,'2026-12-10');
 assert.match(md,/## 公式記憶抽背進度（2026-12-10）/);
 assert.match(md,new RegExp(`已抽背 2／${cards.length} 張`));
 assert.match(md,/連續 1 天；近 7 日：12-04 0 張、.*12-10 2 張/);
 assert.match(md,/未經教練審閱/);
 assert.ok(md.includes('- '+plainFormulaNotation(cards[0].name)+'（第 1 盒；抽背 1 次、忘記 1 次）'));
 assert.ok(!md.includes('- '+plainFormulaNotation(cards[1].name)+'（'));
});

test('formula scripts retain authored indexes without turning them into cloze coefficients',()=>{
 const formula='K_{i,i+1} = −k_{i+1}；ω_{1}² = 2·ω_{n}²；S_{D1} = 0.4·S_{DS}';
 assert.deepEqual(clozeFormula(formula),{text:'K_{i,i+1} = −k_{i+1}；ω_{1}² = ▢·ω_{n}²；S_{D1} = ▢·S_{DS}',blanks:2});
 assert.deepEqual(formulaNotationParts('M^{*}_{n}'),[{text:'M'},{text:'*',script:'sup'},{text:'n',script:'sub'}]);
 assert.equal(truncateFormulaNotation('先看 S_{DS} 再背公式',6),'先看 S…');
 assert.equal(plainFormulaNotation('S_{aD} / F_{u}'),'SaD / Fu');
 assert.equal(cardId({name:'參與係數 Γ_{n} 與有效質量 M^{*}_{n}'}),cardId({name:'參與係數 Γn 與有效質量 M*n'}));
 const dynamics=allFormulaCards('structural-dynamics');
 assert.ok(dynamics[0].formula.includes('ω_{n} = √(k/m)'));
 assert.ok(dynamics[13].formula.includes('T^{D}_{0}=S_{D1}/S_{DS}'));
 assert.ok(dynamics[25].formula.includes('K_{i,i+1}=K_{i+1,i}=−k_{i+1}'));
});
test('the reviewed card notation distinguishes indexes, factors and sign conventions',()=>{
 const structural=allFormulaCards('structural-analysis');
 assert.ok(structural[5].formula.includes('|θ_{A}| = |θ_{B}|'));
 assert.ok(structural[13].mnemonic.includes('f_{12} = f_{21}'));

 const concrete=allFormulaCards('reinforced-concrete');
 assert.ok(concrete[11].formula.includes('C_{m} = 0.6 − 0.4(M_{1}/M_{2})'));
 assert.ok(concrete[11].note.includes('34 + 12(M_{1}/M_{2})'));
 assert.ok(concrete[12].formula.includes('A_{o} 可取 0.85·A_{oh}'));

 const steel=allFormulaCards('steel-structures');
 assert.ok(steel[12].note.includes('B_{1}·M_{nt} + B_{2}·M_{lt}'));
 assert.ok(steel[14].formula.includes('1.2·L_{c}·t·F_{u}'));

 const soil=allFormulaCards('soil-foundations');
 assert.ok(soil[4].formula.includes('達西流速 v = k·i'));
 assert.ok(soil[24].formula.includes('Σ(k_{i}·H_{i})'));
});
test('studio page wires the drill, the memory filters and the backup of formula memory',()=>{
 const html=readFileSync(new URL('../site/studio/index.html',import.meta.url),'utf8'),app=readFileSync(new URL('../site/studio/app.js',import.meta.url),'utf8'),drill=readFileSync(new URL('../site/studio/formula-drill.js',import.meta.url),'utf8');
 for(const id of ['drill-home','drill-headline','drill-stats','drill-scope','drill-direction','drill-size','drill-start','drill-note','drill-panel','formula-browse','formula-due-badge','formulas'])assert.match(html,new RegExp(`id="${id}"`),'missing #'+id);
 for(const value of ['daily','due','weak','all','recall','cloze','reverse','mixed'])assert.match(html,new RegExp(`<option value="${value}"`));
 for(const filter of ['all','due','weak','new','learning','mastered'])assert.match(html,new RegExp(`data-formula-memory="${filter}"`));
 assert.match(app,/mountFormulaDrill\(/);
 assert.match(app,/localFormulaMemory:clone\(formulaMemory\)/,'export carries formula memory');
 assert.match(app,/drill\.merge\(importedMemory\)/,'import merges formula memory');
 // 公式、補充說明與圖解均在同一個翻牌區域，避免遮蔽時提前看到答案。
 assert.match(app,/answer\.append\(formulaNode\('div',c\.formula,'formula-box'\),formulaNode\('p',c\.note,'formula-note'\),formulaDetails\(c\)\)/);
 assert.match(app,/if\(formulaMasked\)[\s\S]*?answer\.hidden=true;[\s\S]*?answer\.hidden=!answer\.hidden;/);
 for(const name of ['formula-memory.js','formula-drill.js'])assert.match(app,new RegExp(name.replace('.','\\.')+'\\?v=\\d+\\.\\d+\\.\\d+'));
 assert.match(drill,/formula-memory\.js\?v=\d+\.\d+\.\d+/);
 assert.doesNotMatch(drill,/innerHTML/,'card text is rendered as text, never as markup');
});
