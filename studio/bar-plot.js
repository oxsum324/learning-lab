import {canvas,teal,blue,rust,grey} from './case-art.js?v=0.45.0';
import {atSection,spanName} from './continuous.js?v=0.45.0';
import {clearEnds} from './continuous-cuts.js?v=0.45.0';
import {inflections} from './bar-envelope.js?v=0.45.0';

// Rendering samples are never used for grading. Bounds and sign changes
// in bar-envelope.js use the exact parabolas of all whole-span patterns.
export function barPlot(tc,beam,i,c=null,model=null,points=[]){
 const s=beam.spans[i],{left,right}=clearEnds(tc,s,i);
 const g=canvas({model:'bar-envelope',title:spanName(i)+' 淨跨彎矩'});
 const rows=Array.from({length:161},(_,j)=>{
  const x=left+(right-left)*j/160;
  const a=(c?[c]:beam.cases).map(k=>atSection(k,i,x).M);
  return {x,hi:Math.max(...a),lo:Math.min(...a)};
 });
 const cap=model?(model.top?-1:1)*model.rem.cap:0;
 const high=Math.max(0,cap,...rows.map(r=>r.hi)),low=Math.min(0,cap,...rows.map(r=>r.lo));
 const X=x=>22+316*(x-left)/(right-left),Y=y=>44+96*(high-y)/(high-low);
 g.text(180,23,spanName(i)+(c?'　'+c.code+'　正彎矩向上':'　上、下包絡與留筋容量'),blue);
 g.path('M18 '+Y(0)+'H342',grey,1.5);
 g.guide('M22 37V147M338 37V147');
 const path=k=>rows.map((r,j)=>(j?'L':'M')+X(r.x)+' '+Y(r[k])).join('');
 if(c){
  g.path(path('hi'),blue,2.5);
  const roots=inflections(tc,s,i,c).roots;
  for(const x of roots)g.dot(X(x),Y(0),4.5,rust);
  g.text(180,177,roots.length?'反曲點 x＝'+roots.map(x=>x.toFixed(3)).join('、')+' m':'淨跨內無反曲點',rust);
  return g.finish('反曲點只計穿越零軸的位置');
 }
 g.path(path('hi'),blue,2.5);g.path(path('lo'),teal,2.5);
 g.path('M22 '+Y(cap)+'H338',rust,2,'none','5 4');
 for(const x of model.theory)if(x!=null)g.dot(X(x),Y(cap),4,rust);
 for(const x of points)g.path('M'+X(x)+' 32V151',grey,1.6,'none','3 4');
 g.path('M22 159H338',teal,2);
 if(points.length){
  const [a,b]=points.map(X);
  g.path(model.top?'M22 169H'+a+'M'+b+' 169H338':'M'+a+' 169H'+b,blue,4);
 }
 g.text(180,191,points.length?'綠線為連續筋，藍線為加筋':'紅虛線為留筋設計容量',blue);
 return g.finish(points.length?'垂直虛線為自選截點':model.theory.some(x=>x!=null)?'紅點為理論界線，非實際截點':'此配置無需筋界線');
}
