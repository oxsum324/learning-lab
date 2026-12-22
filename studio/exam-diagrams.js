import {modelFor} from './exam-models.js?v=0.58.0';
import {analyze} from './exam-frame.js?v=0.58.0';

const ink='#243952',blue='#075f93',teal='#007660',rust='#b53d19',gray='#7d8e9f';
const significant=x=>Math.abs(x)>1e-6;
const fmt=x=>significant(x)?String(+x.toPrecision(5)):'0';
const color=x=>x<0?rust:blue;
const kinds={F:'受力圖',V:'剪力圖',M:'彎矩圖',N:'軸力圖',D:'變形圖'};

function drawing(label){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 480 286');svg.setAttribute('role','img');svg.setAttribute('aria-label',label);
 function add(type,attrs){
  const item=document.createElementNS(svg.namespaceURI,type);
  for(const [key,v] of Object.entries(attrs))item.setAttribute(key,v);
  svg.append(item);
  return item;
 }
 function path(points,stroke=ink,width=2,fill='none',dash='none'){
  add('path',{d:'M'+points.map(p=>p.join(' ')).join('L'),stroke,fill,'stroke-width':width,'stroke-linejoin':'round','stroke-dasharray':dash});
 }
 function arrow(x,y,u,v,stroke){
  const a=Math.atan2(v,u),p=x+u,r=y+v;
  path([[x,y],[p,r]],stroke,2.4);
  path([a-.5,a,a+.5].map(t=>t===a?[p,r]:[p-9*Math.cos(t),r-9*Math.sin(t)]),stroke,2.4);
 }
 function text(x,y,str,fill=ink){
  add('text',{x,y,fill,'text-anchor':'middle','font-size':17,'font-weight':700,stroke:'white','stroke-width':4,'paint-order':'stroke'}).textContent=str;
 }
 return {svg,add,path,arrow,text};
}

