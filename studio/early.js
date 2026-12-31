// The exam page needs files that other pages do not. Asking for them here lets them download next to app.js, not after it.
import {loadPapers,loadPastPanel} from './page-files.js?v=0.71.0';
const params=new URLSearchParams(location.search),topic=params.get('topic'),set=params.get('set')??'past';
if(params.get('view')==='trends'&&/^(past\d*|settlement)$/.test(set)&&/^[a-z]+-[a-z]+$/.test(topic))
 for(const load of [loadPastPanel,()=>loadPapers(topic)])load().catch(()=>{});
