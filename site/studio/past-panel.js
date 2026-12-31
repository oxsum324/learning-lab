import {specialtyFigure} from './exam-specialty.js?v=0.73.0';
import {frameFigure} from './exam-diagrams.js?v=0.73.0';
import {examReader} from './exam-reader.js?v=0.73.0';
import {elimination} from './past-elimination.js?v=0.73.0';
import {archivePlots} from './archive-plots.js?v=0.73.0';
import {paperKey,latestYear} from './paper-format.js?v=0.73.0';
import {examIndex} from './exam-index.js?v=0.73.0';
import {examLink} from './advanced-trends.js?v=0.73.0';
import {paperFigure,answerFigures} from './past-art.js?v=0.73.0';
import {codeBasis} from './past-codes.js?v=0.73.0';
import {readingCheck} from './past-reading.js?v=0.73.0';
import {spectrumFigure,spectrumReadings} from './spectrum-reading.js?v=0.73.0';
import {seismicReference} from './seismic-table.js?v=0.73.0';
import {loadPlain,loadDetail} from './plain-steps.js?v=0.73.0';
import {loadFigures} from './step-figures.js?v=0.73.0';
import {plainView} from './plain-view.js?v=0.73.0';
import {detailView} from './detail-view.js?v=0.73.0';

function reference(node,url,label){
 const a=node('a',label+' ↗');
 a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;
}

// Matrices use literal row brackets in the lesson text. Keep the accessible
// row order, while displaying the rows and transposed vectors as in a solution.
function workedLine(node,line){
 const p=node('p');
 for(const part of line.split(/(\[\[[^\]]+\](?:,\[[^\]]+\])+\]|\[[^\[\]]+\]ᵀ)/)){
  const matrix=part.startsWith('[['),column=part.endsWith(']ᵀ');
  if(!matrix&&!column){p.append(part);continue;}
  const rows=matrix?part.slice(2,-2).split('],[').map(r=>r.split(',')):part.slice(1,-2).split(',').map(v=>[v]);
  const grid=node('span',undefined,'past-matrix');
  grid.style.gridTemplateColumns='repeat('+rows[0].length+',auto)';
  grid.setAttribute('role','img');
  grid.setAttribute('aria-label','矩陣 '+rows.map(r=>r.join('，')).join('。下一列 '));
  grid.append(...rows.flat().map(x=>node('span',x.trim())));
  p.append(grid);
 }
 return p;
}

// One sentence per line, so each calculation in a long paragraph stands alone.
// A full stop inside parentheses does not end the sentence.
export const sentences=line=>line.match(/(?:（[^）]*）|[^。])+。?/g)??[line];

// Show the conversion path alongside the worked calculation, without
// disclosing intermediate results on the question face.
function conversion(q){
 if(q.year>=114||!q.fields.length)return '';
 const units=new Set(q.fields.map(f=>f.unit)),lines=[];
 if(q.topic==='reinforced-concrete'&&q.id!=='past-reinforced-concrete-111-4'){
  lines.push('以 cm 計斷面，應力 kgf/cm² 乘面積 cm² 得 kgf，再除 1000 得 tf。');
  if(units.has('tf·m')||units.has('tf·m/m')||units.has('kgf/cm²'))
   lines.push('力臂若用 cm，所得 kgf·cm 除以 1000×100 換成 tf·m。若力已用 tf，只再除 100。');
  if(units.has('tf/m²'))lines.push('1 kgf/cm²＝10000 kgf/m²＝10 tf/m²。');
 }else if(q.topic==='steel-structures'){
  if(units.has('tf·m')||units.has('tf/cm²'))lines.push('鋼材應力用 tf/cm² 時，尺寸 mm 先除 10 轉 cm。斷面模數 mm³ 除 10³ 轉 cm³，二次矩 mm⁴ 除 10⁴ 轉 cm⁴。應力乘斷面模數得 tf·cm，再除 100 轉 tf·m。');
  if(units.has('MPa')||units.has('mm⁴'))lines.push('尺寸用 mm 時，1 MPa＝1 N/mm²。力 kN 乘 1000 轉 N，矩 kN·m 乘 10⁶ 轉 N·mm。');
 }else if(q.topic==='soil-foundations'){
  if(units.has('kPa')||units.has('kN/m³'))lines.push('重度 kN/m³ 乘深度 m 得 kN/m²，即 kPa。沿深度積分得每米寬合力 kN/m。');
  if(units.has('日'))lines.push('1 日＝24×60×60＝86400 s，1 cm²＝10⁻⁴ m²。時間因子 cvt/Hdr² 的分子、分母都要用同一面積單位。');
 }else if(q.topic==='structural-dynamics'&&units.has('rad/s'))lines.push('每一週為 2π rad。λ 若代表 ω²，先開根求 ω（rad/s），再除以 2π 得 f（Hz）。週期 T＝1/f。');
 if(units.has('mm')&&q.topic!=='steel-structures')lines.push('位移由 m 轉 mm 時乘 1000。');
 if(units.has('mrad'))lines.push('轉角由 rad 轉 mrad 時乘 1000。');
 return lines.join('');
}

