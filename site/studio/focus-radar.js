import {orderedTopics,years,rateText,summaryText} from './exam-statistics.js?v=0.56.0';
import {studyAdvice} from './focus-bank.js?v=0.56.0';

export function buildRadar(root,topic,papers,jump,node){
 if(root.dataset.topic===topic)return;
 root.dataset.topic=topic;
 root.replaceChildren();
 const topics=orderedTopics(topic);
 const total=Object.values(papers).flat().length;
 root.append(node('p',studyAdvice(topic),'focus-advice'),
  node('p',`本科共 ${total} 題。依原卷考點人工分類，一題可跨類。同類同年只記 1 年，題數不可跨類加總。前八年與近三年分別計算出現率。點開列名可回到原題。`,'muted'));
 for(const g of topics){
  const group=node('details',undefined,'stat-group');
  const header=node('summary');
  header.append(node('strong',summaryText(g)),node('span',rateText(g),'stat-rate'));
  const cells=node('span',undefined,'stat-years');
  cells.setAttribute('aria-hidden','true');
  for(const y of years){
   const cell=node('span',String(y),g.hits.includes(y)?'hit':'');
   cells.append(cell);
  }
  header.append(cells);
  group.append(header);
  if(g.refs.length){
   const refs=node('div',undefined,'stat-refs');
   for(const [year,no] of [...g.refs].reverse()){
    const q=papers[year][no-1];
    const link=node('button',`${year} 年第 ${no} 題　${q.title}`,'secondary');
    link.type='button';
    link.onclick=()=>jump(q);
    refs.append(link);
   }
   group.append(refs);
  }else group.append(node('p','本次分類未列此考點，仍保留為基礎或延伸練習。','muted'));
  root.append(group);
 }
}
