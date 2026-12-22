import {bars} from '../rebar.js?v=0.58.0';
import {name,spanName} from './continuous.js?v=0.58.0';

// The stock list follows physical steel. A successful force transfer alone
// never makes two lapped or mechanically joined bars a single cut.
export function crank(width,rise,db){
 const radius=(db<=25.4?3.5:4.5)*db;
 const tangent=Math.sqrt(width*width+rise*rise-4*radius*rise);
 const angle=Math.atan2(rise-2*radius,width)+Math.atan2(2*radius,tangent);
 const extra=tangent+2*radius*angle-width;
 if(!Number.isFinite(extra)||tangent<0||angle< -1e-9)throw Error('柱內折線無法展開，請調整續接。');
 return {width,rise,radius,tangent,angle,extra};
}

function terminal(face,dir,anchor,db,label){
 const {mode,available,bend,tail}=anchor;
 const x=face+(dir?1:-1)*available;
 if(mode!=='hook')return {x,anchor:mode,label:label+mode,face,available,extra:0};
 const radius=(bend+db)/2;
 const trim=radius+db/2,arc=Math.PI/2*radius;
 return {x,label:label+'彎鉤',face,available,extra:arc+tail-trim,hook:{radius,trim,arc,tail}};
}

function endpoint(group,i,dir,slot){
 const {rows,joints,ends}=group,{m,origin,grid}=rows[i];
 const face=(origin+(dir?m.right:m.left))*1000;
 const j=i+dir,tag=name(j),db=m.dev.db;
 if(!j||j===rows.length)return terminal(face,dir,ends[dir],db,tag);
 const v=joints[j-1];
 if(v.anchors)return terminal(face,dir,v.anchors[1-dir],db,tag+'分側');
 const k=grid.slots.indexOf(slot);
 if(v.mode==='through')return {join:j+'-'+k};
 const p=v.mix?v.mix.items[k]:v.batches?v.batches.find(b=>b.slots.includes(k+1)):v;
 const sleeve=p.kind&&p.kind!=='lap';
 const x=(sleeve?p.x:dir?p.finish:p.start)*1000;
 // Only the incoming bar changes alignment in the column.
 const offset=v.i!==i&&v.distances[k]>1e-8?crank(v.width,v.distances[k],db):null;
 return {x,sleeve:sleeve?p.kind:null,lap:!sleeve,label:tag+(sleeve?p.kind+'筒心':dir?'搭接右界':'搭接左界'),offset,extra:offset?.extra??0};
}

export function cutList(result){
 if(!result.ok)throw Error('請先修正整梁傳力、配筋及錨定，再安排裁料。');
 const pieces=[];
 function finish(size,route,a,b){
  const raw=b.x-a.x+a.extra+b.extra;
  if(!(b.x>a.x&&Number.isFinite(raw)))throw Error('裁切起訖異常，請檢查截點及接頭順序。');
  const mm=Math.ceil(raw-1e-7);
  pieces.push({id:'L'+(pieces.length+1),size,route,a,b,raw,mm});
 }
 for(const g of result.groups){
  const open=new Map(),top=g.face==='top';
  g.rows.forEach(({m,points,origin},i)=>{
   const cut=k=>({x:(origin+points[k])*1000,label:spanName(i)+'截點'+(k+1),extra:0});
   for(let slot=0;slot<m.dev.count;slot++){
    const stem=spanName(i)+(top?'頂':'底')+(slot+1);
    function segment(from,to,suffix=''){
     const a=from??endpoint(g,i,0,slot),b=to??endpoint(g,i,1,slot);
     const prior=a.join?open.get(a.join):null;
     if(a.join&&!prior)throw Error('直通筋位未成對');
     if(prior)open.delete(a.join);
     const start=prior?prior.start:a;
     const route=(prior?prior.route+'→':'')+stem+suffix;
     if(b.join)open.set(b.join,{route,start});
     else finish(m.dev.size,route,start,b);
    }
    if(m.rem.positions.includes(slot))segment();
    else if(top){segment(null,cut(0),'左');segment(cut(1),null,'右');}
    else segment(cut(0),cut(1),'中');
   }
  });
  if(open.size)throw Error('直通鋼筋未收尾');
 }
 const rows=result.groups[0].rows;
 rows.forEach(({m,origin},i)=>{
  const {s,tc}=m;
  const end=dir=>{
   const j=i+dir,inside=j>0&&j<rows.length;
   const face=1000*(origin+(dir?m.right:m.left));
   return terminal(face,dir,{mode:'側錨',available:inside?tc.supports[j]/2-30:tc.supports[j]-40},0,name(j));
  };
  for(const side of ['左','右'])for(let k=1;k<=s.sides;k++)
   finish(s.sideSize,spanName(i)+side+'側'+k,end(0),end(1));
 });
 return pieces;
}

