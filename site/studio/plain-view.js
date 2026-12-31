import {plainSteps} from './plain-steps.js?v=0.72.0';
import {mathView,sides} from './math-view.js?v=0.72.0';
import {figureAt} from './step-figures.js?v=0.72.0';

// "3.5²tan12°" and "3.5²×tan12°" are the same line to a reader.
const bare=t=>t.replaceAll('＋','+').replace(/[× ]/g,'');
const shown=v=>typeof v==='number'?String(v).replace('-','−'):v;
// A column holding phrases rather than numbers reads left to right and may wrap on a phone.
const phrase=v=>typeof v==='string'&&(v.match(/[\u4e00-\u9fff]/g)?.length??0)>=5;

function table(node,{head,rows,foot}){
 const wrap=node('div',undefined,'plain-table'),t=node('table'),h=node('thead'),b=node('tbody');
 const words=head.map((_,i)=>rows.some(r=>phrase(r[i])));
 const row=(cells,tag)=>{
  const tr=node('tr');
  cells.forEach((c,i)=>{const cell=node(i?tag:'th',shown(c));if(words[i])cell.className='words';cell.scope=tag==='th'&&i?'col':i?'':'row';if(!cell.scope)cell.removeAttribute('scope');tr.append(cell);});
  return tr;
 };
 h.append(row(head,'th'));b.append(...rows.map(r=>row(r,'td')));t.append(h,b);
 if(foot){const f=node('tfoot');f.append(row(foot,'td'));t.append(f);}
 wrap.append(t);return wrap;
}

// Formula, substitution and result of one step, then its table if it has one.
export function working(node,s,topic){
 const out=[];
 if(s.formula){
  const work=node('dl',undefined,'plain-work'),put=s.put;
  // A bare symbol such as "Ag" says nothing alone, so print "Ag＝…" on the
  // substitution row. "R＝180/138.83" already is the substitution.
  const symbol=put&&s.formula!==put&&!/[＝＋−×/√]/.test(s.formula);
  const same=put&&(symbol||bare(s.formula)===bare(put)||bare(s.formula).endsWith('＝'+bare(put)));
  // Written as on paper: name, formula, numbers and answer share one equals sign.
  const pair=symbol?[s.formula,put]:sides(s.formula),line=(label,left,text,equals)=>{
   const right=node('dd',undefined,left||equals?'math-right':'math-whole');
   work.append(node('dt',label));
   if(left){const l=node('dd',undefined,'math-left');l.append(mathView(node,left,topic));work.append(l);}
   right.append(mathView(node,text,topic,equals));work.append(right);
  };
  if(!same)line('公式',pair?.[0],pair?pair[1]:s.formula,Boolean(pair));
  if(put){
   if(same)line('代入',pair?.[0],pair?pair[1]:s.formula,Boolean(pair));else line('代入','',put,true);
   const answer=node('dd',undefined,'math-right plain-result');
   answer.append(mathView(node,s.result,topic,true),(/^(?:$|°|×)/.test(s.unit)?'':' ')+s.unit);
   work.append(node('dt','得'),answer);
  }
  out.push(work);
 }
 if(s.table)out.push(table(node,s.table));
 return out;
}

// Each card first shows only what to find, so the reader can try it before
// opening the working. "全部展開" is there for a quick read-through.
export function plainView(q,entry,node,{drawn=[],whole=[]}={}){
 const root=node('div',undefined,'plain-solution'),list=node('ol',undefined,'plain-steps');
 const route=node('p',undefined,'plain-route');
 route.append(node('strong','先懂方向　'),entry.route);
 const steps=plainSteps(entry),cards=[];
 let part='';
 steps.forEach((s,i)=>{
  const li=node('li'),head=node('p',undefined,'plain-title'),body=node('div',undefined,'plain-body');
  if(s.part!==part){part=s.part;li.append(node('h4',part));}
  head.append(node('span',String(i+1),'plain-no'),s.title);
  if(s.why)body.append(node('p',s.why,'plain-why'));
  body.append(...figureAt(drawn,'plain',s.title,node),...working(node,s,q.topic));
  li.append(head,body);list.append(li);cards.push({li,body});
 });
 const tail=node('p',undefined,'plain-remember');
 tail.append(node('strong','記住　'),entry.remember);
 // Drawings of the finished question carry the answers, so they wait until the last step.
 const drawings=node('div',undefined,'plain-drawings');drawings.append(...whole);
 const bar=node('div',undefined,'plain-bar'),next=node('button','看這一步'),all=node('button','全部展開','secondary');
 next.type=all.type='button';
 let open=0;
 function show(){
  cards.forEach(({li,body},i)=>{li.hidden=i>open;body.hidden=i>=open;});
  const done=open>=cards.length;
  tail.hidden=drawings.hidden=!done;bar.hidden=done;
  next.textContent=`看第 ${open+1} 步的算式（共 ${cards.length} 步）`;
 }
 next.onclick=()=>{open++;show();cards[Math.min(open,cards.length-1)].li.scrollIntoView({block:'nearest'});};
 all.onclick=()=>{open=cards.length;show();};
 bar.append(next,all);show();
 root.append(route,list,bar,drawings,tail);
 return root;
}
