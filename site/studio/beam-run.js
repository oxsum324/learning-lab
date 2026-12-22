import {name,spanName,atSection} from './continuous.js?v=0.55.0';
import {checkSpan} from './continuous-bank.js?v=0.55.0';
import {barEnvelope,fy} from './bar-envelope.js?v=0.55.0';
import {checkDetail} from './bar-check.js?v=0.55.0';
import {mixed,readMixed} from './couplers.js?v=0.55.0';
import {readBatches,gradeBatches} from './lap-batches.js?v=0.55.0';
import {anchor,batched,connections,lapMode,rowGrid,spliceLengths} from './beam-anchors.js?v=0.55.0';
import {sectionFactors} from '../rc-strength.js?v=0.55.0';

const eps=1e-8;
export const faces=['top','bottom'];
export const faceLabel=face=>face==='top'?'頂筋':'底筋';
export function axes(plans){
 const x=[0];
 for(const s of plans)x.push(x.at(-1)+s.L);
 return x;
}

// For the full transfer region, conservatively put the weaker row at the
// smaller depth. Never add both sets of overlapping bars to the resistance.
function transfer(host,incoming,end,far,hasLaps){
 const {m,grid}=host,{top,tc,dev,g,s,i}=m;
 const d=(dev.d-(hasLaps?(dev.db+incoming.db)/2:0))/10;
 const net=grid.y.length*Math.min(dev.bar.one,incoming.bar.one)-g.reserve;
 const bw=s.b/10,a=net*fy/(.85*tc.fc*bw);
 const tension=net>0&&sectionFactors({fc:tc.fc,fy,Es:2040000},a,d,'cm').zone==='拉力控制';
 const minimum=Math.max(.8*Math.sqrt(tc.fc),14)*bw*d/fy;
 const cap=tension&&net>=minimum ? .9*net*fy*(d-a/2)/1e5:0;
 const x=Math.min(m.right,Math.max(m.left,far));
 const lo=end?x:m.left,hi=end?m.right:x;
 const envelope=m.rows.map(({c})=>{
  const xp=Math.max(lo,Math.min(hi,c.ends[i].VL/c.loads[i].w));
  const at=[lo,xp,hi].map(p=>atSection(c,i,p));
  return at.reduce((a,b)=>(top?a.M<b.M:a.M>b.M)?a:b);
 });
 const demand=Math.max(0,...envelope.map(p=>top?-p.M:p.M));
 return {lo,hi,d,net,a,minimum,cap,demand,envelope};
}

function joint(a,b,choice,width,label){
 const mode=choice?.mode,issues=[];
 if(!Object.hasOwn(connections,mode))throw Error(label+' 請決定續接方式');
 const base={label,mode,issues,width};
 if(mode==='split'){
  const anchors=[a,b].map(r=>anchor(r.m,width,'M2',true));
  anchors.forEach((v,k)=>v.issues.forEach(t=>issues.push((k?'右':'左')+'跨'+t)));
  return {...base,anchors};
 }
 const equal=a.grid.y.length===b.grid.y.length;
 if(!equal)issues.push('支承處支數不同，請重配或分側機錨');
 const offsets=(from,to,z,shift)=>from.grid.y.map((y,k)=>{
  const target=to.grid.y[k];
  return Math.hypot(target-(Math.abs(target)<eps?0:Math.sign(target)*shift)-y,z-from.grid.z);
 });
 if(mode==='through'){
  const distances=equal?offsets(a,b,b.grid.z,0):[];
  if(a.m.dev.size!==b.m.dev.size||distances.some(v=>v>eps))issues.push('號數或筋心不合，不能直通');
  return {...base,distances};
 }
 const end=Number(mode==='left'||mode==='batchLeft'||mode==='mixLeft'),host=end?a:b,source=end?b:a;
 const {m,grid,points}=host,{tc,top,dev,i,cut}=m;
 const inc=source.m.dev;
 if((mixed(mode)||batched(mode))&&!equal)throw Error(label+' 須逐支配對，兩側柱邊支數不同，請重配或分側機錨');
 const mix=mixed(mode)?readMixed(host,source,choice,label,issues):null;
 const batches=mix?mix.batches:batched(mode)?readBatches(host,choice,label):null;
 const start=mix?mix.start:batches?batches[0].start:choice.start;
 const length=batches?null:choice.length;
 if(!batches&&(!Number.isFinite(start)||!Number.isFinite(length)||length<=0||length>1e5||Math.abs(start)>1e3))
  throw Error(label+' 請輸入搭接起點及正的實配長度');
 const finish=mix?mix.finish:batches?Math.max(...batches.map(p=>p.finish)):start+length/1000;
 const lo=start-host.origin,hi=finish-host.origin;
 if(lo<m.left-eps||hi>m.right+eps)issues.push('搭接未完全落在指定淨跨');
 if(cut&&(end?lo<=points[1]+eps:hi>=points[0]-eps))issues.push('從支承至搭接遠端跨過或碰到截點');
 const lengths=spliceLengths(dev,inc,tc.fc,top);
 if(!batches&&length+eps<lengths.required)issues.push('乙級搭接長度不足');
 // Contact pairs. Shift larger incoming bars laterally only as needed to
 // clear the outer tie. Place them one layer inward, tangent to the host.
 const shift=Math.max(0,(inc.db-dev.db)/2);
 const dz=Math.sqrt(((inc.db+dev.db)/2)**2-shift**2);
 const lapDistances=equal?offsets(source,host,grid.z+(top?dz:-dz),shift):[];
 const direct=mix?offsets(source,host,grid.z,0):[];
 const distances=lapDistances.map((v,k)=>mix&&mix.items[k].kind!=='lap'?direct[k]:v);
 if(distances.some(v=>v>width/6+eps))issues.push('跨柱預成形偏移超過本題容許值');
 const diameter=Math.max(inc.db,dev.db);
 const clear=grid.pitch-2*shift-diameter;
 if(!mix&&clear+eps<Math.max(25,diameter,80/3))issues.push('相鄰搭接組淨距不足');
 const zone=transfer(host,inc,end,end?lo:hi,!mix||batches.length>0);
 if(!zone.cap||zone.cap+eps<zone.demand||m.rem.quota>inc.bar.one+eps)issues.push('傳力區較弱排的彎扭容量、最小量或應變不足');
 const grading=batches?gradeBatches(batches,host,inc,!!end,zone,lengths,issues,mix?.sleeves.length):null;
 return {...base,...lengths,i,start,length,finish,distances,clear,shift,dz,zone,mix,...grading};
}

