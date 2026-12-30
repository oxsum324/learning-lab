import analysis from './focus-analysis.js?v=0.64.0';
import concrete from './focus-concrete.js?v=0.64.0';
import steel from './focus-steel.js?v=0.64.0';
import dynamics from './focus-dynamics.js?v=0.64.0';
import soil from './focus-soil.js?v=0.64.0';
import {topicStats} from './exam-statistics.js?v=0.64.0';

// Each five-day cycle revisits the five selected exam tasks in a different order.
// Each digit points to the corresponding subject's generator (one-based).
const courses={
 'structural-analysis':{bank:analysis,plan:'31245 43512 25143 13425 34215 53124',
  insight:'近三年每年都有傾角變位或勁度矩陣。先用變形相容驗位移，再練釋放端與凝縮轉角。影響線連兩年出現，須能從直線段轉到曲線極值。'},
 'reinforced-concrete':{bank:concrete,plan:'14325 31254 42513 52341 43512 35124',
  insight:'預力題十一年皆有，考法涵蓋損失、使用應力與極限強度。近三年搭配梁柱應變與接頭剪力，練習時分開判斷拉控、過渡區和接頭折減。'},
 'steel-structures':{bank:steel,plan:'32514 21543 34521 14532 45231 31425',
  insight:'受拉扣孔與梁撓曲近三年都出現。先分辨淨面積與強度分支，再合併二階放大。銲接在較早年度密集，仍保留偏心向量題。'},
 'structural-dynamics':{bank:dynamics,plan:'42351 51432 52134 31425 14352 52413',
  insight:'振態題近三年未中斷。從質量與勁度的組裝開始，依序練正交、初始條件與反應譜。115 年新增的練習著重地動相位和移動支承耦合。'},
 'soil-foundations':{bank:soil,plan:'14352 13425 51234 25413 43512 21435',
  insight:'近三年都有壓密相關題，114、115 年連續考排水路徑與重力牆。分開列出總壓、孔壓及牆後水壓，再練反算與接觸判讀。'}
};

export function studyAdvice(topic){return courses[topic].insight;}
function slot(topic,day){
 if(!Number.isInteger(day)||day<1||day>30)throw new RangeError('課次須為 1～30');
 return Number(courses[topic].plan.replaceAll(' ','')[day-1])-1;
}
function materialize(topic,index,day){
 const cycle=Math.ceil(day/5);
 const q=courses[topic].bank[index](cycle);
 const id='focus-'+topic+(day?'-day-'+day:'-exam-'+(index+1));
 const stat=topicStats[topic][q.code];
 const relatedDays=day?[]:Array.from({length:30},(_,j)=>j+1).filter(d=>slot(topic,d)===index);
 return {...q,id,topic,stat,trendTag:stat.name,day,cycle,index,relatedDays};
}
export const focusCases=topic=>courses[topic].bank.map((_,i)=>materialize(topic,i,0))
 .sort((a,b)=>b.stat.recent-a.stat.recent||b.stat.freq-a.stat.freq||b.stat.refs.length-a.stat.refs.length);
export const dayCase=(topic,day)=>materialize(topic,slot(topic,day),day);

// An independent set of loading, geometry and boundary conditions for closed-book retests.
export function focusRetest(topic,index,cycle){
 if(!Number.isInteger(cycle)||cycle<0||cycle>6)throw RangeError('重測組別錯誤');
 const q=courses[topic].bank[index](cycle,true);
 return {...q,id:'transfer-'+topic+'-'+index+'-'+cycle,topic,index,cycle};
}
