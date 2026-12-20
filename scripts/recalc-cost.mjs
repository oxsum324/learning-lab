// Independent check using pre-enumerated cutting patterns and a demand
// vector of distinct blank lengths. No imports from the learning app.
import {nominal} from './recalc-bars.mjs';
import {independentStock} from './recalc-stock.mjs';

function less(a,b){
 if(!b)return true;
 for(const k of ['cost','loss','buy','draw','cuts']){
  if(a[k]!==b[k])return a[k]<b[k];
 }
 return false;
}

export function optimalPatterns(d,lengths,q,offer){
 const types=[...new Set(lengths)].sort((a,b)=>a-b);
 const demand=types.map(x=>lengths.filter(y=>x===y).length);
 const patterns=types.map(()=>[]);
 const weight=Math.round(100*nominal[d][1])*785; // kg × 10^10 per mm
 for(const draw of [0,1]){
  const length=draw?q.inventory[d]:offer.length;
  if(!length)continue;
  function enumerate(start,space,taken){
   for(let i=start;i<types.length;i++){
    if(taken.filter(k=>k===i).length===demand[i])continue;
    const left=space-types[i];
    if(left<0)break;
    if(left>0&&left<q.kerf)continue;
    const cuts=taken.length+Number(left>0);
    const rem=left===0?0:left-q.kerf;
    const ret=rem>=q.threshold?rem:0;
    const loss=rem-ret+cuts*q.kerf;
    const cost=(length*(draw?q.transfer:offer.price)-ret*q.transfer)*weight+cuts*q.saw*1e10;
    const indices=[...taken,i];
    patterns[i].push({draw,indices,loss,cost,cuts,ret});
    if(rem>=types[i])enumerate(i,rem,indices);
   }
  }
  enumerate(0,length,[]);
 }
 const memo=new Map(),empty={cost:0,loss:0,buy:0,draw:0,cuts:0,ret:0};
 function fill(used){
  const i=demand.findLastIndex(v=>v>0);
  if(i<0)return empty;
  const key=demand.join(',')+'|'+used;
  if(memo.has(key))return memo.get(key);
  let best=null;
  for(const p of patterns[i]){
   if(used&&p.draw)continue;
   for(const j of p.indices)demand[j]--;
   const next=demand.some(n=>n<0)?null:fill(used+p.draw);
   for(const j of p.indices)demand[j]++;
   if(next){
    const v={cost:p.cost+next.cost,loss:p.loss+next.loss,buy:1-p.draw+next.buy,
     draw:p.draw+next.draw,cuts:p.cuts+next.cuts,ret:p.ret+next.ret};
    if(less(v,best))best=v;
   }
  }
  memo.set(key,best);
  return best;
 }
 return fill(0);
}

export function independentPrice(tc,plans,input,q,offer){
 const {items,counts:c}=independentStock(tc,plans,input,null);
 const v={buy:0,draw:0,saw:0,newKg:0,oldKg:0,netKg:0,returnKg:0,scrapKg:0,sawKg:0,threadKg:0};
 for(const p of items)p.blank=p.mm+p.threads*q.thread;
 for(const d of new Set(items.map(p=>p.size))){
  const group=items.filter(p=>p.size===d),mm=nominal[d][1]*7.85e-6;
  const out=optimalPatterns(d,group.map(p=>p.blank),q,offer);
  if(!out)return {ok:false,items,counts:c};
  v.buy+=out.buy;v.draw+=out.draw;v.saw+=out.cuts;
  v.newKg+=mm*offer.length*out.buy;
  v.oldKg+=mm*(q.inventory[d]??0)*out.draw;
  v.netKg+=mm*group.reduce((s,p)=>s+p.mm,0);
  v.returnKg+=mm*out.ret;
  v.scrapKg+=mm*(out.loss-q.kerf*out.cuts);
  v.sawKg+=mm*q.kerf*out.cuts;
  v.threadKg+=mm*q.thread*group.reduce((s,p)=>s+p.threads,0);
 }
 const supply=v.newKg+v.oldKg;
 v.wasteKg=supply-v.returnKg-v.netKg;
 v.loss=v.wasteKg*100/supply;
 v.steel=v.newKg*offer.price+v.oldKg*q.transfer;
 v.credit=q.transfer*v.returnKg;
 v.sleeves=c.P*q.P+c.Q*q.Q+c.R*q.R;
 v.anchors=c.anchor*q.anchor;
 v.hardware=v.sleeves+v.anchors;
 v.work=c.bend*q.bend+c.lap*q.lap+2*(c.P+c.Q+c.R)*q.tap+v.saw*q.saw;
 v.total=v.newKg*offer.price+(v.oldKg-v.returnKg)*q.transfer+v.anchors+v.sleeves+v.work;
 return {ok:true,t:v,items,counts:c};
}
