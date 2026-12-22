// 每列依原卷題號排列。第一碼為主考點，+ 為原題也要求作答的其他考點。
// 以原題為統計單位。同一類在同一年度只計一次命中，題數則保留各題。
// 章別涵蓋多種模型，對應課次時必須顯示章別名稱。
export const classifications={
 'structural-analysis':{
  topics:{
   F:['反力、桿端內力與剪彎圖','udl point frame'],
   V:['變位、能量法與變形相容','cantilever beam-deflection point-deflection propped force-flexibility settlement'],
   K:['傾角變位與勁度矩陣','joint'],
   I:['影響線與移動載重','influence two-loads'],
   T:['桁架與桿件軸向變形','truss truss-displacement axial'],
   L:['側力分配、剪力牆與扭轉',''],
   P:['彈塑性與極限分析',''],
   S:['靜定度與幾何穩定判別','stability']
  },
  years:{
   105:'F I V T',106:'T+V V K+F+V L',107:'L K+V V+F I',
   108:'P+T F K+V K',109:'F V+F I L+F',110:'V+F V+F I+T L+V',
   111:'V V+F I+T V+F',112:'V T+V K+F L+V',113:'V T+V K P+K',
   114:'K I K K+V',115:'V+F I K+F K'
  }
 },
 'reinforced-concrete':{
  topics:{
   M:['梁撓曲、配筋與應變相容','rc-flexure tbeam'],
   C:['柱軸彎、偏心與曲率','rc-column magnify'],
   V:['剪力傳遞與箍筋','rc-shear'],
   J:['耐震細節、接頭與韌性','rc-capacity'],
   P:['預力應力、損失與強度','prestress loss prestress-range'],
   B:['基腳、版與沖切','slab punch'],
   T:['扭力與剪扭作用','torsion'],
   W:['使用性與裂縫控制','service'],
   A:['伸展與錨定長度','development']
  },
  years:{
   105:'M V+J C P',106:'C V B+V P',107:'T+V J+V W P',
   108:'M C V P',109:'M V B P',110:'M+V C B P',
   111:'M M V+P C+J',112:'M+J M T+V P+B',113:'M M C P',
   114:'B J+V T P',115:'M C J+V P'
  }
 },
 'steel-structures':{
  topics:{
   M:['梁撓曲與側扭挫屈','steel-bending ltb h-section'],
   C:['柱曲線、有效長度與受壓','buckling torsional'],
   L:['板件寬厚比與局部挫屈','classification'],
   I:['軸力與彎矩互制','steel-interaction'],
   T:['受拉、扣孔與塊狀剪斷','steel-tension block'],
   B:['螺栓與剪力傳遞','bolt steel-shear eccentric'],
   W:['銲接設計、缺陷與檢驗','weld'],
   P:['塑性分析與機構','plastic'],
   D:['耐震接頭與容量設計','steel-capacity'],
   S:['鋼材性質、選材與防蝕',''],
   A:['載重組合與設計法比較','asdlrfd'],
   F:['疲勞壽命','fatigue']
  },
  years:{
   105:'L W C M S',106:'S B C W',107:'S C W S',108:'S M+P I W',
   109:'D P I B',110:'W T M+P+D+L B+W',111:'I T D+W D',
   112:'C C M+P W',113:'C T M W',114:'M+P T M+P P',
   115:'T+A C I+C+M+L D+C'
  }
 },
 'structural-dynamics':{
  topics:{
   E:['運動方程與多自由度建模','two-dof'],
   M:['振態、正交與疊加','modal'],
   H:['自由、簡諧與脈衝反應','free harmonic impulse period'],
   D:['阻尼辨識與阻尼矩陣','damping rayleigh'],
   R:['反應譜、動力分析與組合','spectrum srss'],
   V:['地震力與樓層分配','base-shear drift'],
   P:['耐震性能、韌性與破壞','capacity'],
   B:['隔震與消能裝置','isolation'],
   L:['橋梁與連續系統','bridge'],
   N:['Newmark 逐步積分','newmark'],
   S:['軸彎互制（跨科延伸）','interaction']
  },
  years:{
   105:'E+M+H E+M M M+R B',106:'H+D E V L+H',107:'B+R R+L R B',
   108:'E+M M+E+H P+V P',109:'H M+R M+R P+V',110:'H+E H+D M+H H+P',
   111:'E+M+H P R+M V',112:'L+E+M M+D B B+D',113:'M+E L+H P+V L',
   114:'V M D P',115:'H+D M+E+H R E'
  }
 },
 'soil-foundations':{
  topics:{
   A:['土壤指標、三相與夯實','phase compaction'],
   C:['壓縮指標、沉陷與時間','oc-consolidation consolidation-time consolidation'],
   H:['有效應力、水頭與滲流','effective darcy seepage uplift'],
   W:['土壓、擋土牆與板樁','earth wall'],
   T:['三軸試驗與剪力強度','mohr triaxial'],
   B:['淺基礎承載與沉陷','bearing footing-eccentric elastic-settlement'],
   P:['單樁與群樁','pile pile-group'],
   S:['邊坡穩定','slope'],
   G:['深開挖與基底穩定',''],
   V:['載重引致應力增量','stress-increment'],
   L:['液化潛能','liquefaction']
  },
  years:{
   105:'C A W+B W+B',106:'A A B G+H',107:'C T H W',108:'A+C+T+P C A W',
   109:'H W+H A B',110:'H C P S',111:'A W H W',112:'A+C S P G',
   113:'T S+H C+H P',114:'C T W V',115:'A C H W'
  }
 }
};

export const years=Array.from({length:11},(_,i)=>105+i);
const split=113;

function summarize({topics,years:rows}){
 const groups=Object.fromEntries(Object.entries(topics).map(([code,[name,models]])=>[code,{
  code,name,models:models.split(' ').filter(Boolean),refs:[]
 }]));
 for(const year of years){
  rows[year].split(' ').forEach((entry,i)=>{
   for(const key of entry.split('+'))groups[key].refs.push([year,i+1]);
  });
 }
 for(const g of Object.values(groups)){
  const hits=[...new Set(g.refs.map(([year])=>year))];
  const freq=hits.length,recent=hits.filter(y=>y>=split).length,prior=freq-recent;
  Object.assign(g,{hits,freq,recent,prior});
 }
 return groups;
}

export const topicStats=Object.fromEntries(Object.entries(classifications).map(([topic,data])=>[topic,summarize(data)]));
export const byModel=Object.fromEntries(Object.values(topicStats).flatMap(groups=>
 Object.values(groups).flatMap(g=>g.models.map(m=>[m,g]))));
export const orderedTopics=topic=>Object.values(topicStats[topic]).sort((a,b)=>b.freq-a.freq||b.recent-a.recent||b.refs.length-a.refs.length);
export const rateText=g=>`105～112 年 ${g.prior}/8（${Math.round(100*g.prior/8)}%） → 113～115 年 ${g.recent}/3（${Math.round(100*g.recent/3)}%）`;
export const summaryText=g=>`${g.name} · ${g.freq}/11 年 · ${g.refs.length} 題`;
