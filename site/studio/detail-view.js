import {working} from './plain-view.js?v=0.70.0';
import {figureAt} from './step-figures.js?v=0.70.0';

// The long form of one question. Everything is open at once so it can be read
// like a textbook page. Figures drawn for the question go after the givens.
export function detailView(entry,node,figures=[],topic='',drawn=[]){
 const root=node('div',undefined,'detail-solution');
 let no=0;
 const section=(title,...items)=>{
  const s=node('section');
  s.append(node('h3','一二三四五六'[no++]+'、'+title),...items);root.append(s);return s;
 };
 const list=lines=>{const ul=node('ul',undefined,'detail-list');ul.append(...lines.map(t=>node('li',t)));return ul;};
 const cards=(steps,from=0)=>{
  const ol=node('ol',undefined,'plain-steps detail-steps');
  ol.append(...steps.map((s,i)=>{
   const li=node('li'),head=node('p',undefined,'plain-title'),body=node('div',undefined,'plain-body');
   head.append(node('span',String(from+i+1),'plain-no'),s.title);
   body.append(node('p',s.why,'plain-why'),...(s.more??[]).map(t=>node('p',t,'detail-more')),...figureAt(drawn,'detail',s.title,node),...working(node,s,topic));
   if(s.after)body.append(node('p',s.after,'detail-after'));
   li.append(head,body);return li;
  }));
  return ol;
 };
 section('這題在問什麼',...entry.aim.map(t=>node('p',t)));
 section('需要的觀念',...entry.ideas.map(([name,...lines])=>{
  const box=node('div',undefined,'detail-idea');
  box.append(node('h4',name),...lines.map(t=>node('p',t)));return box;
 }));
 section('已知、假設與符號',list(entry.given),...figures);
 let count=0;
 section('逐步求解',...entry.parts.flatMap(([name,steps])=>{
  const from=count;count+=steps.length;
  return [node('h4',name),cards(steps,from)];
 }));
 section('驗算',cards(entry.verify));
 section('容易失分的地方',list(entry.slips));
 return root;
}
