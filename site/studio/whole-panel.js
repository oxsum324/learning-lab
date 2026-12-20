import {name,spanName,analyseBeam} from './continuous.js?v=0.42.0';
import {schedule} from './continuous-bank.js?v=0.42.0';
import {detailPlans} from './bar-practice.js?v=0.42.0';
import {conditions,wholeRules,exampleWhole,wholeFields,wholeSteps,rowSteps} from './whole-exercise.js?v=0.42.0';
import {endings,connections,lapMode} from './beam-anchors.js?v=0.42.0';
import {wholeBeam,faceLabel,faces} from './beam-run.js?v=0.42.0';
import {barTable} from '../rebar.js?v=0.42.0';
import {trendNumber} from './trends.js?v=0.42.0';
import {formulaReview} from './formula-review.js?v=0.42.0';
import {canvas,teal,blue,rust} from './case-art.js?v=0.42.0';

function elevation({groups,x}){
 const g=canvas({model:'whole-beam',title:'全梁筋線及搭接示意'},true);
 const X=v=>24+312*v/x.at(-1);
 x.forEach((v,i)=>{
  const p=X(v);
  g.text(p,21,name(i));g.guide(`M${p} 28V164`);
 });
 const line=(a,b,y,color,w)=>g.path(`M${X(a)} ${y}H${X(b)}`,color,w);
 const level=m=>m.top?55:55+m.s.h/8;
 groups.forEach(({rows,joints,ends},k)=>{
  const sign=k?-1:1,color=k?blue:teal;
  rows.forEach(({origin:o,points,m},i)=>{
   const a=o+m.left,b=o+m.right,y=level(m),dy=y+sign*11;
   if(!k)g.box(X(a),43,X(b)-X(a),24+m.s.h/8,'#f1f5f9','#adc4cd');
   line(a,b,y,color,3);
   if(m.cut){
    const [lo,hi]=points.map(t=>o+t);
    if(k)line(lo,hi,dy,color,2);
    else{line(a,lo,dy,color,2);line(hi,b,dy,color,2);}
    g.dot(X(lo),dy,3,color);g.dot(X(hi),dy,3,color);
   }
   if(!k)g.text((X(a)+X(b))/2,94,m.s.b+'×'+m.s.h,blue,14);
  });
  joints.forEach((v,j)=>{
   const p=rows[j],q=rows[j+1],a=p.origin+p.m.right,b=q.origin+q.m.left;
   const y=level(p.m),z=level(q.m),ink=v.issues.length?rust:color;
   if(v.mode==='split'){
    g.dot(X(a),y,3,ink);g.dot(X(b),z,3,ink);
   }else g.path(`M${X(a)} ${y}L${X(b)} ${z}`,ink,3);
   if(v.zone){
    const lo=Math.max(0,v.start),hi=Math.min(x.at(-1),v.finish);
    if(hi>lo)line(lo,hi,level(rows[v.i].m)+6*sign,rust,4);
   }
   g.text(X(x[j+1]),k?184:39,({split:'分錨',through:'直通',left:'左搭',right:'右搭'})[v.mode],ink,14);
  });
  ends.forEach((e,j)=>g.text(X(x.at(-j)),k?184:39,({straight:'直',hook:'鉤'})[e.mode]??e.mode,e.issues.length?rust:color));
 });
 return g.finish('綠頂筋 · 藍底筋 · 圓點截筋或分錨 · 橘搭接');
}

