import {twoLoads,compact} from './variant-bank.js?v=0.53.0';

const supports={
 pin:'鉸支承限制水平與鉛直位移，可自由轉動。自由體圖要列兩個反力分量。',
 'column-top':'上端鉸接，導向支承限制橫向位移，容許轉動與沿柱軸縮短。',
 ceiling:'上方鉸接點限制平移。理想桁架桿件沿桿軸傳力，節點可轉動。',
 roller:'水平面滾支承容許水平位移和轉動，反力沿鉛直方向。若題給沉陷，請計入指定移位。',
 vertical:'鉛直連桿沿軸傳力。本題可承受拉壓，注意指定移位的正負號。',
 fixed:'固定端限制平移及轉動，平面模型可提供水平反力、鉛直反力與反力矩。'
};
const vectors={
 load:'外載',uniform:'均佈載重',P:'集中力',P1:'第一集中力 P₁',P2:'第二集中力 P₂',RA:'A 端反力',RB:'B 端反力',
 V:'剪力',weight:'重量',uplift:'上舉水壓',skin:'樁周摩擦力',tip:'樁端抵抗力',seepage:'滲流方向',
 flow:'水流',friction:'底面摩擦力',thrust:'水平推力','wall-motion':'牆身移動方向','earth-pressure':'側向土壓',
 'soil-reaction':'地盤反力','drain-top':'頂面排水','drain-bottom':'底面排水',settlement:'位移方向',
 'reaction-change':'反力變化',redundant:'贅力',compression:'壓力',tension:'拉力',displacement:'位移',
 drift:'層間位移',impulse:'衝量',excitation:'外力',restoring:'恢復力','base-reaction':'基底反力',
 'torsion-x':'扭矩造成的水平分力','torsion-y':'扭矩造成的鉛直分力','shear-flow':'封閉剪流',
 'VM-left':'左端彎矩剪力','VM-right':'右端彎矩剪力',sigma1:'軸向總主應力',sigma3:'總圍壓',
 'web-shear':'腹板剪力',bond:'黏結力',clockwise:'順時針力矩',counterclockwise:'逆時針力矩'
};
function direction(e){
 if(e.dataset.dir)return e.dataset.dir;
 const d=k=>Number(e.getAttribute(k+'2'))-Number(e.getAttribute(k+'1'));
 const x=d('x'),y=d('y');
 if(!x&&!y)return '';
 return (Math.abs(y)>Math.abs(x)*.4?y>0?'向下':'向上':'')+(Math.abs(x)>Math.abs(y)*.4?x>0?'向右':'向左':'');
}
function describeVector(e,c){
 const k=e.dataset.vector,p=c.params??{},alt=c.condition;
 if(k==='clockwise'||k==='counterclockwise')return vectors[k]+'。先定正轉方向，再把同一約定用於每個力矩項。';
 const label=vectors[k]??(k==='exam'?'圖示方向':k.startsWith('F')?'樓層力 '+k:k.startsWith('u')?'位移 '+k:'箭頭');
 let msg=label+' '+direction(e)+'。';
 if(c.model==='two-loads'&&(k==='P1'||k==='P2')){
  const x=twoLoads(p,alt)[k==='P1'?0:1];
  msg+='距 A '+compact(x)+' m，距 B '+compact(p.L-x)+' m。';
 }else if(['point','influence'].includes(c.model)&&k==='P'){
  const x=p.L*(alt?1-p.r:p.r);
  msg+='距 A '+compact(x)+' m，距 B '+compact(p.L-x)+' m。';
 }else if(k==='skin')msg+=alt?'負摩擦增加下壓需求。':'正摩擦與端承共同抵抗外載。';
 else if(k.startsWith('drain-'))msg+=alt?'僅頂面排水，底部不透水。':'兩個邊界均可排水，從層中點量至最近邊界。';
 else if(k==='uniform')msg+='線載重的合力通過受載區段的中點。';
 else msg+=c.title||c.model||'依圖上座標與題設辨認作用對象。';
 return msg;
}
const explain={
 'L/3':'由相鄰刻度量起，每一小段均為全跨的三分之一。',
 'd':'有效深度從受壓緣量到受拉鋼筋形心。',
 'x':'請依圖上標示的座標軸和正方向判讀。',
 'A':'A 為題圖標示的端點，量距時請確認起算位置。',
 'B':'B 為題圖標示的端點。對 B 取矩，通過 B 的力不貢獻力矩。'
};
function labelNote(t,c){
 const s=t.textContent.trim(),name=s.split(/\s*[=＝]/)[0].trim();
 const key=name.normalize('NFKC');
 if(c.model==='two-loads'&&['P1','P2'].includes(key)){
  const x=twoLoads(c.params,c.condition)[key==='P1'?0:1];
  return s+'，向下。距 A '+compact(x)+' m，距 B '+compact(c.params.L-x)+' m。';
 }
 if(c.model==='buckling'&&c.columnEnd){
  if(key==='K'&&c.basis==='design')return s+'。題目指定採固定－自由的設計建議值。理想柱的理論值 2.0 不另乘入。';
  if(key==='K')return s+'。'+(c.columnEnd==='e'?'固定－自由的理論值。2.1 是另一種設計取值，本題只用 2.0。':'雙鉸且無側移，理論有效長度等於柱長。');
  if(key==='Le')return s+'。有效長度等於 K 乘實際柱長 L，端部影響只計一次。';
  if(s==='自由端')return '上端可轉動、可側移。軸心壓力沿柱軸向下作用。';
  if(s==='固定端')return '下端固定，平移與轉動均受拘束。';
  if(s==='鉸接')return '鉸端可轉動，不能側移。';
 }
 const line=c.drawing?.labels?.find(x=>x.includes(' '+key+'＝'));
 const meaning=line?.split('＝')[0];
 if(meaning)return s+'　'+meaning+(c.condition?'，依本次改條件的數值讀圖。':'。');
 if(Object.hasOwn(explain,s)&&!(s==='d'&&!['rc-flexure','rc-shear','tbeam'].includes(c.model)))return s+'　'+explain[s];
 const caption=t.ownerSVGElement.getAttribute('aria-label')?.split('，')[0]||c.title;
 return s+(caption&&caption!==s?'　·　'+caption:'');
}
const make=(tag,text,cls)=>{const el=document.createElement(tag);if(text)el.textContent=text;if(cls)el.className=cls;return el;};

