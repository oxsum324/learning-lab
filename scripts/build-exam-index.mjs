import {writeFileSync} from 'node:fs';
import {fullPapers} from '../site/studio/past-papers.js';

const quote=s=>"'"+s.replaceAll('\\','\\\\').replaceAll("'","\\'")+"'";
const row=q=>'['+[quote(q.title),q.fields.length,...(q.points===25?[]:[q.points])].join(',')+']';
const topics=Object.entries(fullPapers).map(([topic,years])=>` '${topic}':{\n`+
 Object.entries(years).map(([year,qs])=>`  ${year}:[${qs.map(row).join(',')}]`).join(',\n')+'\n }').join(',\n');
writeFileSync(new URL('../site/studio/exam-index.js',import.meta.url),`// Built by scripts/build-exam-index.mjs. The daily plan and the topic statistics cover all five subjects
// but only need each question's title, number of answers and marks, so they do not load the papers.
const rows={
${topics}
};
export const examIndex=Object.fromEntries(Object.entries(rows).map(([topic,years])=>[topic,
 Object.fromEntries(Object.entries(years).map(([year,qs])=>[year,qs.map(([title,answers,points=25],i)=>(
  {id:\`past-\${topic}-\${year}-\${i+1}\`,topic,year:Number(year),no:i+1,title,points,fields:Array(answers).fill({})}))]))]));
`);
console.log('exam-index.js '+Object.values(fullPapers).flatMap(y=>Object.values(y).flat()).length+' questions');
