import {assemble} from './paper-format.js?v=0.73.0';
import archive from './archive-soil.js?v=0.73.0';
import {soilPaper} from './past-soil.js?v=0.73.0';
import latest from './past-115-soil.js?v=0.73.0';

export const years=assemble('soil-foundations',archive,soilPaper,latest);
