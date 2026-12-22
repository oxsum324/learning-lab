import {wholePanel} from './whole-panel.js?v=0.59.5';
import {rootFields,rootSteps,barRules,detailPlans,exampleDetail} from './bar-practice.js?v=0.59.5';
import {barPlot} from './bar-plot.js?v=0.59.5';
import {detailPanel} from './bar-panel.js?v=0.59.5';
import {peakFields,peakEnvelopeFields,supportFields} from './continuous-cuts.js?v=0.59.5';
import {criticalRules,peakSteps,peakEnvelopeSteps,supportExercise,supportSteps} from './critical-steps.js?v=0.59.5';
import {supportSketch,momentSketch} from './critical-art.js?v=0.59.5';
import {analyseBeam,name,spanName} from './continuous.js?v=0.59.5';
import {referencePlans,schedule,propertyFields,loadFields,envelopeFields,checkSpan,trialName,trialSteps} from './continuous-bank.js?v=0.59.5';
import {continuousRules,geometrySteps,matrixSteps,envelopeSteps,steelSteps} from './continuous-steps.js?v=0.59.5';
import {sectionOptions,options} from '../rc-redesign.js?v=0.59.5';
import {formulaReview} from './formula-review.js?v=0.59.5';
import {canvas,teal,blue} from './case-art.js?v=0.59.5';

function diagram(plans,pattern){
 const g=canvas({model:'continuous',title:'連續梁整跨活載配置'});
 const dx=304/plans.length;
 plans.forEach(({L,b,h},i)=>{
  const x=28+i*dx,on=pattern[i+1]==='1';
  g.text(x+dx/2,22,pattern===''?'各組':on?'D＋L':'D',on?teal:blue);
  g.uniform(x+5,x+dx-5,on?36:67,96,4);
  g.box(x,96,dx,h/55,on?'#8ad8cc':'#dbeaf9');
  g.text(x+dx/2,139,b+'×'+h,teal,14);
  g.dim(x,x+dx,183,L+' m');
 });
 for(let i=0;i<=plans.length;i++){
  const x=28+i*dx;
  g.support(x,110,i?'roller':'pin');
  g.text(x,154,name(i));
 }
 return g.finish('僅首尾支承拘束扭轉 · 示意未按比例');
}