// Exact one-dimensional bin packing. Try every distinct residual capacity
// for the next longest piece. Identical residuals are interchangeable.
function packingBound(queue,stock){
 const basic=Math.max(Math.ceil(queue.reduce((s,p)=>s+p.mm,0)/stock),queue.filter(p=>2*p.mm>stock).length);
 let lower=basic,proof;
 // Ignore pieces shorter than t. Each item longer than stock-t occupies
 // a bar alone among the retained items. Bound the rest by cardinality.
 for(const t of new Set(queue.map(p=>p.mm))){
  if(t*2>stock)continue;
  const alone=queue.filter(p=>p.mm>stock-t).length;
  const rest=queue.filter(p=>p.mm>=t).length-alone;
  const per=Math.floor(stock/t),needed=alone+Math.ceil(rest/per);
  if(needed>lower){lower=needed;proof={t,alone,rest,per};}
 }
 return {lower,proof};
}

export function pack(pieces,stock){
 const queue=[...pieces].sort((a,b)=>b.mm-a.mm);
 if(queue.some(p=>p.mm>stock))throw Error('單支超長，不可拼料。');
 const bins=[];
 const bin=()=>({items:[],rest:stock});
 function put(b,p){b.items.push(p);b.rest-=p.mm;}
 for(const p of queue){
  let b=bins.find(v=>v.rest>=p.mm);
  if(!b){b=bin();bins.push(b);}
  put(b,p);
 }
 const {lower,proof}=packingBound(queue,stock);
 for(let n=lower;n<bins.length;n++){
  const trial=Array.from({length:n},bin),seen=new Set();
  function fit(i){
   if(i===queue.length)return true;
   const key=i+'|'+trial.map(v=>v.rest).sort((a,b)=>a-b).join(',');
   if(seen.has(key))return false;
   seen.add(key);
   const p=queue[i],used=new Set();
   for(const b of trial){
    if(b.rest<p.mm||used.has(b.rest))continue;
    used.add(b.rest);put(b,p);
    if(fit(i+1))return true;
    b.rest+=p.mm;b.items.pop();
    if(b.rest===stock)break;
   }
   return false;
  }
  if(fit(0))return {bins:trial,lower,proof};
 }
 return {bins,lower,proof};
}

export function totals(groups,stock){
 let count=0,net=0,boughtMass=0,netMass=0;
 for(const g of groups){
  count+=g.bins.length;net+=g.net;
  const kgPerMm=bars(1,g.size).one*.000785;
  boughtMass+=g.bins.length*stock*kgPerMm;
  netMass+=g.net*kgPerMm;
 }
 const bought=count*stock;
 return {count,net,bought,loss:100*(bought-net)/bought,boughtMass,netMass,massLoss:100*(boughtMass-netMass)/boughtMass};
}

export function stockPlan(result,stock=12000){
 if(!Number.isSafeInteger(stock)||stock<6000||stock>15000)throw Error('定尺請填 6 至 15 m，最小單位 1 mm。');
 const pieces=cutList(result);
 const over=pieces.filter(p=>p.mm>stock);
 if(over.length)return {stock,pieces,over};
 const sizes=[...new Set(pieces.map(p=>p.size))].sort((a,b)=>a-b);
 const groups=sizes.map(size=>{
  const list=pieces.filter(p=>p.size===size);
  const net=list.reduce((sum,p)=>sum+p.mm,0);
  const {bins,lower,proof}=pack(list,stock);
  const rest=stock*bins.length-net;
  return {size,list,net,bins,lower,proof,rest,loss:100*rest/(stock*bins.length)};
 });
 return {stock,pieces,over,groups,all:totals(groups,stock)};
}

// One input for every physical piece. Identifiers are local to a diameter.
export function checkLayout(plan,assign){
 const groups=plan.groups.map(g=>{
  const byId=new Map();
  for(const p of g.list){
   const id=Number(assign[p.id]);
   if(!Number.isSafeInteger(id)||id<1)throw Error(p.id+' 請指定正整數原材編號。');
   if(!byId.has(id))byId.set(id,{id,items:[],rest:plan.stock});
   const b=byId.get(id);
   b.items.push(p);b.rest-=p.mm;
   if(b.rest<0)throw Error('D'+p.size+' 第 '+id+' 支原材超長，請調整 '+b.items.map(v=>v.id).join('、')+' 的分配。');
  }
  return {...g,bins:[...byId.values()].sort((a,b)=>a.id-b.id)};
 });
 const all=totals(groups,plan.stock);
 return {groups,all,best:all.count===plan.all.count};
}
