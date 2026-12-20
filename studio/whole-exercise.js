import {hybridExample,couplerFields,couplerSteps} from './coupler-exercise.js?v=0.44.0';
import {batchFields,batchSteps,staggerExample} from './batch-exercise.js?v=0.44.0';
import {fmt as f,name,spanName} from './continuous.js?v=0.44.0';
import {schedule} from './continuous-bank.js?v=0.44.0';
import {exampleDetail,decisionSteps,limitSteps} from './bar-practice.js?v=0.44.0';
import {faces,faceLabel,wholeBeam} from './beam-run.js?v=0.44.0';
import {endings,connections,lapMode,devices} from './beam-anchors.js?v=0.44.0';

export const wholeRules=[
 '梁頂齊平、中心線對齊。自 A 軸向右累加各跨長為 X。橫向筋心 y 由梁中線量，z 由梁頂向下。邊距 u＝40＋箍筋直徑＋db/2，y＝u−b/2＋j(b−2u)/(n−1)，頂 z＝u，底 z＝h−u。截筋後保持原位，含兩角筋等分原格點，半格向右取整。',
 '全排直通須同號、同支數且逐支 y、z 一致。頂筋兩端含加筋，底筋端僅留筋。由本跨柱面逐支追至鄰跨截點、錨具或梁端，支承寬只加一次。合格搭接視為傳力連續，重合段不重算長度。逐支取短，負筋支承面含加筋，反曲點及理論界線只計留筋。接續未通過時從該柱面起計 0。傳力投影沿梁軸計，不是鋼筋下料長。',
 '§25.5.2 全排同區接續超過一半，按受拉乙級，fy＝4200 故 ψg＝1。表 25.4.2.3 統一保守取其他情況，L₀＝4200 ψt db/(k√f′c)，D19 取 k＝4.4，其餘 3.5。與第 8 步直筋細算法分開。ℓst＝max(300，大號 L₀，小號 1.3L₀) mm。禁止先把 L₀ 補至 300 再乘倍數。',
 '接觸搭接採整排一對一。接入筋在柱內預成形，進入受接跨時緊貼原排內側，來筋較大時向中線讓位 δ＝max(0,(來筋徑−原筋徑)/2)，正中不移。相切高差為兩筋半徑和與橫移構成的直角三角形另一股。題設限制偏移合量 ≤ 柱寬/6。組間淨距保守用最小筋距扣 2δ 及大筋徑，須 ≥ max(25,大筋徑,骨材粒徑×4/3) mm。',
 '搭接區須全在指定淨跨，同面互不交疊，從柱面至搭接遠端不得碰截點。此傳力區每種載重都比較兩端及 V＝0 內點。取兩排較小單筋面積，扣受接跨抗扭預留，d 保守扣兩筋半徑和。依第 8 步另驗最小量、抗扭分攤、拉力控制及彎矩容量，不將重疊面積相加。',
 '端部題設要求從柱面發展 fy。直筋與第 8 步同法。§25.4.3 受拉標準彎鉤用 kgf/cm²、db 換 cm。常重無塗層，ℓdh＝max(150,8db,10 fy ψr ψo ψc (db/10)^(3/2)/(23√f′c)) mm。投影量到彎鉤外緣，不能加直尾。ψc＝min(1,0.6＋f′c/1050)。柱核心側保護 ≥65 mm 或側保護 ≥6db 取 ψo＝1，否則 1.25。Ath ≥0.4Ahs 或中心距 ≥6db 取 ψr＝1，否則 1.6。',
 '§25.3.1 標準 90° 彎鉤朝梁深內側，D25 以下含 D25 最小內徑 6db，D29、D32 用 8db。最小直尾 12db。自筋心轉彎需高度＝(內徑＋db)/2＋直尾。淨空量至對面筋內緣再留 30 mm。題設只留一個彎鉤平面，同柱不得上下相向共用。',
 '§25.4.5 機械式錨定逐支驗證核可、單支承載力 ≥ Ab fy/1000 tf、安裝埋深、側保護與中心距。僅越過端支承軸線的合格標準彎鉤或經證明等效的裝置可免該簡支軸線 §9.7.3.8.3 檢查。反曲點、留筋伸展、截斷剪力均另驗。'
];
export const conditions=[
 '本題限非主要抗側力梁。各支承柱橫寬 700 mm，梁置中，端部留外緣 40 mm，內柱分側機錨各用半柱寬扣 30 mm。內柱兩側獨立發展拉力，假設接頭可傳遞不平衡力。',
 '端柱彎鉤在核心內，單排可用符合 §25.4.3.3 的八肢 D16 有效圍束。柱側保護從最外筋外緣量。機錨試驗所列埋深及中心距均已含安裝空間。',
 '以下為虛構試驗資料，適用本題 D19～D32、f′c 280～420。側保護至少 65 mm。依序為單支承載力、最少埋深、最小中心距、主管單位核可及等效彎鉤證明。',
 ...Object.entries(devices).map(([k,v])=>k+'　'+v.rated+' tf，'+v.depth+' mm，'+v.pitch+' mm，'+(v.approved?'具備':'欠缺')+'。'),
 '本題檢核頂底筋傳力。側筋另行連續錨定。柱內預成形細節、接頭強度、抗扭筋端部額外延伸、耐震及三維施工碰撞另核。'
];

