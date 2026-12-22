import {spanName,fmt as f} from './continuous.js?v=0.53.0';
import {checkSpan,referencePlans} from './continuous-bank.js?v=0.53.0';
import {clearEnds} from './continuous-cuts.js?v=0.53.0';
import {inflections,barEnvelope,sides} from './bar-envelope.js?v=0.53.0';
import {checkDetail} from './bar-check.js?v=0.53.0';

export function detailPlans(tc){
 const plans=referencePlans(tc);
 if(tc.id==='rc-cont-2'){
  Object.assign(plans[0],{b:390,h:590,topSize:25,top:5,bottomSize:19,bottom:5});
  Object.assign(plans[1],{b:480,h:800});
 }
 if(['rc-cont-4','rc-cont-5'].includes(tc.id))plans[2].bottom=5;
 return plans;
}

// A possible straight-bar design, not the grading criterion.
// Positions in m from each span's left support axis. These are worked
// choices with clearance beyond the theoretical limit, not required answers.
const sampleCuts={
 'rc-cont-1':{B0:[.90,3.95],B1:[2.05,5.10]},
 'rc-cont-2':{B1:[2.10,5.90]},
 'rc-cont-3':{T0:[.90,3.10],B1:[1.50,5.45],B2:[2.20,4.80],T2:[2.00,4.90]},
 'rc-cont-4':{B0:[.75,4.90],T1:[.90,3.15],B2:[2.50,5.15]},
 'rc-cont-5':{B0:[1.25,5.00],T1:[1.95,4.70],B2:[2.25,5.25]}
};
export function exampleDetail(tc,beam,i,s,top){
 let model=barEnvelope(tc,beam,i,s,top,1);
 if(model.theory.every(x=>x==null))model=barEnvelope(tc,beam,i,s,top,0);
 const points=sampleCuts[tc.id][(top?'T':'B')+i]??[];
 return {model,points,result:checkDetail(model,points,checkSpan(tc,beam,i,s).ok)};
}
const num=(id,label,unit,value)=>({id,label,unit,value,absoluteTolerance:.000500001});
const judge=(id,label,ok)=>({id,label,integer:true,choices:['符合','不符合'],value:ok?1:2});