// Follow each actual slot, including added negative bars that stop
// before the next support. Only a verified splice transfers the force
// path. Its overlap is never counted twice as extra continuation.
function trace(rows,joints,ends,index,dir,k){
 let i=index;
 const pieces=[];
 const stop=last=>{
  pieces.push(last);
  return {pieces,mm:pieces.reduce((sum,v)=>sum+v,0)};
 };
 const step=dir?1:-1;
 while(true){
  const j=i+dir;
  if(j===0||j===rows.length)return stop(ends[dir].available);
  const link=joints[j-1];
  if(link.mode==='split')return stop(link.anchors[1-dir].available);
  if(link.issues.length)return stop(0);
  pieces.push(link.width);
  i+=step;
  const {m,grid,points}=rows[i];
  const position=grid.slots[k];
  if(!m.rem.positions.includes(position))return stop(1000*(dir?points[0]-m.left:m.right-points[1]));
  pieces.push(1000*(m.right-m.left));
 }
}

function checkRow(rows,joints,ends,i,baseOK){
 const row=rows[i],{m,points,grid}=row;
 const paths=[0,1].map(dir=>grid.slots.map((_,k)=>trace(rows,joints,ends,i,dir,k)));
 const slots=paths.map(ps=>ps.map(p=>p.mm));
 m.embed=slots.map(lengths=>Math.min(...lengths.filter((_,k)=>m.rem.positions.includes(grid.slots[k]))));
 m.faceReach=slots.map(lengths=>Math.min(...lengths));
 m.anchored=[0,1].map(dir=>{
  const j=i+dir;
  const terminal=m.simple[dir]?ends[dir]:joints[j-1].anchors?.[1-dir];
  return !!terminal&&terminal.mode!=='straight'&&!terminal.issues.length;
 });
 const result=checkDetail(m,points,baseOK);
 return {...row,slots,paths,result};
}

export function wholeBeam(tc,beam,plans,input){
 const x=axes(plans),n=plans.length;
 const base=plans.map((s,i)=>checkSpan(tc,beam,i,s).ok);
 const groups=faces.map(face=>{
  const {cuts,links,ends:modes}=input[face];
  const rows=plans.map((s,i)=>{
   const {cut,points}=cuts[i],label=spanName(i)+faceLabel(face);
   const m=barEnvelope(tc,beam,i,s,face==='top',cut);
   if(cut&&(!Array.isArray(points)||points.length!==2||!points.every(Number.isFinite)||
    !(points[0]>m.left&&points[1]<m.right&&points[0]<points[1])))throw Error(label+' 兩截點須在淨跨內且由小到大');
   return {m,grid:rowGrid(m),origin:x[i],points,label};
  });
  const ends=[anchor(rows[0].m,tc.supports[0],modes[0]),anchor(rows.at(-1).m,tc.supports[n],modes[1])];
  const joints=links.map((c,i)=>joint(rows[i],rows[i+1],c,tc.supports[i+1],name(i+1)+faceLabel(face)));
  const laps=joints.filter(v=>lapMode(v.mode));
  if(laps.length===2&&laps[0].i===laps[1].i&&laps[0].finish+eps>=laps[1].start)
   for(const v of laps)v.issues.push('同跨同面兩個搭接區重疊或次序顛倒');
  return {face,rows,ends,joints};
 });
 for(const dir of [0,1]){
  if(groups.every(g=>g.ends[dir].mode==='hook'))
   for(const g of groups)g.ends[dir].issues.push('題設僅一個彎鉤平面，上下直尾不得相向共用');
 }
 const issues=[];
 for(const group of groups){
  const {rows,joints,ends,face}=group;
  const append=(label,v)=>v.issues.forEach(msg=>issues.push(label+'　'+msg));
  ends.forEach((v,k)=>append(name(k*n)+faceLabel(face),v));
  joints.forEach(v=>append(v.label,v));
  group.rows=rows.map((row,i)=>{
   const checked=checkRow(rows,joints,ends,i,base[i]);
   append(row.label,checked.result);
   return checked;
  });
 }
 return {groups,issues,ok:!issues.length,x};
}
