// Parameter experiments: a moving picture beside a chart, one main slider with a
// play button, and the remaining parameters below.
import {LAB_MODULES,LAB_TOPICS} from './lab/modules.js?v=0.73.0';
import {TONE,textScale} from './lab/stage.js?v=0.73.0';
import structural from './lab/structural.js?v=0.73.0';
import concrete from './lab/concrete.js?v=0.73.0';
import steel from './lab/steel.js?v=0.73.0';
import dynamics from './lab/dynamics.js?v=0.73.0';
import soil from './lab/soil.js?v=0.73.0';
import examStructural from './lab/exam-structural.js?v=0.73.0';
import examConcrete from './lab/exam-concrete.js?v=0.73.0';
import examSteel from './lab/exam-steel.js?v=0.73.0';
import examDynamics from './lab/exam-dynamics.js?v=0.73.0';
import examSoil from './lab/exam-soil.js?v=0.73.0';
import {examIndex} from './exam-index.js?v=0.73.0';
import {mathView} from './math-view.js?v=0.73.0';

export const LAB_VIEWS={...structural,...concrete,...steel,...dynamics,...soil,...examStructural,...examConcrete,...examSteel,...examDynamics,...examSoil};
const NS='http://www.w3.org/2000/svg',SWEEP=13,RUN=11,HOLD=1.8,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));

// Whether the reader last chose to play or to pause. Without a choice, follow the system.
const motionKey='learning-lab:lab-motion:v1';
function savedMotion(){try{return localStorage.getItem(motionKey);}catch{return null;}}
function keepMotion(on){try{localStorage.setItem(motionKey,on?'play':'pause');}catch{}}

function el(tag,text,cls){
 const n=document.createElement(tag);
 if(text!==undefined)n.textContent=text;
 if(cls)n.className=cls;
 if(tag==='button')n.type='button';
 return n;
}
function icon(d){
 const svg=document.createElementNS(NS,'svg'),path=document.createElementNS(NS,'path');
 svg.setAttribute('viewBox','0 0 48 32');svg.setAttribute('aria-hidden','true');svg.setAttribute('class','lab-icon');path.setAttribute('d',d);svg.append(path);return svg;
}

// Where the main parameter stands after p seconds of playing, and back again.
export function playValue(play,lo,hi,p){
 if(play==='sweep')return lo+(hi-lo)*(1-Math.cos(2*Math.PI*p/SWEEP))/2;
 return lo+(hi-lo)*Math.min(1,(p%(RUN+HOLD))/RUN);
}
export function playTime(play,lo,hi,v){
 const f=clamp((v-lo)/(hi-lo||1),0,1);
 return play==='sweep'?Math.acos(1-2*f)/(2*Math.PI)*SWEEP:f>=1?0:f*RUN;
}
export function rangeOf(mod,vals,control){
 return LAB_VIEWS[mod.id].limits?.(vals)[control.id]??[control.min,control.max];
}
// Keep every value inside its present range.
export function settle(mod,vals){
 for(const c of mod.controls)if(!c.options){const [lo,hi]=rangeOf(mod,vals,c);vals[c.id]=clamp(vals[c.id],lo,hi);}
 return vals;
}
export const valueText=(c,v)=>`${c.digits===undefined?Math.round(v/(c.step??1))*(c.step??1):v.toFixed(c.digits)}${c.unit?' '+c.unit:''}`;

