import {examLink} from './advanced-trends.js?v=0.70.0';

export const latestYear=115;
// Keep the original "past" link on the 114 paper for saved bookmarks.
export const paperKey=year=>Number(year)===114?'past':'past'+year;

function question(topic,year,q){
 // A fourth entry widens the relative tolerance where the paper asks for a chart reading or an assumed coefficient.
 const fields=q.values.map(([label,unit,value,relative],i)=>({id:'v'+i,label,unit,value,
  ...(relative?{relative,absoluteTolerance:Math.abs(value)*relative}
   :year<114?{absoluteTolerance:value===0?1e-8:Math.abs(value)*.01}:{})}));
 return {points:25,...q,year,topic,fields,id:`past-${topic}-${year}-${q.no}`,
  source:examLink(topic,year)+'#page='+q.page};
}
export function assemble(topic,archive,paper114,latest){
 const annual={...archive,114:paper114,[latestYear]:latest};
 return Object.fromEntries(Object.entries(annual).map(([year,qs])=>[year,qs.map(q=>question(topic,Number(year),q))]));
}