export const barRules=[
 '線彈性、EI 正且跨內不變，曲率與 M 同號。M(x)＝ML＋VLx−wx²/2。令 M＝P，Δ＝VL²＋2w(ML−P)，x＝(VL±√Δ)/w。求反曲點時 P＝0，只收淨跨內使 M 變號的根。重根與邊界均不計。',
 '截斷按整個彎矩包絡決定。正筋比較各組 M 與留筋 φMn，負筋比較 −M 與留筋 φMn。各組超過容量的區間取聯集，不能以任一組的反曲點直接代替理論截點。',
 '§25.4.2 直線受拉竹節鋼筋，常重、無塗層、無束筋，不折減超量配筋。Ktr 保守取零，cb 取筋心至最近混凝土面與原排中心間距一半之小值。ρ＝min(cb/db,2.5)，ℓd＝max(300 mm, fy ψt ψs db/(3.5√f′c ρ))。頂筋下澆置厚度逾 300 mm 時 ψt＝1.3，否則 1。D19 以下含 D19 取 ψs＝0.8，其餘 1。',
 '角筋、側筋及分攤扭力的縱筋全長保留，不截斷。全跨取固定抗扭份額。令 A*＝max|T|/(2φAo fy)，Al*＝max(A* ph,1.33√f′c Acp/fy−1.75bw ph/fy)。這是本題包住各切面需求的保守值。每面預留 F＝Al*(bo＋ho/(每側支數＋1))/ph。',
 '§9.7.3.3 實際截點越過理論不需點至少 max(d,12db)。§9.7.3.4 留筋自該理論點往截斷方向續伸至少 ℓd。另驗加筋由需用該筋的各組正彎矩峰值或負彎矩支承面至端部的伸展長度。',
 '§9.7.3.8 簡支及其他支承應分別有至少 1/3、1/4 正筋深入支承至少 150 mm。至少 1/3 支承負筋延伸超過反曲點 max(d,12db,淨跨/16)。無反曲點時不虛設截點。',
 '簡支軸線及反曲點另驗正筋 ℓd ≤ Mn/|Vu|＋ℓa。Mn 不乘 φ，本題保守只計連續筋扣抗扭後容量，不取束制增益。簡支取越過中心線的埋長。反曲點取伸入負彎矩區實長，至多 max(d,12db)。',
 '§9.7.3.5 受拉截斷可依 (a) |Vu| ≤ 2φVn/3，或 (b) D36 以下含 D36，連續淨筋至少為需筋兩倍且 |Vu| ≤ 3φVn/4。本題未另配局部加密箍筋，不採 (c)。仍須同時符合一般剪扭與間距規定。'
];
export function rootFields(tc,beam,c){
 return beam.spans.flatMap((s,i)=>{
  const {disc,roots}=inflections(tc,s,i,c),label=spanName(i)+' ';
  return [num('disc'+i,label+'判別式 Δ','tf²',disc),
   {id:'n'+i,label:label+'反曲點數',choices:['無','一處','兩處'],integer:true,value:roots.length+1},
   num('x'+i,label+'第一點 x','m',roots[0]??0),num('y'+i,label+'第二點 x','m',roots[1]??0)];
 });
}
export function rootSteps(tc,beam,c){
 return [`${c.code} 組沿用第 2 步矩陣。無軸力線彈性梁的曲率由 M/EI 決定，找變號位置即可。`,
  ...beam.spans.flatMap((s,i)=>{
   const {ML,VL}=c.ends[i],{w}=c.loads[i];
   const {left,right}=clearEnds(tc,s,i),{disc,roots,tangent}=inflections(tc,s,i,c);
   const candidates=disc>0?[1,-1].map(k=>f((VL+k*Math.sqrt(disc))/w)).sort((a,b)=>a-b):[];
   return [
    `${spanName(i)}　M＝${f(ML)}＋(${f(VL)})x−${f(w)}x²/2。兩邊乘以 −2，得 wx²−2VLx−2ML＝0。`,
    `Δ＝(${f(VL)})²＋2×${f(w)}×(${f(ML)})＝${f(disc)} tf²。`+
     (tangent?'拋物線相切，兩側不變號。':disc<0?'無實根。':`x＝(${f(VL)}±√${f(disc)})/${f(w)}，候選為 ${candidates.join('、')} m。`),
    `只取 ${f(left)}＜x＜${f(right)} 且穿越零軸者。`+(roots.length?roots.map(x=>`x＝${f(x)} m，V＝${f(VL-w*x)} tf，M 由${VL-w*x>0?'負轉正':'正轉負'}。`).join(''):'此跨沒有反曲點。')
   ];
  })];
}
export function limitFields(m){
 const {dev,rem,g,theory}=m;
 return [num('cb','握裹參數 cb','mm',dev.cb),num('ld','直線伸展長度 ℓd','mm',dev.ld),
  num('F','每面固定抗扭份額 F','cm²',g.reserve),num('net','連續淨筋 An','cm²',rem.net),
  num('cap','留筋可採用 φMn','tf·m',rem.cap),num('ext','截斷最小外延量','mm',dev.extra),
  ...theory.map((x,j)=>num('bound'+j,sides[j]+'端理論界線 x','m',x??0))];
}
export function limitSteps(m){
 const {s,tc,dev:v,rem:r,full,g,top,rows,theory,keep}=m;
 return [
  `原排 ${v.count}-D${v.size}，箍筋 D${s.tieSize}。筋心至表面＝40＋${g.tie.diameter}＋${v.db}/2＝${f(v.edge)} mm。d＝${s.h}−${f(v.edge)}＝${f(v.d)} mm。`,
  `原排中心距＝(${s.b}−2×${f(v.edge)})/(${v.count}−1)＝${f(v.pitch)} mm。cb＝min(${f(v.edge)},${f(v.pitch)}/2)＝${f(v.cb)} mm。Ktr＝0，ρ＝min(${f(v.cb)}/${v.db},2.5)＝${f(v.confinement)}。`,
  `按澆置位置與號數得 ψt＝${v.psiT}、ψs＝${v.psiS}。ℓd＝max(300,4200×${v.psiT}×${v.psiS}×${v.db}/(3.5√${tc.fc}×${f(v.confinement)}))＝${f(v.ld)} mm。最小外延量＝max(${f(v.d)},12×${v.db})＝${f(v.extra)} mm。`,
  `每個 T(x) 為直線，|T| 峰值在支承面。各組取大得 ${f(g.tmax)} tf·m。A*＝${f(g.tmax)}×10⁵/(1.5×${f(g.Ao)}×4200)＝${f(g.aT)} cm²/cm。`,
  `最低縱筋量以最小扣除項求上界。Al*＝max(${f(g.aT)}×${f(g.ph)},${f(g.min)})＝${f(g.al)} cm²。每面 F＝${f(g.al)}×(${f(g.bo)}＋${f(g.vertical)})/${f(g.ph)}＝${f(g.reserve)} cm²。`,
  `留下原排由左起第 ${r.positions.map(j=>j+1).join('、')} 支，保留角筋。按原排網格分攤後最大間距 ${f(r.maxPitch)} cm，限 30 cm。單支抗扭需求最大 ${f(r.quota)} cm²。An＝${keep}×${v.bar.one}−${f(g.reserve)}＝${f(r.net)} cm²，至少 ${f(r.minimum)} cm²。`,
  '用 cm、kgf 算撓曲。先由力平衡求 a，再依 β₁ 得中性軸 c 與最外排應變 εt。整排與留筋須達拉力控制。'+(r.strain?r.strain.derivation.join(''):''),
  r.Mn?`a＝An fy/(0.85f′c bw)＝${f(r.a)} cm，εt＝${f(r.strain.et*1000)}‰，拉力控制。φMn＝0.9×${f(r.net)}×4200×(${f(v.d/10)}−${f(r.a)}/2)/10⁵＝${f(r.cap)} tf·m。`:'無正淨面積或非拉力控制，本題可採用簡式容量記 0，須改配筋。',
  `完整原排同法可用 ${f(full.cap)} tf·m，此面最大需求 ${f(m.demand)} tf·m。令 P＝${top?'−':''}${f(r.cap)}，解 M(x)＝P 後分段檢查 ${top?'M＜P':'M＞P'}。`,
  ...rows.map(({c,need})=>{
   const {VL,ML}=c.ends[m.i],{w}=c.loads[m.i],P=top?-r.cap:r.cap;
   const delta=VL**2+2*w*(ML-P);
   return `${c.code}　Δ＝(${f(VL)})²＋2×${f(w)}×[${f(ML)}−(${f(P)})]＝${f(delta)}。`+
    (delta>=0?`候選 x＝(${f(VL)}±√${f(delta)})/${f(w)}。`:'無交點，仍查整段需求。')+
    (need.length?'需加筋區間 '+need.map(([a,b])=>f(a)+' 至 '+f(b)+' m').join('、')+'。':'留筋已涵蓋這組。');
  }),
  top?'負筋分兩端向跨內伸入。左區取最右界，右區取最左界。兩區若重疊，應續通或重配。':'正筋覆蓋所有需筋區間。左界取最小，右界取最大，並向兩端各加外延量。',
  ...theory.map((x,j)=>x==null?sides[j]+'端無需筋分界。':`${sides[j]}端理論界線 x＝${f(x)} m，外延後實際截點須 ${top!==!!j?'≥':'≤'} ${f(x+(top!==!!j?1:-1)*v.extra/1000)} m。尚須驗伸展及剪力。`)
 ];
}
export function decisionFields(m,r){
 const fields=r.ends.flatMap((end,j)=>{
  const p=sides[j]+'端';
  return [num('count'+j,p+'最少續伸支數','支',end.nmin),
   ...(m.cut?[num('V'+j,p+'截點最大 |Vu|','tf',end.maxV.v),num('ratio'+j,p+'截點最大 |Vu|/φVn','',end.worst.ratio)]:[])];
 });
 return [...fields,num('margin','反曲點與簡支錨定最小餘裕','mm',r.anchor?.margin??0),
  judge('ok','本跨此面配置與截斷檢核',r.ok)];
}
export function decisionSteps(m,r){
 const {dev,rem,g,s,top,embed}=m;
 return [
  `ℓd＝${f(dev.ld)} mm，截斷最小外延量 ${f(dev.extra)} mm。未截的 ${m.keep} 支伸入支承，左、右${m.faceReach?'留筋傳力投影':'可用直線埋長'} ${embed.map(f).join('、')} mm。`,
  ...r.ends.flatMap((e,j)=>{
   const range=`${sides[j]}端至少續伸 ${e.nmin} 支。`+(e.continuous==null?'該端無本面受拉控制點。':'從控制斷面至本排傳力端最短 '+f(e.continuous)+' mm。');
   const verify=m.anchored?.[j]?'此端改按合格彎鉤或裝置發展拉力，仍須驗理論點外留筋長度。':'';
   if(!m.cut)return [range+verify+'此面全長保留，沒有截斷處。'];
   const a=e.worst;
   const c=m.rows.find(row=>row.c.code===a.code).c,{w,m:torque,cum}=c.loads[m.i];
   const {VL}=c.ends[m.i];
   return [range+verify+`自選 x＝${f(e.x)} m。`+(e.target==null?'無理論需筋界線。':`外延實長 ${f(e.gap)} mm，理論點至留筋末端 ${f(e.retained)} mm。`)+
    (e.developed==null?'該端無加筋發展需求。':'加筋由需用峰值或支承面至截點最短 '+f(e.developed)+' mm。'),
    ...e.shear.map(q=>`${q.code}　M＝${f(q.M)} tf·m，V＝${f(q.V)} tf，T＝${f(q.T)} tf·m。|Vu|/φVn＝${f(q.v)}/${f(q.strength)}＝${f(q.ratio)}。`+
     (q.route==='外'?'本面未受拉。':(q.route==='未符'?'受拉截斷不符。':'符合 §9.7.3.5('+q.route+')。')+
      (q.ratio>2/3&&q.required!=null?'連續淨筋 '+f(rem.net)+' cm²，兩倍撓曲需量 '+f(2*q.required)+' cm²。':''))),
    `以比值控制的 ${a.code} 為例。截點 x＝${f(e.x)} m，V＝${f(VL)}−${f(w)}×${f(e.x)}＝${f(a.V)} tf，T＝${f(c.TA)}−(${f(cum)})−(${f(torque)})×${f(e.x)}＝${f(a.T)} tf·m。依當地彎矩取 d＝${f(a.d)} cm，Vc＝0.53√f′c bw d。`,
    `最大 |Vu| 為 ${e.maxV.code} 組 ${f(e.maxV.v)} tf。最大比值在 ${a.code} 組。先保留每壁 At/s＝${f(a.t)}×10⁵/(1.5×${f(g.Ao)}×4200)＝${f(a.at)} cm²/cm。每壁實配 ${f(a.wall)}。`,
    `供剪量＝max(0,${s.legs}×${f(a.wall)}−2×${f(a.at)})＝${f(a.rate)} cm²/cm。Vs 以該量乘 4200×${f(a.d)}，另受 2.12√f′c bw d 上限控制。φVn＝0.75×(${f(a.Vc)}＋${f(a.vs)})/1000＝${f(a.strength)} tf。`];
  }),
  top?'負筋從每個反曲點伸往正彎矩區，檢查留筋長度。':`正筋錨定取連續筋標稱 Mn＝${f(rem.Mn)} tf·m。Mn/|V| 為 m，乘 1000 後加上允許的 ℓa。`,
  ...r.anchors.map(a=>`${a.code} ${a.location} x＝${f(a.x)} m，往${sides[a.dir]}。`+
   (top?`實長 ${f(a.available)} mm，須達 ${f(a.required)} mm。`:`上限＝1000×${f(rem.Mn)}/${f(Math.abs(a.V))}＋${f(a.la)}＝${f(a.limit)} mm。`)+`餘裕 ${f(a.margin)} mm。`),
  r.anchor?'最小錨定餘裕 '+f(r.anchor.margin)+' mm。':'無適用的反曲點或簡支直筋檢核，該欄依題意填 0。',
  r.ok?'本面通過題設檢核。另一面與相鄰跨仍須分別檢查。':'本面不通過。'+r.issues.join('。')+'。'
 ];
}
