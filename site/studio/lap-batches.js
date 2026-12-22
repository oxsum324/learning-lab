import {atSection} from './continuous.js?v=0.52.0';
import {fy} from './bar-envelope.js?v=0.52.0';
import {bendingDemand} from '../rc-combined.js?v=0.52.0';

const eps=1e-9;

// Batches are numbered from the left end of the beam, even for a lap
// extending into the left span. Assign transverse slots cyclically.
export function readBatches(host,choice,label){
 const rows=choice.batches;
 if(!Array.isArray(rows)||rows.length<2||rows.length>6)throw Error(label+' 請選擇分批數');
 const batches=rows.map(({count,start,length},i)=>{
  const tag=label+' 第 '+(i+1)+' 批';
  if(!Number.isInteger(count)||count<=0)throw Error(tag+' 支數須為正整數');
  if(!Number.isFinite(start)||!Number.isFinite(length)||length<.001)throw Error(tag+' 請填搭接起點及正的實配長度');
  if(i&&start<=rows[i-1].start+eps)throw Error(tag+' 請由左至右依序填不同起點');
  const finish=start+length/1000;
  if(start<host.origin+host.m.left-eps||finish>host.origin+host.m.right+eps)
   throw Error(tag+' 搭接區須完全位於所選淨跨內');
  return {count,start,finish,length,byOffset:!!rows[i].byOffset,slots:[],index:i};
 });
 const total=batches.reduce((s,q)=>s+q.count,0);
 if(total!==host.grid.slots.length)throw Error(label+' 各批支數合計須等於受接跨該面柱邊支數，請核對截筋');
 let slot=1;
 while(slot<=total)for(const b of batches)if(b.slots.length<b.count)b.slots.push(slot++);
 return batches;
}

// Partition by all lap starts and ends. A pair in contact transfers one
// force and is credited only once, using the smaller bar. No midspan
// sampling of moments: evaluate each quadratic over the whole interval.
function steelAt(parts,x,left,host,incoming,fixed){
 let inner=0,outer=0,lapped=0;
 const active=[];
 for(const b of parts){
  if(b.start<=x&&x<b.finish){
   lapped+=b.count;active.push(b.index);
  }else if((x<b.start)===left)outer+=b.count;
  else inner+=b.count;
 }
 const shared=lapped*Math.min(host,incoming);
 const provided=outer*host+inner*incoming+shared+fixed;
 return {inner,outer,lapped,active,provided,pct:100*shared/provided};
}

function segments(parts,left,host,incoming,fixed){
 const edges=[...new Set(parts.flatMap(p=>[p.start,p.finish]))].sort((a,b)=>a-b);
 const list=[];
 for(let i=1;i<edges.length;i++){
  const lo=edges[i-1],hi=edges[i];
  if(hi-lo<=eps)continue;
  const steel=steelAt(parts,(lo+hi)/2,left,host,incoming,fixed);
  if(steel.lapped)list.push({...steel,lo,hi});
 }
 return list;
}

function sectionDemand(m,origin,zone,segment){
 const {lo,hi,provided}=segment,{i,s,top,tc,g}=m;
 const a=lo-origin,b=hi-origin;
 let moment=0,control=null;
 for(const {c} of m.rows){
  const vertex=c.ends[i].VL/c.loads[i].w;
  for(const x of vertex>a&&vertex<b?[a,vertex,b]:[a,b]){
   const r=atSection(c,i,x),value=top?-r.M:r.M;
   if(value>moment){moment=value;control=r;}
  }
 }
 const disc=zone.d**2-2*moment*1e5/(.9*.85*tc.fc*s.b/10);
 if(disc<=0)return {...segment,moment,control,need:0,ratio:0,calc:0,block:0,invalid:true};
 const flex=bendingDemand({Mu:moment,fy,fc:tc.fc},s.b/10,zone.d);
 const need=flex.as+g.reserve;
 return {...segment,moment,control,need,calc:flex.calc,block:flex.a,ratio:provided/need};
}

// Class A is tried first. For the required-length test, keep the actual
// start and extend a short trial to the required length. Promotions to B
// only enlarge these intervals. Stop when no other batch is affected.
export function gradeBatches(batches,host,inc,left,zone,lengths,issues,coupled=0){
 const {m,origin}=host;
 const fixed=coupled*Math.min(m.dev.bar.one,inc.bar.one);
 const args=[left,m.dev.bar.one,inc.bar.one,fixed];
 const actual=segments(batches,...args).map(s=>sectionDemand(m,origin,zone,s));
 for(const b of batches){
  const sections=actual.filter(s=>s.active.includes(b.index));
  b.sections=sections;
  b.critical=sections.reduce((a,q)=>q.ratio<a.ratio-eps?q:a);
  b.pct=Math.max(...sections.map(s=>s.pct));
  b.grade=!b.integrity&&b.critical.ratio>=2-eps&&b.pct<=50+eps?'甲':'乙';
  const prev=batches[b.index-1];
  if(prev){
   b.offset=(b.start-prev.start)*1000;
   b.gap=b.offset-prev.length;
  }
 }
 let changed;
 do{
  changed=false;
  const extended=batches.map(b=>{
   b.required=b.grade==='甲'?lengths.classA:lengths.required;
   return {...b,finish:b.start+Math.max(b.required,b.length)/1000};
  });
  const trial=segments(extended,...args);
  for(const b of batches){
   b.window=Math.max(...trial.filter(s=>s.active.includes(b.index)).map(s=>s.pct));
   if(b.grade==='甲'&&b.window>50+eps){b.grade='乙';changed=true;}
  }
 }while(changed);
 for(const b of batches){
  const tag='第 '+(b.index+1)+' 批';
  b.ok=b.length+eps>=b.required;
  if(!b.ok)issues.push(tag+b.grade+'級搭接長度不足');
  if(b.critical.invalid||b.critical.ratio<1-eps)issues.push(tag+' 區段有效實配量不足或彎曲無解，須重配');
 }
 return {batches,fixed,sections:actual,hostArea:args[1],incomingArea:args[2]};
}
