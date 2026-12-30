import {assemble} from './paper-format.js?v=0.70.0';
import archive from './archive-steel.js?v=0.70.0';
import {steelPaper} from './past-steel.js?v=0.70.0';
import latest from './past-115-steel.js?v=0.70.0';

export const years=assemble('steel-structures',archive,steelPaper,latest);