// Worked alternatives. No comparison to these positions during grading.
const examples={
 'rc-cont-1':[['M2','M2','through'],['hook','hook','through']],
 'rc-cont-2':[['hook','M1',['right',5.4,3000]],['M1','hook','split']],
 'rc-cont-3':[['M1','hook',['right',5.9,3300],'split'],['hook','M1','split','split']],
 'rc-cont-4':[['hook','M2',['left',2.4,3200],['right',12.1,3200]],['M1','hook','split',['left',8.55,2200]]],
 'rc-cont-5':[['M2','hook',['left',3.2,3400],'split'],['hook','M2',['right',7.8,2500],'split']]
};
export function exampleWhole(tc,beam,plans,stagger=false){
 const input={};
 faces.forEach((face,k)=>{
  const [left,right,...links]=examples[tc.id][k];
  const cuts=plans.map((s,i)=>{
   const {model,points}=exampleDetail(tc,beam,i,s,!k);
   return {cut:model.cut,points:model.cut?[...points]:[]};
  });
  input[face]={cuts,ends:[left,right],links:links.map(l=>typeof l==='string'?{mode:l}:{mode:l[0],start:l[1],length:l[2]})};
 });
 if(stagger)staggerExample(tc,input);
 if(stagger==='mixed')hybridExample(tc,input);
 return {input,result:wholeBeam(tc,beam,plans,input)};
}
const verdict=v=>v.issues.length?v.issues.join('、'):'符合';
const num=(id,label,unit,value)=>({id,label,unit,value,absoluteTolerance:.000500001});
const judge=(id,label,ok)=>({id,label,integer:true,choices:['符合','不符合'],value:ok?1:2});
export function wholeFields(result){
 const fields=[];
 for(const {face,ends,joints,rows} of result.groups){
  const tag=face[0];
  ends.forEach((v,j)=>{
   const id=tag+'e'+j,l=name(j*rows.length)+faceLabel(face)+' ';
   fields.push(num(id+'ld',l+'直筋 ℓd','mm',rows.at(-j).m.dev.ld));
   if(v.device)fields.push(num(id+'force',l+'單支降伏拉力','tf',v.force));
   if(v.mode==='hook')fields.push(num(id+'dh',l+'ℓdh','mm',v.required),num(id+'bend',l+'最小彎曲內徑','mm',v.bend),num(id+'tail',l+'直尾最小長','mm',v.tail));
   fields.push(judge(id,l+'所選端錨',!v.issues.length));
  });
  joints.forEach((v,j)=>{
   const id=tag+'j'+j,l=v.label+' ';
   if(v.mix)fields.push(...couplerFields(v,id));
   if(v.batches){
    fields.push(...batchFields(v,id),num(id+'cap',l+'傳力區可採 φMn','tf·m',v.zone.cap),
     num(id+'mu',l+'傳力區該向最大需求','tf·m',v.zone.demand));
   }else if(lapMode(v.mode))fields.push(num(id+'len',l+'所需搭接長','mm',v.required),
    num(id+'end',l+'搭接終點 X','m',v.finish),num(id+'cap',l+'傳力區可採 φMn','tf·m',v.zone.cap),
    num(id+'mu',l+'傳力區該向最大需求','tf·m',v.zone.demand));
   if(v.mode==='through'&&v.distances.length)fields.push(num(id+'gap',l+'最大筋心偏移合量','mm',Math.max(...v.distances)));
   if(!v.anchors)fields.push(num(id+'l',l+'左跨向右最短留筋傳力投影','mm',rows[j].m.embed[1]),
    num(id+'r',l+'右跨向左最短留筋傳力投影','mm',rows[j+1].m.embed[0]));
   if(v.anchors)v.anchors.forEach((a,k)=>fields.push(num(id+'f'+k,l+(k?'右':'左')+'側單支降伏拉力','tf',a.force)));
   fields.push(judge(id,l+'內支承銜接',!v.issues.length));
  });
  rows.forEach(({m,result,label},i)=>{
   if(m.cut)result.ends.forEach((e,k)=>fields.push(num(tag+i+'v'+k,label+(k?'右':'左')+'截點最大 |Vu|/φVn','',e.worst.ratio)));
   fields.push(judge(tag+i+'row',label+' 配筋、截斷與伸展',result.ok));
  });
 }
 return [...fields,judge('whole','整支梁是否滿足本題全部條件',result.ok)];
}

