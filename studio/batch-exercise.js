import {fmt as f} from './continuous.js?v=0.47.0';
import {detailPlans} from './bar-practice.js?v=0.47.0';

export const batchRules=[
 '表 25.5.2.1 的甲級須同時滿足兩條件。整個搭接段 As實/As需 均至少為 2，且所需搭接長度內最高搭接面積比不超過 50%。其餘用乙級。實配量低於需求時仍須改配，延長為乙級不能補足缺筋。',
 '由 A 軸向右量 X，以 X 小者為第一批。終點 E＝X＋L/1000（m），相鄰起點錯開量 Δ＝1000(X後−X前)（mm），淨距 g＝Δ−L前。g＜0 表示重疊，須合併計入比例。起訖恰相接按不重疊處理。',
 '在所有起點、終點分段。同面柱邊筋由左至右輪流分給各批，已滿的批次跳過。每對只計一次。未接段用來筋或原筋面積，搭接中取兩者小值 Ab*。As實＝n原 Ab原＋n來 Ab來＋n搭 Ab*。同斷面比例＝100 n搭 Ab*/As實。異徑時不能直接用支數比。',
 '每段逐組查兩端及段內 V＝0 的 M。負筋取 max(0,−M)，正筋取 max(0,M)。沿用傳力區保守 d 與固定抗扭預留 F。拉力控制下由 M×10⁵＝0.9×0.85 f′c bw a(d−a/2) 反解較小根。a＝d−√(d²−2M×10⁵/(0.9×0.85 f′c bw))。As需＝F＋max(0.85 f′c bw a/fy, As,min)。按各批全區最小 As實/As需 分級，同一批比例最高與需筋控制處可能不同。',
 '題設保守檢查所需長度範圍。先依實段判斷，再固定各批左端，用實長及暫定所需長的較大者重排區間。重算每一批範圍內各斷面最高比例，超過 50% 的甲級改乙級，反覆至無變動。不得以不足長度製造錯開。此延伸只用於比例檢核，無法替代實際配筋。',
 '常重、無塗層、fy＝4200 kgf/cm²，ψg＝1。受拉同徑 ℓst＝max(300,α L₀)，異徑取 max(300,大號 L₀,α 小號 L₀) mm，甲級 α＝1，乙級 α＝1.3。實長、淨跨、截點及整支梁傳力另核。'
];

// Worked designs share the existing section sizes and matrix solutions.
// They change the steel layout only. They are not used to score trials.
export function batchPlans(tc){
 const plans=detailPlans(tc);
 if(tc.id==='rc-cont-3')for(const p of plans.slice(0,2))p.topSize=32;
 if(tc.id==='rc-cont-4')for(const p of plans)p.top=5;
 if(tc.id==='rc-cont-5')for(const p of plans.slice(0,2))p.top=5;
 return plans;
}
export function staggerExample(tc,input){
 const left=(...list)=>({mode:'batchLeft',batches:list.map(([count,start,length])=>({count,start,length}))});
 const right=(...list)=>({...left(...list),mode:'batchRight'});
 const {top,bottom}=input;
 switch(tc.id){
  case 'rc-cont-1':
   bottom.cuts=bottom.cuts.map(()=>({cut:0,points:[]}));
   bottom.links[0]=right([2,6.45,2400],[2,8.9,2500]);
   break;
  case 'rc-cont-2':
   top.links[0]=right([1,5.15,2800],[2,6.25,2950],[2,8.45,2800]);
   break;
  case 'rc-cont-3':
   top.ends[0]='M2';
   top.links[0]=right([2,5.85,2750],[2,8.8,2800]);
   break;
  case 'rc-cont-4':
   top.cuts[1]={cut:0,points:[]};
   top.links[0]=left([2,.45,2300],[3,2.95,2900]);
   bottom.links[1]=left([2,6.95,1950],[2,9.1,1950]);
   break;
  case 'rc-cont-5':
   top.links[0]=left([1,.45,2600],[1,.85,2550],[3,3.5,3150]);
   bottom.links[0]=right([2,7.62,2400],[2,10.03,2400]);
   break;
 }
 return input;
}

