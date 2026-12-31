import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {LAB_MODULES} from '../site/studio/lab/modules.js';

class Element{
 constructor(tag){this.tag=tag;this.attrs={};this.children=[];this.textContent='';this.parent=null;this.style={setProperty(){}};}
 setAttribute(k,v){this.attrs[k]=String(v);}
 getAttribute(k){return this.attrs[k]??null;}
 append(...list){for(const n of list){n.parent=this;this.children.push(n);}}
 replaceChildren(...list){this.children=[];this.append(...list);}
}
globalThis.document={createElementNS:(ns,tag)=>new Element(tag),createElement:tag=>new Element(tag)};
const {LAB_VIEWS,rangeOf,settle,playValue,playTime,valueText}=await import('../site/studio/mechanics-lab.js');
const {textScale}=await import('../site/studio/lab/stage.js?v='+JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8')).version);

const walk=(n,f)=>{f(n);n.children.forEach(c=>walk(c,f));};
const wide=(s,size)=>[...s].reduce((sum,c)=>sum+(c>'\u2e80'||c==='＝'||c==='／'?1:/[A-Z0-9mφδΔ×%]/.test(c)?.6:c===' '?.28:.5),0)*size;
const hidden=n=>{for(let p=n;p;p=p.parent)if(p.attrs.visibility==='hidden')return true;return false;};
const shift=n=>{let x=0,y=0;for(let p=n;p;p=p.parent){const m=/translate\((-?[\d.]+)[ ,]+(-?[\d.]+)\)/.exec(p.attrs.transform??'');if(m){x+=+m[1];y+=+m[2];}}return [x,y];};
function texts(svg){
 const out=[];
 walk(svg,n=>{if(n.tag!=='text'||!n.textContent||hidden(n))return;
  const size=+n.attrs['font-size'],w=wide(n.textContent,size),a=n.attrs['text-anchor'],[dx,dy]=shift(n),x=+n.attrs.x+dx-(a==='middle'?w/2:a==='end'?w:0),y=+n.attrs.y+dy;
  out.push({s:n.textContent,x1:x,x2:x+w,y1:y-size*.8,y2:y+size*.16,size});});
 return out;
}
// Every preset, and each parameter pushed to both ends from every preset.
function* settings(m){
 for(const p of [{label:'預設',values:{}},...m.presets]){
  const base={...m.defaults,...p.values};yield [p.label,settle(m,{...base})];
  for(const c of m.controls){
   if(c.options){for(const [value,text] of c.options)yield [p.label+'｜'+c.label+' '+text,settle(m,{...base,[c.id]:value})];continue;}
   const [lo,hi]=rangeOf(m,base,c);for(const v of [lo,(lo+hi)/2,hi])yield [p.label+'｜'+c.label+' '+v.toFixed(2),settle(m,{...base,[c.id]:v})];
  }
 }
}

for(const scale of [1,1.2])for(const m of LAB_MODULES)test(`${m.title}（文字 ${scale} 倍）：各種參數都畫得出來，文字不出界也不重疊`,()=>{
 textScale(scale);
 const show=LAB_VIEWS[m.id];assert.ok(show,m.id);const faults=new Map(),fault=(kind,where)=>faults.has(kind)||faults.set(kind,where);
 let count=0;
 for(const [name,v] of settings(m)){
  count++;const r=show.compute(v),kpis=show.kpis(r),view=show.draw(r);
  assert.ok(['safe','info','warn','danger'].includes(show.tone(r)),name);assert.ok(r.modeNote&&(show.label?.(r)??r.zoneLabel),name);assert.equal(kpis.length,6);
  for(const [label,value,unit] of kpis)assert.ok(label&&typeof value==='string'&&!/NaN|Infinity|undefined|null/.test(value+unit),`${m.id} ${name} ${label} ${value}`);
  assert.ok(!/NaN|Infinity|undefined|null/.test(r.modeNote),r.modeNote);
  for(const t of [0,.37,1.9,4.4,8.8,14.6]){
   view.tick(t);view.probe(130+t*20,150);
   for(const [kind,svg] of [['scene',view.scene],['chart',view.chart]]){
    const [,,w,h]=svg.attrs.viewBox.split(' ').map(Number);
    walk(svg,n=>{for(const [k,value] of Object.entries(n.attrs))if(/NaN|Infinity|undefined|null/.test(value))fault(`${kind} ${n.tag}.${k}＝${value.slice(0,40)}`,`${name} t=${t}`);});
   }
   view.probe(null,0);
   for(const [kind,svg] of [['scene',view.scene],['chart',view.chart]]){
    const [,,w,h]=svg.attrs.viewBox.split(' ').map(Number),list=texts(svg);
    for(const a of list){assert.ok(a.size>=12.5,a.s);if(a.x1<0||a.x2>w+1||a.y1<0||a.y2>h)fault(`${kind} 出界 ${a.s}`,`${name} t=${t} [${a.x1|0},${a.x2|0},${a.y1|0},${a.y2|0}]`);}
    for(let i=0;i<list.length;i++)for(let j=0;j<i;j++){const a=list[i],b=list[j],dx=Math.min(a.x2,b.x2)-Math.max(a.x1,b.x1),dy=Math.min(a.y2,b.y2)-Math.max(a.y1,b.y1);if(dx>2&&dy>2)fault(`${kind} 重疊 ${b.s.replace(/[\d.−-]+/g,'#')} × ${a.s.replace(/[\d.−-]+/g,'#')}`,`${name} t=${t}`);}
   }
  }
 }
 assert.ok(count>15);
 assert.equal([...faults].map(([k,w])=>k+'　@'+w).join('\n'),'',m.id);
});
