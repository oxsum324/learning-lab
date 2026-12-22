import {costPanel} from './cost-panel.js?v=0.55.0';
import {stockRules,stockExample,stockSteps} from './stock-exercise.js?v=0.55.0';
import {stockPanel,strips} from './stock-panel.js?v=0.55.0';
import {name,spanName,analyseBeam} from './continuous.js?v=0.55.0';
import {schedule} from './continuous-bank.js?v=0.55.0';
import {detailPlans} from './bar-practice.js?v=0.55.0';
import {conditions,wholeRules,exampleWhole,wholeFields,wholeSteps,rowSteps} from './whole-exercise.js?v=0.55.0';
import {mixed} from './couplers.js?v=0.55.0';
import {hybridPlans,reportData,couplerRules} from './coupler-exercise.js?v=0.55.0';
import {rodPicker,rodPlot} from './coupler-panel.js?v=0.55.0';
import {batchPlans,batchRules} from './batch-exercise.js?v=0.55.0';
import {endings,connections,lapMode,batched} from './beam-anchors.js?v=0.55.0';
import {wholeBeam,faceLabel,faces} from './beam-run.js?v=0.55.0';
import {barTable} from '../rebar.js?v=0.55.0';
import {trendNumber} from './trends.js?v=0.55.0';
import {formulaReview} from './formula-review.js?v=0.55.0';
import {canvas,teal,blue,rust} from './case-art.js?v=0.55.0';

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
    if(v.batches){
     for(const q of v.mix?.sleeves??[])if(q.x>=0&&q.x<=x.at(-1))g.box(X(q.x)-3,level(rows[v.i].m)+6*sign-3,6,6,blue);
     for(const b of v.batches)line(b.start,b.finish,level(rows[v.i].m)+6*sign,rust,4);
    }else if(hi>lo)line(lo,hi,level(rows[v.i].m)+6*sign,rust,4);
   }
   g.text(X(x[j+1]),k?184:39,({split:'分錨',through:'直通',left:'左搭',right:'右搭',batchLeft:'左分批',batchRight:'右分批',mixLeft:'左逐支',mixRight:'右逐支'})[v.mode],ink,14);
  });
  ends.forEach((e,j)=>g.text(X(x.at(-j)),k?184:39,({straight:'直',hook:'鉤'})[e.mode]??e.mode,e.issues.length?rust:color));
 });
 return g.finish('綠頂筋 · 藍底筋 · 圓點截筋或分錨 · 橘搭接');
}

function batchPlot(v,row){
 const {m,origin}=row;
 const g=canvas({model:'staggered-laps',title:v.label+' 各批搭接區間'},true);
 const left=origin+m.left,right=origin+m.right;
 const X=x=>66+(x-left)*278/(right-left);
 g.text(13,20,v.label+' · '+spanName(v.i)+' 淨跨',blue,15,'start');
 g.guide('M66 34V163');g.guide('M344 34V163');
 const dy=126/v.batches.length;
 for(const b of v.batches){
  const y=34+dy*(b.index+.5);
  const color=b.ok?(b.grade==='甲'?teal:blue):rust;
  g.text(9,y+5,(b.index+1)+' · '+b.grade,color,14,'start');
  g.path(`M66 ${y}H344`,'#d8e3e8',2);
  g.path(`M${X(b.start)} ${y}H${X(b.finish)}`,color,7);
  for(const p of [b.start,b.finish])g.dot(X(p),y,3,color);
 }
 g.text(66,182,Number(left.toFixed(4))+' m',blue,14,'start');
 g.text(344,182,Number(right.toFixed(4))+' m',blue,14,'end');
 return g.finish('全梁 X · 各批實配範圍 · 橘色為長度不足');
}
function drawings(result){
 return [elevation(result),...result.groups.flatMap(g=>g.joints.flatMap(v=>[...(v.mix?[rodPlot(v)]:[]),...(v.batches?.length?[batchPlot(v,g.rows[v.i])]:[])]))];
}