export function batchFields(v,id){
 const sections=v.sections.flatMap((s,k)=>{
  const part=id+'s'+k,title=v.label+' 第 '+(k+1)+' 段';
  const item=(key,label,unit,value)=>({id:part+key,part,title,label:title+' '+label,unit,value,absoluteTolerance:.000500001});
  return [item('moment','本向最大彎矩需求','tf·m',s.moment),
   item('provided','As實','cm²',s.provided),item('need','As需','cm²',s.need),
   item('pct','同一斷面搭接比','%',s.pct)];
 });
 const batches=v.batches.flatMap(b=>{
  const part=id+'p'+b.index,title=v.label+' 第 '+(b.index+1)+' 批';
  const item=(key,label,unit,value)=>({id:part+key,part,title,label:title+' '+label,unit,value,absoluteTolerance:.000500001});
  return [
   item('finish','搭接終點 X','m',b.finish),
   ...(b.index?[b.byOffset?item('position','起點 X','m',b.start):item('offset','與前批起點錯開量','mm',b.offset),item('gap','與前批有號淨距','mm',b.gap)]:[]),
   item('ratio','最小 As實/As需','',b.critical.ratio),
   ...(b.sections.length>1?[item('pct','實段最高同斷面搭接比','%',b.pct)]:[]),
   item('window','所需長度範圍最高搭接比','%',b.window),
   {id:part+'grade',part,title,label:title+' 最低必要搭接級別',integer:true,choices:['甲級','乙級'],value:b.grade==='甲'?1:2},
   item('required','最少搭接長度','mm',b.required),
   {id:part+'ok',part,title,label:title+' 實配長度是否足夠',integer:true,choices:['足夠','不足'],value:b.ok?1:2}
  ];
 });
 return [...sections,...batches];
}

export function batchSteps(v,m){
 const {batches,zone:z}=v,smaller=Math.min(v.hostArea,v.incomingArea);
 const list=[`${v.label}　受接排每支 ${v.hostArea}、來筋每支 ${v.incomingArea} cm²。重疊部分一對只取 ${smaller} cm²。實段在各批起訖點切開，按梁寬由左至右編列柱邊筋。`];
 for(const b of batches){
  const prev=batches[b.index-1];
  list.push(`第 ${b.index+1} 批　${b.count} 支（第 ${b.slots.join('、')} 號筋位），X＝${f(b.start)} m，長 ${f(b.length)} mm，終點＝${f(b.start)}＋${f(b.length)}/1000＝${f(b.finish)} m。`+
   (prev?`起點錯開 1000×(${f(b.start)}−${f(prev.start)})＝${f(b.offset)} mm，淨距＝${f(b.offset)}−${f(prev.length)}＝${f(b.gap)} mm。`:''));
 }
 list.push(`受接跨 bw＝${m.s.b/10} cm，折減後 d＝${f(z.d)} cm。As,min＝max(0.8√${m.tc.fc},14) bw d/4200＝${f(z.minimum)} cm²。固定抗扭份額 F＝${f(m.g.reserve)} cm²。將整批覆蓋的各段分開求比。`);
 for(const [k,s] of v.sections.entries()){
  const {control:p}=s;
  list.push(`第 ${k+1} 段 X＝${f(s.lo)}～${f(s.hi)} m，第 ${s.active.map(k=>k+1).join('、')} 批搭接。As實＝${s.outer}×${v.hostArea}＋${s.inner}×${v.incomingArea}＋${s.lapped}×${smaller}${v.fixed?'＋機續 '+f(v.fixed):''}＝${f(s.provided)} cm²。該段比例＝100×${s.lapped}×${smaller}/${f(s.provided)}＝${f(s.pct)}%。`);
  list.push((p?`逐組查左右端、段內 V＝0 處，以 ${p.code} 局部 x＝${f(p.x)} m 控制，M＝${f(p.M)} tf·m。`:'各組均無本向彎矩，按最小量與抗扭預留。')+
   (s.invalid?'彎曲根式無可用解，需量及比值依題意記 0，須重配。':
    `a＝${f(z.d)}−√(${f(z.d)}²−2×${f(s.moment)}×10⁵/(0.9×0.85×${m.tc.fc}×${m.s.b/10}))＝${f(s.block)} cm。0.85 f′c bw a/fy 得 ${f(s.calc)} cm²。As需＝max(${f(s.calc)},${f(z.minimum)})＋${f(m.g.reserve)}＝${f(s.need)} cm²。比值＝${f(s.provided)}/${f(s.need)}＝${f(s.ratio)}。`));
 }
 list.push(`大號 L₀＝${f(v.ld)}、小號 L₀＝${f(v.st/1.3)} mm。甲級取 ${f(v.classA)} mm，乙級取 ${f(v.required)} mm。固定起點後以較長者檢查的終點 X（m）依序為 ${batches.map(b=>f(b.start+Math.max(b.required,b.length)/1000)).join('、')}。`);
 for(const b of batches){
  const s=b.critical,alpha=b.grade==='甲'?1:1.3;
  list.push(`第 ${b.index+1} 批　控制段 X＝${f(s.lo)}～${f(s.hi)} m，最小比 ${f(s.ratio)}${s.ratio>=2-1e-9?' ≥ ':' < '}2。實段最高 ${f(b.pct)}%，長度範圍最高 ${f(b.window)}%${b.window>50+1e-9?' > ':' ≤ '}50%。${b.integrity?'指定整體性筋依 §9.7.7.6，':''}採${b.grade}級，ℓst＝max(300,${f(v.ld)},${alpha}×${f(v.st/1.3)})＝${f(b.required)} mm，實配 ${f(b.length)} mm，長度${b.ok?'足夠':'不足'}。`);
 }
 return list;
}
