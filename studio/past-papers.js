// All five subjects at once, for the tests and scripts. Pages load papers-<subject>.js on its own.
import {years as analysis,extraPaper} from './papers-structural-analysis.js?v=0.71.0';
import {years as concrete} from './papers-reinforced-concrete.js?v=0.71.0';
import {years as steel} from './papers-steel-structures.js?v=0.71.0';
import {years as dynamics} from './papers-structural-dynamics.js?v=0.71.0';
import {years as soil} from './papers-soil-foundations.js?v=0.71.0';
export {latestYear,paperKey} from './paper-format.js?v=0.71.0';
export {extraPaper};

export const fullPapers={
 'structural-analysis':analysis,
 'reinforced-concrete':concrete,
 'steel-structures':steel,
 'structural-dynamics':dynamics,
 'soil-foundations':soil
};
const each=pick=>Object.fromEntries(Object.entries(fullPapers).map(([topic,years])=>[topic,pick(years)]));
export const papers=each(years=>years[114]);
export const archive=each(({114:_,115:latest,...older})=>older);