export function continuousCard(tc,idx,total,node,trendForm){
 const card=node('article',undefined,'paper trend-card continuous');
 card.id=tc.id;
 const title=node('h2',tc.title);
 title.tabIndex=-1;
 const plans=tc.plans.map(p=>({...p})),n=plans.length;
 const pick=(title,values,value,change,format=String)=>{
  const el=node('select');
  el.setAttribute('aria-label',title);
  for(const v of values)el.add(new Option(format(v),v));
  el.value=String(value);
  el.onchange=()=>change(el.value);
  return el;
 };
 const button=(title,click)=>{
  const el=node('button',title,'secondary');el.type='button';el.onclick=click;
  return el;
 };
 const solution=(title,steps,plots)=>{
  const d=node('details',undefined,'exam-solution');
  d.append(node('summary',title));
  d.ontoggle=()=>{
   if(!d.open||d.querySelector('ol'))return;
   const list=node('ol');
   for(const line of steps())list.append(node('li',line));
   d.insertBefore(list,d.children[1]??null);
   if(plots){
    const figures=node('div',undefined,'beam-figures');
    figures.append(...plots());d.insertBefore(figures,list);
   }
  };
  return d;
 };
 const intro=node('div',undefined,'beam-intro'),figure=node('div'),givens=node('div');
 givens.append(node('p','各跨滿布靜載 D₀（不含梁重）與可選活載 q，單位 tf/m。兩者共用有號偏心距 e。梁自重居中，γ＝2.4 tf/m³。'));
 plans.forEach((s,i)=>givens.append(node('p',`${spanName(i)}　L＝${s.L} m，D₀＝${s.dead}，q＝${s.live}，e＝${s.e} cm。`)));
 givens.append(node('p','L 為支承中心距。沿梁軸支承寬度（mm）為 '+tc.supports.map((w,i)=>name(i)+' '+w).join('、')+'。外加荷重由梁頂傳入，跨內無集中力或集中扭矩。'),node('p',tc.materials));
 intro.append(figure,givens);
 const note=node('p','支承均無沉陷，可承受下拉反力。兩端彎曲簡支，內支承梁身連續。僅首尾支承固定扭轉角，中間無扭矩反力。採線彈性，各跨的 E、G 及彎曲與扭轉折減係數分別相同，忽略翹曲拘束。改寬時保持梁中心線與 e 不變。');
 const original=solution('查看原斷面與配筋（各跨頂底各單排）',()=>tc.plans.map((p,i)=>spanName(i)+'　'+schedule(p)));
 const tabs=node('div',undefined,'beam-tabs'),body=node('section',undefined,'exam-part');
 const status=node('p',undefined,'beam-status');
 status.setAttribute('role','status');
 card.append(node('p',`連續梁包絡　${idx+1} / ${total}`,'eyebrow'),title,intro,note,original,
  formulaReview('連續梁分析與配筋檢核',[...continuousRules.slice(0,6),...criticalRules,...continuousRules.slice(6),...barRules]),tabs,status,body);
 let beam,stage=new URLSearchParams(location.search).get('step')==='9'?8:0,caseIndex=0,station=0,span=0,side=0,compare=false,upper=false;
 const forms=new Map(),passed=new Set(),judgments=new Map();
 const keys=['斷面','載重','軸線包絡','正彎矩','支承剪扭','配筋','反曲點','鋼筋截斷','整梁配筋'];
 const progress=()=>{
  const count=group=>[...passed].filter(k=>k.startsWith(group)).length;
  const full=judgments.size===n;
  const verdict=full?(Array.from(judgments.values()).every(Boolean)?'　第 6 步指定切面通過':'　第 6 步尚須調整'):'';
  body.querySelectorAll('[data-answer-key]').forEach(b=>{
   b.textContent=b.dataset.title+(passed.has(b.dataset.answerKey)?' ✓':'');
  });
  const ends=body.querySelector('[aria-label="檢核跨端"]');
  if(ends){
   const option=ends.selectedOptions[0];
   option.textContent=option.textContent.replace(/\d+\//,count('end'+span+'-'+side+'-')+'/');
  }
  const cuts=body.querySelector('[aria-label="包絡切面"]');
  if(cuts)beam.stations.forEach((s,i)=>{cuts.options[i].textContent=s.label+(passed.has('cut'+i)?' ✓':'');});
  status.textContent=`核對正確　斷面 ${count('geo')}/1　載重 ${count('case')}/${beam.cases.length}　切面 ${count('cut')}/${n*3}　極值 ${count('peak')}/${beam.cases.length+1}　支承 ${count('end')}/${2*n*beam.cases.length}　配筋 ${count('bar')}/${n}　反曲點 ${count('root')}/${beam.cases.length}　截斷 ${count('detail')}/${n*2}　整梁 ${count('whole')}/1${verdict}`;
 };
 function invalidate(key){
  forms.delete(key);passed.delete(key);
 }
 function recalc(){
  beam=analyseBeam(plans);
  forms.clear();passed.clear();judgments.clear();
  draw();
 }
 function draw(){
  figure.replaceChildren(diagram(plans,stage>=7||stage===3&&compare?'':beam.cases[caseIndex].code));
  for(const [i,b] of [...tabs.children].entries())b.setAttribute('aria-pressed',String(i===stage));
  body.replaceChildren();
  [dimensions,loading,envelopes,maxima,supports,reinforce,roots,curtailment,whole][stage]();
  progress();
 }
 function exercise(key,fields,title,steps,submit,plots){
  if(!forms.has(key)){
   const group=node('div'),extra=node('div');
   const form=trendForm({fields,practice:true},(_,result)=>{
    const correct=result.correct===fields.length;
    if(correct)passed.add(key);else passed.delete(key);
    const msg=submit?.(extra,correct)??'';
    progress();
    return msg;
   });
   form.addEventListener('input',()=>{
    passed.delete(key);
    if(key.startsWith('bar'))judgments.delete(Number(key.slice(3)));
    extra.replaceChildren();
    progress();
   });
   group.append(form,extra,solution(title,steps,plots));
   forms.set(key,group);
  }
  body.append(forms.get(key));
 }
 function variable(grid,i,key,label,list,format){
  const el=node('label',label);
  const select=pick(spanName(i)+' '+label,list,plans[i][key],value=>{
   plans[i][key]=Number(value);
   if(key==='b'||key==='h')recalc();
   else{
    invalidate('bar'+i);invalidate('whole');
    invalidate('detail'+i+'T');invalidate('detail'+i+'B');
    judgments.delete(i);
    if(['topSize','bottomSize','tieSize'].includes(key))
     for(const id of forms.keys())if(id.startsWith('end'+i+'-'))invalidate(id);
    draw();
   }
   body.querySelector('[data-param="'+key+i+'"]')?.focus({preventScroll:true});
  },format);
  select.dataset.param=key+i;
  el.append(select);grid.append(el);
 }
 function dimensions(){
  body.append(node('h3','1　原梁與新斷面的自重及相對勁度'),
   node('p','先用原尺寸計算。改任一跨尺寸，全部作答與檢核即清空，保留已選鋼筋。r 以 AB 跨的 EI/L 為基準。I、J 填入 m⁴ 數值的 1000 倍。'));
  const grid=node('div',undefined,'beam-choices');
  plans.forEach((s,i)=>{
   variable(grid,i,'b',spanName(i)+' 梁寬 mm',sectionOptions.b);
   variable(grid,i,'h',spanName(i)+' 梁深 mm',sectionOptions.h);
  });
  body.append(grid,button('還原整題原梁並清空作答',()=>{plans.forEach((s,i)=>Object.assign(s,tc.plans[i]));caseIndex=station=span=side=0;compare=false;recalc();}));
  exercise('geo',propertyFields(beam),'查看自重、I、J 及 r 推導',()=>geometrySteps(beam));
 }
 function loading(){
  const c=beam.cases[caseIndex];
  body.append(node('h3','2　配置活載並組立旋轉勁度矩陣'),
   node('p','A 為 1.4D。B 為 1.2D＋1.6L，從左至右每一碼 1 代表該跨加載，0 代表不加活載。請逐組計算，找出控制各切面的配置。u＝2EI₁θ/L₁，順時針正。正彎矩使底筋受拉，正偏心使 dT/dx 為負。'));
  const modes=node('div',undefined,'beam-modes');
  const select=pick('載重組合',['A','B'],c.code[0],v=>{caseIndex=v==='A'?0:1;draw();},v=>v==='A'?'A　純靜載':'B　逐跨配置');
  modes.append(select);
  plans.forEach((s,i)=>{
   const label=node('label'),input=node('input');
   input.type='checkbox';input.checked=c.code[i+1]==='1';input.disabled=caseIndex===0;
   input.onchange=()=>{caseIndex=1+((caseIndex-1)^(1<<(n-i-1)));draw();};
   label.append(input,' '+spanName(i)+' 活載');modes.append(label);
  });
  body.append(modes,node('p','目前配置　'+c.code));
  patternPicker('case');
  exercise('case'+caseIndex,loadFields(c),'查看 '+c.code+' 組矩陣、消去、回代與各切面內力',()=>matrixSteps(beam,c));
 }
 function envelopes(){
  const st=beam.stations[station];
  body.append(node('h3','3　支承中心線及跨中 Mu、Vu、Tu 包絡'),
   node('p','選擇切面，填各分量代數最小與最大值，並判斷最大絕對值來自哪一組。並列時選一組即可。左端向右 x 為正，V＝dM/dx。外端簡支彎矩免填。'),
   pick('包絡切面',beam.stations.map((_,i)=>i),station,v=>{station=Number(v);draw();},i=>beam.stations[i].label));
  exercise('cut'+station,envelopeFields(st),'查看 '+st.label+' 的各組內力及包絡',()=>envelopeSteps(st));
 }
 function patternPicker(key,all=false){
  const list=node('div',undefined,'beam-tabs');
  beam.cases.forEach(({code},i)=>{
   const b=button(code,()=>{caseIndex=i;compare=false;draw();});
   b.dataset.answerKey=key+i;
   b.dataset.title=code;
   b.setAttribute('aria-pressed',String(!(all&&compare)&&i===caseIndex));list.append(b);
  });
  if(all){
   const b=button('各組取大',()=>{compare=true;draw();});
   b.dataset.answerKey='peakAll';b.dataset.title='各組取大';
   b.setAttribute('aria-pressed',String(compare));list.append(b);
  }
  body.append(list);
 }
 function maxima(){
  const c=beam.cases[caseIndex];
  body.append(node('h3','4　逐跨求最大正彎矩'),
   node('p','以各跨左支承中心為 x＝0。比較淨跨內的候選點及兩支承面，填代數最大 M 與其位置。若全段無正彎矩，仍填實際最大值和位置，再選「無正彎矩」。'));
  patternPicker('peak',true);
  if(compare){
   body.append(node('p','各跨分別比較所有配置。並列時選任一控制組。'));
   exercise('peakAll',peakEnvelopeFields(tc,beam),'查看各組極值位置與正彎矩包絡',()=>peakEnvelopeSteps(tc,beam));
  }else{
   exercise('peak'+caseIndex,peakFields(tc,beam,c),'查看 '+c.code+' 組極值位置、跨中差異與同時內力',()=>peakSteps(tc,beam,c),null,()=>beam.spans.map((s,i)=>momentSketch(tc,s,i,c)));
  }
 }
 function supports(){
  const i=span,s=plans[i],c=beam.cases[caseIndex],key='end'+i+'-'+side+'-';
  const result=supportExercise(tc,s,i,c,side);
  body.append(node('h3','5　支承面及距面 d 的剪扭檢核'),
   node('p','左右端一律從本跨左支承中心量 x。以支承面受拉排求定位 d，再向跨內量。面上 M＝0 時以較小 d 定位。各切面按當地 M 重判受拉面，零彎矩取較大合成應力。V、T 填帶符號值。'),
   pick('檢核跨端',plans.flatMap((_,j)=>[2*j,2*j+1]),2*i+side,v=>{
    span=Math.floor(+v/2);side=+v%2;draw();
   },j=>{
    const k=Math.floor(j/2),end=j%2,mark='end'+k+'-'+end+'-';
    const done=beam.cases.filter((_,index)=>passed.has(mark+index)).length;
    return spanName(k)+'　'+name(k+end)+(end?' 左側':' 右側')+'　'+done+'/'+beam.cases.length;
   }),
   supportSketch(i,side),
   node('p',spanName(i)+'　'+schedule(s).replace(' @ ',' 間距 ')),
   node('p','兩處分別核對實際剪扭，不用距面 d 處需求取代面上需求。換主筋或箍筋號數會清除該跨本步作答。'));
  patternPicker(key);
  exercise(key+caseIndex,supportFields(result.end,result.checks),'查看 '+c.code+' 組定位、剪扭與斷面應力檢核',()=>supportSteps(tc,s,i,c,result));
 }
 function reinforce(){
  const i=span,s=plans[i],result=checkSpan(tc,beam,i,s);
  body.append(node('h3','6　各跨重新選配鋼筋與檢核'),
   node('p','每跨頂底各單排，側筋等分，最外兩肢為封閉箍筋，內肢只抵抗剪力。扭力低於門檻仍保留全值及最低量。零彎矩按兩面分別檢核。各組取同時內力，不能拼湊各項極值。'),
   node('p','配筋逐組核對兩支承面、兩個距面 d 切面、幾何跨中及淨跨最大 M 處。支承中心線僅供分析比較。未核錨定、接頭、支承抗拔或耐震細節。'),
   pick('選配跨別',plans.map((_,j)=>j),i,v=>{span=Number(v);draw();},j=>spanName(j)+'　'+plans[j].b+' × '+plans[j].h+' mm'));
  const grid=node('div',undefined,'beam-choices'),size=v=>'D'+v;
  for(const [key,face] of [['top','頂'],['bottom','底']]){
   variable(grid,i,key,face+'筋支數',options.outer);
   variable(grid,i,key+'Size',face+'筋號數',options.tSize,size);
  }
  variable(grid,i,'sides','每側支數',options.sides);
  variable(grid,i,'sideSize','側筋號數',options.sideSize,size);
  variable(grid,i,'tieSize','箍筋號數',sectionOptions.tieSize,size);
  variable(grid,i,'legs','箍筋肢數',sectionOptions.legs);
  variable(grid,i,'spacing','間距 mm',options.spacing);
  body.append(grid,node('p','先核對深度、組合應力及整跨判斷。尺寸通過後再核對箍筋與間距。可計算縱筋時，逐組加總該面彎曲需量（受壓取零）與抗扭份額，再取最大值。'));
  const needs=result.fields.filter(t=>['rate','limit','topNeed','bottomNeed'].includes(t.id));
  exercise('bar'+i,result.fields.filter(t=>!needs.includes(t)),'查看本跨控制條件與判斷',()=>steelSteps(result),(extra,correct)=>{
   judgments.set(i,result.ok);
   extra.replaceChildren();
   if(needs.length){
    extra.append(node('h4','此跨配筋需求與限距'),trendForm({fields:needs,practice:true},(_,r)=>{
     if(correct&&r.correct===needs.length)passed.add('bar'+i);
     progress();return '';
    }));
    passed.delete('bar'+i);
    extra.oninput=()=>{passed.delete('bar'+i);progress();};
   }
   return result.ok?'本跨通過。':'本跨須調整，展開控制條件可查看原因。';
  });
  const detail=node('details',undefined,'exam-solution');
  detail.append(node('summary','逐切面查閱同時內力、扣筋及應變詳解'));
  detail.ontoggle=()=>{
   if(!detail.open||detail.childElementCount>1)return;
   const list=node('ol');
   function display(k){list.replaceChildren(...trialSteps(result.tests[k]).map(line=>node('li',line)));}
   detail.append(pick('配筋計算詳解',result.tests.map((_,j)=>j),0,display,j=>trialName(result.tests[j])),list);
   display(0);
  };
  const reference=solution('查看一組可行設計（重新計入自重及勁度）',()=>{
   const refs=referencePlans(tc),model=analyseBeam(refs);
   return refs.flatMap((p,j)=>[spanName(j)+'　'+schedule(p),...steelSteps(checkSpan(tc,model,j,p))]);
  });
  reference.append(button('套用參考配置並清空本題作答',()=>{
   plans.splice(0,n,...referencePlans(tc));stage=0;compare=false;recalc();
  }));
  body.append(detail,reference);
 }
 function roots(){
  const c=beam.cases[caseIndex];
  body.append(node('h3','7　各組反曲點的位置與數量'),
   node('p','從每跨左支承中心量 x。求 M＝0 的判別式 Δ＝VL²＋2w ML，檢查淨跨內是否變號。位置由小到大填，沒有的欄位填 0，支承軸線與淨跨端點不計。'));
  patternPicker('root');
  exercise('root'+caseIndex,rootFields(tc,beam,c),'查看 '+c.code+' 組求根與各跨反曲點圖',()=>rootSteps(tc,beam,c),
   null,()=>beam.spans.map((_,i)=>barPlot(tc,beam,i,c)));
 }
 function curtailment(){
  const i=span,s=plans[i],id='detail'+i+(upper?'T':'B');
  body.append(node('h3','8　依包絡線選截點，檢核伸展及錨定'),
   node('p','各跨頂、底單排分別練習，未截面維持第 6 步配筋。僅截純彎曲加筋，角筋、側筋及抗扭配筋全程保留。配筋和截斷分開評分。'),
   node('p','非主要抗側力梁，未塗層直筋，Ktr 取零。端支承從支承面直伸至外緣前 40 mm，內支承假設可直通並越過另一面 2400 mm。無額外截斷箍筋。僅核單跨單面，鄰跨對筋、接頭、抗拔與耐震另核。'),
   pick('截斷跨別',plans.map((_,j)=>j),i,v=>{span=+v;draw();},j=>spanName(j)+'　'+plans[j].b+' × '+plans[j].h+' mm'),
   pick('截斷受拉面',[0,1],Number(upper),v=>{upper=!!Number(v);draw();},v=>v?'負彎矩頂筋':'正彎矩底筋'));
  if(!forms.has(id)){
   const mark=done=>{if(done)passed.add(id);else passed.delete(id);progress();};
   forms.set(id,detailPanel({tc,beam,i,s,top:upper,node,pick,solution,button,trendForm,mark}));
  }
  body.append(forms.get(id));
  const ref=solution('查看參考選配與截斷示例',()=>{
   const plans=detailPlans(tc),b=analyseBeam(plans);
   return plans.flatMap((p,j)=>[spanName(j)+'　'+schedule(p),...[false,true].map(top=>{
    const {model,points,result}=exampleDetail(tc,b,j,p,top);
    const action=model.cut?'截 '+model.cut+' 支，左右 x 為 '+points.map(x=>x.toFixed(3)).join('、')+' m':'全長續通';
    return (top?'頂筋':'底筋')+action+'。'+(result.ok?'此面符合題設。':result.issues.join('。'));
   })]);
  });
  ref.append(button('套用示例斷面與配筋，清空本題作答',()=>{
   plans.splice(0,n,...detailPlans(tc));compare=false;recalc();
  }));
  body.append(ref);
 }
 let wholeSeed;
 function whole(){
  if(!forms.has('whole')){
   const mark=done=>{if(done)passed.add('whole');else passed.delete('whole');progress();};
   const replace=(p,seed)=>{plans.splice(0,n,...p);compare=false;wholeSeed=seed;recalc();};
   forms.set('whole',wholePanel({tc,beam,plans,node,pick,button,solution,trendForm,mark,replace,seed:wholeSeed}));
   wholeSeed=null;
  }
  body.append(forms.get('whole'));
 }
 keys.forEach((label,i)=>tabs.append(button((i+1)+' '+label,()=>{stage=i;draw();})));
 recalc();
 return card;
}
