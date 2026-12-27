import test from 'node:test';
import assert from 'node:assert/strict';
import {fullPapers,latestYear,paperKey} from '../site/studio/past-papers.js';
import {assess} from '../site/core.js';
import {analyze} from '../site/studio/exam-frame.js';
import {modelFor} from '../site/studio/exam-models.js';

const pages={
 'structural-analysis':[1,1,2,2],
 'reinforced-concrete':[1,2,3,3],
 'steel-structures':[1,2,3,4],
 'structural-dynamics':[1,1,1,2],
 'soil-foundations':[1,1,1,2]
};
const get=topic=>fullPapers[topic][115];
function near(actual,target,tol=1e-5){
 assert.ok(Math.abs(actual-target)<tol,`${actual} differs from ${target}`);
}
function verify(q,...values){
 assert.equal(q.fields.length,values.length,q.id);
 q.fields.forEach((f,i)=>near(f.value,values[i]));
}

test('115 printed order, private grading, 114 bookmarks and unique score keys',()=>{
 const seen=new Set();
 let n=0;
 assert.equal(latestYear,115);
 assert.equal(paperKey(114),'past');
 assert.equal(paperKey(115),'past115');
 for(const [topic,order] of Object.entries(pages)){
  const items=get(topic);
  assert.deepEqual(items.map(q=>q.page),order);
  assert.deepEqual(items.map(q=>q.no),[1,2,3,4]);
  for(const q of items){
   assert.equal(q.id,'past-'+topic+'-115-'+q.no);
   assert.equal(q.year,115);
   assert.equal(q.points,25);
   assert.ok(q.steps.length>=3&&q.check&&q.steps.every(([title,...lines])=>title&&lines.length&&lines.every(Boolean)),q.id);
   assert.doesNotMatch(JSON.stringify(q),/NaN|undefined|Infinity/);
   assert.equal(q.fields.length===0,topic==='structural-dynamics'&&q.no!==2);
   if(q.fields.length){
    const inputs=f=>Object.fromEntries(q.fields.map(({id,value})=>[id,f(value)]));
    assert.equal(assess(q.fields,inputs(v=>v)).correct,q.fields.length);
    assert.equal(assess(q.fields,inputs(v=>-v)).correct,0);
    n+=q.fields.length;
   }
  }
  for(const q of Object.values(fullPapers[topic]).flat()){
   assert.ok(!seen.has(q.id),q.id);seen.add(q.id);
  }
 }
 assert.equal(seen.size,222);
 assert.equal(n,84);
});

test('115 analysis: spring compatibility, influence extrema, member moments and reduced stiffness',()=>{
 const [a,b,c,d]=get('structural-analysis');
 const {joints,bars}=analyze(modelFor(a));
 const P=5*(12**4-4**4)/8/(24+(12**3+4**3)/3);
 near(joints[1].reactions[1],P);
 near(joints[2].reactions[1],-P);
 near((joints[2].u[1]-joints[1].u[1])*10000,P);
 const [ab,cd]=bars;
 near(ab.at(0).M,12*P-360);near(cd.at(4).M,-40-4*P);
 verify(a,-P,ab.at(0).M,cd.at(4).M,ab.peak,ab.at(ab.peak).M);
 verify(b,...[12,16].flatMap(L=>[L*(1-1/Math.sqrt(3)),-(L**2)/(84*Math.sqrt(3))]));
 const [AB,BC,AD,BE]=analyze(modelFor(c)).bars;
 const start=m=>m.at(0).M,end=m=>-m.at(m.L).M;
 verify(c,-20*12**2/8,-25*12,25*12,start(AB),start(AD),end(AB),start(BE),start(BC),end(BC),end(BE));
 const left=160000,right=100000,beam=120000;
 const K11=4*(left/6+beam/12),K12=2*beam/12,K13=-6*left/36;
 const K22=4*(right/4+beam/12),K23=-6*right/16,K33=12*(left/6**3+right/4**3);
 const [,B,C]=analyze(modelFor(d)).joints;
 const f=[[K11,K12,K13],[K12,K22,K23],[K13,K23,K33]].map(([x,y,z])=>-x*B.u[2]-y*C.u[2]+z*B.u[0]);
 verify(d,K11,K12,K13,K22,K23,K33,...f);
});

