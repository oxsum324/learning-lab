import {atSection} from './continuous.js?v=0.45.0';
import {clearEnds,depthMm,peakCut} from './continuous-cuts.js?v=0.45.0';
import {bars} from '../rebar.js?v=0.45.0';
import {closedSection} from '../rc-torsion.js?v=0.45.0';
import {sectionFactors} from '../rc-strength.js?v=0.45.0';

const eps=1e-9;
export const fy=4200;
export const sides=['左','右'];
// M = ML + VL x - w x² / 2. Only simple interior roots switch sign.
// Compute the smaller root by the product to avoid subtractive cancellation.
export function intersections(c,i,level,left,right){
 const {w}=c.loads[i],{VL,ML}=c.ends[i];
 const disc=VL*VL+2*w*(ML-level);
 const tol=64*Number.EPSILON*Math.max(1,VL*VL,Math.abs(2*w*(ML-level)));
 if(disc<=tol)return {disc,tangent:disc>=-tol,roots:[]};
 const den=VL+(VL<0?-1:1)*Math.sqrt(disc);
 const roots=[den/w,2*(level-ML)/den].filter(x=>x>left+eps&&x<right-eps).sort((a,b)=>a-b);
 return {disc,tangent:false,roots};
}
export function inflections(tc,s,i,c){
 const {left,right}=clearEnds(tc,s,i);
 return intersections(c,i,0,left,right);
}

// Carry one constant, conservative longitudinal torsion reserve along
// this span. Absolute linear T peaks at a face. The code minimum is
// bounded above by evaluating its subtraction at the minimum deduction.
function cage(tc,s,beam,i,left,right){
 const g=closedSection({...s,fc:tc.fc,cover:40});
 const tmax=Math.max(...beam.cases.flatMap(c=>[left,right].map(x=>Math.abs(atSection(c,i,x).T))));
 const aT=tmax*1e5/(.75*2*g.Ao*fy);
 const min=1.33*Math.sqrt(tc.fc)*g.Acp/fy-1.75*s.b/10/fy*g.ph;
 const al=Math.max(aT*g.ph,min),vertical=g.ho/(s.sides+1);
 return {...g,tmax,aT,min,al,vertical,reserve:al*(g.bo+vertical)/g.ph};
}

export function development(s,fc,top){
 const count=top?s.top:s.bottom,size=top?s.topSize:s.bottomSize;
 const bar=bars(count,size),db=bar.diameter,d=depthMm(s,size);
 const edge=s.h-d,pitch=(s.b-2*edge)/(count-1),cb=Math.min(edge,pitch/2);
 const confinement=Math.min(2.5,cb/db),psiT=top?1.3:1,psiS=size<=19?.8:1;
 const ld=Math.max(300,fy*psiS*psiT*db/(3.5*Math.sqrt(fc)*confinement));
 return {count,size,bar,db,d,edge,pitch,cb,confinement,psiT,psiS,ld,extra:Math.max(d,12*db)};
}

// The interior bars selected for curtailment are not assigned torsion.
// Keep corners in place, using the original bar grid after termination.
function retained(g,dev,keep,fc,b){
 const {bar,count,d}=dev;
 const positions=Array.from({length:keep},(_,j)=>Math.round(j*(count-1)/(keep-1)));
 const gaps=positions.slice(1).map((p,j)=>(p-positions[j])*g.bo/(count-1));
 const maxPitch=Math.max(...gaps,g.vertical);
 const quota=Math.max(...positions.map((_,j)=>((gaps[j-1]??g.vertical)+(gaps[j]??g.vertical))/2))*g.al/g.ph;
 const net=bar.one*keep-g.reserve,bw=b/10;
 const a=Math.max(0,net)*fy/(.85*fc*bw);
 const strain=net>0?sectionFactors({fc,fy,Es:2040000},a,d/10,'cm'):null;
 const minimum=Math.max(.8*Math.sqrt(fc),14)*bw*(d/10)/fy;
 const Mn=net>0&&strain.zone==='拉力控制'?net*fy*(d/10-a/2)/1e5:0;
 return {positions,maxPitch,quota,net,minimum,a,strain,Mn,cap:.9*Mn};
}

// Solve each quadratic against the remaining design strength. The union
// of demand intervals is exactly the exceedance set of the envelope.
export function needIntervals(c,i,left,right,top,cap){
 const sign=top?-1:1;
 const {roots}=intersections(c,i,sign*cap,left,right);
 const edges=[left,...roots,right];
 const intervals=[];
 for(let j=1;j<edges.length;j++){
  const a=edges[j-1],b=edges[j];
  // A double root does not split a negative-moment demand interval.
  if([.25,.5,.75].some(t=>sign*atSection(c,i,a+(b-a)*t).M>cap+eps))intervals.push([a,b]);
 }
 return intervals;
}

export function barEnvelope(tc,beam,i,s,top,cut){
 const {left,right}=clearEnds(tc,s,i);
 const dev=development(s,tc.fc,top),keep=dev.count-cut;
 if(!Number.isInteger(cut)||cut<0||keep<2)throw Error('兩角筋須保留');
 const g=cage(tc,s,beam,i,left,right);
 const rem=retained(g,dev,keep,tc.fc,s.b),full=retained(g,dev,dev.count,tc.fc,s.b);
 const rows=beam.cases.map(c=>{
  const faces=[left,right].map(x=>atSection(c,i,x));
  const peak=peakCut(tc,s,i,c).peak;
  const ips=inflections(tc,s,i,c).roots.map(x=>atSection(c,i,x));
  return {c,faces,peak,ips,need:needIntervals(c,i,left,right,top,rem.cap)};
 });
 const intervals=rows.flatMap(r=>r.need);
 const low=top?intervals.filter(v=>v[0]===left).map(v=>v[1]):intervals.map(v=>v[0]);
 const high=top?intervals.filter(v=>v[1]===right).map(v=>v[0]):intervals.map(v=>v[1]);
 const theory=[low.length?(top?Math.max(...low):Math.min(...low)):null,
  high.length?(top?Math.min(...high):Math.max(...high)):null];
 const demand=Math.max(0,...rows.flatMap(r=>top?r.faces.map(q=>-q.M):[r.peak.M]));
 const simple=[i===0,i===beam.spans.length-1];
 // Internal supports have a stated straight continuation in the next span.
 const embed=simple.map((end,j)=>tc.supports[i+j]+(end?-40:2400));
 return {tc,s,i,top,cut,keep,left,right,dev,g,rem,full,rows,theory,demand,simple,embed};
}
