import {fy} from './bar-envelope.js?v=0.51.0';

// Fictional test data for D19–D32, not commercial component approvals.
// Strength and elongation are minima of all listed tests. For a reducer
// the tested assembly is specified and rated on the smaller bar area.
export const fu=5600;
export const specimens={
 P:{length:72,add:14,stress:5460,elong:3,slip:.21,repeat:.27},
 Q:{length:78,add:18,stress:5810,elong:6,slip:.18,delta:.24,s24:.77},
 R:{length:80,add:20,stress:6030,elong:10,slip:.16,delta:.23,s24:.81,s32:1.62},
 X:{length:74,add:16,stress:5970,elong:10,slip:.34,delta:.21,s24:.72,s32:1.48}
};
export const profiles={ordinary:'一般受彎梁',full:'一般梁 · 另指定發展 fu',special:'場鑄特殊抗彎矩構架梁',precast:'預鑄韌性接合特殊構架梁'};
export const projectRules={none:'僅規範與安裝空間',stagger:'另限同斷面半數、相鄰錯開 500 mm'};
export const types=['不合格','第一類（B）','第二類（A）','第三類（SA）'];
export const mixed=mode=>mode==='mixLeft'||mode==='mixRight';
const eps=1e-7;

// Table 26.6.5.2. Missing evidence of a lower class test is not a pass.
export function certified(p){
 if(!(p.stress>=1.25*fy&&p.slip<=.3))return 0;
 if(p.stress>=fu&&p.delta<=.3&&p.s24<=.9&&p.elong>=4){
  if(p.s32<=1.8&&p.elong>=9)return 3;
  if(p.s32==null||p.test24===true)return 2;
 }
 return p.elong>=2&&p.repeat<=.3?1:0;
}

function readLayout(choice,host,label){
 const {profile,rule,rods,critical}=choice;
 if(!Object.hasOwn(profiles,profile)||!Object.hasOwn(projectRules,rule))throw Error(label+' 請選構造情境及工地條件');
 if(!Array.isArray(rods)||rods.length!==host.grid.y.length)throw Error(label+' 請按受接跨柱邊支數逐支指定');
 const {m,origin}=host,lo=origin+m.left,hi=origin+m.right;
 const special=['special','precast'].includes(profile);
 if(special&&critical!=null&&!(Number.isFinite(critical)&&critical>lo&&critical<hi))
  throw Error(label+' 額外降伏臨界斷面須在受接淨跨內');
 return {profile,rule,special,critical:special?critical??null:null,lo,hi};
}

// Longitudinal ranges are full physical footprints in global coordinates.
// For a special frame, evaluate the closest sleeve edge, not just its centre.
function location(q,layout,s){
 const {lo,hi,critical,special,profile}=layout;
 const face=1000*Math.min(q.start-lo,hi-q.finish);
 const yieldDistance=critical==null?null:1000*Math.max(q.start-critical,critical-q.finish,0);
 const near=special&&Math.min(face,yieldDistance??face)<=2*s.h+eps;
 const minimum=near?3:profile==='full'?2:1;
 const permitted=face+eps>=(profile==='precast'?s.h/2:0);
 return {face,yieldDistance,near,minimum,permitted};
}

