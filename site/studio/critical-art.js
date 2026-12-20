import {canvas,teal,blue,rust,grey} from './case-art.js?v=0.45.0';
import {name,spanName,atSection} from './continuous.js?v=0.45.0';
import {peakCut} from './continuous-cuts.js?v=0.45.0';

// Schematic only. No computed dimensions or response data before reveal.
export function supportSketch(i,side){
 const g=canvas({model:'support-cuts',title:spanName(i)+' 支承面與距面 d 位置'});
 const left=25,right=335;
 g.box(left,82,right-left,22,'#e4f0f5');
 for(const [j,x] of [left,right].entries()){
  const dir=j?-1:1,face=x+dir*38,cut=face+dir*67;
  g.box(Math.min(x,face),104,38,43,'#dedfdf');
  g.guide('M'+x+' 61V158');
  g.text(x,177,name(i+j));
  g.path('M'+x+' 42H'+face+'M'+x+' 37v10M'+face+' 37v10',grey,1.5);
  g.path('M'+face+' 67V145',j===side?rust:grey,j===side?3:1.5);
  g.path('M'+cut+' 67V123',j===side?teal:grey,j===side?3:1.5);
  g.dim(Math.min(face,cut),Math.max(face,cut),60,'d');
  g.text((x+face)/2,33,j?'a右/2':'a左/2',blue);
  g.text(face+dir*4,164,'面',j===side?rust:grey);
 }
 g.arrow(36,187,316,187,'local-x',blue);
 g.text(180,177,'x 向右',blue);
 return g.finish('由左軸量 x，兩端均自面向跨內量 d');
}

// A quadratic Bézier is exact for M'' = -w. Use the tangent at the left
// face to reconstruct the control point. Show only in worked answers.
export function momentSketch(tc,s,i,c){
 const {peak,left,right}=peakCut(tc,s,i,c);
 const a=atSection(c,i,left),b=atSection(c,i,right),mid=c.cuts[3*i+1];
 const g=canvas({model:'clear-moment',title:spanName(i)+' 淨跨彎矩圖，正值向上'});
 const lo=Math.min(0,a.M,b.M),hi=Math.max(0,peak.M);
 const X=x=>26+308*(x-left)/(right-left),Y=m=>48+94*(hi-m)/(hi-lo);
 const ctrl=a.M+a.V*(right-left)/2;
 g.text(180,23,spanName(i)+'　'+c.code+'　正彎矩向上',blue);
 g.path('M22 '+Y(0)+'H338',grey,1.5);
 g.guide('M26 40V152M334 40V152M'+X(mid.x)+' 40V152');
 g.path('M26 '+Y(a.M)+'Q180 '+Y(ctrl)+' 334 '+Y(b.M),blue,2.8);
 g.dot(X(peak.x),Y(peak.M),6,rust);
 g.dot(X(mid.x),Y(mid.M),3.5,teal);
 g.text(42,175,'左面');g.text(318,175,'右面');
 g.dot(78,171,5,rust);g.text(124,175,'最大 M',rust);
 g.dot(202,171,4,teal);g.text(241,175,'跨中',teal);
 return g.finish('最大 M 位置 x＝'+peak.x.toFixed(3)+' m（自左軸）');
}
