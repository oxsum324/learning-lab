import {canvas,teal,rust,blue} from './case-art.js?v=0.37.0';

// Show only the initial beam. A plot of the selected width would give away
// the section decision even before the first numerical check.
export function interactionFigure(tc){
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
