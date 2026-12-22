import {bars} from '../rebar.js?v=0.55.2';
import {cutList} from './beam-stock.js?v=0.55.2';

// All prices are hypothetical integer NT dollars. Lengths are integer mm.
// Inventory is one optional remnant of each listed diameter, reset per bid.
export const rates={
 kerf:3,thread:12,threshold:2000,transfer:12,
 saw:12,tap:48,lap:45,bend:22,anchor:125,P:240,Q:330,R:450
};
export const initialQuote=()=>({
 ...rates,offers:[{length:11000,price:24},{length:12000,price:23},{length:14000,price:25}],
 inventory:{19:6400,25:4800,29:7400,32:5200}
});

export function validateQuote(q){
 const int=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
 for(const k of Object.keys(rates))if(!int(q[k],0,100000))throw Error('單價及加工耗長請填非負整數。');
 if(q.kerf>20||q.thread>100||q.threshold<1||q.threshold>15000)throw Error('鋸縫 0 至 20、車牙 0 至 100、回庫門檻 1 至 15000 mm。');
 for(const v of q.offers)if(!int(v.length,9000,15000)||!int(v.price,1,500)||q.transfer>v.price)
  throw Error('定尺限 9 至 15 m，鋼筋每公斤 1 至 500 元，庫料單價不得高於新料。');
 for(const v of Object.values(q.inventory))if(!int(v,0,15000)||v>0&&v<q.threshold)
  throw Error('期初餘料限回庫門檻至 15000 mm。無庫存請填 0。');
}

// A factory end can finish the last piece with no separating cut. A
// positive tail needs a full kerf, even when it is too short to return.
export function cutPattern(cap,blank,n,kerf){
 const left=cap-blank-(n-1)*kerf;
 if(left<0||left>0&&left<kerf)return null;
 return left===0?{cuts:n-1,rest:0}:{cuts:n,rest:left-kerf};
}

const weight=(size,mm)=>bars(1,size).one*.000785*mm;
const eps=1e-7;
function better(x,y){
 if(!y||Math.abs(x.cost-y.cost)>eps)return !y||x.cost<y.cost;
 if(x.waste!==y.waste)return x.waste<y.waste;
 if(x.buy!==y.buy)return x.buy<y.buy;
 if(x.draw!==y.draw)return x.draw<y.draw;
 return x.cuts<y.cuts;
}

// Minimise net cost rather than bar count. A shorter last cut may allow
// a reusable tail; a non-maximal pattern can therefore be economical.
export function cheapestGroup(list,q,offer){
 const size=list[0].size,old=q.inventory[size]??0;
 const unit=weight(size,1),memo=new Map();
 const blank=list.map(p=>p.blank).sort((a,b)=>b-a);
 const zero={cost:0,waste:0,buy:0,draw:0,cuts:0};
 function solve(left,available){
  if(!left.length)return zero;
  const key=Number(available)+'/'+left.join();
  if(memo.has(key))return memo.get(key);
  let best=null;
  for(const use of available?[true,false]:[false]){
   const cap=use?old:offer.length;
   if(left[0]>cap)continue;
   // Every partition has one bin containing the longest remaining item.
   function visit(taken,sum,rest,start){
    const fit=cutPattern(cap,sum,taken.length,q.kerf);
    if(!fit)return;
    const tail=solve(rest,available&&!use);
    if(tail){
     const returned=fit.rest>=q.threshold?fit.rest:0;
     const cost=unit*(cap*(use?q.transfer:offer.price)-returned*q.transfer)+fit.cuts*q.saw;
     const x={cost:cost+tail.cost,buy:Number(!use)+tail.buy,draw:Number(use)+tail.draw,cuts:fit.cuts+tail.cuts,
      waste:cap-sum-returned+tail.waste};
     if(better(x,best))best={...x,bin:{size,use,cap,taken,...fit,returned},tail};
    }
    for(let i=start;i<rest.length;i++){
     if(rest[i]>fit.rest||i>start&&rest[i]===rest[i-1])continue;
     visit([...taken,rest[i]],sum+rest[i],rest.slice(0,i).concat(rest.slice(i+1)),i);
    }
   }
   visit([left[0]],left[0],left.slice(1),0);
  }
  memo.set(key,best);
  return best;
 }
 const best=solve(blank,old>0);
 if(!best)return null;
 const bins=[],items=[...list];
 for(let n=best;n.bin;n=n.tail){
  const b=n.bin;
  bins.push({...b,items:b.taken.map(mm=>items.splice(items.findIndex(p=>p.blank===mm),1)[0])});
 }
 return bins;
}

