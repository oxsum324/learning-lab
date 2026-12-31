import test from 'node:test';
import assert from 'node:assert/strict';
import {LAB_MODULES,LAB_TOPICS} from '../site/studio/lab/modules.js';

class Element{
 constructor(tag){this.tagName=tag;this.attrs={};this.children=[];this.own='';this.className='';this.style={setProperty:(k,v)=>{this.vars={...this.vars,[k]:v};}};this.isConnected=true;}
 setAttribute(k,v){this.attrs[k]=String(v);}
 getAttribute(k){return this.attrs[k]??null;}
 append(...list){for(const n of list){const c=typeof n==='string'?Object.assign(new Element('#text'),{own:n}):n;c.parent=this;this.children.push(c);}}
 replaceChildren(...list){this.children=[];this.append(...list);}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(c=>c!==this);}
 add(o){this.children.push(o);}
 closest(){return null;}
 getBoundingClientRect(){return {left:0,top:0,width:480,height:330};}
 get textContent(){return this.own+this.children.map(c=>c.textContent??c.text??'').join('');}
 set textContent(v){this.own=String(v);this.children=[];}
 all(f,out=[]){if(f(this))out.push(this);for(const c of this.children)c.all?.(f,out);return out;}
 one(cls){return this.all(n=>(n.className||n.attrs.class||'').split(' ').includes(cls))[0];}
}
let frames=[],now=0,reduced=false;const saved=new Map();
Object.assign(globalThis,{document:{createElement:t=>new Element(t),createElementNS:(n,t)=>new Element(t),createTextNode:t=>Object.assign(new Element('#text'),{own:t}),hidden:false},
 Option:class{constructor(text,value){this.text=text;this.value=value;}},location:{search:''},localStorage:{getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v)},
 matchMedia:()=>({matches:reduced}),requestAnimationFrame:f=>(frames.push(f),frames.length)});
Object.defineProperty(globalThis,'performance',{value:{now:()=>now},configurable:true});
const {mountMechanicsLab,playValue,playTime}=await import('../site/studio/mechanics-lab.js');
const run=seconds=>{for(let i=0;i<seconds*25;i++){const list=frames;frames=[];now+=40;for(const f of list)f(now);}};
const open=(topicId='structural-analysis',onNavigate)=>{frames=[];const root=new Element('div');return {root,lab:mountMechanicsLab(root,{topicId,onNavigate})};};
const press=(root,text)=>{const b=root.all(n=>n.tagName==='button'&&n.textContent.includes(text))[0];assert.ok(b,'找不到按鈕 '+text);b.onclick();};
const slider=root=>root.one('lab-transport').all(n=>n.tagName==='input')[0];

test('主參數由頭走到尾，可從目前位置接續播放',()=>{
 for(const kind of ['sweep','run']){assert.equal(playValue(kind,2,9,0),2);for(const v of [2,3.3,5.5,8.7])assert.ok(Math.abs(playValue(kind,2,9,playTime(kind,2,9,v))-v)<1e-9,kind+v);}
 assert.equal(playValue('run',0,1,12),1);assert.ok(playValue('run',0,1,13.5)<.1);assert.ok(Math.abs(playValue('sweep',2,9,6.5)-9)<1e-9);
});

test('十五個實驗都能開啟並播放，讀值隨參數改變',()=>{
 saved.clear();const {root}=open();
 for(const [topic,name] of LAB_TOPICS){press(root.one('lab-topics'),name);
  for(const m of LAB_MODULES.filter(x=>x.topic===topic)){
   press(root.one('lab-cards'),m.short);assert.equal(root.one('lab-console').all(n=>n.tagName==='h2')[0].textContent,m.title);
   const before=slider(root).value,note=root.one('lab-note').textContent;run(4);const text=root.textContent;
   assert.doesNotMatch(text,/NaN|undefined|Infinity/,m.id);assert.equal(root.one('lab-kpis').children.length,6);assert.ok(root.one('lab-key'),m.id+' 圖例');
   if(m.play==='time')assert.equal(slider(root).value,before,m.id);else assert.notEqual(slider(root).value,before,m.id);assert.ok(note);
   for(const p of m.presets){press(root.one('lab-presets'),p.label);run(1);const main=m.controls.find(c=>c.id===m.main),v=p.values[m.main]??m.defaults[m.main];if(!main.options&&m.play!=='time')assert.ok(Math.abs(slider(root).value-v)<1e-6,`${m.id} ${p.label} ${slider(root).value}≠${v}`);}
   press(root.one('lab-transport'),root.one('lab-play').textContent.slice(-2));run(.1);if(root.one('lab-play').textContent.includes('播放'))root.one('lab-play').onclick();
  }
 }
});

test('拖動主參數會停下播放，暫停後不再更新畫面',()=>{
 saved.clear();const {root}=open('reinforced-concrete');assert.match(root.one('lab-play').textContent,/暫停/);run(1);
 const input=slider(root);input.value='30';input.oninput();assert.match(root.one('lab-play').textContent,/播放/);run(.2);assert.equal(frames.length,0);assert.equal(input.value,'30');
 document.hidden=true;root.one('lab-play').onclick();run(.2);assert.equal(frames.length,0);document.hidden=false;
});

test('系統要求減少動態時先暫停並說明，按播放後記住選擇',()=>{
 saved.clear();reduced=true;const first=open().root;assert.match(first.one('lab-play').textContent,/播放/);assert.match(first.one('lab-quiet').textContent,/減少動態/);run(1);assert.equal(frames.length,0);
 press(first.one('lab-presets'),'沉陷 24');assert.equal(first.one('lab-transport').one('lab-slider-val').textContent,'24 mm');
 first.one('lab-play').onclick();assert.equal(first.one('lab-quiet'),undefined);
 const second=open().root;assert.match(second.one('lab-play').textContent,/暫停/);assert.equal(second.one('lab-quiet'),undefined);reduced=false;saved.clear();
});

test('換科與課次、公式庫連結會帶出正確目標',()=>{
 const went=[],{root,lab}=open('steel-structures',t=>went.push(t));press(root.one('lab-links'),'對應課次 D11');press(root.one('lab-links'),'公式');
 assert.deepEqual(went,[{topic:'steel-structures',view:'practice',day:11},{topic:'steel-structures',view:'formulas'}]);
 lab.selectTopic('soil-foundations');assert.match(root.one('lab-kicker').textContent,/大地/);
});
