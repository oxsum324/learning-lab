// Drawing kit for the dark instrument panels. Every panel is 480 wide so that the
// text stays readable when two panels stack on a phone.
const NS='http://www.w3.org/2000/svg';
export const C={blue:'#3987e5',amber:'#d97706',teal:'#0d9488',red:'#e5484d',ink:'#eaf2ff',soft:'#a9bdd8',line:'#6d86a8',grid:'#1d3354',body:'#22395f',edge:'#9db8d9',faint:'#40597c',back:'#0b1730'};
export const TONE={safe:C.teal,info:C.blue,warn:C.amber,danger:C.red};
export const W=480;
let serial=0,scale=1;
// Panels shrink on a phone, so their text is drawn larger there.
export function textScale(s){scale=s;}
// Rough width of a label, for keeping it on the panel.
const wide=(s,size)=>[...s].reduce((n,c)=>n+(c>'\u2e80'||c==='＝'||c==='／'?1:/[A-Z0-9mφδΔ×%]/.test(c)?.61:c===' '?.29:.51),0)*size;
function hold(x,s,size,at){const w=wide(s,size),left=at==='middle'?w/2:at==='end'?w:0;return Math.min(Math.max(x,left+3),W-3-w+left);}

export function set(el,attrs){for(const k in attrs)el.setAttribute(k,attrs[k]);return el;}
export const px=n=>Math.round(n*10)/10;
export const pathOf=pts=>pts.map(([x,y],i)=>(i?'L':'M')+px(x)+' '+px(y)).join('');
export const samples=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
export const mix=(a,b,t)=>a+(b-a)*t;
export const fix=(v,d=1)=>Number.isFinite(v)?(Math.abs(v)<.5*10**-d?0:v).toFixed(d).replace('-','−'):'—';

export function board(label,h=330){
 const svg=document.createElementNS(NS,'svg');
 set(svg,{viewBox:`0 0 ${W} ${h}`,role:'img','aria-label':label,class:'lab-svg'});
 const make=root=>{
  const add=(tag,attrs,text)=>{const el=document.createElementNS(NS,tag);set(el,attrs);if(text!==undefined)el.textContent=text;root.append(el);return el;};
  const k={svg,h,add,
   group:attrs=>make(add('g',attrs??{})),root,
   text:(x,y,s,o={})=>add('text',{x:px(s&&!o.free?hold(x,s,(o.size??14)*scale,o.at):x),y:px(y),fill:o.fill??C.ink,'font-size':px((o.size??14)*scale),'font-weight':o.weight??500,'text-anchor':o.at??'start',...(o.halo===false?{}:{stroke:C.back,'stroke-width':3,'stroke-linejoin':'round','paint-order':'stroke'})},s),
   line:(x1,y1,x2,y2,color=C.line,width=1.5,dash)=>add('line',{x1:px(x1),y1:px(y1),x2:px(x2),y2:px(y2),stroke:color,'stroke-width':width,...(dash?{'stroke-dasharray':dash}:{})}),
   path:(d,o={})=>add('path',{d:typeof d==='string'?d:d.length?pathOf(d):'M0 0',fill:o.fill??'none',stroke:o.stroke??'none','stroke-width':o.width??1.5,'stroke-linejoin':'round','stroke-linecap':'round',...(o.dash?{'stroke-dasharray':o.dash}:{}),...(o.opacity!==undefined?{opacity:o.opacity}:{})}),
   rect:(x,y,w,height,o={})=>add('rect',{x:px(x),y:px(y),width:px(Math.max(0,w)),height:px(Math.max(0,height)),rx:o.r??0,fill:o.fill??'none',stroke:o.stroke??'none','stroke-width':o.width??1.5,...(o.opacity!==undefined?{opacity:o.opacity}:{})}),
   circle:(x,y,r,o={})=>add('circle',{cx:px(x),cy:px(y),r,fill:o.fill??C.ink,stroke:o.stroke??'none','stroke-width':o.width??1.5}),
   // A line with a soft halo. d() moves all of its layers.
   glow(points,color,width=2.4,dash){
    const layers=[[width+9,.1],[width+4,.22],[width,1]].map(([w,opacity])=>k.path(points,{stroke:color,width:w,opacity,dash:w===width?dash:undefined}));
    return {d(p){const d=typeof p==='string'?p:pathOf(p);for(const l of layers)l.setAttribute('d',d);}};
   },
   dot(x,y,color,r=6){
    const halo=k.circle(x,y,r+6,{fill:color}),core=k.circle(x,y,r,{fill:color,stroke:C.ink,width:2});halo.setAttribute('opacity',.28);
    return {halo,to(nx,ny){set(halo,{cx:px(nx),cy:px(ny)});set(core,{cx:px(nx),cy:px(ny)});},pulse(t){halo.setAttribute('r',px(r+6+2.5*Math.sin(t*4)));}};
   },
   // Arrow from tail to head; shorter than 3 px it disappears.
   arrow(color,width=3){
    const g=make(add('g',{})),shaft=g.line(0,0,0,0,color,width),head=g.add('polygon',{points:'0,0',fill:color});
    return {to(x1,y1,x2,y2){
     const len=Math.hypot(x2-x1,y2-y1);g.root.setAttribute('visibility',len<3?'hidden':'visible');if(len<3)return this;
     const ux=(x2-x1)/len,uy=(y2-y1)/len,s=Math.min(3.2*width,len*.7),w=s*.5,bx=x2-ux*s,by=y2-uy*s;
     set(shaft,{x1:px(x1),y1:px(y1),x2:px(bx),y2:px(by)});
     head.setAttribute('points',`${px(x2)},${px(y2)} ${px(bx-uy*w)},${px(by+ux*w)} ${px(bx+uy*w)},${px(by-ux*w)}`);return this;
    }};
   },
   pin(x,y,o={}){const g=k.group({});g.path(`M${px(x)} ${px(y)}l-9 15h18z`,{fill:C.body,stroke:C.edge});if(o.roller)g.line(x-11,y+19,x+11,y+19,C.edge,2);return g;},
   ground(x,y,w=44){k.line(x-w/2,y,x+w/2,y,C.edge,2.5);for(let i=0;i<w/8;i++)k.line(x-w/2+i*8+5,y+1,x-w/2+i*8-1,y+8,C.line,1.2);}
  };
  return k;
 };
 return make(svg);
}

