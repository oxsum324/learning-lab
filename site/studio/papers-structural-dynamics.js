import {assemble} from './paper-format.js?v=0.73.0';
import archive from './archive-dynamics.js?v=0.73.0';
import {dynamicsPaper} from './past-dynamics.js?v=0.73.0';
import latest from './past-115-dynamics.js?v=0.73.0';

export const years=assemble('structural-dynamics',archive,dynamicsPaper,latest);