function plot(model,{bars,joints},kind){
 const {svg,add,path,arrow,text}=drawing(kinds[kind]+' · '+(model.caption||'數值見圖下'));
 const xs=joints.map(j=>j.x),ys=joints.map(j=>j.y);
 const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 const scale=Math.min(348/(x1-x0),154/(y1-y0));
 const xy=({x,y})=>[240+(x-(x0+x1)/2)*scale,143-(y-(y0+y1)/2)*scale];
 const force=kind==='F',deform=kind==='D',axial=kind==='N';
 const points=bars.map(b=>{
  const offsets=Array.from({length:61},(_,i)=>b.L*i/60);
  if(b.peak)offsets.push(b.peak);
  return offsets.sort((a,b)=>a-b).map(b.at);
 });
 const max=Math.max(1e-10,...points.flat().map(p=>deform?Math.hypot(p.ux,p.uy):Math.abs(p[kind]??0)));
 const amp=(y1===y0?76:32)/max;
 const values=[];
 bars.forEach((b,i)=>{
  const arr=points[i],a=xy(arr[0]),z=xy(arr.at(-1));
  path([a,z],deform?gray:ink,deform?1.8:3,'none',deform?'6 4':'none');
  if(force){
   if(!b.w)return;
   const side=Math.sign(b.w),u=side*b.s,v=side*b.c;
   const count=Math.max(2,Math.round(b.L*scale/32));
   path([a,z].map(([x,y])=>[x-34*u,y-34*v]),rust);
   for(let j=0;j<count;j++){
    const [x,y]=xy(b.at(b.L*(j+.5)/count));
    arrow(x-34*u,y-34*v,28*u,28*v,rust);
   }
  }else if(deform){
   if(model.collapse){
    const dx=x=>76*Math.min(x/model.collapse,(x1-x)/(x1-model.collapse));
    const corners=[arr[0],arr.at(-1)];
    if(arr[0].x<model.collapse&&arr.at(-1).x>model.collapse)corners.splice(1,0,b.at(model.collapse-arr[0].x));
    path(corners.map(p=>{const [x,y]=xy(p);return [x,y+dx(p.x)];}),teal,3);
    const [x,y]=xy({x:model.collapse,y:0});
    add('circle',{cx:x,cy:y+76,r:5,fill:rust});
   }else path(arr.map(p=>{const [x,y]=xy(p);return [x+amp*p.ux,y-amp*p.uy];}),teal,3);
  }else if(axial){
   if(significant(b.N))path([a,z],color(b.N),5);
  }else{
   // Positive diagram ordinates point along local +y. Add a zero
   // crossing at every sign change to keep the two fills distinct.
   const shifted=p=>{
    const [x,y]=xy(p);
    return [x-b.s*p[kind]*amp,y-b.c*p[kind]*amp];
   };
   let run=[arr[0]];
   function paint(){
    const line=run.map(shifted),tint=color(run.find(p=>significant(p[kind]))?.[kind]??0);
    path([xy(run[0]),...line,xy(run.at(-1))],tint,1,tint+'20');
    path(line,tint,2.7);
   }
   for(const p of arr.slice(1)){
    const last=run.at(-1),l=last[kind],r=p[kind];
    if(l*r<0||r===0&&l!==0){
     const t=l/(l-r),zero={x:last.x+t*(p.x-last.x),y:last.y+t*(p.y-last.y),[kind]:0};
     run.push(zero);paint();run=[zero];
    }
    run.push(p);
   }
   paint();
   if(y1===y0){
    const label=p=>{
     const [x,y]=shifted(p),val=p[kind];
     if(!significant(val))return;
     const tx=Math.max(48,Math.min(432,x)),ty=y+(val>0?-9:21);
     if(values.every(t=>Math.abs(t.x-tx)>87||Math.abs(t.y-ty)>23))
      values.push({x:tx,y:ty,value:val});
    };
    if(kind==='M'&&b.peak)label(b.at(b.peak));
    label(arr[0]);label(arr.at(-1));
   }
  }
 });
 if(force)for(const [a,b] of model.links||[]){
  const [x,y]=xy(joints.find(j=>j.id===a)),[,end]=xy(joints.find(j=>j.id===b));
  path(Array.from({length:15},(_,i)=>[x+(!i||i===14?0:i%2?7:-7),y+(end-y)*i/14]),gray,1.6);
 }
 for(const {x,y,value} of values)text(x,y,fmt(value),color(value));
 for(const j of joints){
  const [x,y]=xy(j);
  add('circle',{cx:x,cy:y,r:j.hinge?5:3.6,fill:j.hinge?'white':ink,stroke:ink,'stroke-width':1.8});
  if(force){
   for(const [values,tint,off] of [[j.loads,rust,-5],[j.reactions,blue,5]]){
    const [fx,fy,m]=values;
    if(significant(fx))arrow(x-42*Math.sign(fx),y+off,35*Math.sign(fx),0,tint);
    if(significant(fy))arrow(x+off,y+42*Math.sign(fy),0,-35*Math.sign(fy),tint);
    if(significant(m)){
     const arc=Array.from({length:23},(_,i)=>[x+22*Math.cos(i*.2),y-22*Math.sin(i*.2)*Math.sign(m)]);
     path(arc,tint);
     const [p,r]=arc.at(-1),[u,v]=arc.at(-3);
     arrow(u,v,p-u,r-v,tint);
    }
   }
  }
  const lx=x+(j.x===(x0+x1)/2||x0===x1?18:j.x<x1?-15:15);
  const ly=y+(y1===y0||j.y===y0?21:-10);
  // Keep labels beside the undeformed joint even where curves cross.
  const labelY=[ly,y-12,y+42,y-36,y+65,y-59].find(v=>values.every(t=>Math.abs(t.x-lx)>=54||Math.abs(t.y-v)>=24));
  text(lx,labelY??ly,j.id);
 }
 return svg;
}

