import {analysisPaper,settlement} from './past-analysis.js?v=0.47.0';
import {rcPaper} from './past-rc.js?v=0.47.0';
import {steelPaper} from './past-steel.js?v=0.47.0';
import {dynamicsPaper} from './past-dynamics.js?v=0.47.0';
import {soilPaper} from './past-soil.js?v=0.47.0';
import {examLink} from './advanced-trends.js?v=0.47.0';

function question(topic,q){
 const year=q.year??114;
 const fields=q.values.map(([label,unit,value],i)=>({id:'v'+i,label,unit,value}));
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
export const extraPaper=[question('structural-analysis',settlement)];
