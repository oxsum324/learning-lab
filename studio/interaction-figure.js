import {canvas,teal,rust,blue} from './case-art.js?v=0.34.0';

// Show only the initial beam. A plot of the selected width would give away
// the section decision even before the first numerical check.
export function interactionFigure(tc){
 const g=canvas(tc),{box,dot,text,arrow,dim,depth,moment,path,p}=g;
 box(51,36,98,150);
 box(65,49,70,124,'none',teal);
 for(const y of [57,165]){
  for(const x of [73,127])dot(x,y,4,teal);
  for(const x of [91,109])dot(x,y,4,blue);
 }
 for(const x of [73,127])dot(x,111,4,teal);
 dim(51,149,28,'b＝'+p.b);
 depth(40,36,186,'h',-1);
 path('M135 49L171 33H186',teal,1.5);
 text(250,38,'封閉 D'+p.tieSize,teal);
 text(252,62,'保護層 '+p.cover+' mm',blue);
 arrow(192,77,192,141,'V',rust);
 text(267,90,'Vu＝'+p.Vu+' tf',rust);
 moment(235,125);
 text(253,176,'Tu＝'+p.Tu+' tf·m',rust);
 return g.finish('原斷面 '+p.b+' × '+p.h+' mm，縱筋 D'+p.mainSize);
}
