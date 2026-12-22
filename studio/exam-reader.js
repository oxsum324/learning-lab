import {examPages} from './exam-pages.js?v=0.55.3';

export function paperFor(q){
 const key=q.year+'-'+new URL(q.source).searchParams.get('s');
 const pages=examPages[key].map(([width,height,clips],i)=>({
  width,height,clips,url:`../assets/exams/${key}-${i+1}.webp`,number:i+1
 }));
 const previous=q.topic==='reinforced-concrete'&&q.year<=106&&q.no===2;
 const parts=pages.flatMap(page=>page.clips.map(([no,x,y,w,h])=>({page,no,x,y,w,h})));
 return {pages,question:parts.filter(c=>c.no===q.no),
  references:parts.filter(c=>!c.no||(previous&&c.no===1))};
}

function action(node,text,handler){
 const b=node('button',text,'secondary');
 b.type='button';b.onclick=handler;
 return b;
}

function scan(node,page,label){
 const img=node('img');
 img.alt=label;img.decoding='async';img.width=page.width;img.height=page.height;
 img.loading='lazy';img.src=page.url;
 return img;
}

// Open the whole sheet at the selected question. Keep the original card
// mounted so the student's calculations, focus and assessment survive.
function readSheet(node,pages,year,start,top){
 const dialog=node('dialog',undefined,'exam-reader');
 dialog.setAttribute('aria-label',year+' 年考選部原卷');
 const bar=node('div',undefined,'exam-tools'),position=node('strong');
 position.setAttribute('aria-live','polite');
 const pane=node('div',undefined,'exam-sheet');
 pane.tabIndex=0;
 let i=start-1,zoom=top?(window.innerWidth<680?2.5:1.5):1;
 const prev=action(node,'上頁',()=>show(i-1)),next=action(node,'下頁',()=>show(i+1));
 const minus=action(node,'縮小',()=>resize(zoom-0.5)),plus=action(node,'放大',()=>resize(zoom+0.5));
 const fit=action(node,'適寬',()=>resize(1)),close=action(node,'關閉',()=>dialog.close());
 function resize(z){
  const {scrollLeft,scrollTop,clientWidth,clientHeight}=pane;
  const ratio=z/zoom;
  zoom=z;minus.disabled=z<=1;plus.disabled=z>=5;
  pane.firstChild.style.width=z*100+'%';
  pane.scrollTo((scrollLeft+clientWidth/2)*ratio-clientWidth/2,(scrollTop+clientHeight/2)*ratio-clientHeight/2);
  position.textContent=`${i+1} / ${pages.length} 頁 · ${100*z}%`;
 }
 function show(index,y=0){
  i=index;const page=pages[i];
  prev.disabled=i===0;next.disabled=i===pages.length-1;
  pane.replaceChildren(scan(node,page,`${year} 年考選部原卷第 ${i+1} 頁`));
  resize(zoom);
  const width=pane.firstChild.clientWidth;
  pane.scrollTo(y?width*.04:0,Math.max(0,y/page.width*width-12));
 }
 bar.append(position,close,prev,next,minus,plus,fit);
 dialog.append(bar,pane);
 document.body.append(dialog);
 dialog.onclose=()=>dialog.remove();
 dialog.showModal();show(i,top);
}

export function examReader(q,node){
 const {pages,question,references}=paperFor(q);
 const box=node('div',undefined,'exam-excerpt');
 const header=node('div',undefined,'past-meta');
 header.append(node('strong','考選部原題 · 點圖放大'),action(node,'整卷翻閱',()=>readSheet(node,pages,q.year,1,0)));
 box.append(header);
 function excerpt({page,no,x,y,w,h}){
  const label=`${q.year} 年原卷第 ${page.number} 頁 · ${no?'第 '+no+' 題':'共用資料'}`;
  const b=action(node,'',()=>readSheet(node,pages,q.year,page.number,y));
  b.className='exam-clip';b.style.aspectRatio=w+' / '+h;
  b.setAttribute('aria-label','放大'+label);
  const img=scan(node,page,label);
  Object.assign(img.style,{width:100*page.width/w+'%',left:-100*x/w+'%',top:-100*y/h+'%'});
  img.onerror=()=>b.replaceChildren(node('span','原圖讀取失敗，點此重試或參閱下方文字題意。'));
  b.append(img);
  return b;
 }
 for(const [i,c] of question.entries()){
  if(i)box.append(node('strong','續題 · 第 '+c.page.number+' 頁'));
  box.append(excerpt(c));
 }
 if(references.length){
  const more=node('details',undefined,'exam-reference');
  more.append(node('summary',references.some(r=>r.no)?'原卷共用資料與前題圖表':'原卷共用資料與附表'));
  for(const c of references)more.append(excerpt(c));
  box.append(more);
 }
 return box;
}
