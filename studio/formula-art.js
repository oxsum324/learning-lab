// Shared by the full SVG and the compact annotation layer. Paths use a 520-wide
// coordinate system. Only the labelled geometry remains in the phone canvas.
export function el(tag,attrs={},text){
 const e=document.createElementNS('http://www.w3.org/2000/svg',tag);
 for(const[k,v]of Object.entries(attrs))e.setAttribute(k,String(v));
 if(text!==undefined)e.textContent=text;
 return e;
}

export const ink='#233f58',blue='#2c5887',teal='#116b60',rust='#a6401c',gold='#8e5d13',muted='#73889a';
export const ice='#e1edf8',mint='#d9f1e9',peach='#fce5d8';
export const path=(d,stroke=ink,width=2,fill='none',dash='none')=>
 el('path',{d,stroke,fill,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round','stroke-dasharray':dash});
export const guide=d=>path(d,muted,1.4,'none','4 4');
export const dot=(cx,cy,fill=rust,r=4)=>el('circle',{cx,cy,r,fill});
export const box=(x,y,width,height,fill=ice,stroke=ink,rx=0)=>el('rect',{x,y,width,height,rx,fill,stroke,'stroke-width':1.5});
export function arrow(x,y,X,Y,color=rust){
 const a=Math.atan2(Y-y,X-x),dx=Math.cos(a),dy=Math.sin(a);
 const g=el('g');
 g.append(path(`M${x} ${y}L${X} ${Y}`,color,2.4),
  path(`M${X} ${Y}l${-8*dx-4*dy} ${-8*dy+4*dx}l${8*dy} ${-8*dx}Z`,color,1,color));
 return g;
}
export function label(x,y,value,fill=ink,size=12,align='middle',anchorX=x,anchorY=y-5){
 return el('text',{x,y,fill,'font-size':size,'font-weight':700,'text-anchor':align,
  'data-callout-x':anchorX,'data-callout-y':anchorY+5},value);
}
export function aside(...items){
 const g=el('g',{'data-diagram-aside':''});
 g.append(...items);
 return g;
}

// Keep explanatory prose separate from the points on the sketch.
export function sketch(draw,...notes){
 return svg=>{
  svg.append(...draw());
  if(!notes.length)return;
  const top=121-(notes.length-1)*15;
  svg.append(aside(path('M268 56V181','#cedbe2',1.5),
   ...notes.map((s,i)=>label(284,top+i*30,s,[blue,teal,rust,ink][i],12,'start'))));
 };
}

export const axes=()=>path('M43 57V164H242',ink,1.6);
export const hinged=(x,y)=>path(`M${x} ${y}l-9 13h18z`,ink,1.5,ice);
export const fixed=(x,y)=>box(x-5,y-22,10,44,muted,ink);
export const dots=(xs,y,c=rust,r=4)=>xs.map(x=>dot(x,y,c,r));
