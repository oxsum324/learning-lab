import {canvas,teal,rust,blue} from './case-art.js?v=0.59.2';

// Show only the initial beam. A plot of the selected width would give away
// the section decision even before the first numerical check.
function loadFigure(tc){
 const g=canvas(tc),{support,uniform,box,arrow,path,text,dim,p}=g;
 const {span,x,support:type,both,e}=p.loading;
 text(180,18,'全跨均布　梁自重＋附加靜載重＋活載重',blue,15);
 uniform(32,328,32,64,10);
 box(32,65,296,7);
 support(32,72,type==='simple'?'pin':'fixed-left');
 support(328,72,type==='fixed'?'fixed-right':type==='cantilever'?'free':'roller');
 const cut=32+296*x/span;
 path('M'+cut+' 45V96',rust,2,'none','4 3');
 text(175,96,'檢核位置 x＝'+x+' m',rust);
 dim(32,328,127,'ℓ＝'+span+' m');
 text(62,156,'斷面',teal);
 box(131,149,43,39);
 arrow(152,132,152,170,'weight',teal);
 text(83,183,'自重',teal);
 arrow(285,133,285,173,'eccentric',rust);
 text(315,151,'外載',rust);
 dim(152,285,190,'e＝'+e+' cm');
 return g.finish(both?'左、右端均拘束扭轉':'僅左端拘束扭轉');
}
export function interactionFigure(tc){
 if(tc.loading)return loadFigure(tc);
 const g=canvas(tc),{box,dot,text,arrow,dim,depth,moment,path,p}=g;
 box(51,36,98,150);
 box(65,49,70,124,'none',teal);
 for(const [y,n] of [[57,p.top??4],[165,p.bottom??4]]){
  for(let i=0;i<n;i++)dot(73+i*54/(n-1),y,4,tc.combined||i===0||i===n-1?teal:blue);
 }
 for(const x of [73,127])dot(x,111,tc.combined?3:4,tc.combined?blue:teal);
 dim(51,149,28,'b＝'+p.b);
 depth(40,36,186,'h',-1);
 path('M135 49L171 33H186',teal,1.5);
 text(250,38,'封閉 D'+p.tieSize,teal);
 text(252,62,'保護層 '+p.cover+' mm',blue);
 arrow(192,77,192,141,'V',rust);
 text(267,90,'Vu＝'+p.Vu+' tf',rust);
 moment(235,125);
 text(253,176,'Tu＝'+p.Tu+' tf·m',rust);
 if(tc.combined)return g.finish('Mu＝'+p.Mu+' tf·m，封閉 D'+p.tieSize+' @ '+p.spacing+' mm');
 return g.finish('原斷面 '+p.b+' × '+p.h+' mm，縱筋 D'+p.mainSize);
}
