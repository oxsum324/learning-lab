// 適用規範標示。版次取自原卷文字，原卷沒寫的就說沒寫。
const RC={
 105:'土木 401-100',
 106:'土木 401-100',
 107:'內政部《混凝土結構設計規範》（100 年 6 月 9 日版）或土木 401-100',
 108:'土木 401-100',
 109:'內政部《混凝土結構設計規範》（108 年 2 月 25 日公布）或土木 401-100',
 110:'內政部《混凝土結構設計規範》（110 年 3 月 2 日公布）或土木 401-100',
 111:'土木 401-100',
 112:'土木 401-110',
 113:'土木 401-112',
 114:'土木 401-112',
 115:'《建築物混凝土結構設計規範》（112 年版）或土木 401-112'
};
const RC_EXTRA={
 '106-4':'預力總損失估算值另參考公路橋梁設計規範',
 '111-4':'本題塑鉸公式另依原卷所引《公路橋梁耐震評估與補強設計規範》109 年 12 月版'
};
const ASD='《鋼構造建築物鋼結構設計技術規範》容許應力設計法（ASD）',
 LRFD='《鋼構造建築物鋼結構設計技術規範》極限設計法（LRFD）',
 SEISMIC='《建築物耐震設計規範及解說》',BRIDGE='《公路橋梁耐震設計規範》',
 FOUNDATION='《建築物基礎構造設計規範》',
 OPEN='原卷指定，未註明版次',CURRENT='原卷寫「現行」，指考試當年版本',
 LATEST='原卷寫「最新」，指考試當年版本',OWN='原卷未指定，本站據此作答';

const NAMED={
 'steel-structures':{
  '105-1':[ASD,OPEN],'105-2':[LRFD+'第 10.2.2 節',OWN],'105-5':['CNS 13812',OWN],
  '106-3':[ASD,OPEN],'106-4':[LRFD,OPEN],
  '107-2':[LRFD,OPEN],'107-3':[ASD,OPEN],'107-4':['《鋼構造建築物鋼結構施工規範》','原卷未指定，本站依考試當年版本整理'],
  '108-2':[LRFD,OPEN],'108-3':[ASD,OPEN],'108-4':[LRFD,OPEN],
  '109-3':[LRFD,OPEN],'109-4':[ASD,OPEN],
  '110-2':[LRFD,CURRENT],'110-3':[LRFD,OPEN],'110-4':[LRFD,CURRENT],
  '111-1':[LRFD,OPEN],'111-2':[ASD,OPEN],
  '112-2':[ASD,OPEN],'113-2':[LRFD,OPEN],'113-3':[LRFD,OWN],
  '114-1':[LRFD,OPEN],'114-2':[ASD,OPEN],'114-3':[LRFD,OPEN],
  '115-1':[LRFD,OPEN],'115-2':[LRFD,OPEN],'115-3':[LRFD,OPEN],'115-4':[LRFD,OPEN]
 },
 'structural-dynamics':{
  '107-2':[BRIDGE,OPEN],'107-3':[SEISMIC,OPEN],
  '109-4':[SEISMIC+'第二章',OPEN],
  '111-2':['混凝土結構設計規範耐震設計章','原卷未指定，本站依考試當年版本作答'],
  '111-3':[SEISMIC+'第 3.1 節',OWN],
  '112-3':[SEISMIC+'第九章',OWN],'112-4':[SEISMIC+'第十章',LATEST],
  '113-3':[SEISMIC+'第二章',LATEST],'113-4':[BRIDGE+'式 (2-6)',OPEN],
  '114-1':[SEISMIC+'第 2.11 節','原卷給總橫力式，豎向分配由本站據此作答'],
  '114-4':[SEISMIC,'原卷寫「建築物耐震設計準則」，未註明版次'],
  '115-3':[SEISMIC+'第二、三章',OPEN]
 },
 'soil-foundations':{
  '109-2':[FOUNDATION,OPEN],'112-3':[FOUNDATION,OPEN]
 }
};
// 原卷自附規定或表格，照卷面數字作答即可。
const GIVEN={
 'steel-structures':['106-1'],
 'structural-dynamics':['109-2','109-3','112-2'],
 'soil-foundations':['106-1','108-3']
};

export function codeBasis(q){
 const key=q.year+'-'+q.no;
 if(q.topic==='reinforced-concrete')
  return {kind:'edition',name:RC[q.year],origin:'原卷指定'+(RC_EXTRA[key]?'。'+RC_EXTRA[key]:'')};
 const named=NAMED[q.topic]?.[key];
 if(named)return {kind:named[1].startsWith('原卷未指定')?'site':'named',name:named[0],origin:named[1]};
 if(GIVEN[q.topic]?.includes(key))return {kind:'given',name:'依卷面所附規定',origin:'不涉規範版本'};
 return {kind:'none',name:q.topic==='structural-analysis'?'純力學計算':'力學或觀念題',origin:'不涉規範版本'};
}
