import {atSection} from './continuous.js?v=0.41.0';
import {trial} from './continuous-bank.js?v=0.41.0';
import {fy,sides} from './bar-envelope.js?v=0.41.0';

const eps=1e-8;
const highest=(items,key)=>items.reduce((a,b)=>a[key]>=b[key]?a:b);
const lowest=(items,key)=>items.reduce((a,b)=>a[key]<=b[key]?a:b);

function shearAt(model,c,x){
 const {tc,s,i,top,g,rem}=model;
 const r=atSection(c,i,x),v=Math.abs(r.V),t=Math.abs(r.T);
 const {x:layout}=trial(tc,s,r,r.M===0&&s.topSize>s.bottomSize);
 const {Vc,bw,d,ok}=layout.g;
 const wall=10*g.tie.one/s.spacing;
 const at=t*1e5/(.75*2*g.Ao*fy);
 const rate=Math.max(0,s.legs*wall-2*at);
 const vs=Math.min(rate*fy*d,2.12*Math.sqrt(tc.fc)*bw*d);
 const strength=.75*(Vc+vs)/1000,ratio=v/strength;
 const tension=top?r.M<0:r.M>0;
 const required=layout.flex?.as;
 const route=!tension?'外':ratio<=2/3+eps?'a':
  model.dev.size<=36&&ratio<=.75+eps&&required!=null&&rem.net>=2*required?'b':'未符';
 return {...r,v,t,at,wall,rate,vs,d,Vc,strength,ratio,tension,required,route,
  ok:ok&&wall>=at&&layout.ok===true&&route!=='未符'};
}

// The nominal flexural strength here credits only the continuous bars,
// after the torsional allocation. No 1.3 reaction confinement benefit.
function anchorChecks(model){
 const {top,rows,rem,dev,embed,simple,left,right,s}=model;
 const checks=[];
 for(const {c,ips} of rows){
  for(const ip of ips){
   // At V>0, negative moment is on the left, positive on the right.
   const dir=top?ip.V>0?1:0:ip.V>0?0:1;
   const available=1000*(dir?right-ip.x:ip.x-left)+embed[dir];
   const la=Math.min(available,dev.extra);
   const required=top?Math.max(dev.extra,1000*(right-left)/16):dev.ld;
   const limit=top?available:rem.Mn*1000/Math.abs(ip.V)+la;
   checks.push({...ip,dir,available,la,required,limit,margin:limit-required,location:'反曲點'});
  }
  if(!top)simple.forEach((end,j)=>{
   if(!end)return;
   const r=atSection(c,model.i,j?s.L:0);
   const la=embed[j]-model.tc.supports[model.i+j]/2;
   if(Math.abs(r.V)<eps)return;
   const limit=1000*rem.Mn/Math.abs(r.V)+la;
   checks.push({...r,dir:j,available:la,la,limit,required:dev.ld,margin:limit-dev.ld,location:'簡支軸線'});
  });
 }
 return checks;
}

export function checkDetail(model,points,baseOK){
 const {top,dev,rem,g,full,cut,keep,rows,left,right,simple,embed,theory,demand}=model;
 if(cut&&(!Array.isArray(points)||points.length!==2||!points.every(Number.isFinite)||
   !(points[0]>left&&points[1]<right&&points[0]<points[1])))throw Error('兩截點須在淨跨內，且左點小於右點');
 const issues=[];
 if(!baseOK)issues.push('第 6 步的未截斷配置未通過，須先改斷面或配筋');
 if(full.cap+eps<demand||!full.Mn)issues.push('按全跨保留抗扭量後，原排容量或拉力控制不足');
 if(rem.net+eps<rem.minimum||!rem.Mn)issues.push('留筋扣除抗扭後未達最小量或不符拉力控制');
 if(rem.maxPitch>30+eps||rem.quota>dev.bar.one+eps)issues.push('留下的周邊筋間距或單支抗扭份額不足');
 const minimum=top?[1/3,1/3]:simple.map(end=>end?1/3:1/4);
 const anchors=anchorChecks(model),anchor=anchors.length?lowest(anchors,'margin'):null;
 if(anchor&&anchor.margin< -eps)issues.push(top?'反曲點外負筋延伸不足':'簡支或反曲點正筋錨定上限不足');
 const ends=[0,1].map(j=>{
  const axis=j?right:left,sign=j?-1:1;
  const location=sides[j]+'端';
  const x=cut?points[j]:null;
  const target=theory[j];
  const gap=cut&&target!=null?1000*(top?1:-1)*sign*(x-target):null;
  // Only a single face is curtailed in each exercise. The retained bars
  // stay continuous through the opposite end, independent of bar count.
  const retained=target==null?null:top?(right-left-sign*(target-axis))*1000+embed[1-j]:
   sign*(target-axis)*1000+embed[j];
  const critical=rows.filter(r=>top?r.faces[j].M<0:r.peak.M>0);
  const peaks=critical.map(r=>1000*sign*(r.peak.x-axis));
  const continuous=critical.length?(top?embed[j]:Math.min(...peaks)+embed[j]):null;
  const active=rows.filter(r=>top?-r.faces[j].M>rem.cap+eps:r.peak.M>rem.cap+eps);
  const developed=!cut||!active.length?null:top?1000*sign*(x-axis):
   Math.min(...active.map(r=>1000*sign*(r.peak.x-x)));
  const nmin=Math.ceil(dev.count*minimum[j]);
  if(keep<nmin||(!top&&embed[j]<150))issues.push(location+'延入支承支數或埋入長度不足');
  if(continuous!=null&&continuous+eps<dev.ld)issues.push(location+'直線錨定距離不足，需另設錨定');
  if(gap!=null&&gap+eps<dev.extra)issues.push(location+'未越過理論截點足夠距離');
  if(retained!=null&&retained+eps<dev.ld)issues.push(location+'連續筋越過理論截點不足一個伸展長度');
  if(developed!=null&&developed+eps<dev.ld)issues.push(location+'加筋由控制彎矩處至截點不足一個伸展長度');
  const shear=cut?rows.map(r=>shearAt(model,r.c,x)):[];
  if(shear.some(q=>!q.ok))issues.push(location+'截點剪扭、配筋或受拉區截斷條件未通過');
  return {x,target,gap,retained,continuous,developed,nmin,shear,
   maxV:cut?highest(shear,'v'):null,worst:cut?highest(shear,'ratio'):null};
 });
 return {ends,anchors,anchor,issues,ok:!issues.length};
}