export function readMixed(host,source,choice,label,issues){
 const layout=readLayout(choice,host,label);
 const {m,grid}=host,{s,dev,g}=m,inc=source.m.dev;
 const db=Math.max(dev.db,inc.db),area=Math.min(dev.bar.one,inc.bar.one);
 const sleeves=[],batches=[],items=[];
 const spacingLimit=Math.min(100,dev.d/4);
 for(const [k,raw] of choice.rods.entries()){
  const {kind,x}=raw,slot=k+1,tag='筋位 '+slot+' ';
  if(!Number.isFinite(x)||Math.abs(x)>100)throw Error(label+tag+'請輸入全梁座標');
  const integrity=raw.integrity===true;
  if(integrity&&layout.profile==='precast')throw Error(label+' 整體性筋加問只適用場鑄梁');
  // §9.7.7.5 says "at or near". These centre bands are exercise data.
  const fraction=(x+(kind==='lap'?raw.length/2000:0)-layout.lo)/(layout.hi-layout.lo);
  const place=!integrity||(m.top?Math.abs(fraction-.5)<=1/6+1e-10:Math.min(fraction,1-fraction)<=.25+1e-10);
  if(integrity&&kind==='lap'&&!place)issues.push(tag+'續接中心未落在指定整體性筋區');
  if(kind==='lap'){
   const {length}=raw;
   if(!Number.isFinite(length)||length<.001)throw Error(label+tag+'實配長度須為正');
   const finish=x+length/1000;
   if(x<layout.lo-1e-9||finish>layout.hi+1e-9)throw Error(label+tag+'搭接須在受接淨跨內');
   const q={slot,kind,start:x,finish,length,integrity,place,fraction};
   Object.assign(q,location(q,layout,s));
   if(q.near)issues.push(tag+'搭接進入 2h 禁搭區');
   if(layout.special&&s.spacing>spacingLimit+eps)issues.push(tag+'搭接區閉合箍筋間距超限');
   let b=batches.find(b=>b.start===x&&b.length===length&&b.integrity===integrity);
   if(!b){b={count:0,slots:[],start:x,finish,length,integrity};batches.push(b);}
   b.slots.push(slot);b.count++;
   items.push(q);
   continue;
  }
  if(!Object.hasOwn(specimens,kind))throw Error(label+tag+'請選搭接或試驗報告');
  const p=specimens[kind],D=db+p.add,grade=certified(p);
  const q={slot,kind,x,D,grade,integrity,place,fraction,start:x-p.length/2000,finish:x+p.length/2000,length:p.length};
  Object.assign(q,location(q,layout,s));
  // End ties are s/2 from the left face, then every s. Include 2 mm
  // working clearance at both ends of the sleeve within a tie bay.
  const local=1000*(x-layout.lo);
  const pitch=s.spacing,station=Math.round(local/pitch)*pitch;
  const tieGap=pitch/2-Math.abs(local-station)-(g.tie.diameter+p.length)/2;
  const cover=Math.min(dev.edge,s.b/2-Math.abs(grid.y[k]))-D/2;
  const errors=[];
  if(!place)errors.push('續接中心未落在指定整體性筋區');
  if(!grade)errors.push('試驗證據未達允收標準');
  else if(grade<q.minimum)errors.push('此位置或指定強度要求較高類別');
  if(!q.permitted)errors.push('套筒超出可用範圍或預鑄端距不足');
  if(inc.db>dev.db+eps||Math.abs(inc.size-dev.size)>4)errors.push('題給試驗未涵蓋此轉徑方向或號差');
  if(tieGap<2-eps)errors.push('套筒端與箍筋淨空不足');
  if(cover<40-eps)errors.push('套筒外緣保護層不足');
  const required=Math.max(1.25*fy,q.minimum>1?fu:0)*area/1000;
  Object.assign(q,{tieGap,cover,required,rated:p.stress*area/1000,errors});
  errors.forEach(t=>issues.push(tag+t));
  sleeves.push(q);items.push(q);
 }
 batches.sort((a,b)=>a.start-b.start||a.length-b.length).forEach((b,i)=>b.index=i);

 // Each contacting pair counts once. The transverse check intentionally
 // uses the larger steel diameter, even before or beyond an overlap.
 const clearance=Math.max(25,db,80/3);
 const pairs=[];
 for(let k=1;k<items.length;k++){
  const a=items[k-1],b=items[k],pitch=grid.y[k]-grid.y[k-1];
  const both=a.kind!=='lap'&&b.kind!=='lap';
  const bare=v=>db+(v.kind==='lap'?Math.max(0,inc.db-dev.db):0);
  const gap=pitch-((a.D??bare(a))+(b.D??bare(b)))/2;
  const offset=both?1000*Math.abs(a.x-b.x):null;
  const separation=both?(a.length+b.length)/2+10:0;
  const relaxed=both?pitch-(Math.max(a.D,b.D)+db)/2:gap;
  const actual=both&&offset+eps>=separation?relaxed:gap;
  const need=both?Math.max(layout.rule==='stagger'?500:0,gap+eps<clearance?separation:0):0;
  if(actual+eps<clearance)issues.push('筋位 '+k+'、'+(k+1)+' 橫向淨距不足');
  if(both&&offset+eps<need)issues.push('筋位 '+k+'、'+(k+1)+' 套筒錯開不足');
  pairs.push({k,pitch,gap,actual,need,offset,separation});
 }
 const peak=Math.max(0,...sleeves.map(q=>sleeves.filter(r=>r.start<=q.start+1e-10&&r.finish>=q.start-1e-10).length));
 const pct=100*peak/items.length,total=100*sleeves.length/items.length;
 if(layout.rule==='stagger'&&pct>50+eps)issues.push('同斷面套筒比例超出本題工地上限');
 return {...layout,sleeves,batches,items,area,spacingLimit,clearance,pairs,pct,total,peak,
  start:Math.min(...items.map(v=>v.start)),finish:Math.max(...items.map(v=>v.finish))};
}
