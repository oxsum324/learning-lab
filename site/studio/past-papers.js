import annual115 from './past-115.js?v=0.64.0';
import analysis from './archive-analysis.js?v=0.64.0';
import rc from './archive-rc.js?v=0.64.0';
import steel from './archive-steel.js?v=0.64.0';
import dynamics from './archive-dynamics.js?v=0.64.0';
import soil from './archive-soil.js?v=0.64.0';
import {analysisPaper,settlement} from './past-analysis.js?v=0.64.0';
import {rcPaper} from './past-rc.js?v=0.64.0';
import {steelPaper} from './past-steel.js?v=0.64.0';
import {dynamicsPaper} from './past-dynamics.js?v=0.64.0';
import {soilPaper} from './past-soil.js?v=0.64.0';
import {examLink} from './advanced-trends.js?v=0.64.0';

function question(topic,q){
 const year=q.year??114;
 // A fourth entry widens the relative tolerance where the paper asks for a chart reading or an assumed coefficient.
 const fields=q.values.map(([label,unit,value,relative],i)=>({id:'v'+i,label,unit,value,
  ...(relative?{relative,absoluteTolerance:Math.abs(value)*relative}
   :year<114?{absoluteTolerance:value===0?1e-8:Math.abs(value)*.01}:{})}));
 return {points:25,...q,year,topic,fields,id:`past-${topic}-${year}-${q.no}`,
  source:examLink(topic,year)+'#page='+q.page};
}
const subjects={
 'structural-analysis':analysisPaper,
 'reinforced-concrete':rcPaper,
 'steel-structures':steelPaper,
 'structural-dynamics':dynamicsPaper,
 'soil-foundations':soilPaper
};
export const papers=Object.fromEntries(Object.entries(subjects).map(([k,qs])=>[k,qs.map(q=>question(k,q))]));
const annual={'structural-analysis':analysis,
 'reinforced-concrete':rc,
 'steel-structures':steel,
 'structural-dynamics':dynamics,
 'soil-foundations':soil};
export const archive=Object.fromEntries(Object.entries(annual).map(([topic,years])=>[
 topic,Object.fromEntries(Object.entries(years).map(([year,items])=>[year,items.map(q=>question(topic,q))]))
]));
// Keep the original "past" link on the 114 paper for saved bookmarks.
export const latestYear=115;
export const fullPapers=Object.fromEntries(Object.entries(annual115).map(([topic,qs])=>[topic,{
 ...archive[topic],114:papers[topic],[latestYear]:qs.map(q=>question(topic,{...q,year:latestYear}))
}]));
export const paperKey=year=>Number(year)===114?'past':'past'+year;
export const extraPaper=[archive['structural-analysis'][108].find(q=>q.no===settlement.no)];
