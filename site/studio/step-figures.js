// Pictures that sit beside a single step of a solution: a free body, a section
// with its stresses, a curve with the point just calculated.
// Each entry names the step it belongs to, once for the short form and once for
// the long form, so both show the same picture.
import {canvas,ink,teal,rust,blue,grey,pale,water,sand} from './case-art.js?v=0.68.0';
import {el} from './formula-art.js?v=0.68.0';
export {ink,teal,rust,blue,grey,pale,water,sand};

const SIZE=15;
// "L_p" and "M_{cr}" print with a real subscript.
const runs=t=>t.split(/_(\{[^}]+\}|.)/).map((s,i)=>i%2?{sub:true,s:s.replace(/[{}]/g,'')}:{s}).filter(r=>r.s);
export const widthOf=t=>runs(t).reduce((w,r)=>w+[...r.s].reduce((n,c)=>n+(/[\u2e80-\uffef]/.test(c)?1:/[ .,·′|]/.test(c)?.3:/[MWm]/.test(c)?.85:.58),0)*SIZE*(r.sub?.72:1),0);

export function sheet(title,height=220){
 const base=canvas({model:'step',params:{},title}),{svg}=base,labels=[];
 svg.setAttribute('viewBox','0 0 360 '+height);svg.setAttribute('class','step-art');
 const text=(x,y,t,fill=ink,anchor='middle')=>{
  if(!t)return;
  const e=el('text',{x,y,fill,'font-size':SIZE,'text-anchor':anchor,'font-weight':600,'paint-order':'stroke',stroke:'#fff','stroke-width':3.5,'stroke-linejoin':'round'});
  let low=false;
  for(const r of runs(t)){
   e.append(el('tspan',{...(r.sub!==undefined&&!low?{dy:4}:r.sub===undefined&&low?{dy:-4}:{}),...(r.sub?{'font-size':SIZE*.72}:{})},r.s));
   low=Boolean(r.sub);
  }
  const w=widthOf(t),left=anchor==='middle'?x-w/2:anchor==='end'?x-w:x;
  labels.push({t:t.replace(/[_{}]/g,''),x:left,y:y-SIZE*.8,w,h:SIZE});
  svg.append(e);
 };
 const area=(d,fill,stroke='none')=>base.path(d,stroke,1.4,fill);
 const line=(points,color=ink,width=2,dash='none')=>base.path('M'+points.map(p=>p.map(n=>+n.toFixed(1)).join(' ')).join('L'),color,width,'none',dash);
 // Dimension lines with the text on the line's upper side, or to one side.
 const across=(a,b,y,t,color=blue)=>{line([[a,y],[b,y]],grey,1.3);line([[a,y-5],[a,y+5]],grey,1.3);line([[b,y-5],[b,y+5]],grey,1.3);text((a+b)/2,y-6,t,color);};
 const upright=(x,a,b,t,side=1,color=blue)=>{line([[x,a],[x,b]],grey,1.3);line([[x-5,a],[x+5,a]],grey,1.3);line([[x-5,b],[x+5,b]],grey,1.3);text(x+8*side,(a+b)/2+5,t,color,side>0?'start':'end');};
 const force=(x,y,u,v,t,color=rust,at)=>{base.arrow(x,y,u,v,'force',color);if(t)text(...(at??[x,y<v?y-7:y+18]),t,color);};
 const hinge=(x,y)=>svg.append(el('circle',{cx:x,cy:y,r:5,fill:'#fff',stroke:ink,'stroke-width':2.2}));
 // Axes for a curve; returns the mapping from values to the sheet.
 const axes=({x:[x0,x1],y:[y0,y1],left=44,right=345,top=22,bottom=height-42,xName='',yName=''})=>{
  const X=v=>left+(v-x0)/(x1-x0)*(right-left),Y=v=>bottom-(v-y0)/(y1-y0)*(bottom-top);
  base.arrow(left,bottom,right+8,bottom,'axis',grey);base.arrow(left,bottom,left,top-10,'axis',grey);
  if(xName)text(right+6,bottom+35,xName,grey,'end');if(yName)text(left+8,top-3,yName,grey,'start');
  return {X,Y,plot:(f,a,b,color=teal,width=2.8,dash='none',n=70)=>line(Array.from({length:n+1},(_,i)=>{const v=a+(b-a)*i/n;return [X(v),Y(f(v))];}),color,width,dash)};
 };
 const done=()=>{svg.setAttribute('aria-label',[title,...labels.map(l=>l.t)].join('，'));svg.labels=labels;return svg;};
 return {...base,text,area,line,across,upright,force,hinge,axes,done,height,labels};
}

export function stepFigure(f,node){
 const box=node('figure',undefined,'step-figure');
 const words=node('figcaption');
 words.append(...runs(f.caption).map(r=>node(r.sub?'sub':'span',r.s)));
 box.append(f.draw(),words);
 return box;
}
// One file per paper, like the long-form solutions. Only papers listed here have
// pictures, so the others do not ask the server for a file that is not there.
export const drawnPapers=['reinforced-concrete-110','reinforced-concrete-111','reinforced-concrete-112','reinforced-concrete-113','reinforced-concrete-114','reinforced-concrete-115','soil-foundations-105','soil-foundations-111','soil-foundations-112','soil-foundations-113','soil-foundations-114','soil-foundations-115','steel-structures-110','steel-structures-111','steel-structures-112','steel-structures-113','steel-structures-114','steel-structures-115','structural-analysis-110','structural-analysis-111','structural-analysis-112','structural-analysis-113','structural-analysis-114','structural-analysis-115','structural-dynamics-110','structural-dynamics-111','structural-dynamics-112','structural-dynamics-113','structural-dynamics-114','structural-dynamics-115'];
export const loadFigures=async(topic,year)=>!drawnPapers.includes(`${topic}-${year}`)?{}:import(`./figs/${topic}-${year}.js?v=0.68.0`).then(m=>m.FIGURES,()=>({}));
export const figureAt=(figures,form,title,node)=>(figures??[]).filter(f=>f[form]===title).map(f=>stepFigure(f,node));