export function wholePanel({tc,beam,plans,node,pick,button,solution,trendForm,mark,replace}){
 const root=node('div',undefined,'whole'),form=node('form'),report=node('div'),info=node('p');
 const n=plans.length,readers={};
 info.setAttribute('role','status');
 root.append(node('h3','9　整梁配筋與端部錨定'),
  node('p','沿用第 1、6 步目前的斷面與配筋，在這裡一起安排各跨頂底筋。第 8 步是獨立試算。改斷面或配筋會清空本步。'),
  ...plans.map((s,i)=>node('p',spanName(i)+'　'+schedule(s))),
  ...conditions.map(t=>node('p',t)),formulaReview('整支梁傳力、搭接與端錨',[barTable,...wholeRules]),
  node('p','截點用各跨左軸起算的 x（m）。頂筋截去兩點之間，底筋只在兩點之間加筋。內柱整排選直通、向一側接觸搭接或分側機錨。搭接起點 X（m）一律自 A 軸向右量至搭接區左端，長度填 mm。'),
  node('p','先自行安排，再分段核對。切換步驟可保留輸入。調整任一處，整支梁的舊判斷會清空。'));
 function reset(){report.replaceChildren();info.textContent='';mark(false);}
 form.oninput=reset;
 function choose(grid,id,title,options,conditional,labels=[]){
  const label=node('label',title);
  const inputs=labels.map(t=>{
   const wrap=node('label',t),el=node('input');
   el.type='text';el.inputMode='decimal';el.maxLength=16;
   el.setAttribute('aria-label',title+' '+t);wrap.hidden=true;
   wrap.append(el);return {el,wrap};
  });
  const select=pick(title,['',...Object.keys(options)],'',v=>{
   reset();
   for(const {wrap} of inputs)wrap.hidden=!conditional(v);
  },k=>options[k]??'請選擇');
  select.dataset.run=id;
  label.append(select);grid.append(label,...inputs.map(q=>q.wrap));
  return ()=>{
   const v=select.value;
   if(!v){select.focus();throw Error('請選擇'+title);}
   const values=inputs.map(({el},k)=>{
    if(!conditional(v))return null;
    const x=trendNumber(el.value);
    if(!Number.isFinite(x)){el.focus();throw Error('請填寫'+title+' '+labels[k]);}
    return x;
   });
   return [v,...values];
  };
 }
 for(const face of faces){
  const prefix=faceLabel(face),tag=face[0];
  form.append(node('h4',face==='top'?'負彎矩頂筋':'正彎矩底筋'));
  const cuts=plans.map((s,i)=>{
   const grid=node('div',undefined,'beam-choices');
   form.append(grid);
   const options=Object.fromEntries(Array.from({length:s[face]-1},(_,k)=>[k,k?'截 '+k+' 支':'淨跨不截']));
   return choose(grid,tag+'c'+i,spanName(i)+prefix,options,v=>+v>0,['左截點 x（m）','右截點 x（m）']);
  });
  const links=plans.slice(1).map((s,i)=>{
   const grid=node('div',undefined,'beam-choices');
   form.append(grid);
   return choose(grid,tag+'j'+i,name(i+1)+prefix+'銜接',connections,lapMode,['搭接起點 X（m）','實配長度（mm）']);
  });
  const grid=node('div',undefined,'beam-choices');
  form.append(grid);
  const ends=[0,n].map((i,k)=>choose(grid,tag+'e'+k,name(i)+prefix+'端錨',endings));
  readers[face]=()=>({
   cuts:cuts.map(read=>{const [v,...points]=read();return {cut:+v,points:+v?points:[]};}),
   links:links.map(read=>{const [mode,start,length]=read();return {mode,start,length};}),
   ends:ends.map(read=>read()[0])
  });
 }
 form.append(button('依我的整梁配置出題',()=>form.requestSubmit()),info);
 form.onsubmit=ev=>{
  ev.preventDefault();reset();
  let result;
  try{
   const input=Object.fromEntries(faces.map(face=>[face,readers[face]()]));
   result=wholeBeam(tc,beam,plans,input);
  }catch(e){info.textContent=e.message;return;}
  info.textContent='已依本次配置重算。請填至小數 3 位。無法採用的傳力區容量記 0，越界區間僅計淨跨內段。';
  const fields=wholeFields(result),done=new Set();
  const parts=[['te','頂筋端錨'],['tj','頂筋銜接'],['t','頂筋截斷及伸展'],['be','底筋端錨'],['bj','底筋銜接'],['b','底筋截斷及伸展'],['whole','整梁結論']];
  const progress=node('p');
  const update=()=>{
   progress.textContent='作答正確 '+done.size+' / '+parts.length+(done.size===parts.length?(result.ok?'　整梁符合題設。':'　判斷正確，配置仍須調整。'):'');
   mark(done.size===parts.length);
  };
  report.append(progress);update();
  for(const [key,title] of parts){
   const group=fields.filter(f=>key.length===1?f.id[0]===key&&/\d/.test(f.id[1]):f.id.startsWith(key));
   const quiz=trendForm({fields:group,practice:true},(_,r)=>{
    if(r.correct===group.length)done.add(key);else done.delete(key);
    update();return key==='whole'?(result.ok?'符合本題範圍。':'須調整，展開整梁詳解查看原因。'):'';
   });
   quiz.addEventListener('input',()=>{done.delete(key);update();});
   report.append(node('h4',title),quiz);
  }
  report.append(solution('查看我的整梁圖、標準答案與逐項判斷',()=>wholeSteps(result),()=>[elevation(result)]));
  for(const g of result.groups)for(const row of g.rows)
   report.append(solution(row.label+'　容量、逐組截點剪扭及伸展詳解',()=>rowSteps(row)));
 };
 let sample;
 function example(){
  if(!sample){
   const p=detailPlans(tc);
   sample=exampleWhole(tc,analyseBeam(p),p).result;
  }
  return sample;
 }
 const ref=solution('查看一組可行的整梁選配、截點、接續與錨定',()=>wholeSteps(example()),()=>[elevation(example())]);
 ref.append(button('只套用示例斷面及配筋，清空本題作答',()=>replace(detailPlans(tc))));
 root.append(form,report,ref);
 return root;
}