function anchorSteps(label,v,m){
 const d=m.dev;
 const list=[
  `${label}　${endings[v.mode]}。中心距 ${f(v.pitch)} mm，柱側保護 ${f(v.cover)} mm。可用投影 ${f(v.available)} mm。單支 Ab＝${d.bar.one} cm²，拉力 ${d.bar.one}×4200/1000＝${f(v.force)} tf。`,
  `原排 cb＝min(${f(d.edge)},${f(d.pitch)}/2)＝${f(d.cb)} mm，ρ＝${f(d.confinement)}。直筋 ℓd＝max(300,4200×${d.psiT}×${d.psiS}×${d.db}/(3.5√${m.tc.fc}×${f(d.confinement)}))＝${f(d.ld)} mm。`
 ];
 if(v.mode==='hook'){
  list.push(`D${d.size}。Ath＝8×1.986＝${f(v.ath)}，0.4Ahs＝${f(.4*v.ahs)} cm²，6db＝${f(6*d.db)} mm。由圍束或間距取 ψr＝${v.r}，核心側保護取 ψo＝${v.o}，ψc＝min(1,0.6＋${m.tc.fc}/1050)＝${f(v.c)}。`,
   `代入 10×4200×${v.r}×${v.o}×${f(v.c)}×(${d.db}/10)^(3/2)/(23√${m.tc.fc}) 得 ${f(v.raw)} mm。與 8db＝${f(8*d.db)}、150 mm 取大，ℓdh＝${f(v.required)} mm。`,
   `最小彎曲內徑 ${d.size<=25?6:8}db＝${f(v.bend)} mm，直尾 12db＝${f(v.tail)} mm。轉彎加直尾需 ${f(v.height)} mm，可用高度 ${f(v.room)} mm。`);
 }
 if(v.device)list.push(`單支額定 ${v.device.rated} tf，應埋入至少 ${v.required} mm，中心距至少 ${v.device.pitch} mm，側保護至少 65 mm。${v.device.approved?'具核可及等效證明':'無核可及等效證明'}。`);
 list.push(label+' 錨定判斷　'+verdict(v)+'。');
 return list;
}
function linkSteps(v,j,rows){
 const pair=rows.slice(j,j+2);
 const list=[v.label+'　'+connections[v.mode]+'。柱寬 '+v.width+' mm。'];
 if(v.anchors)return list.concat(...v.anchors.map((a,k)=>anchorSteps(v.label+(k?'右跨':'左跨'),a,pair[k].m)));
 list.push(v.distances.length?'對應各支筋心偏移量 √(Δy²＋Δz²) 依序為 '+v.distances.map(f).join('、')+' mm。':'兩排無法逐支配對。');
 if(v.zone){
  const {zone:z}=v;
  const {m}=rows[v.i],{dev,tc}=m;
  const ds=pair.map(t=>t.m.dev).sort((a,b)=>a.db-b.db);
  if(v.mix)list.push(...couplerSteps(v,m));
  if(!v.mix||v.batches.length)list.push(`${v.batches?'分批搭接':'全排乙級'}。${ds.map(d=>'D'+d.size+' 取 db＝'+d.db+' mm、k＝'+(d.size<=19?4.4:3.5)).join('，')}，ψt＝${dev.psiT}。按 4200 ψt db/(k√${tc.fc}) 得大號 L₀＝${f(v.ld)} mm，小號 L₀＝${f(v.st/1.3)} mm。`,
   v.batches?`分批搭入 ${spanName(v.i)}。偏移上限 ${f(v.width/6)} mm，相切高差 ${f(v.dz)} mm，組間保守淨距 ${f(v.clear)} mm。`:
   `ℓst＝max(300,${f(v.ld)},${f(v.st)})＝${f(v.required)} mm。自選 X＝${v.start} m 起，實配 ${v.length} mm，終點 X＝${v.start}＋${v.length}/1000＝${f(v.finish)} m。受接側 ${spanName(v.i)}，橫移上限需求 ${f(v.shift)} mm，相切高差 ${f(v.dz)} mm，組間保守淨距 ${f(v.clear)} mm，允許偏移 ${f(v.width/6)} mm。`,
  );
  const depth=v.mix&&!v.batches.length?`${f(dev.d)}/10`:`(${f(dev.d)}−(${ds[0].db}＋${ds[1].db})/2)/10`;
  list.push(`只檢查淨跨範圍，越界配置另判不符。傳力區從受接柱面至續接遠端，局部 x＝${f(z.lo)}～${f(z.hi)} m。d＝${depth}＝${f(z.d)} cm。淨筋＝${rows[v.i].grid.y.length}×${ds[0].bar.one}−${f(m.g.reserve)}＝${f(z.net)} cm²，最小量 ${f(z.minimum)} cm²。`,
   `a＝An fy/(0.85f′c bw)＝${f(z.a)} cm。${z.cap?'以 0.9 An fy(d−a/2)/10⁵ 得 φMn＝'+f(z.cap)+' tf·m':'最小量或拉力控制未達，容量記 0'}。各組於區間端及 V＝0 候選點比較，列控制 x (m) 與帶號 M (tf·m)。`,
   z.envelope.map(p=>p.code+' ('+f(p.x)+'，'+f(p.M)+')').join('、')+'。取本面需求最大值 '+f(z.demand)+' tf·m。');
 }
 if(v.batches?.length)list.push(...batchSteps(v,rows[v.i].m));
 list.push(v.label+' 銜接判斷　'+verdict(v)+'。');
 return list;
}
export function wholeSteps(result){
 const list=['X 軸座標（m）　'+result.x.map((x,i)=>name(i)+' '+f(x)).join('、')+'。先查對筋及錨定，再查各跨內力。'];
 result.groups[0].rows.forEach(({m},i)=>list.push(spanName(i)+'　'+schedule(m.s)));
 for(const {rows,joints,ends,face} of result.groups){
  rows.forEach(({m,grid,label,origin,points})=>{
   list.push(`${label}　柱面 ${grid.slots.length}-D${m.dev.size}，y＝${grid.y.map(f).join('、')} mm，z＝${f(grid.z)} mm。`+
    (m.cut?`截 ${m.cut} 支，局部 x＝${points.join('、')} m，換為全梁 X＝${points.map(p=>f(origin+p)).join('、')} m。`:'淨跨不截。'));
  });
  ends.forEach((v,k)=>list.push(...anchorSteps(name(k*rows.length)+faceLabel(face),v,rows.at(-k).m)));
  joints.forEach((v,j)=>list.push(...linkSteps(v,j,rows)));
  rows.forEach(({label,slots,paths,result:r,m})=>{
   paths.forEach((ps,dir)=>{
    if(m.simple[dir])return;
    const sums=[...new Set(ps.map(p=>p.pieces.map(f).join('＋')+'＝'+f(p.mm)))];
    list.push(label+(dir?'向右':'向左')+'　柱寬、沿途淨跨或截點段與末端投影依序相加（mm）。相同算式只列一次。'+sums.join('、')+'。');
   });
   list.push(label+'　依原格點順序從柱面追蹤。左向 '+slots[0].map(f).join('、')+' mm，右向 '+slots[1].map(f).join('、')+' mm。留筋取短 '+m.embed.map(f).join('、')+' mm。'+
    (m.cut?'截點最大比值左、右為 '+r.ends.map(e=>f(e.worst.ratio)).join('、')+'。':'')+'此面配筋與截斷'+verdict(r)+'。');
  });
 }
 list.push(result.ok?'整梁符合本題檢核範圍。':'整梁須調整。'+result.issues.join('。')+'。');
 return list;
}
export const rowSteps=row=>[...limitSteps(row.m),...decisionSteps(row.m,row.result)];
