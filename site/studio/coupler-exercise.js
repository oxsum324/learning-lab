import {batchPlans} from './batch-exercise.js?v=0.55.1';
import {fmt as f} from './continuous.js?v=0.55.1';
import {profiles,projectRules,types,specimens,fu} from './couplers.js?v=0.55.1';

// The same section sizes, materials and loads as the staged lap exercises.
// Only this optional example changes the tie pitch in case 4.
export function hybridPlans(tc){
 const plans=batchPlans(tc);
 if(tc.id==='rc-cont-4')plans[0].spacing=100;
 return plans;
}
export function hybridExample(tc,input){
 const lap=(x,length)=>({kind:'lap',x,length});
 const sleeve=(kind,x,integrity=false)=>({kind,x,integrity});
 const link=(mode,profile,rule,rods,critical=null)=>({mode,profile,rule,rods,critical});
 const {top,bottom}=input;
 switch(tc.id){
  case 'rc-cont-1':
   bottom.links[0]=link('mixRight','ordinary','none',[sleeve('P',6.85,true),sleeve('P',6.85,true),lap(8.2,2450),lap(8.2,2450)]);
   break;
  case 'rc-cont-2':
   top.links[0]=link('mixRight','full','stagger',[sleeve('Q',5.475),sleeve('R',6.025),lap(5.45,2900),sleeve('Q',8.225),lap(8.45,2900)]);
   break;
  case 'rc-cont-3':
   top.links[0]=link('mixRight','special','none',[sleeve('R',6.075),sleeve('P',7.285),sleeve('R',9.155),sleeve('R',11.465)],9.15);
   break;
  case 'rc-cont-4':
   top.links[0]=link('mixLeft','precast','stagger',[sleeve('R',1),lap(2,2300),sleeve('Q',3.3),lap(2,2300),sleeve('R',5.4)]);
   break;
  case 'rc-cont-5':
   top.links[0]=link('mixLeft','ordinary','stagger',[lap(.45,2600),sleeve('P',3.55,true),sleeve('Q',4.1,true),lap(.85,2550),sleeve('P',6.3)]);
   bottom.links[0]=link('mixRight','ordinary','none',[sleeve('R',8.15),sleeve('Q',9.25),lap(8.75,2450),lap(9.55,2450)]);
   break;
 }
 return input;
}

export const couplerRules=[
 '指定場鑄整體性筋時，§9.7.7.5～6 要求正筋在支承附近續接、負筋在跨中附近續接，搭接須用乙級，機續另核 §25.5.7。本題把接頭中心在淨跨兩端各 1/4、中央 1/3 分別作為兩者的指定範圍，並非規範固定分數。只評指定筋位，不核整體性筋總數、貫穿及全梁抗倒塌能力。',
 '本組為受彎梁縱筋接續，沒有軸拉力。§25.5.7.1、.3 與 .4 要求續接強度至少 1.25fy。梁的受拉排不能直接視為全斷面受軸拉的受拉構材。後者相鄰續接至少錯開 750 mm 的規定不直接套用於本題。搭接的 50% 是甲級的條件之一，機械續接沒有這個通用上限。',
 '依 §18.2.7 及表 26.6.5.2 分類。各類單向滑動量 ≤0.3 mm，強度均須 ≥1.25fy。第一類另須重複負載 30 回滑動量 ≤0.3 mm、伸長率 ≥2%。第二、三類另須強度 ≥fu、高塑反復試驗 δ16−δ1 ≤0.3、δ24 ≤0.9 mm。第二類伸長率 ≥4%。第三類再驗 δ32 ≤1.8 mm，D32 以下含 D32 伸長率 ≥9%。各試驗均依該類規定程序，缺少資料不算通過。',
 '一般梁以第一類為起點，另指定發展 fu 時至少第二類。特殊抗彎矩構架梁依 §18.2.7.2、§18.3.3.3～4，接頭面與可能降伏臨界斷面兩側 2h 內不可搭接，機續限第三類。其他位置搭接須閉合箍筋圍束，s ≤ min(d/4,100 mm)。預鑄韌性接合另依 §18.6.2.1(c)，套筒離接頭面須 ≥ h/2，即使第三類也須符合。柱中央半高例外不適用。',
 '輸入套筒中心 X，長度 L。題設採整個筒身檢查位置，外緣 X±L/2000 m，到最近柱面取小，臨界斷面在筒內時距離為 0。位置先求最低類別，另判斷是否禁設。位置最低拉力＝較小 Ab×最低類別所需應力/1000 tf。機續筋在搭接區按小筋面積一次計入實配，排除於搭接分子。機續總比及同斷面最高比，均以各對較小面積為基準，同斷面按筒身投影重疊算，端點相接也併計。',
 '安裝題設。箍筋自受接淨跨左面起 s/2，再每 s 一道，端部不足一格仍以同一格線保守檢查。令 u＝1000(X−左面 X)，筒端淨空＝s/2−|u−round(u/s)s|−(箍筋徑＋筒長)/2，至少 2 mm。套筒外緣至最近梁側、頂或底至少 40 mm。',
 '相鄰筋位的橫向淨距採中心距扣兩外徑之半和，工地保守要求 ≥ max(25,較大 db,4×20/3) mm。搭接包絡寬取大筋徑加兩倍橫移。相鄰兩筒若橫向不夠，中心需錯開至少半長和再加 10 mm，且任一筒對鄰筋仍須有足夠淨距。若勾選加嚴工地條件，再與 500 mm 取大，並限同斷面機續 ≤50%。上述安裝裕度及加嚴值為題設。'
];

