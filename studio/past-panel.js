import {examLink} from './advanced-trends.js?v=0.47.0';
import {paperFigure,answerFigures} from './past-art.js?v=0.47.0';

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
  grid.append(...rows.flat().map(x=>node('span',x)));
  p.append(grid);
 }
 return p;
}

export function pastSet(items,node,trendForm,choose){
 const {topic,year}=items[0],summary=node('section',undefined,'paper past-overview');
 const max=items.reduce((n,q)=>n+q.points,0);
 const scores=new Map(),total=node('strong');
 function tally(){
  const sum=[...scores.values()].reduce((n,x)=>n+x,0);
  total.textContent=`自評 ${sum} / ${max} 分　已評 ${scores.size} / ${items.length} 題`;
 }
 tally();
 const row=node('div',undefined,'past-meta');
 row.append(total,reference(node,examLink(topic,year),year+' 年考選部原卷'));
 summary.append(row);
 if(topic==='structural-analysis'){
  const other=node('button',year===114?'加練 108 年第三題 · 三跨連續梁沉陷':'返回 114 年整卷','secondary');
  other.type='button';other.onclick=()=>choose(year===114?'settlement':'past');
  summary.append(other);
 }
 const archive=node('details'),links=node('div',undefined,'past-years');
 archive.append(node('summary','105～114 年本科原卷索引 · 考選部 PDF'),links);
 for(let y=114;y>=105;y--){
  const tag=y===114?' · 全卷詳解':topic==='structural-analysis'&&y===108?' · 第三題詳解':'';
  links.append(reference(node,examLink(topic,y),y+' 年'+tag));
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
  body.append(node('p',q.stem),node('p',q.ask,'past-ask'),node('p','作答約定　'+q.note,'past-note'));
  prompt.append(body);
  if(q.figure)prompt.append(paperFigure(q));
  card.append(line,title,prompt);
  const notes=node('label',q.fields.length?'我的列式與判斷':'我的申論作答'),area=node('textarea');
  area.rows=q.fields.length?3:7;area.placeholder='可在紙上作答，或在這裡記下解題過程。';
  notes.append(area);card.append(notes);
  if(q.fields.length)card.append(trendForm(q));
  const reveal=node('details',undefined,'past-solution');
  reveal.append(node('summary','對照考試詳解與自評 · 非官方'));
  const score=node('input');
  score.type='number';score.min='0';score.max=String(q.points);score.step='1';
  score.oninput=()=>{
   if(score.value&&score.validity.valid)scores.set(q.id,score.valueAsNumber);
   else scores.delete(q.id);
   tally();
  };
  card.addEventListener('input',ev=>{
   if(ev.target===score)return;
   score.value='';scores.delete(q.id);tally();
  });
  reveal.ontoggle=()=>{
   if(!reveal.open||reveal.childElementCount>1)return;
   for(const [i,[heading,...lines]] of q.steps.entries()){
    const section=node('section');
    section.append(node('h3',(i+1)+'　'+heading),...lines.map(t=>workedLine(node,t)));
    reveal.append(section);
   }
   reveal.append(...answerFigures(q));
   if(q.fields.length){
    const results=node('dl',undefined,'past-answers');
    for(const field of q.fields)results.append(node('dt',field.label),node('dd',Number(field.value.toPrecision(7))+' '+field.unit));
    reveal.append(results);
   }
   const mark=node('label','本題自評（0～'+q.points+' 整數分）','past-mark');
   mark.append(score);
   reveal.append(node('p','閱卷自查　'+q.check,'past-check'),mark);
  };
  card.append(reveal);
  return card;
 });
 return [summary,...cards];
}
