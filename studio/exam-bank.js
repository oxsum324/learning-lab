// All five subjects at once, for the tests and scripts. Pages load exam-<subject>.js on its own.
import analysis from './exam-analysis.js?v=0.73.0';
import concrete from './exam-concrete.js?v=0.73.0';
import steel from './exam-steel.js?v=0.73.0';
import dynamics from './exam-dynamics.js?v=0.73.0';
import soil from './exam-soil.js?v=0.73.0';

export const EXAM_CASES={
 'structural-analysis':analysis,
 'reinforced-concrete':concrete,
 'steel-structures':steel,
 'structural-dynamics':dynamics,
 'soil-foundations':soil
};