export const reportData=[
 '本題 fu＝'+fu+' kgf/cm²。虛構試件僅供受拉續接練習，適用 D19～D32 同徑或來筋較小一號的配對，轉徑試驗以較小 Ab 計。套筒外徑用較大 db 加表列增量。機錨 M1、M2 不作續接器。',
 '依 CNS 15560 與 §26.6.5 給定試驗摘要。強度、伸長率取各試驗控制值。滑動、加徑及筒長單位 mm。合格組假設同型式已核准，現場抽驗、外觀、施工及其他項目另驗。',
 ...Object.entries(specimens).map(([key,s])=>`${key}　筒長 ${s.length}、外徑加 ${s.add}。抗拉 ${s.stress} kgf/cm²，伸長率 ${s.elong}%，單向殘滑 ${s.slip}。`+
  (s.repeat!=null?`重複 30 回滑動 ${s.repeat}。`:`高塑反復 δ16−δ1＝${s.delta}、δ24＝${s.s24}`+(s.s32!=null?'、δ32＝'+s.s32+'。':'，24 回後拉斷。'))),
 '原題仍為重力分析。逐支選配可另加指定位置的特殊構架續接細節題，僅對該組啟用。未指定額外臨界斷面即只檢查兩接頭面。其他整體性要求、地震內力及完整耐震設計另核。'
];

export function couplerFields(v,id){
 const z=v.mix,prefix=v.label+' ',fields=[];
 function section(key,caption){
  const part=id+'m'+key,title=prefix+caption;
  return (key,text,unit,value,choices)=>{
   const base={part,title,id:part+key,label:title+' '+text,unit,value};
   fields.push(choices?{...base,choices,integer:true}:{...base,absoluteTolerance:.000500001});
  };
 }
 const total=section('all','續接與安裝');
 total('total','機續總面積比','%',z.total);
 total('pct','同斷面最高機續比','%',z.pct);
 total('gap','全排最小橫向淨距','mm',Math.min(...z.pairs.map(q=>q.actual)));
 if(z.special&&z.batches.length)total('limit','搭接區箍筋最大間距','mm',z.spacingLimit);
 for(const q of z.items)if(q.integrity){
  total('pos'+q.slot,'筋位 '+q.slot+' 接頭中心距淨跨左端占比','%',q.fraction*100);
  total('place'+q.slot,'筋位 '+q.slot+' 整體性位置','',q.place?1:2,['符合','不符合']);
 }
 for(const q of z.sleeves){
  const put=section(q.slot,'筋位 '+q.slot+' · '+q.kind);
  put('grade','試驗達到的類別','',q.grade+1,types);
  put('face','至最近接頭面淨距','mm',q.face);
  if(q.yieldDistance!=null)put('yield','至降伏臨界斷面','mm',q.yieldDistance);
  put('min','最低類別（另查禁設）','',q.minimum,types.slice(1));
  put('force','位置要求的最低拉力','tf',q.required);
  put('tie','筒端至箍筋有號淨空','mm',q.tieGap);
  put('cover','套筒外緣最小保護','mm',q.cover);
  put('ok','單支條件（不含鄰筋）','',q.errors.length?2:1,['符合','不符合']);
 }
 for(const p of z.pairs)if(p.offset!=null){
  const put=section('n'+p.k,'筋位 '+p.k+' 與 '+(p.k+1));
  put('off','筒心實際錯開','mm',p.offset);
  put('need','題設最少錯開','mm',p.need);
 }
 return fields;
}

