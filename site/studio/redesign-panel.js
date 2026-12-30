import {topTension} from '../rc-loading.js?v=0.70.0';
import {loadingRules} from './loading-bank.js?v=0.70.0';
import {initialPlan,options,innerOptions,sectionOptions,selectedBeam} from '../rc-redesign.js?v=0.70.0';
import {bars} from '../rebar.js?v=0.70.0';
import {canvas,teal,blue,rust} from './case-art.js?v=0.70.0';
import {examSolution} from './exam-solution.js?v=0.70.0';
import {formulaReview} from './formula-review.js?v=0.70.0';
import {planLabel,redesignAnswer,redesignRules,reference} from './redesign-bank.js?v=0.70.0';

function layoutFigure(c,q){
 const {box,dot,text,finish,path}=canvas(c);
 const p=selectedBeam(c.params,q);
 const scale=175/p.h,w=p.b*scale,center=85,top=10,bottom=185;
 const diameter=n=>bars(1,n).diameter*scale;
 const tie=diameter(p.tieSize),inset=p.cover*scale+tie/2;
 box(center-w/2,top,w,175);
 box(center-w/2+inset,top+inset,w-2*inset,175-2*inset,'none',teal);
 for(let j=1;j<p.legs-1;j++){
  const x=center-w/2+inset+j*(w-2*inset)/(p.legs-1);
  path('M'+x+' '+(top+inset)+'V'+(bottom-inset),teal,1.7);
 }
 const reverse=p.Mu<0;
 function group(n,size,atTop,count=0){
  const r=diameter(size)/2,offset=inset+tie/2+r;
  const y=atTop?top+offset:bottom-offset;
  const x=i=>center+(i/(n-1)-.5)*(w-2*offset);
  for(let i=0;i<n;i++)dot(x(i),y,r,atTop===reverse?rust:teal);
  for(let i=0;i<count;i++){
   const index=count===2?i*(n-1):i+(n-count)/2;
   dot(x(index),y+(atTop?1:-1)*(2*r+q.gap*scale),r,rust);
  }
 }
 group(q.outer,q.tSize,reverse,q.inner);
 group(q.opp,q.oppSize,!reverse);
 const radius=diameter(q.sideSize)/2;
 for(let i=1;i<=q.sides;i++)for(const sign of [-1,1]){
  dot(center+sign*(w/2-inset-tie/2-radius),top+inset+(175-2*inset)*i/(q.sides+1),radius,blue);
 }
 const title=(reverse?'頂':'底')+'排 '+q.outer+'-D'+q.tSize;
 text(248,reverse?26:177,title,rust);
 if(q.inner)text(248,reverse?51:152,'內排 '+q.inner+'-D'+q.tSize,rust);
 text(248,reverse?177:26,(reverse?'底':'頂')+'排 '+q.opp+'-D'+q.oppSize,teal);
 text(248,94,'每側 '+q.sides+'-D'+q.sideSize,blue);
 text(250,118,p.legs+'肢 D'+p.tieSize+' @ '+q.spacing+' mm',teal);
 return finish(p.b+' × '+p.h+' mm，'+(q.inner?'淨距 '+q.gap+' mm':'受拉筋單排'));
}

