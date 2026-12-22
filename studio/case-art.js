// Shared units for authored question diagrams. SVG y increases downwards.
// The prompt never uses an answer key or the withheld parameter of an inverse problem.
import {columnData} from './column-length.js?v=0.54.0';
import {el} from './formula-art.js?v=0.54.0';
export const ink='#203e50',teal='#11695e',rust='#ad431f',blue='#245888',grey='#657d85',
 pale='#d9efe8',water='#dbeaf9',sand='#f6e4c7';
const number=x=>String(Number(x.toPrecision(7))).replace('-','−');

export function canvas(c,worked=false){
 const id=c.model,alt=c.condition===true,p={...c.params};
 if(c.unknown&&!worked)delete p[c.unknown];
 const svg=el('svg',{viewBox:'0 0 360 232',class:'case-art',role:'img','data-model':id,'data-condition':alt});
 const labels=[],add=(tag,a,t)=>svg.append(el(tag,a,t));
 const path=(d,stroke=ink,width=2,fill='none',dash='none',attrs={})=>
  add('path',{d,stroke,'stroke-width':width,'stroke-linejoin':'round','stroke-linecap':'round',fill,'stroke-dasharray':dash,...attrs});
 const guide=d=>path(d,grey,1.5,'none','5 4');
 const box=(x,y,width,height,fill=pale,stroke=ink)=>add('rect',{x,y,width,height,stroke,'stroke-width':1.7,fill});
 const dot=(cx,cy,r=4,fill=rust)=>add('circle',{cx,cy,r,fill,stroke:ink,'stroke-width':1});
 function text(x,y,t,fill=ink,size=16,anchor='middle'){
  labels.push(t);
  add('text',{x,y,fill,'font-size':Math.max(id==='buckling'?20:16,size+1),'text-anchor':anchor,'font-weight':600,
   'paint-order':'stroke',stroke:'#fcfdfb','stroke-width':3,'stroke-linejoin':'round'},t);
 }
 function arrow(x,y,u,v,kind,color=rust){
  const a=Math.atan2(v-y,u-x),dx=9*Math.cos(a),dy=9*Math.sin(a);
  add('line',{x1:x,y1:y,x2:u,y2:v,stroke:color,'stroke-width':2.7,'data-vector':kind});
  path(`M${u} ${v}l${-dx+dy/2} ${-dy-dx/2}l${-dy} ${dx}Z`,color,1,color);
 }
 function moment(x,y,clockwise=true){
  const s=clockwise?1:-1;
  path(`M${x-16*s} ${y+12}a20 20 0 1 ${clockwise?1:0} ${36*s} -12`,rust,2.5,'none','none',{'data-shaft':'moment'});
  arrow(x+20*s,y,x+16*s,y+12,clockwise?'clockwise':'counterclockwise');
 }
 function support(x,y,kind){
  if(kind==='free')return;
  const g=el('g',{'data-support':kind,transform:`translate(${x} ${y})`});
  const stroke=d=>g.append(el('path',{d,stroke:ink,'stroke-width':2.5,fill:'none'}));
  if(kind==='fixed-left'||kind==='fixed-right'){
   const d=kind==='fixed-left'?-1:1;
   stroke('M0 -28V28');for(let y=-24;y<=24;y+=8)stroke(`M0 ${y}l${d*10} 6`);
  }else if(kind==='fixed'){
   stroke('M-23 0H23');for(let x=-18;x<23;x+=8)stroke(`M${x} 0l-6 9`);
  }else if(kind==='column-top'){
   // Pin on a vertical guide. Axial shortening is allowed.
   stroke('M0 0L16 -10V10ZM22 -17V17');
   for(const cy of [-6,6])g.append(el('circle',{cx:19,cy,r:2.5,stroke:ink,fill:'white'}));
   g.append(el('circle',{cx:0,cy:0,r:4,stroke:ink,fill:'white','stroke-width':2}));
  }else if(kind==='vertical'){
   stroke('M0 0V24M-14 24H14');
   for(const cy of [0,24])g.append(el('circle',{cx:0,cy,r:4,stroke:ink,fill:'white','stroke-width':2}));
  }else{
   const top=kind==='ceiling';
   stroke(top?'M0 0L-11 -15H11ZM-17 -15H17':'M0 0L-11 15H11Z');
   if(kind==='roller'){
    for(const cx of [-7,7])g.append(el('circle',{cx,cy:19,r:3.5,stroke:ink,fill:'white','stroke-width':2}));
    stroke('M-16 24H16');
   }else if(!top)stroke('M-16 16H16');
  }
  svg.append(g);
 }
 function dim(a,b,y,t){
  path(`M${a} ${y}H${b}M${a} ${y-6}v12M${b} ${y-6}v12`,grey,1.4);
  text((a+b)/2,y-7,t,blue,15);
 }
 function depth(x,y,b,t,dir=1){
  path(`M${x} ${y}V${b}M${x-5} ${y}h10M${x-5} ${b}h10`,grey,1.4);
  text(x+9*dir,(y+b)/2+5,t,blue,15,dir>0?'start':'end');
 }
 function uniform(a,b,y,end,n=8){
  path(`M${a} ${y}H${b}`,rust,2,'none','none',{'data-shaft':'uniform'});
  for(let i=0;i<=n;i++){const x=a+(b-a)*i/n;arrow(x,y,x,end,'uniform');}
 }
 // Use the units stored with this case, including historical SI workspaces.
 function val(key,symbol=key,factor=1){
  if(!Number.isFinite(p[key]))return symbol+' = ?';
  const entry=c.drawing?.labels?.find(t=>t.includes(' '+key+'＝'));
  const unit=c.units?.[key]??(key===c.unknown?c.fields?.[0]?.unit:undefined)??entry?.split('＝').at(-1).trim().split(/\s+/).slice(1).join(' ')??'';
  return symbol+' = '+number(p[key]*factor)+(unit?' '+unit:'');
 }
 function finish(note){
  if(note){
   add('rect',{x:6,y:198,width:348,height:30,rx:6,fill:'#e2efeb'});
   text(180,219,note,teal,15);
  }
  svg.setAttribute('aria-label',[c.title||id,'示意不按比例',...labels].join('，'));
  return svg;
 }
 return {svg,id,p,alt,worked,basis:c.basis,columnInfo:id==='buckling'?columnData(c):null,path,guide,box,dot,text,arrow,moment,support,dim,depth,uniform,val,finish};
}
