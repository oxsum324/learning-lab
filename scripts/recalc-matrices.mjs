// Parse the actual matrices passed to the solution renderer. Validate rows,
// including off-diagonal signs, static condensation and modal transformations.
import assert from 'node:assert/strict';
import {close} from './recalc-models.mjs';
import {evaluateText} from './recalc-prose.mjs';
const col=(...a)=>a.map(v=>[v]);
const transpose=A=>A[0].map((_,j)=>A.map(r=>r[j]));
const mul=(A,B)=>A.map(row=>transpose(B).map(v=>row.reduce((s,x,j)=>s+x*v[j],0)));
const factor=(A,n)=>A.map(r=>r.map(x=>x*n));
let tested=0;
export function matrices(key,lines,values=[],p={},alt=false,x){
 const ms=Array.from(lines.matchAll(/@([^@\n]+)@/g),m=>m[1].split(';').map(row=>row.split(',').map(evaluateText)));
 if(!ms.length)return;
 const [a,b]=values;
 const eq=(u,v)=>{
  assert.equal(u.length,v.length,key);
  u.forEach((row,i)=>{
   assert.equal(row.length,v[i].length,key);
   row.forEach((n,j)=>close(n,v[i][j],key+' row '+i+' col '+j,2e-6));
  });
  tested++;
 };
 const shear=()=>{
  eq(ms[0],[[1,0],[0,1]]);eq(ms[1],[[2,-1],[-1,1]]);
 };
 const damping=(K,F,ratio,w1,w2)=>{
  eq(K,[[1,w1*w1],[1,w2*w2]]);
  eq(F,col(2*w1*ratio,2*w2*ratio));
 };
 switch(key){
 case 'sa-flexibility':{
  eq(ms[0],[[4,1],[1,3]]);eq(ms[2],col(2,0));eq(ms[3],col(x,6));eq(ms[4],col(2-x,-6));
  eq(mul(ms[0],col(a,(-6-a)/3)),ms[4]);break;
 }
 case 'sa-rotation':case 'sa-distribute':
  eq(mul(ms[1],col(1,-.5)),col(3,0));eq(mul(ms[1],col(1,0)),col(4,2));break;
 case 'dyn-mdof':shear();break;
 case 'dyn-stiffness':
  eq(mul(ms[0],ms[2]),col(15*3-x*5,a,9*3));eq(mul(ms[1],ms[2]),col(a));break;
 case 'dyn-condense':eq(mul(ms[0],col(1,12/x)),col(a*a*28/1000,0));break;
 case 'dyn-orthogonal':
  eq(mul(mul(ms[0],ms[1]),col(1,-x/27)),col(0));break;
 case 'dyn-rayleigh':eq(mul(ms[0],ms[1]),ms[2]);break;
 case 'dyn-floor':case 'dyn-mass':eq(mul(ms[0],ms[1]),ms[2]);break;
 case 'dyn-combine':eq(mul(ms[1],ms[2]),ms[3]);eq(mul(ms[0],ms[3]),col(a*a));break;
 case 'dyn-proportional':damping(ms[0],ms[2],.05,4,16);break;
 case 'modal':{
  const r=alt?-p.r:p.r;
  eq(ms[0],col(1,r));eq(mul(ms[1],ms[2]),ms[3]);
  eq(mul(ms[1],col(1,1)),ms[4]);eq(mul(transpose(ms[0]),ms[4]),col(a/b));break;
 }
 case 'rayleigh':damping(ms[0],ms[2],p.z*(alt?2:1),p.w1,p.w2);eq(mul(ms[0],col(a,b)),ms[2]);break;
 case 'two-dof':shear();if(x!==undefined)damping(ms[5],ms[7],x/100,a,b);break;
 case 'sa-t4':eq(mul(ms[0],col(b/1000,values[2]/1000)),ms[2]);break;
 case 'sa-e1':eq(mul(ms[0],col(...values.slice(3,6))),ms[2]);break;
 case 'sa-e4':eq(mul(ms[1],ms[4]),factor(ms[9],44));eq(ms[8],factor(ms[9],44));break;
 case 'sd-t1':shear();eq(mul(ms[6],ms[7]),ms[8]);break;
 case 'sd-t5':eq(mul(ms[0],ms[1]),ms[3]);eq(mul(ms[4],ms[5]),ms[6]);break;
 case 'sd-e1':{
  for(const i of [1,2])eq(mul(ms[2],ms[5+i]),factor(mul(ms[0],ms[5+i]),values[i]**2));
  eq(mul(ms[9],col(values[6],12-values[6])),ms[11]);break;
 }
 case 'sd-e2':eq(mul(transpose(ms[0]),ms[0]),[[9,0,0],[0,9,0],[0,0,9]]);break;
 case 'sd-e5':{
  eq(mul(ms[5],col(a,b)),ms[7]);
  const Phi=ms[16],C=ms[15],CPhi=mul(C,Phi);
  eq(ms[14],transpose(Phi));eq(CPhi,ms[17]);eq(mul(transpose(Phi),CPhi),ms[18]);break;
 }
 case 'sd-x1':eq(mul(ms[0],col(780/60000,values[4]/1000)),ms[2]);break;
 default:throw Error('Unverified matrices '+key);
 }
}
export const matrixCount=()=>tested;
