import {profiles,projectRules,specimens} from './couplers.js?v=0.55.3';
import {trendNumber} from './trends.js?v=0.55.3';
import {canvas,teal,blue,rust} from './case-art.js?v=0.55.3';

export function rodPlot(v){
 const z=v.mix;
 const g=canvas({model:'mechanical-splices',title:v.label+' 逐支搭接及套筒配置'},true);
 const X=x=>79+259*(x-z.lo)/(z.hi-z.lo);
 g.text(12,20,v.label+' · 筋位與接法',blue,15,'start');
 g.guide('M79 34V163');g.guide('M338 34V163');
 const dy=126/z.items.length;
 for(const q of z.items){
  const y=34+dy*(q.slot-.5),lap=q.kind==='lap';
  const color=lap?teal:q.errors.length?rust:blue;
  g.text(8,y+5,q.slot+' · '+(lap?'搭':q.kind),color,14,'start');
  g.path(`M79 ${y}H338`,'#d8e3e8',2);
  const a=X(Math.max(z.lo,Math.min(q.start,z.hi))),b=X(Math.max(z.lo,Math.min(q.finish,z.hi)));
  if(lap)g.path(`M${a} ${y}H${b}`,color,6);
  else g.box((a+b)/2-5,y-5,10,10,color,color);
 }
 g.text(79,182,Number(z.lo.toFixed(4))+' m',blue,14,'start');
 g.text(338,182,Number(z.hi.toFixed(4))+' m',blue,14,'end');
 return g.finish('全梁 X · 線為搭接 · 方塊為套筒中心');
}

export function rodPicker({node,pick,button,tag,title,box,form,plans,face,index,reset}){
 const rods=node('div'),status=node('p'),fields=[];
 let saved=0;
 const mode=()=>form.querySelector('[data-run="'+tag+'"]').value;
 const input=(name,caption,parent)=>{
  const label=node('label'),span=node('span',caption),el=node('input');
  el.type='text';el.inputMode='decimal';el.maxLength=15;
  el.dataset.mix=tag+name;el.setAttribute('aria-label',title+' '+caption);
  label.append(span,el);parent.append(label);
  return {label,span,el};
 };
 function option(name,caption,values,parent,callback){
  const label=node('label',caption);
  const select=pick(title+' '+caption,['',...Object.keys(values)],'',v=>{reset();callback?.(v);},v=>values[v]??'請選擇');
  select.dataset.mix=tag+name;label.append(select);parent.append(label);
  return select;
 }
 const meta=node('div',undefined,'beam-choices');
 const profile=option('profile','續接細節情境',profiles,meta,v=>{
  critical.label.hidden=!['special','precast'].includes(v);
 });
 const rule=option('rule','工地條件',projectRules,meta);
 const critical=input('critical','額外降伏斷面 X（m，選填）',meta);
 critical.label.hidden=true;
 box.append(node('h4',title+' · 逐支選配'),meta,
  node('p','從梁寬左側至右側逐支配對。X 自 A 軸量。搭接填左端與實長，套筒填中心。特殊構架另查接頭面，額外臨界斷面留白即無。僅指定整體性筋時勾選下方加問。'),rods,status);
 function refresh(){
  if(box.hidden)return;
  const host=index+Number(mode()==='mixRight');
  const cut=form.querySelector('[data-run="'+tag[0]+'c'+host+'"]').value;
  const n=face==='bottom'&&!cut?0:plans[host][face]-(face==='bottom'?+cut:0);
  if(n===saved&&n>0)return;
  saved=n;
  fields.length=0;rods.replaceChildren();
  status.textContent=n?'':'請先選受接跨的底筋截斷支數。';
  for(let k=1;k<=n;k++){
   const grid=node('div',undefined,'beam-choices');
   const key='r'+k,part='筋位 '+k;
   const change=v=>{
    const lap=v==='lap';
    length.label.hidden=!lap;
    pos.span.textContent=lap?'搭接左端 X（m）':'筒心 X（m）';
    pos.el.setAttribute('aria-label',title+' '+part+' '+pos.span.textContent);
   };
   const kind=option(key,part,{lap:'接觸搭接',...Object.fromEntries(Object.keys(specimens).map(x=>[x,'套筒 '+x]))},grid,v=>{
    if((v==='lap')!==!length.label.hidden)pos.el.value='';
    change(v);
   });
   const pos=input(key+'x','全梁 X（m）',grid),length=input(key+'l','實長（mm）',grid);
   length.el.setAttribute('aria-label',title+' '+part+' 實長（mm）');
   length.label.hidden=true;
   const designation=node('label',undefined,'integrity-flag'),integrity=node('input');
   integrity.type='checkbox';integrity.dataset.mix=tag+key+'integrity';
   integrity.setAttribute('aria-label',title+' '+part+' 整體性筋');
   designation.append(integrity,'指定為場鑄梁整體性筋');
   grid.append(designation);
   fields.push({kind,pos,length,change,integrity});
   rods.append(grid);
  }
 }
 form.addEventListener('change',ev=>{
  if(ev.target.dataset.run?.startsWith(tag[0]+'c'))refresh();
 });
 function importUser(read){
  box.append(button('帶入我的分批配置，覆寫本組筋位',()=>{
   try{
    const batches=read();
    if(!batches.every(b=>Number.isInteger(b.count)&&b.count>0)||batches.reduce((a,b)=>a+b.count,0)!==fields.length||!fields.length)
     throw Error('請先在同一柱面的分批模式填妥支數、位置與長度，並核對受接側。');
    let k=0;
    while(k<fields.length)for(const b of batches)if(b.count>0){
     const field=fields[k++];
     field.integrity.checked=false;field.kind.value='lap';field.change('lap');field.pos.el.value=String(Number(b.start.toFixed(9)));field.length.el.value=String(b.length);
     b.count--;
    }
    reset();status.textContent='已帶入自行輸入的搭接，請逐支調整。';
   }catch(e){status.textContent=e.message;}
  }));
 }
 function read(){
  refresh();
  if(!profile.value||!rule.value)throw Error(title+' 請選構造情境與工地條件');
  return {
   profile:profile.value,rule:rule.value,
   critical:critical.label.hidden||!critical.el.value.trim()?null:trendNumber(critical.el.value),
   rods:fields.map(({kind,pos,length,integrity},k)=>{
    if(!kind.value)throw Error(title+' 筋位 '+(k+1)+' 請選接法');
    const item={kind:kind.value,integrity:integrity.checked,x:trendNumber(pos.el.value)};
    if(kind.value==='lap')item.length=trendNumber(length.el.value);
    return item;
   })
  };
 }
 return {refresh,importUser,read};
}
