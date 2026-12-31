import {assemble} from './paper-format.js?v=0.73.0';
import archive from './archive-rc.js?v=0.73.0';
import {rcPaper} from './past-rc.js?v=0.73.0';
import latest from './past-115-concrete.js?v=0.73.0';

export const years=assemble('reinforced-concrete',archive,rcPaper,latest);