function readout(node,model,{bars,joints},kind){
 const list=node('dl',undefined,'diagram-data');
 function row(key,value){list.append(node('dt',key),node('dd',value));}
 const unit=model.unit||'kN';
 if(kind==='F'){
  for(const b of bars)if(b.w)row(b.a+'→'+b.b,'w＝'+fmt(b.w)+' '+unit+'/m');
  for(const j of joints){
   for(const [label,values] of [['外力',j.loads],[j.spring?'彈簧力':'反力',j.reactions]]){
    const parts=values.map((v,i)=>significant(v)?['Fx','Fy','M'][i]+'＝'+fmt(v)+(i===2?' '+unit+'·m':' '+unit):'').filter(Boolean);
    if(parts.length)row(j.id+' '+label,parts.join('，'));
   }
  }
  if(!list.childElementCount)row('外力與反力','均為零，變形來自強制位移或桿長變化。');
 }else if(kind==='D'){
  if(model.collapse)row('塑鉸距 A',fmt(model.collapse)+' m');
  else for(const j of joints){
   const actual=model.truss?model.EA>1:model.EI>1;
   const scale=actual?1000:1;
   row(j.id,`(${fmt(scale*j.u[0])}, ${fmt(scale*j.u[1])})${actual?' mm':''}`);
  }
 }else for(const b of bars){
  const id=b.a+'→'+b.b;
  if(kind==='N')row(id,fmt(b.N)+' '+unit);
  else{
   const peak=kind==='M'&&b.peak?`，距起點 ${fmt(b.peak)} m 處 ${fmt(b.at(b.peak).M)}`:'';
   row(id,fmt(b.at(0)[kind])+' → '+fmt(b.at(b.L)[kind])+peak+' '+unit+(kind==='M'?'·m':''));
  }
 }
 return list;
}

export function frameFigure(q,node){
 const model=modelFor(q);
 if(!model)return null;
 const solution=analyze(model);
 const wrap=node('figure',undefined,'exam-plot'),bar=node('div',undefined,'diagram-tools'),body=node('div');
 const comments={
  F:'紅為外力，藍為支承或彈簧反力。向右、向上、逆時針為正。w 沿桿件局部負 y 為正。箭長僅示方向。',
  V:'V＝dM/dx。集中力處分列左右值，均布載重段斜率為 −w。',
  M:(model.reverse?'':'截面正彎矩使局部下緣受拉。')+'從起點沿桿件積分剪力，V＝0 處另列跨內極值。桿端作用矩須依詳解符號換算。',
  N:'藍色正值為受拉，紅色負值為受壓，深灰為零桿。',
  D:model.collapse?'虛線為原形，綠線為塑性機構，紅點為跨內塑鉸。':
   '虛線為原形，綠線為放大變形。節點位移 (右、上)'+
   ((model.truss?model.EA:model.EI)>1?' 以 mm 計。':' 取 '+(model.truss?'EA':'EI')+'＝1 示相對量。')
 };
 const tabs=model.truss?['F','N','D']:model.EA?['F','N','V','M','D']:['F','V','M','D'];
 function select(k){
  for(const b of bar.children)b.setAttribute('aria-pressed',String(b.textContent===kinds[k]));
  const signs=['M','V'].includes(k)?' 藍正、紅負。沿表列起點→終點，逆時針轉 90° 為局部正 y，圖值正向該側畫。':'';
  const svg=plot(model,solution,k);
  body.replaceChildren(svg,node('p',comments[k]+signs),readout(node,model,solution,k));
 }
 for(const k of tabs){
  const b=node('button',kinds[k],'secondary');
  b.type='button';b.onclick=()=>select(k);bar.append(b);
 }
 wrap.append(bar);
 if(model.caption)wrap.append(node('figcaption',model.caption));
 wrap.append(body);
 select(tabs[0]);
 return wrap;
}