export function couplerSteps(v,m){
 const z=v.mix;
 const list=[
  `${v.label}　${profiles[z.profile]}，${projectRules[z.rule]}。受接淨跨 X＝${f(z.lo)}～${f(z.hi)} m。柱內預成形後，機續筋與受接筋同軸。`,
  `1.25fy＝5250 kgf/cm²。需發展 fu 時取 max(5250,${fu})。每對採 ${z.area} cm²，機續共 ${z.sleeves.length} 支，占 ${f(z.total)}%。掃描各筒左緣，同斷面最多 ${z.peak} 支，占 ${f(z.pct)}%。固定計入搭接分母 ${f(z.sleeves.length*z.area)} cm²。`
 ];
 if(z.special)list.push(`依 h＝${m.s.h} mm 查 2h＝${2*m.s.h} mm。${z.critical==null?'無另給臨界斷面。':'另查臨界斷面 X＝'+z.critical+' m。'}${z.profile==='precast'?'預鑄端距至少 '+m.s.h/2+' mm。':''}搭接區閉合箍筋限距 ${f(z.spacingLimit)} mm，實配 ${m.s.spacing} mm。`);
 for(const q of z.items){
  if(q.integrity)list.push('筋位 '+q.slot+' 指定為整體性筋。接頭中心減淨跨左端後除淨跨長，得 '+f(q.fraction*100)+'%。'+(m.top?'頂筋查中央 1/3。':'底筋查兩端各 1/4。')+(q.place?'位置符合。':'位置不符。'));
  if(q.kind==='lap'){
   list.push(`筋位 ${q.slot} 採搭接。X＝${q.start}～${f(q.finish)} m，距最近面 ${f(q.face)} mm。`+(q.near?'侵入禁搭區。':'依下列分段結果判斷。'));
   continue;
  }
  const s=specimens[q.kind],stress=q.minimum===1?5250:fu;
  const u=1000*(q.x-z.lo),pitch=m.s.spacing;
  list.push(`筋位 ${q.slot} 採 ${q.kind}。抗拉 ${s.stress}，單向殘滑 ${s.slip}，伸長率 ${s.elong}%。`+
   (s.repeat!=null?`重複滑動 ${s.repeat} mm，核 0.3 mm 及 2%。`:`高塑滑動差 ${s.delta}、24 回 ${s.s24}，核 0.3、0.9 mm。`+
    (s.s32!=null?`再核 32 回 ${s.s32} ≤ 1.8 mm 及伸長率 9%。`:'核伸長率 4%。'))+'試驗判為'+types[q.grade]+'。');
  list.push(`筒心 X＝${q.x} m，兩端 X＝${f(q.start)}、${f(q.finish)} m，最近面淨距 ${f(q.face)} mm。`+
   (q.yieldDistance!=null?`至臨界斷面 ${f(q.yieldDistance)} mm。`:'')+
   `${q.near?'在 2h 內。':''}最低為${types[q.minimum]}。須達 ${z.area}×${stress}/1000＝${f(q.required)} tf，試驗換算 ${f(q.rated)} tf。`);
  list.push(`筒徑 ${f(q.D)} mm。最近外緣保護 ${f(q.cover)} mm。u＝${f(u)} mm，距最近箍筋格中 ${f(Math.abs(u-Math.round(u/pitch)*pitch))} mm。筒端淨空＝${pitch}/2−${f(Math.abs(u-Math.round(u/pitch)*pitch))}−(${m.g.tie.diameter}＋${q.length})/2＝${f(q.tieGap)} mm。單支${q.errors.length?q.errors.join('、'):'符合'}。`);
 }
 for(const p of z.pairs){
  list.push(`筋位 ${p.k}、${p.k+1} 中心距 ${f(p.pitch)} mm，同處淨距 ${f(p.gap)} mm。`+
   (p.offset!=null?`中心錯開 ${f(p.offset)} mm，施工分離量 ${f(p.separation)} mm，綜合最少錯開 ${f(p.need)} mm。`:'')+
   `採用橫向淨距 ${f(p.actual)} mm，需 ${f(z.clearance)} mm。`);
 }
 list.push(`全排取小 ${f(Math.min(...z.pairs.map(p=>p.actual)))} mm。`);
 return list;
}
