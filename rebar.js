// CNS 560 竹節鋼筋標稱剖面積，以 0.01 mm² 為整數單位。號數不是精確直徑。
// https://www.hccc.gov.tw/Utility/DisplayFile?id=15445#page=15
const hundredths=Object.freeze({10:7133,13:12670,16:19860,19:28650,22:38710,25:50670,29:64690,32:81430});
const diameters={10:9.53,13:12.7,16:15.9,19:19.1,22:22.2,25:25.4,29:28.7,32:32.2};
export const sizes=Object.freeze(Object.keys(hundredths).map(Number));
export const barTable='CNS 560 單支標稱值（直徑 mm，面積 cm²）\n'+sizes.map((d,i)=>'D'+d+'（#'+(i+3)+'）  '+diameters[d]+'，'+hundredths[d]/10000).join('\n');
export function bars(count,size){
 if(!Number.isSafeInteger(count)||count<1||!Number.isInteger(size)||!Object.hasOwn(hundredths,size))throw Error('鋼筋支數或號數錯誤');
 const area=hundredths[size]*count;
 return {count,size,diameter:diameters[size],mark:count+'-D'+size,one:hundredths[size]/10000,cm2:area/10000,mm2:area/100};
}
const keys={'rc-flexure':'As',tbeam:'As','rc-column':'Ast','rc-shear':'Av'};
const lessons={
 1:[[4,25],[3,32]],2:[[3,29],[4,22]],3:[[5,32],[6,29]],4:[[8,22],[8,22]],
 6:[[2,10],[2,13]],7:[[4,25],[3,32]],17:[[12,22],[12,22]],
 18:[[2,13],[4,10]],22:[[4,10],[2,13]],28:[[7,32],[8,29]]
};
const practice={
 'rc-flexure':[[4,22],[3,29],[4,25],[3,25]],
 tbeam:[[5,29],[6,29],[5,32],[6,32]],
 'rc-column':[[8,19],[8,25],[12,19],[12,25]],
 'rc-shear':[[2,10],[2,13],[4,10],[4,13]]
};
// Retain the solver's mm² input. Bar metadata is present only for specified reinforcement.
export function assignBars(id,p,index,day){
 if(id==='development'&&!(day!=null&&index===3)){
  const size=day==null?[13,16,22,32][index]:day===9?(index===1?25:19):(index===1?32:29);
  const r=bars(1,size);
  Object.assign(p,{barCount:1,barSize:size,db:r.diameter});
  return;
 }
 const key=keys[id];
 if(!key)return;
 const choice=day==null?practice[id][index]:lessons[day][index===1?1:0];
 const r=bars(...choice);
 p[key]=r.mm2;
 if(index===3&&day!=null&&key==='As')return;
 p.barCount=r.count;p.barSize=r.size;
}
export function reinforcement(id,p){
 if(p.barCount==null)return null;
 if(id==='development'){
  const r=bars(1,p.barSize);
  if(r.diameter!==p.db)throw Error('鋼筋標稱直徑不符');
  return {...r,key:'db',label:'受拉直筋 '+r.mark+'，查表求標稱直徑與面積',
   work:r.mark+' 的標稱直徑 db＝'+r.diameter+' mm，As＝'+r.one+' cm²＝'+r.mm2+' mm²。黏結周長依題設近似為 πdb。'};
 }
 const r=bars(p.barCount,p.barSize),key=keys[id];
 if(p[key]!==r.mm2)throw Error('配筋與面積不符 '+id+' '+r.mark);
 const name=key==='Av'?'每組箍筋':key==='Ast'?'全柱縱筋':'受拉筋';
 const detail=key==='Av'?'（每組 '+r.count+' 肢，按有效肢數計）':id==='tbeam'?'（分層配置，d 量至合力點）':'';
 return {...r,key,label:name+' '+r.mark+detail+'，先查表求 '+key,
  work:r.mark+' 的 D'+r.size+' 單'+(key==='Av'?'肢':'支')+'標稱面積為 '+r.one+' cm²。'+key+'＝'+r.count+'×'+r.one+'＝'+r.cm2+' cm²＝'+r.mm2+' mm²。'};
}