export function blanks(result,q){
 const parts=cutList(result);
 const counts={P:0,Q:0,R:0,lap:0,anchor:0,bend:0,tap:0};
 for(const p of parts){
  p.threads=0;
  for(const e of [p.a,p.b]){
   if(e.sleeve){p.threads++;counts.tap++;if(e===p.b)counts[e.sleeve]++;}
   if(e.lap&&e===p.b)counts.lap++;
   if(e.anchor&&e.anchor!=='straight')counts.anchor++;
   if(e.hook)counts.bend++;
   if(e.offset)counts.bend+=2;
  }
  p.blank=p.mm+p.threads*q.thread;
 }
 return {parts,counts};
}

export function priceOption(result,q,offer){
 const {parts,counts}=blanks(result,q),bins=[];
 const sizes=[...new Set(parts.map(p=>p.size))].sort((a,b)=>a-b);
 for(const size of sizes){
  const group=cheapestGroup(parts.filter(p=>p.size===size),q,offer);
  if(!group)return {ok:false,size,parts,counts,offer};
  bins.push(...group);
 }
 const t={buy:0,draw:0,saw:0,newKg:0,oldKg:0,netKg:0,returnKg:0,scrapKg:0,sawKg:0,threadKg:0};
 for(const b of bins){
  if(b.use){t.draw++;t.oldKg+=weight(b.size,b.cap);}
  else{t.buy++;t.newKg+=weight(b.size,b.cap);}
  t.saw+=b.cuts;
  t.sawKg+=weight(b.size,b.cuts*q.kerf);
  t.returnKg+=weight(b.size,b.returned);
  t.scrapKg+=weight(b.size,b.rest-b.returned);
 }
 for(const p of parts){
  t.netKg+=weight(p.size,p.mm);
  t.threadKg+=weight(p.size,p.blank-p.mm);
 }
 const input=t.newKg+t.oldKg;
 t.wasteKg=t.sawKg+t.threadKg+t.scrapKg;
 t.loss=t.wasteKg/input*100;
 t.steel=t.newKg*offer.price+t.oldKg*q.transfer;
 t.credit=t.returnKg*q.transfer;
 t.sleeves=counts.P*q.P+counts.Q*q.Q+counts.R*q.R;
 t.anchors=counts.anchor*q.anchor;
 t.work=t.saw*q.saw+counts.tap*q.tap+counts.lap*q.lap+counts.bend*q.bend;
 t.hardware=t.sleeves+t.anchors;
 t.total=t.steel-t.credit+t.hardware+t.work;
 return {ok:true,parts,counts,offer,bins,t};
}

export function compare(options,q){
 validateQuote(q);
 const rows=options.flatMap((o,i)=>q.offers.map((offer,k)=>({
  ...priceOption(o.result,q,offer),label:String.fromCharCode(65+i)+(k+1),i
 })));
 const ranked=rows.filter(v=>v.ok).sort((a,b)=>a.t.total-b.t.total);
 const winners=ranked.filter(v=>Math.abs(v.t.total-ranked[0].t.total)<eps);
 const gap=ranked.length<2?null:ranked[1].t.total-ranked[0].t.total;
 return {rows,winners,gap};
}