function batchPicker(node,pick,tag,title,box,reset){
 const amount=node('label',title+'批數'),details=node('div');
 const list=pick(title+'批數',['',2,3,4,5,6],'',draw,v=>v?v+' 批':'請選擇');
 list.dataset.run=tag+'n';amount.append(list);
 box.append(amount,details);
 function draw(){
  reset();details.replaceChildren();
  for(let i=0;i<Number(list.value);i++){
   const grid=node('div',undefined,'beam-choices');
   const text=title+' 第 '+(i+1)+' 批';
   function parameter(key,caption,mode='decimal'){
    const label=node('label'),span=node('span',caption),field=node('input');
    field.type='text';field.inputMode=mode;field.maxLength=16;
    field.dataset.batch=tag+'p'+i+key;
    field.setAttribute('aria-label',text+' '+caption);
    label.append(span,field);grid.append(label);
    return {field,span};
   }
   parameter('count','支數','numeric');
   const {field,span}=parameter('start','起點 X（m）');
   parameter('length','實配長度（mm）');
   details.append(node('strong',text));
   if(i){
    const how=pick(text+' 定位',['x','offset'],'x',mode=>{
     reset();field.value='';
     span.textContent=mode==='x'?'起點 X（m）':'與前批起點差（mm）';
     field.setAttribute('aria-label',text+' '+span.textContent);
    },mode=>mode==='x'?'指定本批全梁起點 X':'指定與前批起點的錯開量');
    how.dataset.batch=tag+'p'+i+'how';
    details.append(how);
   }
   details.append(grid);
  }
 }
 return ()=>{
  if(!list.value){list.focus();throw Error('請選擇'+title+'批數');}
  const batches=[];
  for(let i=0;i<Number(list.value);i++){
   const el=k=>details.querySelector('[data-batch="'+tag+'p'+i+k+'"]');
   const value=k=>{
    const t=el(k),n=trendNumber(t.value);
    if(!Number.isFinite(n)){t.focus();throw Error('請填寫'+t.getAttribute('aria-label'));}
    return n;
   };
   const count=value('count'),position=value('start'),length=value('length');
   const byOffset=el('how')?.value==='offset';
   const start=byOffset?batches[i-1].start+position/1000:position;
   batches.push({count,start,length,byOffset});
  }
  return batches;
 };
}