export function mountMechanicsLab(root,{topicId,onNavigate}){
 const asked=LAB_MODULES.find(m=>m.id===new URLSearchParams(globalThis.location?.search??'').get('lab'));
 let mod=asked??LAB_MODULES.find(m=>m.topic===topicId)??LAB_MODULES[0];
 const states=Object.fromEntries(LAB_MODULES.map(m=>[m.id,{...m.defaults}])),still=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;
 const chosen=savedMotion();let playing=chosen?chosen==='play':!still,rate=1,clock=0,phase=0,frame=0,last=0,tween=null,onscreen=true,view=null,parts=null,pointer=null;
 const vals=()=>states[mod.id],narrow=globalThis.matchMedia?.('(max-width: 760px)');
 const fit=()=>textScale(narrow?.matches?1.2:1);
 fit();narrow?.addEventListener?.('change',()=>{fit();change();});

 const banner=el('header',undefined,'view-banner lab-banner');
 banner.append(el('p',`參數實驗 · 五科共 ${LAB_MODULES.length} 個`,'eyebrow'),el('h1','結構力學互動參數實驗室'),el('p','左圖看構件怎麼動，右圖看數值落在曲線哪裡。拉動參數或按播放，觀察控制條件在哪一刻改變。'));
 const topics=el('div',undefined,'lab-topics'),cards=el('div',undefined,'lab-cards'),stage=el('div',undefined,'lab-workbench'),topicButtons=new Map();
 topics.setAttribute('role','group');topics.setAttribute('aria-label','選擇科目');cards.setAttribute('role','group');cards.setAttribute('aria-label','選擇實驗');
 for(const [id,name] of LAB_TOPICS){const b=el('button',name,'lab-topic');b.onclick=()=>choose(LAB_MODULES.find(m=>m.topic===id));topics.append(b);topicButtons.set(id,b);}
 root.replaceChildren(banner,topics,cards,stage);

 function choose(next){
  if(next===mod)return;
  mod=next;clock=0;tween=null;pointer=null;build();
 }
 function drawCards(){
  for(const [id,b] of topicButtons)b.setAttribute('aria-pressed',String(id===mod.topic));
  cards.replaceChildren(...LAB_MODULES.filter(m=>m.topic===mod.topic).map(m=>{
   const b=el('button',undefined,'lab-card'),on=m===mod;b.setAttribute('aria-pressed',String(on));const name=el('span',undefined,'lab-card-name');name.append(el('strong',m.short),el('small',`相關歷屆 ${m.exams.length} 題`));b.append(icon(m.icon),name);b.onclick=()=>choose(m);return b;
  }));
 }
 function control(c){
  const v=vals(),wrap=el('div',undefined,'lab-slider-item'),head=el('div',undefined,'lab-slider-head'),id='lab-'+mod.id+'-'+c.id;
  if(c.options){
   if(c.options.length<=3&&c.options.every(o=>o[1].length<=15)){
    const box=el('div',undefined,'lab-choice'),name=el('span',c.label,'lab-choice-name'),buttons=c.options.map(([value,text])=>{const b=el('button',text);b.onclick=()=>{v[c.id]=value;change();};box.append(b);return [value,b];});
    box.setAttribute('role','group');box.setAttribute('aria-label',c.label);head.append(name);wrap.append(head,box);
    return {c,wrap,sync(){for(const [value,b] of buttons)b.setAttribute('aria-pressed',String(v[c.id]===value));}};
   }
   const label=el('label',c.label),select=el('select');select.id=id;label.htmlFor=id;for(const [value,text] of c.options)select.add(new Option(text,value));
   select.onchange=()=>{v[c.id]=c.options[select.selectedIndex][0];change();};head.append(label);wrap.append(head,select);return {c,wrap,sync(){select.value=String(v[c.id]);}};
  }
  const label=el('label',c.label),out=el('output',undefined,'lab-slider-val'),input=el('input');input.type='range';input.id=id;label.htmlFor=id;out.htmlFor=id;
  input.oninput=()=>{v[c.id]=Number(input.value);if(c.id===mod.main&&mod.play!=='time')pause();tween=null;change();};
  head.append(label,out);wrap.append(head,input);
  return {c,wrap,sync(){
   const [lo,hi]=rangeOf(mod,v,c),exact=hi!==c.max&&c.digits===2&&mod.play==='run';input.min=String(lo);input.max=String(hi);input.step=exact?'any':String(c.step);
   input.value=String(v[c.id]);out.textContent=valueText(c,v[c.id]);input.setAttribute('aria-valuetext',out.textContent);input.style?.setProperty('--at',(100*(v[c.id]-lo)/(hi-lo||1)).toFixed(1)+'%');
  }};
 }
 function build(){
  drawCards();
  const consoleBox=el('section',undefined,'lab-console'),head=el('header',undefined,'lab-console-head'),names=el('div'),pill=el('strong',undefined,'lab-pill');
  names.append(el('p',mod.subject+' · 參數實驗','lab-kicker'),el('h2',mod.title),el('p',mod.subtitle,'lab-sub'));head.append(names,pill);
  const panels=el('div',undefined,'lab-panels'),slots=['scene','chart'].map(kind=>{const fig=el('figure',undefined,'lab-slot is-'+kind),art=el('div',undefined,'lab-art'),cap=el('figcaption');fig.append(art,cap);panels.append(fig);return {art,cap};});
  slots[0].cap.textContent='動畫：'+mod.motion;
  const chart=slots[1].art;
  const point=e=>{const box=chart.getBoundingClientRect(),svg=view?.chart;if(!svg||!box.width)return;const [, ,w,h]=svg.getAttribute('viewBox').split(' ').map(Number);pointer=[(e.clientX-box.left)/box.width*w,(e.clientY-box.top)/box.height*h];view.probe?.(...pointer);};
  chart.onpointermove=point;chart.onpointerdown=point;chart.onpointerleave=()=>{pointer=null;view?.probe?.(null,0);};
  const all=mod.controls.map(control),main=all.find(x=>x.c.id===mod.main),bar=el('div',undefined,'lab-transport'),play=el('button',undefined,'lab-play'),speed=el('button',undefined,'lab-speed');
  play.onclick=()=>{playing?pause():start();keepMotion(playing);if(playing)quiet?.remove();};speed.onclick=()=>{rate=rate===1?2:rate===2?.5:1;showPlay();};bar.append(play,main.wrap,speed);
  const quiet=still&&!playing?el('p','這台裝置設定為減少動態效果，所以先暫停。按「播放」就會開始，之後會記住您的選擇。','lab-quiet'):null,note=el('p',undefined,'lab-note'),kpis=el('div',undefined,'lab-kpis');consoleBox.append(head,panels,bar,...(quiet?[quiet]:[]),note,kpis);

  const lower=el('div',undefined,'lab-lower'),controls=el('section',undefined,'lab-controls paper'),aside=el('section',undefined,'lab-aside paper');
  controls.append(el('h3','其他參數'));for(const x of all)if(x!==main)controls.append(x.wrap);
  const presets=el('div',undefined,'lab-presets');for(const p of [...mod.presets,{label:'回到預設值',values:mod.defaults}]){const b=el('button',p.label,'secondary');b.onclick=()=>move(p.values);presets.append(b);}
  const formulas=el('div',undefined,'lab-formulas');for(const f of mod.formulas)formulas.append(mathView(el,f,mod.topic));
  const exams=el('div',undefined,'lab-exams');for(const q of mod.exams){const b=el('button',undefined,'secondary');b.append(el('b',`${q.year}-${q.no}`),el('span',examIndex[mod.topic][q.year][q.no-1].title));b.onclick=()=>onNavigate?.({topic:mod.topic,view:'trends',question:q.id,year:q.year});exams.append(b);}
  const links=el('div',undefined,'lab-links'),lesson=el('button',`對應課次 D${String(mod.relatedDay).padStart(2,'0')}`,'secondary'),library=el('button','本科公式','secondary');
  lesson.onclick=()=>onNavigate?.({topic:mod.topic,view:'practice',day:mod.relatedDay});library.onclick=()=>onNavigate?.({topic:mod.topic,view:'formulas'});links.append(lesson,library);
  aside.append(el('h3','情境'),presets,el('h3','歷屆相關題'),exams,el('h3','公式'),formulas,el('h3','計算條件'),el('p',mod.basis,'lab-basis'),links);lower.append(controls,aside);
  stage.replaceChildren(consoleBox,lower);
  parts={all,pill,slots,play,speed,note,kpis:null,kpiBox:kpis,box:consoleBox};watch(consoleBox);
  if(mod.play!=='time'){const [lo,hi]=rangeOf(mod,vals(),main.c);phase=playTime(mod.play,lo,hi,vals()[mod.main]);}
  showPlay();render();wake();
 }
 function render(){
  const v=settle(mod,vals()),show=LAB_VIEWS[mod.id],r=show.compute(v),tone=show.tone(r);
  view=show.draw(r);parts.slots[0].art.replaceChildren(view.scene);parts.slots[1].art.replaceChildren(view.chart);
  parts.pill.textContent=show.label?.(r)??r.zoneLabel;parts.pill.className='lab-pill is-'+tone;parts.box.style?.setProperty('--tone',TONE[tone]);parts.note.textContent=r.modeNote;
  const rows=show.kpis(r);
  if(!parts.kpis){parts.kpis=rows.map(()=>{const card=el('div',undefined,'lab-kpi'),name=el('span'),value=el('strong'),unit=el('small');card.append(name,value,unit);parts.kpiBox.append(card);return [name,value,unit];});}
  rows.forEach((row,i)=>row.forEach((s,j)=>{if(parts.kpis[i][j].textContent!==s)parts.kpis[i][j].textContent=s;}));
  const key=view.legend.map(l=>l.join()).join('|');if(parts.key!==key){parts.key=key;parts.slots[1].cap.replaceChildren(...view.legend.map(([color,name,kind])=>{const s=el('span',undefined,'lab-key'),i=el('i',undefined,kind?'is-'+kind:'');i.style?.setProperty('--key',color);s.append(i,name);return s;}));}
  for(const x of parts.all)x.sync();
  view.tick(clock);if(pointer)view.probe?.(...pointer);
 }
 function change(){render();wake();}
 // Glide to a preset so the reader sees which way things move.
 function move(target){
  const v=vals(),from={...v},to={...v,...target};if(mod.play!=='time')pause();
  for(const c of mod.controls)if(c.options)v[c.id]=to[c.id];
  if(still&&!playing&&chosen!=='play'){Object.assign(v,to);change();return;}
  tween={from,to,at:0};wake();
 }
 function start(){playing=true;tween=null;if(mod.play!=='time'){const c=mod.controls.find(x=>x.id===mod.main),[lo,hi]=rangeOf(mod,vals(),c);phase=playTime(mod.play,lo,hi,vals()[mod.main]);}showPlay();wake();}
 function pause(){playing=false;showPlay();}
 function showPlay(){parts.play.textContent=playing?'❚❚ 暫停':'▶ 播放';parts.play.setAttribute('aria-pressed',String(playing));parts.speed.textContent=(rate===.5?'0.5':rate)+'×';parts.speed.setAttribute('aria-label','播放速度 '+parts.speed.textContent+'，按一下切換');}
 const active=()=>onscreen&&root.isConnected!==false&&!globalThis.document.hidden&&!root.closest?.('.view')?.hidden;
 function step(now){
  frame=0;if(!active())return;
  const dt=Math.min(.05,(now-last)/1000)*rate;last=now;let changed=false;
  if(tween){
   tween.at=Math.min(1,tween.at+dt/rate/.55);const e=1-(1-tween.at)**3,v=vals();
   for(const c of mod.controls)if(!c.options)v[c.id]=tween.from[c.id]+(tween.to[c.id]-tween.from[c.id])*e;
   if(tween.at===1){Object.assign(v,tween.to);tween=null;}changed=true;
  }
  if(playing){
   clock+=dt;
   if(mod.play!=='time'&&!tween){phase+=dt;const c=mod.controls.find(x=>x.id===mod.main),[lo,hi]=rangeOf(mod,vals(),c);vals()[mod.main]=playValue(mod.play,lo,hi,phase);changed=true;}
  }
  if(changed)render();else view.tick(clock);
  if(playing||tween)frame=requestAnimationFrame(step);
 }
 function wake(){if(frame||!playing&&!tween||!active())return;last=globalThis.performance.now();frame=requestAnimationFrame(step);}
 const observer='IntersectionObserver' in globalThis?new IntersectionObserver(list=>{onscreen=list.at(-1).isIntersecting;wake();}):null;
 function watch(node){observer?.disconnect();onscreen=true;observer?.observe(node);}
 globalThis.document.addEventListener?.('visibilitychange',wake);

 build();
 return {wake,selectTopic(topic){if(topic!==mod.topic)choose(LAB_MODULES.find(m=>m.topic===topic)??mod);}};
}