test('115 RC: split stress block, column force equilibrium, joint shear, prestress',()=>{
 const [a,b,c,d]=get('reinforced-concrete');
 const depth=52.5*3/8,block=.85*depth,web=30*(block-15);
 const Cc=.238*(900+web),yc=(900*7.5+web*(15+block)/2)/(900+web);
 const Cs=8*8.14*4.2-Cc,fs=6.12*(1-7.5/depth);
 verify(a,depth,fs*1000,Cs/(fs-.238),.009*(Cc*(50.625-yc)+Cs*43.125));
 const P=.8*(.238*(2000-40.56)+4.2*40.56),nearForce=20.28*(4.2-.238);
 const far=x=>20.28*6.12*(1-43.5/x),concrete=x=>.238*40*.85*x;
 let low=43.5,high=43.5/.85;
 for(let i=0;i<60;i++){
  const x=(low+high)/2;
  if(concrete(x)+nearForce+far(x)<P)low=x;else high=x;
 }
 near(concrete(low)+nearForce+far(low),P);
 verify(b,.65*P,low,far(low),.0065*(concrete(low)*(25-.425*low)+(nearForce-far(low))*18.5));
 const T=5*8.14*5.25,M=T*.9*.82;
 verify(c,Math.max(.09,.3*(90**2/82**2-1))*820*280/4200,M,2*(T-M/3.4),T-M/3.4,.85*3.9*Math.sqrt(280)*8.1);
 const fps=19000*(1-.28/.8*14/4000*19000/350),p=14*fps/1000,ap=p/(.85*.35*50);
 verify(d,(2*Math.sqrt(350)+28+50.4)*5/6,fps,p*(80-ap/2)/100);
});

test('115 steel: four holes, column curves, second order moment and signed story forces',()=>{
 const [a,b,c,d]=get('steel-structures');
 const Ag=25*1.4*2+22.2*.9,Ae=.9*(Ag-4*2.3*1.4);
 const netShear=4*(22-3.5*2.3)*1.4,grossTension=4*6*1.4;
 verify(a,1.2*100+.5*60+120,Ae,.9*3.3*Ag,.75*5*Ae,.75*(.6*5*netShear+3.3*grossTension));
 const Ix=(25**4-(25-.9)*22.2**3)/12,Iy=(2*1.4*25**3+22.2*.9**3)/12;
 const Fcr=(slender,fy)=>fy*Math.exp(-.419*(slender/Math.PI)**2*fy/2040);
 const x=480/Math.sqrt(Ix/Ag),y=260/Math.sqrt(Iy/Ag),F=Fcr(Math.max(x,y),3.3);
 verify(b,y,x,F,.85*Ag*F);
 const Lr=7.14*155/2.6*Math.sqrt(1+Math.sqrt(1+1.3*2.6**2)),Lp=80*7.14/Math.sqrt(3.3);
 const beam=analyze(modelFor(c)).bars[0],M=beam.at(3).M;
 const Cb=12.5*M/(2.5*M+3*beam.at(1.5).M+4*M+3*beam.at(4.5).M);
 const Mn=Cb*(3.3*31.3-(3.3*31.3-2.6*28.2)*(600-Lp)/(Lr-Lp));
 const Pe=Math.PI**2*2040*68900/600**2,Pn=.85*159*Fcr(600/7.14,3.3),Mu=M/(1+beam.N/Pe);
 verify(c,Pn,Cb,Lr,.9*Mn,Mu,120/Pn+8/9*Mu/(.9*Mn));
 const T=[42,28,14].map(A=>A*1.3*3.3),C=T.map(t=>1.15*t);
 const couple=T.map((t,i)=>(C[i]+t)/Math.sqrt(2)*4/8);
 let base=couple.reduce((sum,v)=>sum+v,0);
 near(base,273.92397464);
 const forces=C.map((load,i)=>{
  const column=base-load/Math.sqrt(2);
  base-=couple[i];
  return column;
 });
 verify(d,C[0],...forces,.85*159*Fcr(400/20.8,2.5),.85*159*Fcr(400/7.14,2.5));
});

test('115 dynamics: modes, orthogonality and harmonic response with the right mass first',()=>{
 const q=get('structural-dynamics')[1];
 const [w1,w2,y1,y2]=q.fields.map(f=>f.value);
 for(const [w,y] of [[w1,y1],[w2,y2]]){
  near(2-2*y,2*w*w);near(-2+4*y,3*y*w*w);
 }
 near(2+3*y1*y2,0);
 const A=(w,y)=>y/(2+3*y*y)/(w*w-1);
 verify(q,Math.sqrt(1/3),Math.sqrt(2),2/3,-1,A(w1,y1)+A(w2,y2));
 near(y1*A(w1,y1)+y2*A(w2,y2),0);
});

test('115 soil: saturation, single drainage, stated depth and both wall adhesion assumptions',()=>{
 const [a,b,c,d]=get('soil-foundations');
 const V=100-152/2.7,W=185-152;
 verify(a,100-V,100*W/V,V-W);
 const H=8*100,Tv=Math.PI*.5**2/4;
 verify(b,H,Tv,Tv*H**2/.002/86400);
 const e=2.68*.24/.7,wet=9.81*2.68*1.24/(1+e),sub=9.81*(2.68-1)/(1+e);
 verify(c,e,wet,sub,(sub-wet)*2);
 const weight=(2.8*.5+5.5*(1.2+2.6)/2)*24,Pa=.5*18*6**2*Math.tan(Math.PI/6)**2;
 verify(d,Pa,weight,(.3*weight+15*2.8)/Pa,.3*weight/Pa);
});