// The same captions are used by the touch reader and the question audit.
export function diagramAnnotations(svg,c={}){
 const notes=[];
 for(const e of svg.querySelectorAll('[data-vector],[data-support],text')){
  if(e.dataset.vector){
   const text=describeVector(e,c);
   notes.push([e,text,'force']);
   if(e.tagName==='line'&&e.nextElementSibling?.tagName==='path')notes.push([e.nextElementSibling,text,'force']);
  }else if(e.dataset.support)notes.push([e,supports[e.dataset.support]??supports.fixed,'support']);
  else if(e.textContent.trim())notes.push([e,labelNote(e,c),'label']);
 }
 return notes;
}

// Keep authored geometry unchanged. The select offers the same annotations
// as touch targets, even for coincident lines or very small diagram labels.
export function readDiagram(svg,c={}){
 const wrap=make('div','','diagram-reader'),tools=make('div','','diagram-tools');
 const note=make('div','','diagram-detail'),select=make('select');
 note.setAttribute('role','status');note.hidden=true;
 select.setAttribute('aria-label','圖上標註');select.add(new Option('點圖或選標註',''));
 const marks=[],options=new Map();
 function reset(){
  wrap.querySelectorAll('.diagram-current').forEach(e=>e.classList.remove('diagram-current'));
  note.hidden=true;note.textContent='';select.value='';
 }
 function choose(i){
  reset();if(!i)return;
  const target=marks[Number(i)-1];if(!target)return;
  target.e.classList.add('diagram-current');
  note.textContent=target.text;note.hidden=false;select.value=i;
 }
 select.onchange=()=>choose(select.value);
 function mark(e,text,kind){
  const key=kind+'|'+text;
  if(!options.has(key)){
   const index=String(marks.push({text,e,kind}));
   options.set(key,index);
   select.add(new Option(text.length>32?text.slice(0,32)+'…':text,index));
  }
  e.dataset.read=options.get(key);
  e.dataset.ink=kind;
 }
 for(const note of diagramAnnotations(svg,c))mark(...note);
 svg.onclick=ev=>{
  let el=ev.target.closest('[data-read]');
  if(!el){
   let min=19;
   for(const e of svg.querySelectorAll('[data-read]')){
    const b=e.getBoundingClientRect();if(!b.width&&!b.height||getComputedStyle(e).visibility==='hidden')continue;
    const d=Math.hypot(Math.max(b.left-ev.clientX,0,ev.clientX-b.right),Math.max(b.top-ev.clientY,0,ev.clientY-b.bottom));
    if(d<min){min=d;el=e;}
   }
  }
  if(el){
   choose(el.dataset.read);
   if(!el.classList.contains('diagram-current')){
    svg.querySelector('.diagram-current')?.classList.remove('diagram-current');
    el.classList.add('diagram-current');
   }
  }else reset();
 };
 tools.append(select);
 for(const [kind,label]of [['label','標註'],['force','箭頭']]){
  if(!marks.some(m=>m.kind===kind))continue;
  const b=make('button',label,'secondary');
  b.type='button';b.setAttribute('aria-label','顯示'+label);b.setAttribute('aria-pressed','true');
  b.onclick=()=>{
   reset();
   const off=wrap.classList.toggle('mask-'+kind);
   b.setAttribute('aria-pressed',String(!off));b.textContent=off?'＋'+label:label;
   marks.forEach((m,i)=>{if(m.kind===kind)select.options[i+1].hidden=select.options[i+1].disabled=off;});
  };
  tools.append(b);
 }
 wrap.append(svg,tools,note);
 return wrap;
}
