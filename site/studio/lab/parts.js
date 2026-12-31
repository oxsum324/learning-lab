// Small pieces shared by the exam experiments.
import {C,samples,fix,px,set} from './stage.js?v=0.73.0';

export const num=(v,fallback)=>Number(v??fallback);
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export const signed=(v,d=1)=>(v>0&&Number(v.toFixed(d))!==0?'＋':'')+fix(v,d);
export const ease=u=>{const x=clamp(u,0,1);return x*x*(3-2*x);};
export const G=981;

// Linear equations by elimination with row exchange.
export function solve(A,b){
 const n=b.length,M=A.map((row,i)=>[...row,b[i]]);
 for(let i=0;i<n;i++){
  let p=i;for(let j=i+1;j<n;j++)if(Math.abs(M[j][i])>Math.abs(M[p][i]))p=j;
  [M[i],M[p]]=[M[p],M[i]];
  for(let j=i+1;j<n;j++){const f=M[j][i]/M[i][i];for(let k=i;k<=n;k++)M[j][k]-=f*M[i][k];}
 }
 const x=Array(n).fill(0);
 for(let i=n-1;i>=0;i--){let s=M[i][n];for(let j=i+1;j<n;j++)s-=M[i][j]*x[j];x[i]=s/M[i][i];}
 return x;
}
// Root of a function that changes sign once between lo and hi.
export function bisect(f,lo,hi,n=60){
 const up=f(hi)>f(lo);for(let i=0;i<n;i++){const m=(lo+hi)/2;if((f(m)>0)===up)hi=m;else lo=m;}return (lo+hi)/2;
}
// Cubic between end offsets a, b and end slopes sa, sb.
export const cubic=(t,a,b,sa,sb)=>a*(1-3*t*t+2*t**3)+b*(3*t*t-2*t**3)+sa*(t-2*t*t+t**3)+sb*(t**3-t*t);

export const title=(k,s)=>k.text(16,26,s,{size:15,weight:700});
export const right=(k,s,o={})=>k.text(464,26,s,{at:'end',size:14.5,weight:600,...o});
export function clampWall(k,x,y,h=60){
 k.line(x,y-h/2,x,y+h/2,C.edge,3);for(let i=0;i<h/9;i++)k.line(x-1,y-h/2+i*9+7,x-9,y-h/2+i*9,C.line,1.2);
}
export const coil=(x,y1,y2,w=9,n=6)=>[[x,y1],[x,y1+(y2-y1)*.12],...samples(2*n-1,u=>[x+(Math.round(u*(2*n-1))%2?w:-w),y1+(y2-y1)*(.16+.68*u)]),[x,y1+(y2-y1)*.88],[x,y2]];
// Name on the left, value on the right, one pair per row.
export function table(k,x1,x2,y,step,rows){
 for(const [i,[name,value,color]] of rows.entries()){
  if(color)k.rect(x1,y+i*step-10,9,11,{fill:color,r:2});
  k.text(x1+(color?15:0),y+i*step,name,{size:13.5,fill:C.soft});k.text(x2,y+i*step,value,{at:'end',size:14.5,weight:700});
 }
}
// Reading at a depth: a level line and one row per quantity. rows(z) returns four short strings at most.
export function depthReader(k,ax,H,rows){
 const g=k.group({visibility:'hidden'}),line=g.line(0,0,0,0,C.soft,1),n=rows(0).length,box=g.rect(0,0,10,10,{fill:'#132747',stroke:C.line,width:1,r:6}),cells=rows(0).map(()=>g.text(0,0,'',{size:13,halo:false}));
 return (x,y)=>{
  const on=x!==null&&x>=ax.x0&&x<=ax.x0+ax.w&&y>=ax.y0&&y<=ax.y0+ax.h;g.root.setAttribute('visibility',on?'visible':'hidden');if(!on)return;
  const z=(y-ax.y0)/ax.h*H,f=+cells[0].getAttribute('font-size')/13,w=128*f,h=(8+18*n)*f,left=x>ax.x0+ax.w-w-22?x-w-10:x+10,top=Math.min(y,ax.y0+ax.h-h-4);
  set(line,{x1:ax.x0,x2:ax.x0+ax.w,y1:px(y),y2:px(y)});set(box,{x:px(left),y:px(top),width:px(w),height:px(h)});
  rows(z).forEach((s,i)=>{cells[i].textContent=s;set(cells[i],{x:px(left+9),y:px(top+(17+18*i)*f)});});
 };
}