export function wholePanel({tc,beam,plans,node,pick,button,solution,trendForm,mark,replace,seed}){
 const root=node('div',undefined,'whole'),form=node('form'),report=node('div'),info=node('p');
 const n=plans.length,readers={},stock=node('div');
 let current,sampleStock,currentInput;
 const cost=costPanel({tc,node,button,solution,trendForm});
 const elective=node('details',undefined,'cost-elective');
 elective.append(node('summary','工程選修 · 加工、餘料與成本比較'),cost.root);
 elective.open=new URLSearchParams(location.search).get('cost')==='1';
 const reference=()=>sampleStock??=stockExample(tc);
 info.setAttribute('role','status');
 root.append(node('h3','9　整梁配筋與端部錨定'),
  node('p','沿用第 1、6 步目前的斷面與配筋，在這裡一起安排各跨頂底筋。第 8 步是獨立試算。改斷面或配筋會清空本步。'),
  elective,
  node('h4','我的整梁配置'),
  ...plans.map((s,i)=>node('p',spanName(i)+'　'+schedule(s))),
  node('p','基本裁長練習　預設 12 m。自行選接頭型式與位置，再按「依我的接頭練習定尺裁切」。頂底筋及兩側縱筋分號排料，彎鉤按中心線展開，側筋依各跨獨立端錨估料。本練習不計鋸縫、車牙及端隙。進階比價另計鋸縫與車牙。'),
  formulaReview('定尺裁切、彎鉤及損耗',[barTable,...stockRules]),
  button('套用定尺練習配筋、截點及端錨，清空本題並自選接頭',()=>{
   const {plans:p,input}=reference();replace(p.map(s=>({...s})),input);
  }),
  ...conditions.map(t=>node('p',t)),formulaReview('整支梁傳力、搭接與端錨',[barTable,...wholeRules,...batchRules,...couplerRules]),
  node('p','搭接放不下時，改選「逐支選配於左跨／右跨」。可帶入自己的分批資料，再把個別筋位換成機械式續接器。請展開下方試驗資料及上方公式，自行判斷類別與位置。'),
  formulaReview('虛構試件 · D19 至 D32',reportData,null,'查看套筒尺寸與試驗資料'),
  node('p','截點用各跨左軸起算的 x（m）。頂筋截去兩點之間，底筋只在兩點之間加筋。內柱可直通、整排或分批向一側接觸搭接，亦可分側機錨。搭接起點 X（m）一律自 A 軸向右量至搭接區左端，長度填 mm。'),
  node('p','選「分批搭入左跨」或「分批搭入右跨」。分 2 至 6 批，合計須與該面柱邊支數相符。依 X 由小到大填，第二批起可改填與前批起點的錯開量。各批須落在受接淨跨內，傳力區不得跨越截點。'),
  node('p','先自行安排，再分段核對。切換步驟可保留輸入。調整任一處，整支梁的舊判斷會清空。'));
 function reset(){current=null;stock.replaceChildren();report.replaceChildren();info.textContent='';mark(false);}
 form.oninput=reset;
 function choose(grid,id,title,options,conditional,labels=[],changed,initial){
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
   changed?.(v);
  },k=>options[k]??'請選擇');
  if(initial){
   select.value=initial[0];
   inputs.forEach(({el,wrap},k)=>{
    wrap.hidden=!conditional(select.value);
    if(!wrap.hidden)el.value=initial[k+1];
   });
  }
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
   const given=seed?.[face].cuts[i];
   return choose(grid,tag+'c'+i,spanName(i)+prefix,options,v=>+v>0,['左截點 x（m）','右截點 x（m）'],null,given?[given.cut,...given.points]:null);
  });
  const links=plans.slice(1).map((s,i)=>{
   const grid=node('div',undefined,'beam-choices'),box=node('div',undefined,'batch-plan');
   const id=tag+'j'+i,title=name(i+1)+prefix;
   const mixBox=node('div',undefined,'batch-plan mix-plan');
   box.hidden=mixBox.hidden=true;
   form.append(grid,box,mixBox);
   const read=batchPicker(node,pick,id,title,box,reset);
   const perBar=rodPicker({node,pick,button,tag:id,title,box:mixBox,form,plans,face,index:i,reset});
   perBar.importUser(read);
   const select=choose(grid,id,title+'銜接',connections,v=>lapMode(v)&&!batched(v)&&!mixed(v),
    ['搭接起點 X（m）','實配長度（mm）'],v=>{box.hidden=!batched(v);mixBox.hidden=!mixed(v);perBar.refresh();});
   return ()=>{
    const [mode,start,length]=select();
    if(mixed(mode))return {mode,...perBar.read()};
    return batched(mode)?{mode,batches:read()}:{mode,start,length};
   };
  });
  const grid=node('div',undefined,'beam-choices');
  form.append(grid);
  const ends=[0,n].map((i,k)=>choose(grid,tag+'e'+k,name(i)+prefix+'端錨',endings,null,[],null,seed?[seed[face].ends[k]]:null));
  readers[face]=()=>({
   cuts:cuts.map(read=>{const [v,...points]=read();return {cut:+v,points:+v?points:[]};}),
   links:links.map(read=>read()),
   ends:ends.map(read=>read()[0])
  });
 }
 const start=button('依我的接頭練習定尺裁切',()=>{
  if(!current)form.requestSubmit();
  if(current&&!stock.childElementCount)stock.append(stockPanel({node,button,trendForm,solution,result:current}));
  if(current)stock.scrollIntoView({block:'start'});
 });
 start.classList.add('stock-start');
 const save=button('加入我的比價方案',()=>{
  if(!current)form.requestSubmit();
  if(current)try{elective.open=true;cost.save(currentInput,current,plans);}
  catch(e){info.textContent=e.message;}
 });
 save.classList.add('cost-save');
 form.append(button('依我的整梁配置出題',()=>form.requestSubmit()),start,save,info);
 form.onsubmit=ev=>{
  ev.preventDefault();reset();
  let result;
  try{
   const input=Object.fromEntries(faces.map(face=>[face,readers[face]()]));
   current=result=wholeBeam(tc,beam,plans,input);
   currentInput=input;
  }catch(e){info.textContent=e.message;return;}
  info.textContent='已依本次配置重算。請填至小數 3 位。無法採用的傳力區容量記 0，越界區間僅計淨跨內段。';
  const fields=wholeFields(result),done=new Set();
  const parts=[['te','頂筋端錨'],['tj','頂筋銜接'],['t','頂筋截斷及伸展'],['be','底筋端錨'],['bj','底筋銜接'],['b','底筋截斷及伸展'],['whole','整梁結論']];
  const partsByBatch=new Map(fields.filter(f=>f.part).map(f=>[f.part,f.title]));
  if(partsByBatch.size){
   for(const tag of ['tj','bj']){
    const index=parts.findIndex(([key])=>key===tag);
    parts.splice(index,0,...[...partsByBatch].filter(([key])=>key.startsWith(tag)));
   }
   if(fields.some(f=>f.part?.includes('mall')))report.append(node('p','逐支題的機續比按成對小筋面積，最高比按筒身投影。淨空與錯開填 mm，侵入填負值。試驗類別與位置最低類別分開作答。'));
   if(result.groups.some(g=>g.joints.some(v=>v.batches?.length)))report.append(node('p','搭接按左端 X 由小到大編批，同起點先短後長，同起訖且同整體性指定者合批。依搭接起訖點由左至右分段，略過無搭接區。各段取本向彎矩需求最大值，無本向需求填 0。每批另取各段最小 As實/As需。百分比填百分數，淨距重疊填負值。長度檢核只比實長與該級所需長。根式無解時需量及比值記 0，須重配。'));
  }
  const progress=node('p');
  const update=()=>{
   progress.textContent='作答正確 '+done.size+' / '+parts.length+(done.size===parts.length?(result.ok?'　整梁符合題設。':'　判斷正確，配置仍須調整。'):'');
   mark(done.size===parts.length);
  };
  report.append(progress);update();
  for(const [key,title] of parts){
   const group=fields.filter(f=>f.part?f.part===key:key.length===1?f.id[0]===key&&/\d/.test(f.id[1]):f.id.startsWith(key));
   const quiz=trendForm({fields:group,practice:true},(_,r)=>{
    if(r.correct===group.length)done.add(key);else done.delete(key);
    update();return key==='whole'?(result.ok?'符合本題範圍。':'須調整，展開整梁詳解查看原因。'):'';
   });
   quiz.addEventListener('input',()=>{done.delete(key);update();});
   report.append(node('h4',title),quiz);
  }
  report.append(solution('查看我的整梁圖、標準答案與逐項判斷',()=>wholeSteps(result),()=>drawings(result)));
  for(const g of result.groups)for(const row of g.rows)
   report.append(solution(row.label+'　容量、逐組截點剪扭及伸展詳解',()=>rowSteps(row)));
 };
 let mixedSample;
 function mixedExample(){
  if(!mixedSample){
   const p=hybridPlans(tc);
   mixedSample=exampleWhole(tc,analyseBeam(p),p,'mixed').result;
  }
  return mixedSample;
 }
 const mixRef=solution('查看逐支搭接與機械續接示例、試驗判讀及安裝淨距',()=>wholeSteps(mixedExample()),()=>drawings(mixedExample()));
 mixRef.append(button('只套用逐支示例斷面及配筋，清空本題作答',()=>replace(hybridPlans(tc))));
 let worked;
 function batchExample(){
  if(!worked){
   const p=batchPlans(tc);
   worked=exampleWhole(tc,analyseBeam(p),p,true).result;
  }
  return worked;
 }
 const batchRef=solution('查看分批示例、各段搭接比例與分級推導',()=>wholeSteps(batchExample()),()=>drawings(batchExample()));
 batchRef.append(button('只套用分批示例斷面及配筋，清空本題作答',()=>replace(batchPlans(tc))));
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
 const stockRef=solution('查看一組 12 m 定尺可行配置、逐支詳解與排料圖',()=>{
  const {result,plan}=reference();
  return [...wholeSteps(result),...stockSteps(plan)];
 },()=>{
  const {result,plan}=reference();
  return [elevation(result),strips(node,plan.groups,plan.stock)];
 });
 root.append(form,stock,report,stockRef,mixRef,batchRef,ref);
 return root;
}
