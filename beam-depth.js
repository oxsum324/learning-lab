import {bars} from './rebar.js?v=0.55.3';

export const depthRule='有效深度 d 從受壓最外緣量至受拉鋼筋面積形心。從受拉面量，首排中心 y₁＝淨保護層＋箍筋標稱直徑＋主筋標稱直徑/2。相鄰排中心距＝兩排各半徑之和＋排間淨距。d＝h−Σ(Aᵢ yᵢ)/ΣAᵢ。';
const show=x=>Number(x.toFixed(6));
// All lengths in mm. Rows run from the tension face inward. Equal-area
// layers in an inverse design have weights only, never an implied bar count.
export function beamSection(h,cover,tieSize,rows,gap=0,face='底'){
 const tie=bars(1,tieSize).diameter;
 let edge=cover+tie;
 const layers=rows.map(([n,size])=>{
  const r=bars(n,size),y=show(edge+r.diameter/2);
  edge+=r.diameter+gap;
  return {...r,y};
 });
 if(!layers.length||!(cover>0&&h>edge-gap)||(layers.length>1&&!(gap>=25)))throw Error('梁斷面或鋼筋排距錯誤');
 const first=layers[0],same=layers.every(r=>r.size===first.size);
 const weights=layers.map(r=>same?r.count:r.cm2),sum=weights.reduce((a,b)=>a+b,0);
 const y=layers.reduce((a,r,i)=>a+r.y*weights[i],0)/sum;
 const d=h-y,inner=show(h-layers.at(-1).y);
 const lines=['從梁'+face+'受拉面量到首排中心。保護層只到箍筋外緣，須再加箍筋全徑和主筋半徑。D'+tieSize+'、D'+first.size+' 查標稱直徑，y₁＝'+cover+'＋'+tie+'＋'+first.diameter+'/2＝'+first.y+' mm。'];
 for(let i=1;i<layers.length;i++){
  const r=layers[i],prev=layers[i-1];
  lines.push('第'+(i+1)+'排 D'+r.size+' 中心距受拉面 '+prev.y+'＋'+prev.diameter+'/2＋'+gap+'＋'+r.diameter+'/2＝'+r.y+' mm。');
 }
 if(layers.length>1)lines.push((same?'同徑時面積比等於支數比。':'異徑須以每排鋼筋面積（cm²）加權。')+'形心 ȳ＝Σ(Aᵢ yᵢ)/ΣAᵢ＝('+layers.map((r,i)=>weights[i]+'×'+r.y).join('＋')+')/'+show(sum)+' ≈ '+show(y)+' mm。');
 lines.push('從受壓緣量至拉筋形心，d＝h−'+(layers.length>1?'ȳ':'y₁')+'＝'+h+'−'+show(y)+' ≈ '+show(d)+' mm ≈ '+show(d/10)+' cm。後續用未捨入值。');
 const label='梁總深 h＝'+h+' mm，保護層至箍筋外緣 '+cover+' mm，箍筋 D'+tieSize;
 return {d,inner,layers,label,tieDiameter:tie,steps:lines,work:lines.join('')};
}

export function beamLayout(p){
 if(!p.mainSize)return null;
 const rows=p.outerCount?[p.outerCount,...(p.innerCount?[p.innerCount]:[])]:p.gap?[1,1]:[1];
 const g=beamSection(p.h,p.cover,p.tieSize,rows.map(n=>[n,p.mainSize]),p.gap);
 const arrangement=p.gap?'兩排，'+(p.outerCount?'由下往上 '+rows.join('、')+' 支':'各排等面積')+'，排間淨距 '+p.gap+' mm':'單排';
 const width=p.Av!=null?'梁寬 b＝'+p.b+' mm，':'';
 const mark=(p.Av!=null?p.outerCount+'-':'')+'D'+p.mainSize;
 const label=width+g.label+'，梁底受拉主筋 '+mark+' '+arrangement+'，先求 d';
 return {...g,label};
}
export function assignDepth(id,p,index,day){
 if(!['rc-flexure','rc-shear','tbeam'].includes(id))return;
 const web=id==='tbeam',shear=id==='rc-shear',inverse=day!=null&&index===3;
 const alt=day!=null&&index===1,practice=day==null;
 const tieSize=shear?(p.barSize??(day===18?13:10)):(alt||practice&&index%2?13:10);
 const h=practice?(web?[650,710,720,670][index]:[570,630,660,610][index]+(shear?(p.h??600)-600:0)):
  ({1:560,2:600,3:670,6:550,7:650,18:600,22:650,28:750})[day]+(alt?40:0);
 const mainSize=shear?25:p.barSize??(web?32:day===2?29:25);
 const count=shear?4:p.barCount;
 delete p.gap;delete p.innerCount;delete p.outerCount;
 if(shear)p.b=350;
 Object.assign(p,{h,cover:40,tieSize,mainSize});
 if(web){
  p.bw=day===28?350:300;
  p.gap=alt?35:30;
  if(!inverse)Object.assign(p,{outerCount:Math.ceil(count/2),innerCount:Math.floor(count/2)});
 }else if(!inverse||shear)p.outerCount=count;
 const g=beamLayout(p);
 p.d=g.d;
 return g;
}