export function pastSet(items,node,trendForm,choose,coach){
 const {topic,year}=items[0],summary=node('section',undefined,'paper past-overview'),shortForms=loadPlain(topic),longForms=loadDetail(topic,year),stepDrawings=loadFigures(topic,year);
 const max=items.reduce((n,q)=>n+q.points,0);
 const scores=new Map(),total=node('strong');
 function tally(){
  const sum=[...scores.values()].reduce((n,x)=>n+x,0);
  total.textContent=`自評 ${sum} / ${max} 分　已評 ${scores.size} / ${items.length} 題`;
 }
 tally();
 const row=node('div',undefined,'past-meta');
 row.append(total,reference(node,examLink(topic,year),year+' 年考選部原卷 PDF'));
 summary.append(row);
 if(topic==='structural-analysis'&&(year===114||items.length===1)){
  const other=node('button',year===114?'加練 108 年第三題 · 三跨連續梁沉陷':'返回 114 年整卷','secondary');
  other.type='button';other.onclick=()=>choose(year===114?'settlement':'past');
  summary.append(other);
 }
 const archive=node('details'),links=node('div',undefined,'past-years');
 archive.append(node('summary','105～'+latestYear+' 年本科整卷詳解與考選部原卷'),links);
 for(const y of Object.keys(examIndex[topic]).map(Number).sort((a,b)=>b-a)){
  const button=node('button',y+' 年整卷詳解','secondary');
  button.type='button';
  button.onclick=()=>choose(paperKey(y));
  links.append(button,reference(node,examLink(topic,y),y+' 年原卷'));
 }
 summary.append(archive);
 const cards=items.map(q=>{
  const card=node('article',undefined,'paper trend-card past-card');
  card.id=q.id;
  const line=node('div',undefined,'past-meta'),title=node('h2',q.title);
  title.tabIndex=-1;
  line.append(node('strong',`${year} 年　第 ${q.no} 題　${q.points} 分 · 建議 ${q.points*1.2} 分鐘`),
   reference(node,q.source,'原卷第 '+q.page+' 頁'));
  const prompt=node('div',undefined,'past-stem'),body=node('div');
  const note=workedLine(node,'作答約定　'+q.note);
  note.classList.add('past-note');
  body.append(workedLine(node,q.stem),node('p',q.ask,'past-ask'),note);
  prompt.append(body);
  if(q.figure)prompt.append(paperFigure(q));
  const basis=codeBasis(q),code=node('p',undefined,'past-code');
  code.dataset.basis=basis.kind;
  code.append(node('strong','適用規範'),'　'+basis.name+'（'+basis.origin+'）');
  card.append(line,title,code,examReader(q,node),prompt);
  const reading=readingCheck(q,node);
  if(reading)card.append(reading);
  const notes=node('label',q.fields.length?'我的列式與判斷':'我的申論作答'),area=node('textarea');
  area.rows=q.fields.length?3:7;area.placeholder='可在紙上作答，或在這裡記下解題過程。';
  notes.append(area);card.append(notes);
  if(q.fields.length)card.append(trendForm(q));
  const reveal=node('details',undefined,'past-solution');
  reveal.append(node('summary','對照考試詳解與自評 · 非官方'));
  const grade=coach.markBox(q,value=>{scores.set(q.id,value);tally();});
  let built=false;
  reveal.ontoggle=async()=>{
   if(!reveal.open||built)return;
   built=true;
   const plain=(await shortForms)[q.id],detail=(await longForms)[q.id],drawn=(await stepDrawings)[q.id],full=node('div',undefined,'past-full');
   // Each view needs its own copy of the drawings.
   const wholeFigures=()=>[frameFigure(q,node),specialtyFigure(q)].filter(Boolean);
   if(plain){
    const view=plainView(q,plain,node,{drawn,whole:wholeFigures()}),tabs=node('div',undefined,'plain-tabs');
    const pick=chosen=>{
     view.hidden=chosen!==0;full.hidden=chosen!==1;
     [...tabs.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===chosen)));
    };
    ['簡明逐步','完整詳解'].forEach((name,i)=>{
     const b=node('button',name,'secondary');
     b.type='button';b.onclick=()=>pick(i);tabs.append(b);
    });
    pick(0);reveal.append(tabs,view);
   }
   reveal.append(full);
   const figures=wholeFigures();
   const readAt=spectrumReadings(q)?.step;
   if(detail){
    if(readAt!==undefined)figures.push(spectrumFigure(q,node));
    full.append(detailView(detail,node,figures,topic,drawn));
   }else full.append(...figures);
   if(!detail)for(const [i,[heading,...lines]] of q.steps.entries()){
    const section=node('section');
    section.append(node('h3',(i+1)+'　'+heading),...lines.flatMap(sentences).map(t=>workedLine(node,t)));
    full.append(section);
    if(i===readAt)full.append(spectrumFigure(q,node));
   }
   const seismic=seismicReference(q,node);
   if(seismic)full.append(seismic);
   const units=conversion(q);
   if(units)full.append(node('p','單位換算　'+units,'past-note'));
   const system=elimination(q);
   if(system){
    const details=node('details',undefined,'past-elimination');
    details.append(node('summary','逐列消去與回代 · 展開增廣矩陣'),...system.lines.map(line=>workedLine(node,line)));
    full.append(details);
   }
   full.append(...(year===114?answerFigures(q):archivePlots(q)));
   if(q.fields.length){
    const results=node('dl',undefined,'past-answers');
    for(const field of q.fields)results.append(node('dt',field.label),node('dd',Number(field.value.toPrecision(7))+' '+field.unit));
    full.append(results);
   }
   full.append(node('p','閱卷自查　'+q.check,'past-check'));
   reveal.append(grade);
  };
  card.append(reveal);
  return card;
 });
 return [summary,...cards];
}