function ticks(lo,hi,n){
 const raw=(hi-lo)/n,p=10**Math.floor(Math.log10(raw)),step=[1,2,2.5,5,10].map(m=>m*p).find(s=>s>=raw*.999)??10*p,out=[];
 for(let v=Math.ceil(lo/step-1e-9)*step;v<=hi+step*1e-6;v+=step)out.push(Math.abs(v)<step*1e-6?0:v);
 return {out,d:Math.max(0,-Math.floor(Math.log10(step)+1e-9)+(/^2\.5/.test((step/p).toString())?1:0))};
}
export const niceMax=v=>{const p=10**Math.floor(Math.log10(Math.max(v,1e-9)));return [1,1.2,1.5,2,2.5,3,4,5,6,8,10].map(m=>m*p).find(s=>s>=v*.9999);};

// One pair of axes. x and y are [from, to, label]; set o.down to plot downwards.
export function axes(k,o){
 const [x0,y0,w,h]=o.box??[52,40,408,244],[xa,xb,xl]=o.x,[ya,yb,yl]=o.y,id='lab-clip-'+(++serial);
 const X=v=>x0+(v-xa)/(xb-xa)*w,Y=o.down?v=>y0+(v-ya)/(yb-ya)*h:v=>y0+h-(v-ya)/(yb-ya)*h;
 const tx=ticks(xa,xb,o.nx??5),ty=o.yt?{out:o.yt,d:Math.max(...o.yt.map(v=>(String(+v.toFixed(3)).split('.')[1]??'').length))}:ticks(ya,yb,o.ny??4);
 k.rect(x0,y0,w,h,{fill:'#0e1d39'});
 for(const v of tx.out){k.line(X(v),y0,X(v),y0+h,C.grid,1);if(o.xText!==false)k.text(X(v),y0+h+17,fix(v,tx.d),{size:12.5,fill:C.soft,at:'middle'});}
 for(const v of ty.out){k.line(x0,Y(v),x0+w,Y(v),v===0&&ya<0?C.line:C.grid,1);if(o.yText!==false)k.text(x0-7,Y(v)+4.5,fix(v,ty.d),{size:12.5,fill:C.soft,at:'end'});}
 k.line(x0,y0,x0,y0+h,C.line,1.5);k.line(x0,Y(o.down?ya:Math.max(ya,0)),x0+w,Y(o.down?ya:Math.max(ya,0)),C.line,1.5);
 if(yl)k.text(o.labelX??12,y0-13,yl,{size:13.5,fill:C.soft});
 if(xl)k.text(x0+w,y0+h+36,xl,{size:13.5,fill:C.soft,at:'end'});
 const defs=k.add('defs',{}),clip=document.createElementNS(NS,'clipPath'),hole=document.createElementNS(NS,'rect');
 set(clip,{id});set(hole,{x:x0,y:y0-1,width:w+1,height:h+2});clip.append(hole);defs.append(clip);
 const g=k.group({'clip-path':`url(#${id})`}),xy=pts=>pts.map(p=>Array.isArray(p)?[X(p[0]),Y(p[1])]:[X(p.x),Y(p.v)]);
 return {X,Y,x0,y0,w,h,g,k,
  curve:(pts,color,width,dash)=>dash?g.path(xy(pts),{stroke:color,width:width??2,dash}):g.glow(xy(pts),color,width),
  area:(pts,color,opacity=.18)=>g.path(pathOf(xy(pts))+'Z',{fill:color,opacity}),
  band(a,b,color,label,o2={}){const l=Math.max(x0,X(a)),r=Math.min(x0+w,X(b));if(r-l<1)return;g.rect(l,y0,r-l,h,{fill:color,opacity:.1});if(label&&r-l>label.length*13)k.text((l+r)/2,o2.top?y0+18:y0+h-9,label,{size:13,at:'middle',fill:C.soft});},
  vline:(v,color,dash='5 4')=>g.line(X(v),y0,X(v),y0+h,color,1.5,dash),
  hline:(v,color,dash='5 4')=>g.line(x0,Y(v),x0+w,Y(v),color,1.5,dash)
 };
}
function between(pts,x){
 if(x<pts[0].x||x>pts.at(-1).x)return null;
 let i=pts.findIndex(p=>p.x>=x);if(i<1)i=1;const a=pts[i-1],b=pts[i];
 return b.x===a.x?b.v:mix(a.v,b.v,(x-a.x)/(b.x-a.x));
}
// Reading under the pointer: a crosshair, one dot per curve, and a small label.
export function reader(k,ax,series,name,unit,d=1){
 const g=k.group({visibility:'hidden'}),bar=g.line(0,ax.y0,0,ax.y0+ax.h,C.soft,1),dots=series.map(s=>g.circle(0,0,4,{fill:s.color,stroke:C.ink,width:1.2}));
 const box=g.rect(0,0,10,10,{fill:'#132747',stroke:C.line,width:1,r:6}),lines=[0,...series].map(()=>g.text(0,0,'',{size:13,halo:false}));
 return (px0,py)=>{
  const inside=px0!==null&&px0>=ax.x0-2&&px0<=ax.x0+ax.w+2&&py>=ax.y0-6&&py<=ax.y0+ax.h+6;
  g.root.setAttribute('visibility',inside?'visible':'hidden');if(!inside)return;
  const span=ax.X(1)-ax.X(0),x=(px0-ax.X(0))/span,rows=[`${name} ${typeof d==='function'?d(x):x.toFixed(d)}${unit?' '+unit:''}`];
  set(bar,{x1:px(px0),x2:px(px0)});
  series.forEach((s,i)=>{const v=between(s.points,x),y=v===null?0:ax.Y(v),seen=v!==null&&y>=ax.y0-1&&y<=ax.y0+ax.h+1;dots[i].setAttribute('visibility',seen?'inherit':'hidden');if(seen)set(dots[i],{cx:px(px0),cy:px(y)});rows.push(v===null?'':`${s.name} ${fix(v,s.d??2)}${s.unit?' '+s.unit:''}`);});
  const shown=rows.filter(Boolean),width=Math.max(...shown.map(r=>[...r].reduce((n,c)=>n+(c>'\u2e80'?13:7.6),0)))*scale+16,left=px0+width+14>ax.x0+ax.w?px0-width-10:px0+10;
  set(box,{x:px(left),y:ax.y0+6,width:px(width),height:shown.length*18*scale+8});
  lines.forEach((l,i)=>{l.textContent=shown[i]??'';set(l,{x:px(left+8),y:px(ax.y0+6+17*scale+i*18*scale)});});
 };
}