export function redesignPanel(c,node,trendForm){
 const root=node('details',undefined,'redesign');
 root.append(node('summary',c.loading?'第 3 小題　10 分｜重算自重、內力與配筋':c.resize?'第 2 小題　15 分｜重設梁斷面與配筋':'延伸練習｜調整斷面、重新選配與驗算'));
 root.addEventListener('toggle',()=>{
  if(!root.open||root.childElementCount>1)return;
  const p=c.params,start=initialPlan(p),q={...start},top=topTension(p);
  const grid=node('div',undefined,'trend-fields'),controls={};
  function choices(name,items){
   const control=controls[name];
   control.replaceChildren(...items.map(v=>new Option(name.endsWith('Size')?'D'+v:name==='inner'&&!v?'單排':v+'',v)));
   control.value=String(q[name]);
  }
  function pick(name,title){
   const label=node('label',title),control=node('select');
   control.dataset.plan=name;
   label.append(control);grid.append(label);controls[name]=control;
   choices(name,sectionOptions[name]??options[name]??innerOptions(q.outer));
   control.onchange=()=>{
    q[name]=Number(control.value);
    if(name==='outer'){
     if(!innerOptions(q.outer).includes(q.inner))q.inner=0;
     choices('inner',innerOptions(q.outer));
    }
    refresh();
   };
  }
  pick('b','梁寬 b（mm）');
  pick('h','梁深 h（mm）');
  pick('tieSize','箍筋號數');
  pick('legs','箍筋總肢數');
  pick('tSize',(top?'頂':'底')+'筋號數（受拉面）');
  pick('outer','外排支數（含角筋）');
  pick('inner','排列與內排支數');
  pick('gap','排間淨距 mm');
  pick('oppSize',(top?'底':'頂')+'筋號數（對面）');
  pick('opp','對面支數（單排）');
  pick('sideSize','側筋號數');
  pick('sides','每側中間筋支數');
  pick('spacing','封閉箍筋間距 mm');
  const figure=node('figure'),actions=node('div',undefined,'trend-actions');
  const begin=node('button','依此配置開始驗算'),reset=node('button','還原原梁與配筋','secondary');
  begin.type=reset.type='button';actions.append(begin,reset);
  const work=node('div',undefined,'redesign-work');
  const panes=node('div',undefined,'redesign-layout');
  panes.append(figure,grid);
  const history=node('ol',undefined,'redesign-history');
  function refresh(){
   controls.gap.disabled=!q.inner;
   controls.gap.closest('label').hidden=!q.inner;
   figure.replaceChildren(layoutFigure(c,q));
   work.replaceChildren();begin.disabled=false;
  }
  reset.onclick=()=>{
   Object.assign(q,start);
   choices('inner',innerOptions(q.outer));
   for(const [key,el] of Object.entries(controls))el.value=String(q[key]);
   refresh();
  };
  begin.onclick=()=>{
   const {x,fields,steps,check,load}=redesignAnswer(p,q);
   begin.disabled=true;
   const heading=node('h4',load?'① 新斷面自重與兩組內力':'① 重算斷面與剪扭應力');
   heading.tabIndex=-1;
   const next=node('div');
   const details=(rows,title)=>{
    const det=examSolution({steps:rows},null,node,null,c).det;
    det.querySelector('summary').textContent=title;
    return det;
   };
   const geometry=trendForm({fields:check.fields,practice:true},(_,res)=>{
    if(res.correct!==check.fields.length)return '請訂正標示的斷面欄位。';
    if(!x.g.ok)return '剪扭合成應力超限。請調整斷面再驗，單靠加密箍筋無法解決。';
    if(x.errors.length)return x.errors.join('。')+'。請重新選配。';
    if(next.childElementCount)return '請繼續驗算下方配筋。';
    const steel=fields.filter(f=>f.id!=='d');
    const form=trendForm({fields:steel,practice:true},(_,grade)=>{
     if(grade.correct!==steel.length)return '請先訂正標示欄位，或展開本方案詳解。';
     const verdict=x.ok?'配置符合題設':'配置不足。'+x.issues.join('。');
     const record=planLabel(p,q)+'。'+verdict+'。';
     if(history.firstElementChild?.textContent!==record){
      history.prepend(node('li',record));
      if(history.children.length>3)history.lastElementChild.remove();
     }
     return verdict+'。';
    });
    form.setAttribute('aria-label',c.title+' 選配驗算');
    next.append(node('h4',load?'③ 逐組核對縱筋與共用箍筋':'② 核對縱筋、箍筋與間距'),
     node('p',(load?'An、彎曲所需 As 算至小數第 3 位。':'')+'應變用千分率。形心深度、間距上限與橫向肢距算至小數第 2 位。其他數值容許誤差 1%。請用未捨入的數值判斷。'),
     form,details(steps,'查看這組配置的逐步詳解'));
    return '斷面尺寸通過，請繼續驗算下方配筋。';
   });
   geometry.setAttribute('aria-label',c.title+' 斷面重算');
   geometry.addEventListener('input',()=>next.replaceChildren());
   const back=node('button','返回調整斷面與配筋','secondary');
   back.type='button';
   back.onclick=()=>{
    controls.b.focus({preventScroll:true});
    controls.b.closest('label').scrollIntoView({block:'center'});
   };
   const section=node('div');
   if(load)section.append(node('h4','② 重算斷面與兩組剪扭應力'));
   section.append(node('p','d 算至小數第 2 位，'+(load?'合成應力算至第 3 位，':'')+'其他數值容許誤差 1%。'),
    geometry,details(check.steps,'查看斷面檢核推導'),next);
   work.replaceChildren(heading,node('p',planLabel(p,q)));
   if(load){
    const slot=node('div');
    const actionsForm=trendForm({fields:load.fields,practice:true},(_,res)=>{
     if(res.correct!==load.fields.length)return '請訂正自重、載重組合或同一切面的內力。';
     if(!slot.childElementCount)slot.append(section);
     return '兩組內力正確，請繼續檢核下方斷面。';
    });
    actionsForm.setAttribute('aria-label',c.title+' 自重與內力重算');
    actionsForm.addEventListener('input',()=>{
     slot.replaceChildren();next.replaceChildren();geometry.reset();
     geometry.dispatchEvent(new Event('input'));
    });
    work.append(node('p','用選定的梁寬、梁深重算。A、B 分別按表 5.3.1(a)、(b)，填至小數第 3 位，請保留彎矩正負號。'),
     actionsForm,details(load.steps,'查看自重、組合與內力推導'),slot);
   }else work.append(section);
   work.append(back);
   heading.focus({preventScroll:true});heading.scrollIntoView({block:'start'});
  };
  const sample=node('details',undefined,'redesign-example');
  sample.append(node('summary','對照一組可行配置與標準解'));
  sample.addEventListener('toggle',()=>{
   if(!sample.open||sample.childElementCount>1)return;
   const ref=reference(c);
   const example=examSolution(ref,'本組僅供對照。可嘗試其他符合條件的排法。',node,null,c);
   sample.append(node('p',planLabel(p,ref.q)),layoutFigure(c,ref.q),example.det);
  });
  root.append(node('p',c.loading?'保留梁跨、支承、附加載重、活載重及相對偏心距。改寬或改深後重算自重，再分別檢查兩組內力。若原梁已符合尺寸要求，可沿用斷面重新選配。':'從原梁開始調整梁寬、梁深及配筋。保護層、材料與設計內力固定。先檢核斷面尺寸，再核對配筋。實務上改斷面須重評自重與內力。'),
   node('p','外圍為垂直封閉箍筋，內肢假設各自有效錨定且等距，只承擔剪力。保留平衡扭矩全值，剪力另預留最低量。計算限本斷面，錨定與耐震細節另核。'),
   node('p','粗粒料標稱最大粒徑 20 mm。受拉筋同徑，內排與外排垂直對齊。兩支內排對齊兩端，其餘對稱置中。對面單排，兩側各自等分。箍距採 10 mm 整倍數。'),
   node('p','剪力及最小配筋用全受拉筋形心 d。僅外排分攤該面抗扭縱筋，彎曲改用扣筋後形心 df。整排與扣筋後均需拉力控制且各排降伏。'),
   formulaReview('重新配筋',c.loading?[...loadingRules(p),...redesignRules]:redesignRules,null,'複習選配公式與鋼筋表'),panes,actions,work,history,sample);
  refresh();
 });
 return root;
}
