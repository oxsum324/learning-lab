import {initialPlan,options,innerOptions} from '../rc-redesign.js?v=0.36.0';
import {bars} from '../rebar.js?v=0.36.0';
import {canvas,teal,blue,rust} from './case-art.js?v=0.36.0';
import {examSolution} from './exam-bank.js?v=0.36.0';
import {formulaReview} from './formula-review.js?v=0.36.0';
import {planLabel,redesignAnswer,redesignRules,reference} from './redesign-bank.js?v=0.36.0';

function layoutFigure(c,q){
 const {box,dot,text,finish,p}=canvas(c);
 const scale=175/p.h,w=p.b*scale,center=85,top=10,bottom=185;
 const diameter=n=>bars(1,n).diameter*scale;
 const tie=diameter(p.tieSize),inset=p.cover*scale+tie/2;
 box(center-w/2,top,w,175);
 box(center-w/2+inset,top+inset,w-2*inset,175-2*inset,'none',teal);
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
 text(248,118,'D'+p.tieSize+' @ '+q.spacing+' mm',teal);
 return finish(q.inner?'雙排對齊，排間淨距 '+q.gap+' mm':'受拉筋單排');
}

export function redesignPanel(c,node,trendForm){
 const root=node('details',undefined,'redesign');
 root.append(node('summary','延伸練習｜重新選配與驗算'));
 root.addEventListener('toggle',()=>{
  if(!root.open||root.childElementCount>1)return;
  const p=c.params,start=initialPlan(p),q={...start},top=p.Mu<0;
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
   choices(name,options[name]??innerOptions(q.outer));
   control.onchange=()=>{
    q[name]=Number(control.value);
    if(name==='outer'){
     if(!innerOptions(q.outer).includes(q.inner))q.inner=0;
     choices('inner',innerOptions(q.outer));
    }
    refresh();
   };
  }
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
  const begin=node('button','依此配置開始驗算'),reset=node('button','還原原配筋','secondary');
  begin.type=reset.type='button';actions.append(begin,reset);
  const work=node('div',undefined,'redesign-work'),status=node('p',undefined,'trend-result');
  status.setAttribute('role','status');
  const panes=node('div',undefined,'redesign-layout');
  panes.append(figure,grid);
  const history=node('ol',undefined,'redesign-history');
  function refresh(){
   controls.gap.disabled=!q.inner;
   controls.gap.closest('label').hidden=!q.inner;
   figure.replaceChildren(layoutFigure(c,q));
   status.textContent='';work.replaceChildren();begin.disabled=false;
  }
  reset.onclick=()=>{
   Object.assign(q,start);
   choices('inner',innerOptions(q.outer));
   for(const [key,el] of Object.entries(controls))el.value=String(q[key]);
   refresh();
  };
  begin.onclick=()=>{
   const {x,fields,steps}=redesignAnswer(p,q);
   if(x.errors.length){
    status.textContent=x.errors.join('。')+'。請重新選配。';
    return;
   }
   begin.disabled=true;
   const heading=node('h4','驗算選配斷面');
   heading.tabIndex=-1;
   const solution=examSolution({steps},'只檢核本題同一斷面。全梁錨定、延伸與耐震細節另核。',node,null,c).det;
   solution.querySelector('summary').textContent='查看這組配置的逐步詳解';
   const form=trendForm({fields,practice:true},(_,res)=>{
    const verdict=x.ok?'配置符合題設':'配置不足。'+x.issues.join('。');
    if(res.correct!==fields.length)return '先訂正標示欄位，或展開本方案詳解。';
    const record=planLabel(p,q)+'。'+verdict+'。';
    if(history.firstElementChild?.textContent!==record){
     history.prepend(node('li',record));
     if(history.children.length>3)history.lastElementChild.remove();
    }
    return verdict+'。';
   });
   form.setAttribute('aria-label',c.title+' 選配驗算');
   work.replaceChildren(heading,node('p',planLabel(p,q)+'。深度與間距上限請算至小數第 2 位，其餘數值容許誤差 1%。應變以千分率填答。'),form,solution);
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
  root.append(node('p','若原配筋不足，請提出修正方案。原配筋足夠時也能試配。下方先帶入原配置，斷面、保護層、材料、內力與箍筋號數固定。'),
   node('p','粗粒料標稱最大粒徑 20 mm。受拉筋同徑，內排與外排垂直對齊。兩支內排對齊兩端，其餘對稱置中。對面單排，兩側各自等分。箍距採 10 mm 整倍數。'),
   node('p','剪力及最小配筋用全受拉筋形心 d。僅外排分攤該面抗扭縱筋，彎曲改用扣筋後形心 df。整排與扣筋後均需拉力控制且各排降伏。'),
   formulaReview('重新配筋',redesignRules,null,'複習選配公式與鋼筋表'),panes,actions,status,work,history,sample);
  refresh();
 });
 return root;
}
