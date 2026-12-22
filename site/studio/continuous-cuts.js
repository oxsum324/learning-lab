import {atSection,spanName,name} from './continuous.js?v=0.52.0';
import {bars} from '../rebar.js?v=0.52.0';

// L and x are measured on support axes, in metres. Support widths and
// reinforcement dimensions are given in mm. Clear-span ends are not nodes.
export function clearEnds(tc,s,i){
 const left=tc.supports[i]/2000,right=s.L-tc.supports[i+1]/2000;
 if(!(left>0&&left<right&&right<s.L))throw Error('支承寬度與淨跨不符');
 return {left,right};
}

export function peakCut(tc,s,i,c){
 const {left,right}=clearEnds(tc,s,i),{w}=c.loads[i];
 if(!(w>0))throw Error('本練習限向下均布載重');
 const root=c.ends[i].VL/w;
 const x=Math.min(right,Math.max(left,root));
 const peak=atSection(c,i,x,spanName(i)+' 淨跨極值','peak');
 return {left,right,root,peak,positive:peak.M>0};
}

export function depthMm(s,size){
 return s.h-40-bars(1,s.tieSize).diameter-bars(1,size).diameter/2;
}

export function endCuts(tc,s,i,c,side){
 const {left,right}=clearEnds(tc,s,i);
 const x=side?right:left,tag=name(i+side)+(side?' 左':' 右');
 const face=atSection(c,i,x,tag+'支承面',side?'rightFace':'leftFace');
 // Position the offset from the face tension row. At the resulting
 // cut use its own bending sign again for strength and strain checks.
 const size=face.M===0?Math.max(s.topSize,s.bottomSize):face.M<0?s.topSize:s.bottomSize;
 const d=depthMm(s,size),xd=x+(side?-1:1)*d/1000;
 if(!(left<xd&&xd<right))throw Error('距支承面 d 切面超出淨跨');
 const offset=atSection(c,i,xd,tag+'距面 d',side?'rightD':'leftD');
 return {side,face,offset,d,size,reaction:c.reactions[i+side]};
}

export function designCuts(tc,s,i,c){
 const a=endCuts(tc,s,i,c,0),b=endCuts(tc,s,i,c,1);
 const {peak}=peakCut(tc,s,i,c);
 // Keep labels distinct for the answer key even when a maximum lies on
 // an end face. Each demand is checked independently, never added twice.
 return [a.face,a.offset,c.cuts[i*3+1],peak,b.offset,b.face];
}

const number=(id,label,unit,value)=>({id,label,unit,value,absoluteTolerance:.000500001});
const sign=(id,label,positive)=>({id,label,integer:true,choices:['有正彎矩','無正彎矩'],value:positive?1:2});
export function peakFields(tc,beam,c){
 return beam.spans.flatMap((s,i)=>{
  const {peak,positive}=peakCut(tc,s,i,c),label=spanName(i)+' ';
  return [number('xp'+i,label+'淨跨最大值位置 x','m',peak.x),
   number('mp'+i,label+'最大 M（帶正負號）','tf·m',peak.M),sign('positive'+i,label+'正彎矩判斷',positive)];
 });
}
export function peakEnvelope(tc,beam,i){
 const rows=beam.cases.map(c=>peakCut(tc,beam.spans[i],i,c).peak);
 const max=Math.max(...rows.map(r=>r.M));
 const controls=rows.filter(r=>Math.abs(r.M-max)<1e-9);
 return {rows,max,controls};
}
export function peakEnvelopeFields(tc,beam){
 return beam.spans.flatMap((s,i)=>{
  const {rows,max,controls}=peakEnvelope(tc,beam,i),label=spanName(i)+' ';
  const accepted=controls.map(r=>rows.indexOf(r)+1);
  return [{id:'case'+i,label:label+'最大 M 控制配置',choices:rows.map(r=>r.code),integer:true,accepted,value:accepted[0]},
   number('max'+i,label+'各組最大 M 取大','tf·m',max),
   sign('any'+i,label+'全配置正彎矩判斷',max>0)];
 });
}

export function supportFields({d,face,offset},checks){
 return [number('mf','支承面彎矩 M','tf·m',face.M),number('d','定位用有效深度 d','cm',d/10),
  ...[face,offset].flatMap((r,j)=>{
   const label=j?'距面 d 處':'支承面',g=checks[j].x.g;
   return [number('x'+j,label+' x','m',r.x),number('v'+j,label+' Vu','tf',r.V),
    number('t'+j,label+' Tu','tf·m',r.T),number('stress'+j,label+'剪扭合成應力','kgf/cm²',g.demand),
    {id:'ok'+j,label:label+'剪扭斷面尺寸',integer:true,choices:['足夠','超限'],value:g.ok?1:2}];
  })];
}
