// Larger pieces used by the step pictures: loads, moments, diagrams along a
// member, steel and concrete sections. Everything is drawn on the sheet from
// step-figures.js, so the size and overlap checks apply to these labels too.
import {sheet,ink,teal,rust,blue,grey,pale,water,sand} from './step-figures.js?v=0.73.0';
import {el} from './formula-art.js?v=0.73.0';
export {ink,teal,rust,blue,grey,pale,water,sand};
export const steel='#dfe7ec',mint='#e6f3ef',peach='#f8e3da';

export function board(title,height){
 const k=sheet(title,height),{svg,line,path,arrow,text,area,dot}=k,$={...k};
 const put=(at,t,color)=>text(at[0],at[1],t,color,at[2]);
 $.force=(x,y,u,v,t,color=rust,at)=>{arrow(x,y,u,v,'force',color);if(t)put(at??[x,y<v?y-7:y+18],t,color);};
 const P=p=>p.map(([x,y])=>`${+x.toFixed(1)} ${+y.toFixed(1)}`).join('L');
 $.poly=(p,fill=pale,stroke='none',w=1.6)=>path('M'+P(p)+'Z',stroke,w,fill);
 $.ring=(cx,cy,r,fill='#fff',stroke=ink,w=2)=>svg.append(el('circle',{cx,cy,r,fill,stroke,'stroke-width':w}));
 $.beam=(a,b,y,w=5)=>line([[a,y],[b,y]],ink,w);
 // Uniform load on a horizontal member; `up` puts the arrows underneath.
 $.load=(a,b,y,t,{h=22,color=rust,up=false,at}={})=>{
  const s=up?1:-1,n=Math.max(2,Math.round((b-a)/24)),Y=y+s*(h+4);
  line([[a,Y],[b,Y]],color,1.8);for(let i=0;i<=n;i++){const x=a+(b-a)*i/n;arrow(x,Y,x,y+s*4,'uniform',color);}
  if(t)put(at??[(a+b)/2,up?Y+18:Y-7],t,color);
 };
 // Uniform load on an upright member. dir=1 pushes to the right.
 $.push=(x,a,b,t,{h=22,dir=1,color=rust,at}={})=>{
  const n=Math.max(2,Math.round(Math.abs(b-a)/24)),X=x-dir*(h+4);
  line([[X,a],[X,b]],color,1.8);for(let i=0;i<=n;i++){const y=a+(b-a)*i/n;arrow(X,y,x-dir*4,y,'uniform',color);}
  if(t)put(at??[X-dir*6,(a+b)/2+5,dir>0?'end':'start'],t,color);
 };
 // Curved arrow. cw as seen on the page.
 $.turn=(x,y,cw,t,{r=15,color=teal,at,from=150,to=390}={})=>{
  const A=d=>d*Math.PI/180,p=d=>[x+r*Math.cos(A(d)),y+r*Math.sin(A(d))],s=cw?from:180-from,e=cw?to:180-to,n=18;
  line(Array.from({length:n+1},(_,i)=>p(s+(e-s)*i/n)),color,2.4);
  const [u,v]=p(e),a=A(e+(cw?78:-78)),c=Math.cos(a),q=Math.sin(a);
  path(`M${u+7*c} ${v+7*q}L${u-3*c-5*q} ${v-3*q+5*c}L${u-3*c+5*q} ${v-3*q-5*c}Z`,color,1,color);
  if(t)put(at??[x,y-r-8],t,color);
 };
 // Filled diagram over a base line. pts are [position, value].
 $.diag=(pts,X,Y,{color=teal,fill=pale,w=2.8,base=true}={})=>{
  const p=pts.map(([m,v])=>[X(m),Y(v)]);
  $.poly([[p[0][0],Y(0)],...p,[p.at(-1)[0],Y(0)]],fill);if(base)line([[p[0][0],Y(0)],[p.at(-1)[0],Y(0)]],ink,1.8);line(p,color,w);
 };
 // The same along any member p→q. off is measured to the left of the direction.
 $.along=(p,q,vals,{color=teal,fill=pale}={})=>{
  const L=Math.hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/L,(q[1]-p[1])/L],at=(t,o)=>[p[0]+u[0]*L*t+u[1]*o,p[1]+u[1]*L*t-u[0]*o],c=vals.map(([t,o])=>at(t,o));
  $.poly([at(vals[0][0],0),...c,at(vals.at(-1)[0],0)],fill);line([at(vals[0][0],0),...c,at(vals.at(-1)[0],0)],color,2.2);return at;
 };
 $.frame=(...lines)=>lines.forEach(l=>line(l,ink,4.5));
 $.mark=(x,y,t,color=rust,dx=8,dy=-8,anchor='start')=>{dot(x,y,4,color);if(t)text(x+dx,y+dy,t,color,anchor);};
 $.curve=(f,a,b,color=ink,w=3.2,dash='none',n=60)=>line(Array.from({length:n+1},(_,i)=>f(a+(b-a)*i/n)),color,w,dash);
 $.arc=(cx,cy,r,a,b,color=blue,w=1.8)=>$.curve(d=>[cx+r*Math.cos(d*Math.PI/180),cy-r*Math.sin(d*Math.PI/180)],a,b,color,w,'none',24);
 $.spring=(x,a,b,color=ink)=>{const n=7,h=(b-a)/(n+1);line([[x,a],[x,a+h/2],...Array.from({length:n},(_,i)=>[x+(i%2?7:-7),a+h*(i+1)]),[x,b-h/2],[x,b]],color,2);};
 $.ground=(a,b,y)=>{line([[a,y],[b,y]],ink,2.4);for(let x=a+7;x<=b;x+=9)line([[x,y],[x-6,y+8]],ink,1.4);};
 // Steel H section: centre x, top y, overall width and depth on the sheet.
 $.H=(cx,y,b,d,tf,tw,{fill=steel,stroke=ink}={})=>$.poly([[cx-b/2,y],[cx+b/2,y],[cx+b/2,y+tf],[cx+tw/2,y+tf],[cx+tw/2,y+d-tf],[cx+b/2,y+d-tf],[cx+b/2,y+d],[cx-b/2,y+d],[cx-b/2,y+d-tf],[cx-tw/2,y+d-tf],[cx-tw/2,y+tf],[cx-b/2,y+tf]],fill,stroke,1.8);
 $.bars=(a,b,y,n,r=4.5,color=blue)=>{for(let i=0;i<n;i++)dot(n>1?a+(b-a)*i/(n-1):(a+b)/2,y,r,color);};
 // Strain line: zero axis at x, values to the left are compression.
 $.strain=(x,top,bottom,c,scale,{et,ec='0.003',t='ε_t'}={})=>{
  const w=scale*.003,e=(bottom-top-c)/c*w;line([[x,top],[x,bottom]],ink,1.6);$.poly([[x,top],[x-w,top],[x,top+c]],mint,teal,2);$.poly([[x,top+c],[x+e,bottom],[x,bottom]],mint,teal,2);
  text(x-w/2,top-8,ec,teal);if(t)text(x+e/2,bottom+18,et??t,teal);return e;
 };
 // Bent member from p to q; u and v are the end tangents, about as long as the member.
 $.flex=(p,q,u,v,color=ink,w=3.4,dash='none')=>path(`M${p}C${p[0]+u[0]/3} ${p[1]+u[1]/3} ${q[0]-v[0]/3} ${q[1]-v[1]/3} ${q}`,color,w,'none',dash);
 // Concrete section with its strains and forces side by side, all to one scale.
 // rows: {d, n bars, e strain text, f force text, t tension?, v strain value}.
 $.rc3=({b,h,bw=b,hf=h,hole,c,a,rows=[],ec=.003,ecText='0.003',Cc='C_c',Ccy=5,flip=false,top=34,s=2.3,x=78,dims=[],na='c',S=188,F=264})=>{
  const Y=d=>flip?top+(h-d)*s:top+d*s,l=x-b*s/2,r=x+b*s/2,wl=x-bw*s/2,wr=x+bw*s/2,A=Math.min(a,h);
  const out=bw<b?[[l,Y(0)],[r,Y(0)],[r,Y(hf)],[wr,Y(hf)],[wr,Y(h)],[wl,Y(h)],[wl,Y(hf)],[l,Y(hf)]]:[[l,Y(0)],[r,Y(0)],[r,Y(h)],[l,Y(h)]];
  $.poly(out,'#eef2f4',ink,1.8);const f=Math.min(A,hf);
  $.poly([[l,Y(0)],[r,Y(0)],[r,Y(f)],[l,Y(f)]],'#f3c9b8',rust,1.4);if(A>hf)$.poly([[wl,Y(hf)],[wr,Y(hf)],[wr,Y(A)],[wl,Y(A)]],'#f3c9b8',rust,1.4);
  if(hole)$.poly([[x-hole.b*s/2,Y(hole.d)],[x+hole.b*s/2,Y(hole.d)],[x+hole.b*s/2,Y(hole.d+hole.h)],[x-hole.b*s/2,Y(hole.d+hole.h)]],'#fff',ink,1.6);
  for(const q of rows)if(q.n)$.bars(...(q.t||!(bw<b)?[wl+9,wr-9]:[l+9,r-9]),Y(q.d),q.n);
  for(const [d,D,t] of dims)$.upright(l-12,Math.min(Y(d),Y(D)),Math.max(Y(d),Y(D)),t,-1);
  if(S){const e=d=>ec*(c-d)/c,far=Math.max(...rows.map(q=>q.d),0),m=24/Math.max(ec,Math.abs(e(far))),X=d=>S-e(d)*m,end=c>h?h:Math.max(far,c);
   $.poly([[S,Y(0)],[X(0),Y(0)],[c>h?X(h):S,Y(Math.min(c,h))],...(c>h?[[S,Y(h)]]:[])],mint,teal,2);if(c<end)$.poly([[S,Y(c)],[X(end),Y(end)],[S,Y(end)]],mint,teal,2);
   line([[S,Y(0)],[S,Y(h)]],ink,1.4);text(X(0)+4,flip?Y(0)+18:Y(0)-8,ecText,teal);
   for(const q of rows)if(q.e)text(q.t?Math.max(X(q.d),S)+6:X(q.d)-6,Y(q.d)+5+(q.ey??0),q.e,teal,q.t?'start':'end');
   if(na&&c<h){k.guide(`M${r} ${Y(c)}H${S+22}`);text(S+6,Y(c)+(flip?16:-5),na,blue,'start');}}
  line([[F,Y(0)],[F,Y(h)]],ink,1.4);$.poly([[F-26,Y(0)],[F,Y(0)],[F,Y(A)],[F-26,Y(A)]],'#f3c9b8',rust,1.4);arrow(F,Y(A/2),F-24,Y(A/2),'force',rust);text(F-32,Y(A/2)+Ccy,Cc,rust,'end');
  for(const q of rows)if(q.f){if(q.t)arrow(F,Y(q.d),F+40,Y(q.d),'force',blue);else arrow(F+40,Y(q.d),F+2,Y(q.d),'force',rust);text(F+45,Y(q.d)+5+(q.fy??0),q.f,q.t?blue:rust,'start');}
  return {Y,l,r,wl,wr};
 };
 // Horizontal bars for comparing a few amounts: [name, value, text, colour].
 $.compare=(rows,{x=110,y=30,scale=1,step=34,h=18,limit,inside}={})=>{rows.forEach(([n,v,t,c=teal],i)=>{const Y=y+i*step;k.box(x,Y,v*scale,h,c===rust?'#f8e3da':c===blue?'#dbeaf9':pale,c);text(x-8,Y+h-4,n,ink,'end');text(x+v*scale+(inside?-6:6),Y+h-4,t,c,inside?'end':'start');});
  if(limit){const X=x+limit[0]*scale;line([[X,y-8],[X,y+rows.length*step-6]],rust,2,'6 5');text(X,y+rows.length*step+12,limit[1],rust);}};
 // Influence lines, one above another. rows: [name, y, scale, points, marks].
 $.influence=(X,rows,nodes)=>{for(const [name,y,s,pts,marks] of rows){
  for(const m of nodes??[])line([[X(m),y-4],[X(m),y+4]],grey,1);
  $.diag(pts,X,v=>y-s*v,{w:2.4});text(8,y+5,name,ink,'start');
  for(const [m,v,t,dy=v<0?17:-7,dx=0] of marks)text(X(m)+dx,y-s*v+dy,t,teal);}};
 $.lines=(x,y,rows,step=21)=>rows.forEach(([t,c=ink],i)=>text(x,y+i*step,t,c,'start'));
 return $;
}
// plain and detail are the step titles; draw receives the board.
export const fig=(plain,detail,title,height,caption,draw)=>({plain,detail,caption,draw(){const k=board(title,height);draw(k);return k.done();}});
