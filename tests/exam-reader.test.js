import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateMedia} from '../scripts/approved-media.mjs';
import {papers,archive} from '../site/studio/past-papers.js';
import {examPages} from '../site/studio/exam-pages.js';
import {paperFor} from '../site/studio/exam-reader.js';
import {analyze} from '../site/studio/exam-frame.js';
import {modelFor} from '../site/studio/exam-models.js';

const all=Object.entries(papers).flatMap(([topic,items])=>[...items,...Object.values(archive[topic]).flat()]);
const media=JSON.parse(readFileSync(new URL('../scripts/public-media.json',import.meta.url)));
function near(actual,target,tol=1e-5){
 assert.ok(Math.abs(actual-target)<tol,`${actual} differs from ${target}`);
}

test('50 MOEX papers, exact page order, full set of question and reference regions',()=>{
 const pages=new Set(),seen=new Set(),continued=[];
 assert.equal(all.length,202);
 assert.equal(Object.keys(examPages).length,50);
 for(const q of all){
  const {question,references}=paperFor(q);
  assert.equal(question[0].page.number,q.page,q.id);
  if(question.length>1)continued.push(q.id);
  if(q.topic==='reinforced-concrete')assert.ok(references.some(r=>r.no===0));
  for(const c of [...question,...references]){
   const file='site/'+c.page.url.slice(3);
   seen.add(file+'#'+c.no);
   assert.equal(media[file].source,q.source.split('#')[0]);
   pages.add(file);
  }
 }
 assert.equal(pages.size,124);
 assert.deepEqual(continued.sort(),['past-soil-foundations-108-2','past-soil-foundations-111-4',
  'past-steel-structures-108-3','past-structural-dynamics-107-2']);
 for(const [key,entries] of Object.entries(examPages)){
  const hashes=new Set();
  entries.forEach(([width,height,clips],i)=>{
   const file=`site/assets/exams/${key}-${i+1}.webp`;
   assert.ok(pages.has(file));hashes.add(media[file].pdfSha256);
   validateMedia(file,readFileSync(new URL('../'+file,import.meta.url)),media);
   let end=0;
   for(const [no,x,y,w,h] of clips){
    assert.ok(seen.has(file+'#'+no));
    assert.ok(y>=end&&x>=0&&w>0&&h>0&&x+w<=width&&y+h<=height,file);
    end=y+h;
   }
  });
  assert.equal(hashes.size,1);
 }
});

test('approval cannot be reused for a different location, damaged container or changed content',()=>{
 const name='site/assets/exams/105-0318-1.webp';
 const bytes=readFileSync(new URL('../'+name,import.meta.url));
 assert.throws(()=>validateMedia('other.webp',bytes,{'other.webp':media[name]}),/invalid/);
 assert.throws(()=>validateMedia(name,bytes.subarray(0,-1),media),/invalid/);
 bytes[100]^=1;
 assert.throws(()=>validateMedia(name,bytes,media),/changed/);
});

test('all solved diagrams satisfy whole-body equilibrium, end compatibility and shear-area relation',()=>{
 let frames=0,trusses=0;
 for(const q of all){
  const model=modelFor(q);
  if(!model)continue;
  const {joints,bars,truss}=analyze(model);
  if(truss)trusses++;else frames++;
  let X=0,Y=0,M=0;
  function force(x,y,[fx=0,fy=0,m=0]){
   X+=fx;Y+=fy;M+=m+x*fy-y*fx;
  }
  for(const j of joints){
   force(j.x,j.y,j.loads);force(j.x,j.y,j.reactions);
   assert.ok(j.u.every(Number.isFinite));
  }
  for(const b of bars){
   const left=b.at(0),right=b.at(b.L),mid=b.at(b.L/2);
   force(mid.x,mid.y,[b.s*b.w*b.L,-b.c*b.w*b.L]);
   near(right.M-left.M,(left.V+right.V)*b.L/2);
   near(right.V-left.V,(model.reverse?1:-1)*b.w*b.L);
   for(const [id,p] of [[b.a,left],[b.b,right]]){
    const j=joints.find(j=>j.id===id);
    near(p.ux,j.u[0]);near(p.uy,j.u[1]);
    if(j.hinge)near(p.M,0);
   }
   if(b.peak)near(b.at(b.peak).V,0);
  }
  near(X,0,.001);near(Y,0,.001);near(M,0,.001);
 }
 assert.equal(frames,46);assert.equal(trusses,5);
});

const at=(key,topic='structural-analysis')=>analyze(modelFor(all.find(q=>q.topic===topic&&q.year*10+q.no===key)));
test('solution ordinates at settlements, hinges, springs, relative stiffness changes and force reversals',()=>{
 const j=(key,id)=>at(key).joints.find(x=>x.id===id);
 near(at(1051).bars[3].at(2/3).M,0);
 near(at(1051).bars[3].at(2).M,-50);
 near(j(1053,'C').u[0],580);near(j(1053,'C').u[2],83);
 near(j(1061,'C').u[0],566.5);
 near(j(1073,'B').reactions[1],-70.754717);
 near(j(1074,'C').u[1],-.00895182,1e-7);
 for(const b of at(1083).bars){near(b.at(0).M,0);near(b.at(1).M,0);near(b.at(.5).M,.125);}
 near(j(1091,'c').reactions[0],72+1/3);
 near(j(1101,'b').reactions[1],57);near(j(1101,'b').u[1],-.0038,1e-8);
 near(at(1101).bars[2].at(0).M,-6);
 near(j(1111,'c').u[1],-.012);near(j(1121,'E').u[1],0);
 near(j(1132,'C').u[1],-.0048);near(j(1132,'E').u[1],-.0064);
 near(j(1134,'B').u[0],.019216);
 near(j(1141,'B').u[0],1/16.8);
 near(j(1142,'A').reactions[2],-4);
 near(j(1143,'A').reactions[2],13/120);
});

test('concrete and steel reference sections, prestressing and mechanisms use the illustrated load cases',()=>{
 const rc=k=>at(k,'reinforced-concrete'),steel=k=>at(k,'steel-structures');
 near(rc(1051).bars[0].at(3.75).M,9.375);
 near(rc(1101).bars[0].at(4).M,74.88);
 near(rc(1113).bars[0].at(.78).V,59.273488);
 near(rc(1134).joints[1].reactions[1],.25);
 near(rc(1134).bars[0].at(6).M/120,-.1375);
 near(rc(1142).bars[0].at(0).V,54.53921);
 near(rc(1144).bars[0].at(6).M,47.736);
 for(const [key,mp] of [[1092,115.599],[1103,221.55]]){
  const b=steel(key).bars[0];
  near(b.at(b.peak).M,mp);near(b.at(key===1092?b.L:0).M,-mp);
 }
 near(steel(1083).bars[0].N,8);near(steel(1083).bars[1].N,-4);
 near(steel(1144).bars[0].at(.5).M,1);
 near(steel(1133).bars[0].at(3).M,-42);
});
