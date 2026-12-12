// 每小題各列紙筆任務、數值核對點及逐行推導。分數只供自行分配時間。
export function part(points,ask,answers,solution){
 return {points,ask,answers,steps:solution.trim().split('\n').map(s=>s.trim())};
}

export function problem(id,title,year,question,topic,relatedDays,prompt,parts,check){
 const fields=parts.flatMap((p,i)=>p.answers.map(([label,unit,value,integer=false],j)=>({
  id:'p'+i+'_'+j,label,unit,value,integer,signed:true,part:i
 })));
 return {id,title,exams:[[year,question]],trendTag:topic,relatedDays,prompt,parts,check,fields};
}
