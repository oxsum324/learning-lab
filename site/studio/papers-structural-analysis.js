import {assemble} from './paper-format.js?v=0.73.0';
import archive from './archive-analysis.js?v=0.73.0';
import {analysisPaper,settlement} from './past-analysis.js?v=0.73.0';
import latest from './past-115-analysis.js?v=0.73.0';

export const years=assemble('structural-analysis',archive,analysisPaper,latest);
export const extraPaper=[years[108].find(q=>q.no===settlement.no)];
