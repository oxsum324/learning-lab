// 公式記憶卡專屬向量工程圖解引擎：依每張公式卡精準繪製對應受力、幾何、曲線或機構圖
import {formulaNotationParts,plainFormulaNotation,setFormulaText,truncateFormulaNotation} from './formula-notation.js?v=0.17.14';

const NS='http://www.w3.org/2000/svg';
const el=(tag,attrs={},text)=>{
 const e=document.createElementNS(NS,tag);
 for(const[k,v]of Object.entries(attrs))e.setAttribute(k,String(v));
 if(text!==undefined)e.textContent=text;
 return e;
};

const THEMES={
 'structural-analysis':{accent:'#1e6f78',soft:'#e2f2f3',warm:'#d15a2e',bg:'#fafdff',grid:'#d8eaec'},
 'reinforced-concrete':{accent:'#b85226',soft:'#fcece4',warm:'#256d62',bg:'#fffcf9',grid:'#f0dfd5'},
 'steel-structures':{accent:'#2c4c7c',soft:'#e6eef8',warm:'#c75a26',bg:'#fafcff',grid:'#dce5f2'},
 'structural-dynamics':{accent:'#c24136',soft:'#fdeae8',warm:'#256d62',bg:'#fffbfb',grid:'#f3dedc'},
 'soil-foundations':{accent:'#8f6224',soft:'#f8efe0',warm:'#247399',bg:'#fffdf8',grid:'#ede3d0'}
};

function frame(svg,title,mnemonic,topic){
 const th=THEMES[topic]??THEMES['structural-analysis'];
 const defs=el('defs'),patId='g-'+topic+'-'+Math.random().toString(36).slice(2,7);
 const pat=el('pattern',{id:patId,width:18,height:18,patternUnits:'userSpaceOnUse'});
 pat.append(el('path',{d:'M 18 0 L 0 0 0 18',fill:'none',stroke:th.grid,'stroke-width':0.65}));
 defs.append(pat);
 const tip=String(mnemonic||'').replace(/^口訣：|^.*?口訣：/,'').trim();
 svg.append(defs,
  el('rect',{x:6,y:6,width:508,height:232,rx:10,fill:th.bg,stroke:th.grid,'stroke-width':1.5}),
  el('rect',{x:6,y:6,width:508,height:232,rx:10,fill:`url(#${patId})`,opacity:0.7}),
  el('rect',{x:6,y:6,width:508,height:28,rx:10,fill:th.soft}),
  el('rect',{x:6,y:22,width:508,height:12,fill:th.soft}),
  el('rect',{x:14,y:13,width:5,height:14,rx:2,fill:th.accent}),
  el('text',{x:25,y:24,fill:th.accent,'font-size':12,'font-weight':700},title),
  el('rect',{x:14,y:202,width:492,height:28,rx:6,fill:'#fff5e1',stroke:'#e0c286'}),
  el('rect',{x:14,y:202,width:44,height:28,rx:6,fill:'#ba8942'}),
  el('text',{x:24,y:220,fill:'#ffffff','font-size':11,'font-weight':700},'口訣'),
  el('text',{x:66,y:220,fill:'#5e451b','font-size':11,'font-weight':700},truncateFormulaNotation(tip,42))
 );
}
function diagramAside(svg,...children){
 const group=el('g',{'data-diagram-aside':''});
 group.append(...children);
 svg.append(group);
 return group;
}
function badge(svg,x,y,w,text,bg='#eef3eb',fg='#203a4a',border='#c8d4c8'){
 diagramAside(svg,el('rect',{x,y,width:w,height:22,rx:11,fill:bg,stroke:border}),
  el('text',{x:x+w/2,y:y+15,fill:fg,'font-size':10.5,'font-weight':700,'text-anchor':'middle'},text));
}
function dimLine(svg,x1,y,x2,label){
 svg.append(el('line',{x1,y1:y,x2,y2:y,stroke:'#61726f','stroke-width':1.2}),
  el('line',{x1,y1:y-4,x2:x1,y2:y+4,stroke:'#61726f','stroke-width':1.2}),
  el('line',{x1:x2,y1:y-4,x2:x2,y2:y+4,stroke:'#61726f','stroke-width':1.2}),
  el('text',{x:(x1+x2)/2,y:y-4,fill:'#61726f','font-size':10,'text-anchor':'middle'},label));
}
function cantLadder(svg,activeIdx){
 const steps=[['M_{0}','1 / 2'],['P_{0}','2 / 3'],['w_{0}','6 / 8'],['q_{0}','24 / 30']];
 const ladder=diagramAside(svg,el('text',{x:334,y:54,fill:'#1e6f78','font-size':10.5,'font-weight':700},'懸臂分母口訣階梯（θ / Δ）'));
 steps.forEach(([k,v],i)=>{
  const y=62+i*32,act=i===activeIdx;
  ladder.append(el('rect',{x:334,y,width:164,height:26,rx:6,fill:act?'#1e6f78':'#eef5f6',stroke:act?'#1e6f78':'#c5dce0'}),
   el('text',{x:346,y:y+17,fill:act?'#ffffff':'#203a4a','font-size':11,'font-weight':700},`${k} → ${v}${act?' ◀ 本題':''}`));
 });
}

function pin(svg,x,y){svg.append(el('polygon',{points:`${x},${y} ${x-8},${y+12} ${x+8},${y+12}`,fill:'#203a4a'}));}
function roller(svg,x,y){svg.append(el('circle',{cx:x,cy:y+6,r:5.5,fill:'none',stroke:'#203a4a','stroke-width':2}));}
function wall(svg,x,y){svg.append(el('rect',{x:x-10,y:y-24,width:10,height:48,fill:'#61726f'}));}
function arrowDown(svg,x,y1,y2,color='#a14c22'){
 svg.append(el('line',{x1:x,y1,x2:x,y2:y2-5,stroke:color,'stroke-width':2.4}),el('polygon',{points:`${x},${y2} ${x-5},${y2-8} ${x+5},${y2-8}`,fill:color}));
}
function arrowRight(svg,x1,y,x2,color='#256d62'){
 svg.append(el('line',{x1,y1:y,x2:x2-5,y2:y,stroke:color,'stroke-width':2.4}),el('polygon',{points:`${x2},${y} ${x2-8},${y-5} ${x2-8},${y+5}`,fill:color}));
}

export const FORMULA_DRAWERS={
 // ── 結構學（18 種精準圖解）──
 'cant-m0'(svg){
  wall(svg,64,116);
  svg.append(el('line',{x1:64,y1:116,x2:278,y2:116,stroke:'#8a9a95','stroke-dasharray':'4 3'}),
   el('path',{d:'M64,116 Q178,112 278,74',fill:'none',stroke:'#1e6f78','stroke-width':3.2}),
   el('path',{d:'M264,58 A18,18 0 1,1 290,84',fill:'none',stroke:'#d15a2e','stroke-width':2.4}),
   el('polygon',{points:'290,88 284,78 294,80',fill:'#d15a2e'}),
   el('circle',{cx:278,cy:74,r:4.5,fill:'#d15a2e',class:'svg-pulse'}),
   el('text',{x:194,y:58,'data-callout-x':258,fill:'#d15a2e','font-size':11,'font-weight':700},'右手向上扳轉 M_{0}'));
  dimLine(svg,64,168,278,'跨長 L（純圓弧上翹）');
  cantLadder(svg,0);
 },
 'cant-p0'(svg){
  wall(svg,64,96);
  svg.append(el('line',{x1:64,y1:96,x2:278,y2:96,stroke:'#8a9a95','stroke-dasharray':'4 3'}),
   el('path',{d:'M64,96 Q180,98 278,144',fill:'none',stroke:'#1e6f78','stroke-width':3.2}));
  arrowDown(svg,278,50,92,'#d15a2e');
  svg.append(el('line',{x1:278,y1:96,x2:278,y2:144,stroke:'#ba8942','stroke-width':2,'stroke-dasharray':'3 2'}),
   el('circle',{cx:278,cy:144,r:4.5,fill:'#d15a2e',class:'svg-pulse'}),
   el('text',{x:184,y:68,'data-callout-x':254,fill:'#d15a2e','font-size':11,'font-weight':700},'跳水板尾端站人 P_{0}'),
   el('text',{x:284,y:126,fill:'#ba8942','font-size':11,'font-weight':700},'Δ_{B}'));
  dimLine(svg,64,176,278,'L 越長，下垂以 L³ 暴增');
  cantLadder(svg,1);
 },
 'cant-w0'(svg){
  wall(svg,64,102);
  svg.append(el('line',{x1:64,y1:102,x2:278,y2:102,stroke:'#8a9a95','stroke-dasharray':'4 3'}),
   el('rect',{x:64,y:66,width:214,height:32,fill:'#fcece4',opacity:0.65}),
   el('path',{d:'M64,102 Q182,106 278,150',fill:'none',stroke:'#1e6f78','stroke-width':3.2}),
   el('line',{x1:64,y1:66,x2:278,y2:66,stroke:'#d15a2e','stroke-width':2}));
  for(const x of [84,128,172,216,260])arrowDown(svg,x,66,98,'#d15a2e');
  svg.append(el('text',{x:114,y:58,'data-callout-x':171,fill:'#d15a2e','font-size':11,'font-weight':700},'陽台鋪滿均勻積雪 w_{0}'));
  dimLine(svg,64,178,278,'下垂以 L⁴ 放大');
  cantLadder(svg,2);
 },
 'cant-tri'(svg){
  wall(svg,64,104);
  svg.append(el('line',{x1:64,y1:104,x2:278,y2:104,stroke:'#8a9a95','stroke-dasharray':'4 3'}),
   el('polygon',{points:'64,54 64,100 278,100',fill:'#fcece4',stroke:'#d15a2e','stroke-width':1.8}),
   el('path',{d:'M64,104 Q188,108 278,148',fill:'none',stroke:'#1e6f78','stroke-width':3.2}),
   el('text',{x:72,y:50,fill:'#d15a2e','font-size':11,'font-weight':700},'重物貼牆堆放 q_{0}（較不易下垂）'));
  dimLine(svg,64,178,278,'重心靠牆，分母達 24 / 30');
  cantLadder(svg,3);
 },
 'cant-part'(svg){
  wall(svg,64,92);
  svg.append(el('line',{x1:64,y1:92,x2:310,y2:92,stroke:'#8a9a95','stroke-dasharray':'4 3'}),
   el('rect',{x:64,y:62,width:130,height:26,fill:'#fae4d8',stroke:'#a14c22'}),
   el('path',{d:'M64,92 Q140,94 194,114 L310,144',fill:'none',stroke:'#256d62','stroke-width':3}),
   el('line',{x1:194,y1:92,x2:194,y2:144,stroke:'#ba8942','stroke-dasharray':'3 3'}),
   el('text',{x:110,y:56,fill:'#a14c22','font-size':11,'font-weight':700},'載重段 a'),
   el('text',{x:230,y:84,fill:'#61726f','font-size':11},'無載重段 L−a（直線延伸）'),
   el('text',{x:320,y:126,fill:'#256d62','font-size':11,'font-weight':700},'Δ_{B} = Δ_{a} + θ_{a}(L−a)'));
 },
 'ss-m0'(svg){
  svg.append(el('line',{x1:60,y1:96,x2:320,y2:96,stroke:'#8a9a95','stroke-dasharray':'4 3'}),
   el('path',{d:'M60,96 Q165,146 320,96',fill:'none',stroke:'#256d62','stroke-width':3}),
   el('path',{d:'M46,74 A18,18 0 1,1 74,78',fill:'none',stroke:'#a14c22','stroke-width':2.2}),
   el('text',{x:34,y:60,fill:'#a14c22','font-size':11,'font-weight':700},'端彎矩 M_{0}'),
   el('text',{x:340,y:86,fill:'#256d62','font-size':11,'font-weight':700},'近端 |θ_{A}| = M_{0}L / (3EI)'),
   el('text',{x:340,y:108,fill:'#61726f','font-size':11},'遠端 |θ_{B}| = M_{0}L / (6EI)'),
   el('text',{x:340,y:130,fill:'#ba8942','font-size':11},'|θ_{A}| = 2·|θ_{B}|'));
  pin(svg,60,96);roller(svg,320,96);
 },
 'ss-p0'(svg){
  svg.append(el('line',{x1:60,y1:92,x2:320,y2:92,stroke:'#8a9a95','stroke-dasharray':'4 3'}),
   el('path',{d:'M60,92 Q190,152 320,92',fill:'none',stroke:'#256d62','stroke-width':3}));
  pin(svg,60,92);roller(svg,320,92);arrowDown(svg,190,44,88);
  svg.append(el('text',{x:200,y:62,fill:'#a14c22','font-size':12,'font-weight':700},'跨中 P_{0}'),
   el('text',{x:338,y:92,fill:'#256d62','font-size':11,'font-weight':700},'Δ_{max} = P_{0}L³ / (48EI)'),
   el('text',{x:338,y:116,fill:'#61726f','font-size':11},'|θ_{A}| = |θ_{B}| = P_{0}L² / (16EI)'));
 },
 'ss-p-ecc'(svg){
  svg.append(el('line',{x1:54,y1:86,x2:314,y2:86,stroke:'#203a4a','stroke-width':3}));
  pin(svg,54,86);roller(svg,314,86);arrowDown(svg,140,42,82);
  svg.append(el('polygon',{points:'54,148 140,112 314,148',fill:'#e4f0ec',stroke:'#256d62','stroke-width':1.8}),
   el('text',{x:148,y:58,fill:'#a14c22','font-size':11,'font-weight':700},'偏心 P（左 a、右 b）'),
   el('text',{x:330,y:94,fill:'#256d62','font-size':11,'font-weight':700},'R_{A} = Pb/L，R_{B} = Pa/L'),
   el('text',{x:330,y:120,fill:'#a14c22','font-size':11,'font-weight':700},'M_{max} = Pab / L'));
 },
 'ss-w0'(svg){
  svg.append(el('line',{x1:60,y1:94,x2:320,y2:94,stroke:'#8a9a95','stroke-dasharray':'4 3'}),
   el('path',{d:'M60,94 Q190,152 320,94',fill:'none',stroke:'#256d62','stroke-width':3}),
   el('line',{x1:60,y1:58,x2:320,y2:58,stroke:'#a14c22','stroke-width':1.8}));
  for(const x of [80,135,190,245,300])arrowDown(svg,x,58,90);
  pin(svg,60,94);roller(svg,320,94);
  svg.append(el('text',{x:164,y:50,fill:'#a14c22','font-size':11,'font-weight':700},'全跨均佈 w_{0}'),
   el('text',{x:336,y:94,fill:'#256d62','font-size':11,'font-weight':700},'Δ_{max} = 5w_{0}L⁴ / (384EI)'),
   el('text',{x:336,y:118,fill:'#61726f','font-size':11},'端轉角 |θ| = w_{0}L³ / (24EI)'));
 },
 'ss-tri'(svg){
  svg.append(el('line',{x1:60,y1:96,x2:320,y2:96,stroke:'#8a9a95','stroke-dasharray':'4 3'}),
   el('polygon',{points:'60,52 60,92 320,92',fill:'#fae4d8',stroke:'#a14c22','stroke-width':1.6}),
   el('path',{d:'M60,96 Q170,148 320,96',fill:'none',stroke:'#256d62','stroke-width':3}),
   el('text',{x:68,y:48,fill:'#a14c22','font-size':11,'font-weight':700},'左端最大 q_{0}'),
   el('text',{x:334,y:92,fill:'#256d62','font-size':11,'font-weight':700},'|θ_{A}| = q_{0}L³ / (45EI)'),
   el('text',{x:334,y:112,fill:'#61726f','font-size':11},'|θ_{B}| = 7q_{0}L³ / (360EI)'),
   el('text',{x:334,y:132,fill:'#ba8942','font-size':11},'Δ_{C} = 5q_{0}L⁴ / (768EI)'));
  pin(svg,60,96);roller(svg,320,96);
 },
 'fixed-beam'(svg){
  wall(svg,64,90);
  svg.append(el('rect',{x:304,y:66,width:10,height:48,fill:'#61726f'}),
   el('line',{x1:64,y1:90,x2:304,y2:90,stroke:'#203a4a','stroke-width':3}),
   el('path',{d:'M64,136 Q184,104 304,136',fill:'none',stroke:'#256d62','stroke-width':2}),
   el('line',{x1:64,y1:122,x2:304,y2:122,stroke:'#8a9a95','stroke-dasharray':'3 3'}),
   el('text',{x:74,y:116,fill:'#a14c22','font-size':11,'font-weight':700},'端負彎矩 FEM'),
   el('text',{x:164,y:148,fill:'#256d62','font-size':11,'font-weight':700},'跨中正彎矩'),
   el('text',{x:326,y:86,fill:'#203a4a','font-size':11,'font-weight':700},'截面彎矩（正彎為正）'),
   el('text',{x:326,y:108,fill:'#a14c22','font-size':11},'均佈：端 −wL²/12、中 +wL²/24'),
   el('text',{x:326,y:128,fill:'#256d62','font-size':11},'跨中點力：端 −PL/8、中 +PL/8'));
 },
 'settlement-beam'(svg){
  wall(svg,64,76);
  svg.append(el('rect',{x:304,y:82,width:10,height:48,fill:'#61726f'}),
   el('line',{x1:64,y1:76,x2:304,y2:76,stroke:'#8a9a95','stroke-dasharray':'4 3'}),
   el('path',{d:'M64,76 C154,76 214,106 304,106',fill:'none',stroke:'#a14c22','stroke-width':3}),
   el('line',{x1:304,y1:76,x2:304,y2:106,stroke:'#ba8942','stroke-width':2}),
   el('text',{x:324,y:82,fill:'#a14c22','font-size':11,'font-weight':700},'相對沉陷 Δ（ψ = Δ/L）'),
   el('text',{x:324,y:106,fill:'#256d62','font-size':11,'font-weight':700},'雙固兩端 FEM = −6EIΔ/L²'),
   el('text',{x:324,y:128,fill:'#61726f','font-size':11},'B 端鉸支：A 端 −3EIΔ/L²'));
 },
 'truss-zero'(svg){
  svg.append(el('polygon',{points:'60,136 160,64 260,136',fill:'none',stroke:'#203a4a','stroke-width':2.5}),
   el('line',{x1:160,y1:64,x2:160,y2:136,stroke:'#ba8942','stroke-width':2.5,'stroke-dasharray':'5 3'}),
   el('circle',{cx:160,cy:136,r:5,fill:'#a14c22'}),
   el('line',{x1:204,y1:48,x2:204,y2:150,stroke:'#256d62','stroke-dasharray':'4 3','stroke-width':2}),
   el('text',{x:168,y:110,fill:'#ba8942','font-size':11,'font-weight':700},'零力桿（無外力）'),
   el('text',{x:286,y:76,fill:'#203a4a','font-size':11,'font-weight':700},'桁架兩大絕招：'),
   el('text',{x:286,y:98,fill:'#ba8942','font-size':11},'① 先刪零力桿減量'),
   el('text',{x:286,y:120,fill:'#256d62','font-size':11},'② 切 3 桿取交點矩心'),
   el('text',{x:286,y:142,fill:'#61726f','font-size':11},'③ 位移 Δ = Σ(N·n·L / EA)'));
 },
 'thermal-bar'(svg){
  wall(svg,66,94);
  svg.append(el('rect',{x:290,y:70,width:10,height:48,fill:'#61726f'}),
   el('rect',{x:66,y:82,width:224,height:24,fill:'#fae4d8',stroke:'#a14c22','stroke-width':2}),
   el('text',{x:134,y:98,fill:'#a14c22','font-size':11,'font-weight':700},'受熱膨脹 ΔT（兩端受阻）'),
   el('text',{x:316,y:84,fill:'#a14c22','font-size':11,'font-weight':700},'軸向應力 σ = −E·α·ΔT'),
   el('text',{x:316,y:106,fill:'#256d62','font-size':11},'上下溫差曲率 κ = αΔT/h'),
   el('text',{x:316,y:128,fill:'#61726f','font-size':11},'兩端固定、拉應力為正'));
 },
 'euler-column'(svg){
  arrowDown(svg,102,40,66,'#a14c22');
  svg.append(el('line',{x1:102,y1:69,x2:102,y2:162,stroke:'#8a9a95','stroke-dasharray':'4 3'}),
   el('path',{d:'M102,70 C158,100 158,132 102,162',fill:'none',stroke:'#256d62','stroke-width':2.8}),
   el('circle',{cx:102,cy:70,r:4,fill:'#fffdf8',stroke:'#203a4a','stroke-width':2}),
   el('circle',{cx:102,cy:162,r:4,fill:'#fffdf8',stroke:'#203a4a','stroke-width':2}),
   el('text',{x:112,y:51,fill:'#a14c22','font-size':11,'font-weight':700},'軸心壓力 P'),
   el('text',{x:130,y:118,'data-callout-x':145,fill:'#256d62','font-size':11},'雙鉸第一挫屈形'),
   el('text',{x:260,y:81,fill:'#256d62','font-size':12,'font-weight':700},'P_{cr} = π²EI / (KL)²'),
   el('text',{x:260,y:106,fill:'#203a4a','font-size':11},'理想端部：雙固 K=0.5、雙鉸 K=1'),
   el('text',{x:260,y:130,fill:'#61726f','font-size':11},'固定–自由 K=2，各方向取最小 P_{cr}'));
 },
 'arch-3hinge'(svg){
  svg.append(el('path',{d:'M60,144 Q185,46 310,144',fill:'none',stroke:'#203a4a','stroke-width':3}),
   el('circle',{cx:185,cy:95,r:5,fill:'#fffdf8',stroke:'#a14c22','stroke-width':2.5}),
   el('line',{x1:185,y1:95,x2:185,y2:144,stroke:'#ba8942','stroke-dasharray':'3 3'}),
   el('text',{x:192,y:124,fill:'#ba8942','font-size':11,'font-weight':700},'拱高 h'));
  pin(svg,60,144);pin(svg,310,144);
  arrowRight(svg,26,144,54,'#a14c22');
  svg.append(el('text',{x:334,y:86,fill:'#256d62','font-size':12,'font-weight':700},'三鉸拱水平推力：'),
   el('text',{x:334,y:110,fill:'#a14c22','font-size':12,'font-weight':700},'H = wL² / (8h)'),
   el('text',{x:334,y:134,fill:'#61726f','font-size':11},'拱越高，推力越小'));
 },
 'spring-prop'(svg){
  wall(svg,64,86);
  svg.append(el('line',{x1:64,y1:86,x2:290,y2:86,stroke:'#203a4a','stroke-width':3}),
   el('polyline',{points:'290,86 282,96 298,106 282,116 298,126 290,136',fill:'none',stroke:'#256d62','stroke-width':2.2}),
   el('line',{x1:270,y1:136,x2:310,y2:136,stroke:'#203a4a','stroke-width':2}),
   el('text',{x:322,y:86,fill:'#256d62','font-size':11,'font-weight':700},'彈簧支承勁度 k_{s}'),
   el('text',{x:322,y:110,fill:'#a14c22','font-size':11,'font-weight':700},'柔度直接加 1/k_{s}'),
   el('text',{x:322,y:132,fill:'#61726f','font-size':11},'Δ_{0} + (f_{11} + 1/k_{s})·X = 0'));
 },
 'p-delta'(svg){
  svg.append(el('line',{x1:70,y1:152,x2:70,y2:62,stroke:'#8a9a95','stroke-dasharray':'4 3'}),
   el('line',{x1:180,y1:152,x2:180,y2:62,stroke:'#8a9a95','stroke-dasharray':'4 3'}),
   el('path',{d:'M70,152 C70,112 110,100 110,62',fill:'none',stroke:'#a14c22','stroke-width':2.5}),
   el('path',{d:'M180,152 C180,112 220,100 220,62',fill:'none',stroke:'#a14c22','stroke-width':2.5}),
   el('line',{x1:110,y1:62,x2:220,y2:62,stroke:'#a14c22','stroke-width':3}));
  arrowRight(svg,46,62,104,'#256d62');arrowDown(svg,165,32,58,'#a14c22');
  svg.append(el('text',{x:246,y:76,fill:'#203a4a','font-size':11,'font-weight':700},'單層剪力模型 θ = P/(KH)'),
   el('text',{x:246,y:102,fill:'#a14c22','font-size':12,'font-weight':700},'二階放大 AF = 1 / (1 − θ)'),
   el('text',{x:246,y:128,fill:'#256d62','font-size':11},'單柱勁度：雙固 12EI/L³、單鉸 3EI/L³'));
 },
 'influence-tri'(svg){
  svg.append(el('line',{x1:50,y1:144,x2:350,y2:144,stroke:'#203a4a','stroke-width':2}),
   el('polygon',{points:'50,144 150,76 350,144',fill:'#e4f0ec',stroke:'#256d62','stroke-width':2}),
   el('circle',{cx:150,cy:76,r:4.5,fill:'#a14c22'}),
   el('line',{x1:150,y1:76,x2:150,y2:144,stroke:'#a14c22','stroke-dasharray':'3 3'}));
  arrowDown(svg,150,40,72);arrowDown(svg,210,48,96,'#256d62');
  svg.append(el('text',{x:158,y:74,fill:'#a14c22','font-size':11,'font-weight':700},'尖峰 y_{C} = ab/L'),
   el('text',{x:368,y:86,fill:'#256d62','font-size':11,'font-weight':700},'移動輪軸包絡：'),
   el('text',{x:368,y:108,fill:'#203a4a','font-size':11},'M_{C} = Σ(P_{i}·y_{i})'),
   el('text',{x:368,y:130,fill:'#61726f','font-size':11},'均佈活載 = w×面積'));
 },
 'graphic-mult'(svg){
  svg.append(el('polygon',{points:'44,142 154,62 234,142',fill:'#fae4d8',stroke:'#a14c22','stroke-width':2}),
   el('text',{x:114,y:124,fill:'#a14c22','font-size':11,'font-weight':700},'面積 A'),
   el('path',{d:'M246,96 l9,9 m0,-9 l-9,9',fill:'none',stroke:'#203a4a','stroke-width':2}),
   el('polygon',{points:'272,142 462,68 462,142',fill:'#e4f0ec',stroke:'#256d62','stroke-width':2}),
   el('line',{x1:372,y1:103,x2:372,y2:142,stroke:'#ba8942','stroke-width':2.5}),
   el('text',{x:380,y:126,fill:'#ba8942','font-size':11,'font-weight':700},'形心對應值 y_{c}'));
 },

 // ── 鋼筋混凝土（13 種精準圖解）──
 'rc-ec-curve'(svg){
  svg.append(el('line',{x1:54,y1:150,x2:260,y2:150,stroke:'#203a4a','stroke-width':1.5}),
   el('line',{x1:54,y1:44,x2:54,y2:150,stroke:'#203a4a','stroke-width':1.5}),
   el('path',{d:'M54,150 Q118,52 238,76',fill:'none',stroke:'#203a4a','stroke-width':2}),
   el('line',{x1:54,y1:150,x2:126,y2:52,stroke:'#8a9a95','stroke-dasharray':'4 3','stroke-width':2}),
   el('line',{x1:54,y1:150,x2:150,y2:56,stroke:'#a14c22','stroke-width':2.5}),
   el('text',{x:126,y:48,fill:'#61726f','font-size':10},'100 舊版 15000√f_{c}\''),
   el('text',{x:154,y:66,fill:'#a14c22','font-size':11,'font-weight':700},'112 新版 12000√f_{c}\''),
   el('text',{x:280,y:80,fill:'#203a4a','font-size':11,'font-weight':700},'台灣本土粒料修正：'),
   el('text',{x:280,y:104,fill:'#a14c22','font-size':11,'font-weight':700},'E_{c} 下修 20%（19.2.2.1）'),
   el('text',{x:280,y:128,fill:'#256d62','font-size':11},'0.11·w_{c}^1.5√f_{c}\'（原 0.138）'));
 },
 'rc-fr-beta1'(svg){
  svg.append(el('line',{x1:52,y1:150,x2:270,y2:150,stroke:'#203a4a','stroke-width':1.5}),
   el('line',{x1:52,y1:44,x2:52,y2:150,stroke:'#203a4a','stroke-width':1.5}),
   el('polyline',{points:'52,66 132,66 218,122 262,122',fill:'none',stroke:'#256d62','stroke-width':2.8}),
   el('line',{x1:132,y1:66,x2:132,y2:150,stroke:'#ba8942','stroke-dasharray':'3 3'}),
   el('line',{x1:218,y1:122,x2:218,y2:150,stroke:'#a14c22','stroke-dasharray':'3 3'}),
   el('text',{x:58,y:60,fill:'#256d62','font-size':10,'font-weight':700},'β_{1} = 0.85'),
   el('text',{x:224,y:116,fill:'#a14c22','font-size':10,'font-weight':700},'下限 0.65'),
   el('text',{x:120,y:164,fill:'#ba8942','font-size':10},'280'),
   el('text',{x:206,y:164,fill:'#a14c22','font-size':10},'560 kgf/cm²'),
   el('text',{x:288,y:72,fill:'#203a4a','font-size':11,'font-weight':700},'抗裂模數 f_{r} = 2λ√f_{c}\''),
   el('text',{x:288,y:98,fill:'#256d62','font-size':11,'font-weight':700},'壓碎極限應變 ε_{cu} = 0.003'),
   el('text',{x:288,y:124,fill:'#61726f','font-size':11},'每增 70 kgf/cm²，β_{1} 減 0.05'));
 },
 'rc-size-effect'(svg){
  svg.append(el('line',{x1:52,y1:150,x2:274,y2:150,stroke:'#203a4a','stroke-width':1.5}),
   el('line',{x1:52,y1:44,x2:52,y2:150,stroke:'#203a4a','stroke-width':1.5}),
   el('path',{d:'M52,64 L104,64 Q168,94 264,126',fill:'none',stroke:'#a14c22','stroke-width':2.8}),
   el('circle',{cx:104,cy:64,r:4,fill:'#256d62'}),el('circle',{cx:232,cy:116,r:4,fill:'#a14c22'}),
   el('text',{x:58,y:58,fill:'#256d62','font-size':10,'font-weight':700},'λ_{s} = 1.0 (d≤250mm)'),
   el('text',{x:184,y:106,fill:'#a14c22','font-size':10,'font-weight':700},'d=1000 → 0.63'),
   el('text',{x:290,y:74,fill:'#203a4a','font-size':11,'font-weight':700},'112 新版無箍筋折減：'),
   el('text',{x:290,y:100,fill:'#a14c22','font-size':11,'font-weight':700},'λ_{s} = √[2 / (1 + 0.004d)]'),
   el('text',{x:290,y:126,fill:'#61726f','font-size':11},'構件越厚無箍筋越脆，折減越大'));
 },
 'rc-stirrup-ladder'(svg){
  svg.append(
   el('rect',{x:36,y:134,width:92,height:36,rx:4,fill:'#e3ece7',stroke:'#256d62','stroke-width':1.6}),
   el('text',{x:82,y:156,fill:'#256d62','font-size':11,'font-weight':700,'text-anchor':'middle'},'0.265 免配'),
   el('rect',{x:138,y:110,width:100,height:60,rx:4,fill:'#d0eae0',stroke:'#256d62','stroke-width':1.6}),
   el('text',{x:188,y:144,fill:'#1e6248','font-size':11,'font-weight':700,'text-anchor':'middle'},'0.53 V_{c}'),
   el('rect',{x:248,y:84,width:112,height:86,rx:4,fill:'#fff0d6',stroke:'#ba8942','stroke-width':1.8}),
   el('text',{x:304,y:130,fill:'#8c5412','font-size':11,'font-weight':700,'text-anchor':'middle'},'1.06 密一倍'),
   el('rect',{x:370,y:56,width:118,height:114,rx:4,fill:'#fde4e1',stroke:'#c24136','stroke-width':2}),
   el('text',{x:429,y:116,fill:'#c24136','font-size':11.5,'font-weight':700,'text-anchor':'middle'},'2.12 上限！'),
   el('path',{d:'M82,128 Q135,94 184,104',fill:'none',stroke:'#ba8942','stroke-width':1.8}),
   el('path',{d:'M192,104 Q246,70 296,78',fill:'none',stroke:'#ba8942','stroke-width':1.8}),
   el('path',{d:'M306,78 Q364,44 416,52',fill:'none',stroke:'#c24136','stroke-width':1.8}),
   el('text',{x:132,y:96,fill:'#ba8942','font-size':10.5,'font-weight':700},'×2'),
   el('text',{x:242,y:72,fill:'#ba8942','font-size':10.5,'font-weight':700},'×2'),
   el('text',{x:356,y:48,fill:'#c24136','font-size':10.5,'font-weight':700},'×2'));
  badge(svg,36,46,204,'全乘 √f_{c}\'·b_{w}·d，每上一階剛好 ×2','#fffdf8','#203a4a','#d7dbd0');
 },
 'rc-ie-bischoff'(svg){
  svg.append(el('line',{x1:52,y1:150,x2:270,y2:150,stroke:'#203a4a','stroke-width':1.5}),
   el('line',{x1:52,y1:44,x2:52,y2:150,stroke:'#203a4a','stroke-width':1.5}),
   el('path',{d:'M52,60 L108,60 Q158,108 262,130',fill:'none',stroke:'#a14c22','stroke-width':2.6}),
   el('path',{d:'M52,60 L132,60 Q176,92 262,126',fill:'none',stroke:'#8a9a95','stroke-dasharray':'4 3','stroke-width':2}),
   el('text',{x:86,y:164,fill:'#a14c22','font-size':10,'font-weight':700},'2/3 M_{cr}'),
   el('text',{x:164,y:74,fill:'#61726f','font-size':10},'舊 Branson'),
   el('text',{x:152,y:126,fill:'#a14c22','font-size':10,'font-weight':700},'新 Bischoff'),
   el('text',{x:286,y:76,fill:'#a14c22','font-size':11,'font-weight':700},'112 新版開裂剛度 I_{e}：'),
   el('text',{x:286,y:102,fill:'#256d62','font-size':11},'門檻由 M_{cr} 提前至 (2/3)M_{cr}'),
   el('text',{x:286,y:126,fill:'#61726f','font-size':11},'低配筋梁不再低估撓度'));
 },
 'rc-wall-shear'(svg){
  svg.append(el('rect',{x:54,y:50,width:124,height:102,fill:'#f2efe6',stroke:'#203a4a','stroke-width':2}),
   el('line',{x1:54,y1:152,x2:178,y2:50,stroke:'#a14c22','stroke-width':2.5,'stroke-dasharray':'5 3'}));
  arrowRight(svg,22,58,50,'#a14c22');
  svg.append(el('text',{x:96,y:108,fill:'#203a4a','font-size':11,'font-weight':700},'h_{w} / l_{w}'),
   el('text',{x:200,y:72,fill:'#256d62','font-size':11,'font-weight':700},'矮胖牆（h_{w}/l_{w}≤1.5）：α_{c} = 0.80'),
   el('text',{x:200,y:98,fill:'#203a4a','font-size':11},'細高牆（h_{w}/l_{w}≥2.0）：α_{c} = 0.53'),
   el('text',{x:200,y:124,fill:'#a14c22','font-size':11,'font-weight':700},'112 新版上限降為 2.12√f_{c}\'·A_{cv}'));
 },
 'st-material-phi'(svg){
  const bars=[['拉彎剪',0.90,'#256d62',54],['柱受壓',0.85,'#ba8942',134],['拉裂/銲/栓',0.75,'#a14c22',214]];
  for(const [lbl,val,col,x]of bars){
   const h=Math.round(val*100);
   svg.append(el('rect',{x,y:146-h,width:56,height:h,rx:4,fill:col}),
    el('text',{x:x+10,y:140-h,fill:col,'font-size':11,'font-weight':700},val.toFixed(2)),
    el('text',{x:x+2,y:160,fill:'#203a4a','font-size':10},lbl));
  }
  svg.append(el('text',{x:300,y:74,fill:'#203a4a','font-size':11,'font-weight':700},'臺灣 LRFD 鋼材常數（tf/cm²）'),
   el('text',{x:300,y:98,fill:'#256d62','font-size':11,'font-weight':700},'E = 2040、G = 810'),
   el('text',{x:300,y:124,fill:'#a14c22','font-size':11},'F_{y}、F_{u} 依鋼種、厚度或題設'));
 },
 'st-bolt-layout'(svg){
  svg.append(el('rect',{x:46,y:66,width:140,height:26,fill:'#dce0d6',stroke:'#203a4a'}),
   el('rect',{x:106,y:92,width:140,height:26,fill:'#e3ece7',stroke:'#256d62'}),
   el('rect',{x:46,y:118,width:140,height:26,fill:'#dce0d6',stroke:'#203a4a'}),
   el('rect',{x:138,y:54,width:14,height:102,fill:'#a14c22'}),
   el('text',{x:264,y:74,fill:'#a14c22','font-size':11,'font-weight':700},'雙剪有 2 個剪斷面（m = 2）'),
   el('text',{x:264,y:100,fill:'#256d62','font-size':11},'標準孔承壓須檢核孔邊淨距'),
   el('text',{x:264,y:126,fill:'#61726f','font-size':11},'臺灣孔距 ≥ 3d；邊距依表'));
 },
 'dyn-newmark'(svg){
  svg.append(el('line',{x1:48,y1:146,x2:278,y2:146,stroke:'#203a4a','stroke-width':1.5}),
   el('path',{d:'M48,116 Q106,54 162,108 Q216,154 270,82',fill:'none',stroke:'#256d62','stroke-width':2.5}));
  for(const x of [90,132,174,216])svg.append(el('line',{x1:x,y1:60,x2:x,y2:146,stroke:'#ba8942','stroke-dasharray':'3 3'}));
  svg.append(el('text',{x:100,y:160,fill:'#ba8942','font-size':10,'font-weight':700},'步長 Δt'),
   el('text',{x:294,y:74,fill:'#256d62','font-size':11,'font-weight':700},'平均加速度法（線性穩定）'),
   el('text',{x:294,y:98,fill:'#a14c22','font-size':12,'font-weight':700},'γ = 1/2，β = 1/4'),
   el('text',{x:294,y:124,fill:'#61726f','font-size':11},'線性法 β=1/6，Δt/T_{n}＜√3/π'));
 },
 'soil-uscs-aline'(svg){
  svg.append(el('line',{x1:52,y1:150,x2:266,y2:150,stroke:'#203a4a','stroke-width':1.5}),
   el('line',{x1:52,y1:44,x2:52,y2:150,stroke:'#203a4a','stroke-width':1.5}),
   el('line',{x1:94,y1:150,x2:256,y2:52,stroke:'#a14c22','stroke-width':2.5}),
   el('line',{x1:156,y1:44,x2:156,y2:150,stroke:'#256d62','stroke-dasharray':'4 3'}),
   el('text',{x:108,y:86,fill:'#a14c22','font-size':11,'font-weight':700},'黏土 CL / CH'),
   el('text',{x:176,y:134,fill:'#256d62','font-size':11,'font-weight':700},'粉土 ML / MH'),
   el('text',{x:144,y:164,fill:'#256d62','font-size':10},'LL = 50'),
   el('text',{x:282,y:74,fill:'#a14c22','font-size':11,'font-weight':700},'A-Line：PI = 0.73(LL − 20)'),
   el('text',{x:282,y:100,fill:'#203a4a','font-size':11},'塑性指數 PI = LL − PL'),
   el('text',{x:282,y:126,fill:'#61726f','font-size':11},'乾淨砂礫：砂 C_{u}≥6、礫 C_{u}≥4，1≤C_{c}≤3'));
 },
 'soil-flownet'(svg){
  svg.append(el('rect',{x:148,y:46,width:10,height:74,fill:'#203a4a'}),
   el('line',{x1:44,y1:72,x2:148,y2:72,stroke:'#2b7399','stroke-width':2}),
   el('line',{x1:158,y1:102,x2:262,y2:102,stroke:'#2b7399','stroke-width':2}),
   el('path',{d:'M80,72 Q122,136 153,136 Q184,136 206,102',fill:'none',stroke:'#2b7399','stroke-width':2}),
   el('path',{d:'M112,72 Q134,124 153,124 Q172,124 184,102',fill:'none',stroke:'#2b7399','stroke-width':2}),
   el('text',{x:280,y:74,fill:'#2b7399','font-size':11,'font-weight':700},'單位寬流量 q_{2D} = k·ΔH·(N_{f}/N_{d})'),
   el('text',{x:280,y:100,fill:'#a14c22','font-size':11,'font-weight':700},'臨界梯度 i_{c} = (G_{s}−1)/(1+e)'),
   el('text',{x:280,y:126,fill:'#61726f','font-size':11},'抗砂湧安全係數 FS = i_{c} / i_{exit}'));
 },
 'rc-phi-trans'(svg){
  svg.append(el('line',{x1:54,y1:150,x2:300,y2:150,stroke:'#203a4a','stroke-width':1.5}),
   el('line',{x1:54,y1:44,x2:54,y2:150,stroke:'#203a4a','stroke-width':1.5}),
   el('polyline',{points:'54,116 130,116 218,62 290,62',fill:'none',stroke:'#256d62','stroke-width':2.8}),
   el('line',{x1:130,y1:116,x2:130,y2:150,stroke:'#ba8942','stroke-dasharray':'3 3'}),
   el('line',{x1:218,y1:62,x2:218,y2:150,stroke:'#a14c22','stroke-dasharray':'3 3'}),
   el('text',{x:118,y:164,fill:'#ba8942','font-size':10,'font-weight':700},'ε_{ty}'),
   el('text',{x:196,y:164,fill:'#a14c22','font-size':10,'font-weight':700},'ε_{ty}+0.003'),
   el('text',{x:62,y:110,fill:'#61726f','font-size':10},'壓控 0.65/0.75'),
   el('text',{x:228,y:56,fill:'#256d62','font-size':11,'font-weight':700},'拉控 φ = 0.90'),
   el('text',{x:316,y:86,fill:'#203a4a','font-size':11,'font-weight':700},'112 新版連動門檻：'),
   el('text',{x:316,y:110,fill:'#a14c22','font-size':11},'SD420W → 0.005'),
   el('text',{x:316,y:132,fill:'#256d62','font-size':11},'SD550W → 0.0057'));
 },
 'rc-singly'(svg){
  svg.append(el('rect',{x:42,y:44,width:68,height:110,fill:'#f2efe6',stroke:'#203a4a','stroke-width':2}),
   el('circle',{cx:58,cy:138,r:4.5,fill:'#203a4a'}),el('circle',{cx:76,cy:138,r:4.5,fill:'#203a4a'}),el('circle',{cx:94,cy:138,r:4.5,fill:'#203a4a'}),
   el('line',{x1:34,y1:84,x2:480,y2:84,stroke:'#ba8942','stroke-dasharray':'4 3'}),
   el('polygon',{points:'186,44 150,44 186,84',fill:'#fae4d8',stroke:'#a14c22'}),
   el('polygon',{points:'186,84 240,138 186,138',fill:'#d8ece4',stroke:'#256d62'}),
   el('rect',{x:312,y:44,width:64,height:34,fill:'#fae4d8',stroke:'#a14c22','stroke-width':1.6}),
   el('text',{x:318,y:65,fill:'#a14c22','font-size':10,'font-weight':700},'0.85f_{c}\'·a'),
   el('text',{x:388,y:65,fill:'#a14c22','font-size':11,'font-weight':700},'C = 0.85f_{c}\'ab'),
   el('text',{x:388,y:140,fill:'#256d62','font-size':11,'font-weight':700},'T = A_{s}·f_{y}'),
   el('text',{x:316,y:112,fill:'#203a4a','font-size':11,'font-weight':700},'力臂 d − a/2'));
 },
 'rc-doubly'(svg){
  svg.append(el('rect',{x:46,y:44,width:72,height:110,fill:'#f2efe6',stroke:'#203a4a','stroke-width':2}),
   el('circle',{cx:66,cy:60,r:4,fill:'#a14c22'}),el('circle',{cx:98,cy:60,r:4,fill:'#a14c22'}),
   el('circle',{cx:62,cy:138,r:4.5,fill:'#256d62'}),el('circle',{cx:82,cy:138,r:4.5,fill:'#256d62'}),el('circle',{cx:102,cy:138,r:4.5,fill:'#256d62'}),
   el('text',{x:134,y:64,fill:'#a14c22','font-size':11,'font-weight':700},'壓力筋 A_{s}\'（檢核 ε_{s}\' ≥ ε_{y}）'),
   el('text',{x:134,y:96,fill:'#203a4a','font-size':11},'總壓力 C = C_{c} + C_{s}（扣 0.85f_{c}\'）'),
   el('text',{x:134,y:140,fill:'#256d62','font-size':11,'font-weight':700},'拉力筋 A_{s} → T = A_{s}·f_{y}'));
 },
 'rc-tbeam'(svg){
  svg.append(el('polygon',{points:'44,46 204,46 204,76 146,76 146,152 102,152 102,76 44,76',fill:'#f2efe6',stroke:'#203a4a','stroke-width':2}),
   el('rect',{x:46,y:48,width:156,height:26,fill:'#fae4d8'}),
   el('rect',{x:104,y:76,width:40,height:22,fill:'#f5cfc0'}),
   el('text',{x:108,y:40,fill:'#203a4a','font-size':11,'font-weight':700},'有效翼寬 b_{f}'),
   el('text',{x:224,y:72,fill:'#a14c22','font-size':11,'font-weight':700},'① a ≤ h_{f} → 視同寬 b_{f} 矩形梁'),
   el('text',{x:224,y:100,fill:'#256d62','font-size':11,'font-weight':700},'② a ＞ h_{f} → 拆翼緣 C_{f} ＋ 腹板 C_{w}'),
   el('text',{x:224,y:128,fill:'#61726f','font-size':11},'負彎矩區翼緣開裂，一律用 b_{w}'));
 },
 'rc-shear-stirrup'(svg){
  svg.append(el('rect',{x:42,y:54,width:236,height:90,fill:'#f2efe6',stroke:'#203a4a','stroke-width':2}),
   el('line',{x1:88,y1:144,x2:198,y2:56,stroke:'#a14c22','stroke-width':2.8,'stroke-dasharray':'6 3'}));
  for(const x of [98,128,158,188])svg.append(el('line',{x1:x,y1:58,x2:x,y2:140,stroke:'#256d62','stroke-width':2}));
  svg.append(el('text',{x:114,y:48,fill:'#256d62','font-size':11,'font-weight':700},'箍筋間距 s 穿越 45° 斜裂'),
   el('text',{x:294,y:76,fill:'#203a4a','font-size':11,'font-weight':700},'112 新版尺寸效應：'),
   el('text',{x:294,y:100,fill:'#a14c22','font-size':11,'font-weight':700},'λ_{s} = √[2/(1+0.004d)] ≤ 1'),
   el('text',{x:294,y:124,fill:'#256d62','font-size':11},'V_{s} = A_{v}·f_{yt}·d/s ≤ 2.12√f_{c}\'·b_{w}·d'));
 },
 'rc-punch'(svg){
  svg.append(el('rect',{x:54,y:48,width:140,height:106,fill:'#f2efe6',stroke:'#8a9a95'}),
   el('rect',{x:84,y:72,width:80,height:58,fill:'none',stroke:'#a14c22','stroke-width':2.2,'stroke-dasharray':'5 3'}),
   el('rect',{x:106,y:88,width:36,height:26,fill:'#203a4a'}),
   el('text',{x:78,y:66,fill:'#a14c22','font-size':10,'font-weight':700},'距柱面 d/2 臨界周長 b_{0}'),
   el('text',{x:220,y:74,fill:'#203a4a','font-size':11,'font-weight':700},'三種柱型臨界邊數與 α_{s}：'),
   el('text',{x:220,y:98,fill:'#256d62','font-size':11},'內柱 4 邊（α_{s} = 40）'),
   el('text',{x:220,y:118,fill:'#256d62','font-size':11},'邊柱 3 邊（α_{s} = 30）；角柱 2 邊（20）'),
   el('text',{x:220,y:140,fill:'#a14c22','font-size':11,'font-weight':700},'112 新版無剪力筋須乘 λ_{s}'));
 },
 'rc-col-pm'(svg){
  svg.append(el('line',{x1:54,y1:44,x2:54,y2:154,stroke:'#203a4a','stroke-width':1.5}),
   el('line',{x1:54,y1:154,x2:236,y2:154,stroke:'#203a4a','stroke-width':1.5}),
   el('path',{d:'M54,56 L112,56 Q198,86 178,112 Q142,140 98,154',fill:'#e4f0ec',stroke:'#256d62','stroke-width':2.5}),
   el('circle',{cx:178,cy:112,r:4.5,fill:'#a14c22'}),
   el('text',{x:62,y:84,fill:'#a14c22','font-size':10,'font-weight':700},'壓控區（上限 0.80P_{n0}）'),
   el('text',{x:186,y:116,fill:'#a14c22','font-size':10,'font-weight':700},'平衡點 c_{b}'),
   el('text',{x:268,y:76,fill:'#203a4a','font-size':11,'font-weight':700},'長細柱二階放大：'),
   el('text',{x:268,y:100,fill:'#a14c22','font-size':11,'font-weight':700},'δ_{ns} = C_{m} / (1 − P_{u}/(0.75P_{c}))'),
   el('text',{x:268,y:124,fill:'#256d62','font-size':11},'M_{2,min} = P_{u}(1.5 + 0.03h)'));
 },
 'rc-torsion'(svg){
  svg.append(el('rect',{x:56,y:50,width:116,height:96,fill:'#f2efe6',stroke:'#203a4a','stroke-width':2}),
   el('rect',{x:74,y:68,width:80,height:60,fill:'#fffdf8',stroke:'#a14c22','stroke-width':2,'stroke-dasharray':'5 3'}),
   el('text',{x:96,y:102,fill:'#a14c22','font-size':11,'font-weight':700},'A_{oh}'),
   el('text',{x:196,y:76,fill:'#203a4a','font-size':11,'font-weight':700},'薄壁空心管空間桁架模型：'),
   el('text',{x:196,y:100,fill:'#256d62','font-size':11},'有效包圍面積 A_{o} 可取 0.85·A_{oh}'),
   el('text',{x:196,y:122,fill:'#a14c22','font-size':11},'閉合箍筋與剪力筋採 A_{v}/s + 2A_{t}/s 疊加'));
 },
 'rc-deep-stm'(svg){
  svg.append(el('rect',{x:50,y:50,width:210,height:98,fill:'#f2efe6',stroke:'#203a4a','stroke-width':2}),
   el('line',{x1:155,y1:60,x2:76,y2:136,stroke:'#a14c22','stroke-width':4}),
   el('line',{x1:155,y1:60,x2:234,y2:136,stroke:'#a14c22','stroke-width':4}),
   el('line',{x1:76,y1:136,x2:234,y2:136,stroke:'#256d62','stroke-width':3}),
   el('circle',{cx:155,cy:60,r:6,fill:'#a14c22'}),
   el('text',{x:280,y:76,fill:'#a14c22','font-size':11,'font-weight':700},'斜向混凝土壓桿（Strut）'),
   el('text',{x:280,y:102,fill:'#256d62','font-size':11,'font-weight':700},'底部主筋拉桿（Tie）'),
   el('text',{x:280,y:128,fill:'#61726f','font-size':11},'節點 β_{n}：CCC 1.0 / CCT 0.8 / CTT 0.6'));
 },
 'rc-seismic-joint'(svg){
  svg.append(el('rect',{x:54,y:44,width:44,height:112,fill:'#dce0d6',stroke:'#203a4a','stroke-width':2}),
   el('rect',{x:98,y:80,width:186,height:40,fill:'#f2efe6',stroke:'#203a4a','stroke-width':2}),
   el('rect',{x:98,y:80,width:68,height:40,fill:'#fae4d8',stroke:'#a14c22','stroke-dasharray':'4 2'}),
   el('text',{x:108,y:104,fill:'#a14c22','font-size':10,'font-weight':700},'2h 塑鉸緊密區'),
   el('text',{x:302,y:74,fill:'#a14c22','font-size':11,'font-weight':700},'M_{pr}（1.25f_{y}、φ=1.0）'),
   el('text',{x:302,y:98,fill:'#256d62','font-size':11},'ΣM_{nc} ≥ 1.2·ΣM_{nb}'),
   el('text',{x:302,y:122,fill:'#203a4a','font-size':11},'穿柱深 h/d_{b}：20（SD550W→26）'));
 },
 'rc-prestress'(svg){
  svg.append(el('rect',{x:42,y:62,width:220,height:66,fill:'#f2efe6',stroke:'#203a4a','stroke-width':2}),
   el('path',{d:'M42,95 Q152,132 262,95',fill:'none',stroke:'#a14c22','stroke-width':2.5}),
   el('text',{x:108,y:118,fill:'#a14c22','font-size':11,'font-weight':700},'拋物線鋼腱偏心 e'),
   el('text',{x:284,y:76,fill:'#256d62','font-size':11,'font-weight':700},'應力疊加：P_{e}/A ± P_{e}·e/S ∓ M/S'),
   el('text',{x:284,y:102,fill:'#a14c22','font-size':11},'載重平衡上頂力 w_{p} = 8P_{e}·e/L²'),
   el('text',{x:284,y:128,fill:'#61726f','font-size':11},'傳力用 P_{i}；使用階段用有效 P_{e}'));
 },
 'rc-hook'(svg){
  svg.append(el('rect',{x:54,y:44,width:84,height:112,fill:'#dce0d6',stroke:'#203a4a','stroke-width':2}),
   el('path',{d:'M260,86 L82,86 Q72,86 72,96 L72,134',fill:'none',stroke:'#a14c22','stroke-width':3.5}),
   el('line',{x1:72,y1:58,x2:138,y2:58,stroke:'#256d62','stroke-width':2}),
   el('text',{x:92,y:54,fill:'#256d62','font-size':11,'font-weight':700},'l_{dh}'),
   el('text',{x:160,y:74,fill:'#203a4a','font-size':11,'font-weight':700},'112 新版標準彎鉤 l_{dh}：'),
   el('text',{x:160,y:98,fill:'#a14c22','font-size':11},'改採 d_{b}^1.5 非線性關係'),
   el('text',{x:160,y:122,fill:'#256d62','font-size':11},'受拉 B 級搭接 = 1.3 · l_{d}'));
 },

 // ── 鋼結構（11 種精準圖解）──
 'st-tension-net'(svg){
  svg.append(el('rect',{x:44,y:54,width:220,height:90,fill:'#eef1ec',stroke:'#203a4a','stroke-width':2}),
   el('circle',{cx:114,cy:78,r:6,fill:'#fffdf8',stroke:'#203a4a','stroke-width':2}),
   el('circle',{cx:164,cy:100,r:6,fill:'#fffdf8',stroke:'#203a4a','stroke-width':2}),
   el('circle',{cx:114,cy:122,r:6,fill:'#fffdf8',stroke:'#203a4a','stroke-width':2}),
   el('polyline',{points:'114,54 114,78 164,100 114,122 114,144',fill:'none',stroke:'#a14c22','stroke-width':2.2,'stroke-dasharray':'4 2'}),
   el('text',{x:284,y:76,fill:'#a14c22','font-size':11,'font-weight':700},'交錯淨寬：b_{n} = b_{g} − Σd_{h} + Σ(s²/4g)'),
   el('text',{x:284,y:102,fill:'#256d62','font-size':11},'部分肢栓接 A_{e} = U·A_{n}，U 依接合'),
   el('text',{x:284,y:128,fill:'#61726f','font-size':11},'計算孔寬 = 標稱孔寬 + 1.5 mm'));
 },
 'st-col-fcr'(svg){
  svg.append(el('line',{x1:54,y1:150,x2:278,y2:150,stroke:'#203a4a','stroke-width':1.5}),
   el('line',{x1:54,y1:44,x2:54,y2:150,stroke:'#203a4a','stroke-width':1.5}),
   el('path',{d:'M54,56 Q128,62 168,108 Q214,136 270,144',fill:'none',stroke:'#256d62','stroke-width':2.8}),
   el('line',{x1:168,y1:108,x2:168,y2:150,stroke:'#a14c22','stroke-dasharray':'3 3'}),
   el('text',{x:152,y:164,fill:'#a14c22','font-size':10,'font-weight':700},'λ_{c} = 1.5'),
   el('text',{x:62,y:52,fill:'#203a4a','font-size':10},'F_{y}'),
   el('text',{x:294,y:76,fill:'#256d62','font-size':11,'font-weight':700},'λ_{c} ≤ 1.5：exp(−0.419λ_{c}²)·F_{y}'),
   el('text',{x:294,y:102,fill:'#a14c22','font-size':11,'font-weight':700},'λ_{c} ＞ 1.5：(0.877 / λ_{c}²)·F_{y}'),
   el('text',{x:294,y:128,fill:'#61726f','font-size':11},'有效長度 K：雙固 0.65、雙鉸 1.0、懸臂 2.1'));
 },
 'st-plate-bt'(svg){
  svg.append(el('path',{d:'M64,52 L176,52 L176,66 L128,66 L128,136 L176,136 L176,150 L64,150 L64,136 L112,136 L112,66 L64,66 Z',fill:'#dce0d6',stroke:'#203a4a','stroke-width':2}),
   el('text',{x:108,y:46,fill:'#a14c22','font-size':10,'font-weight':700},'b_{f} / (2t_{f})'),
   el('text',{x:138,y:106,fill:'#256d62','font-size':10,'font-weight':700},'h / t_{w}'),
   el('text',{x:210,y:76,fill:'#203a4a','font-size':11,'font-weight':700},'臺灣 LRFD（F_{y} 用 tf/cm²）'),
   el('text',{x:210,y:100,fill:'#a14c22','font-size':11},'純彎梁 λ_{p}：翼 17/√F_{y}，腹 170/√F_{y}'),
   el('text',{x:210,y:124,fill:'#256d62','font-size':11},'純壓柱 λ_{r}：翼 25/√F_{y}，腹 68/√F_{y}'));
 },
 'st-ltb-curve'(svg){
  svg.append(el('line',{x1:50,y1:150,x2:286,y2:150,stroke:'#203a4a','stroke-width':1.5}),
   el('line',{x1:50,y1:44,x2:50,y2:150,stroke:'#203a4a','stroke-width':1.5}),
   el('path',{d:'M50,62 L124,62 L206,106 Q244,132 280,142',fill:'none',stroke:'#256d62','stroke-width':2.5}),
   el('path',{d:'M124,62 L162,62 L206,86 Q246,112 280,130',fill:'none',stroke:'#a14c22','stroke-width':2,'stroke-dasharray':'5 3'}),
   el('text',{x:116,y:164,fill:'#203a4a','font-size':10},'L_{p}'),el('text',{x:198,y:164,fill:'#203a4a','font-size':10},'L_{r}'),
   el('text',{x:302,y:76,fill:'#256d62','font-size':11,'font-weight':700},'L_{b} ≤ L_{p} → 全塑性 M_{p} = F_{y}·Z'),
   el('text',{x:302,y:102,fill:'#a14c22','font-size':11,'font-weight':700},'C_{b} ＞ 1 放大，受 M_{p} 截切'),
   el('text',{x:302,y:128,fill:'#61726f','font-size':11},'臺灣 I 梁 L_{p} = 80r_{y}/√F_{yf}'));
 },
 'st-interaction'(svg){
  svg.append(el('line',{x1:54,y1:150,x2:250,y2:150,stroke:'#203a4a','stroke-width':1.5}),
   el('line',{x1:54,y1:44,x2:54,y2:150,stroke:'#203a4a','stroke-width':1.5}),
   el('polyline',{points:'54,56 206,128 232,150',fill:'none',stroke:'#256d62','stroke-width':2.8}),
   el('circle',{cx:206,cy:128,r:4.5,fill:'#a14c22'}),
   el('text',{x:62,y:54,fill:'#203a4a','font-size':10},'P_{u}/φP_{n} = 1.0'),
   el('text',{x:214,y:126,fill:'#a14c22','font-size':10,'font-weight':700},'轉折 0.2'),
   el('text',{x:280,y:76,fill:'#203a4a','font-size':11,'font-weight':700},'LRFD 雙線性互制檢核：'),
   el('text',{x:280,y:100,fill:'#256d62','font-size':11},'≥ 0.2：軸比 + (8/9)彎矩比 ≤ 1'),
   el('text',{x:280,y:124,fill:'#a14c22','font-size':11},'＜ 0.2：(軸比/2) + 彎矩比 ≤ 1'));
 },
 'st-weld-throat'(svg){
  svg.append(el('polygon',{points:'64,146 64,54 88,54 88,122 184,122 184,146',fill:'#dce0d6',stroke:'#203a4a','stroke-width':2}),
   el('polygon',{points:'88,122 88,68 142,122',fill:'#fae4d8',stroke:'#a14c22','stroke-width':2}),
   el('line',{x1:88,y1:122,x2:115,y2:95,stroke:'#256d62','stroke-width':2.8}),
   el('text',{x:210,y:76,fill:'#203a4a','font-size':11,'font-weight':700},'直角等腳喉厚 t_{e} = 0.707a'),
   el('text',{x:210,y:100,fill:'#a14c22','font-size':11,'font-weight':700},'φR_{n} = 0.75(0.6F_{EXX})·t_{e}·L / 100'),
   el('text',{x:210,y:124,fill:'#61726f','font-size':11},'t_{e}、L 用 mm；F_{EXX} 用 tf/cm²'));
 },
 'st-ecc-weld'(svg){
  svg.append(el('rect',{x:48,y:52,width:94,height:96,fill:'#f2efe6',stroke:'#8a9a95'}),
   el('line',{x1:56,y1:60,x2:56,y2:140,stroke:'#203a4a','stroke-width':4.5}),
   el('line',{x1:134,y1:60,x2:134,y2:140,stroke:'#203a4a','stroke-width':4.5}),
   el('circle',{cx:95,cy:100,r:3.5,fill:'#256d62'}));
  arrowDown(svg,196,68,130,'#a14c22');
  svg.append(el('line',{x1:95,y1:100,x2:196,y2:100,stroke:'#ba8942','stroke-dasharray':'3 3'}),
   el('text',{x:150,y:94,fill:'#ba8942','font-size':11,'font-weight':700},'偏心 e'),
   el('circle',{cx:286,cy:68,r:4.5,fill:'#a14c22'}),
   el('line',{x1:286,y1:68,x2:358,y2:68,stroke:'#256d62','stroke-width':2}),
   el('line',{x1:286,y1:68,x2:286,y2:134,stroke:'#256d62','stroke-width':2}),
   el('line',{x1:286,y1:68,x2:358,y2:134,stroke:'#a14c22','stroke-width':3}),
   el('text',{x:366,y:72,fill:'#256d62','font-size':11},'q_{x} = −Ty/J_{L}'),
   el('text',{x:366,y:100,fill:'#256d62','font-size':11},'q_{y} = P_{y}/L_{tot}+Tx/J_{L}'),
   el('text',{x:366,y:138,fill:'#a14c22','font-size':11,'font-weight':700},'q_{R} = √(q_{x}²+q_{y}²)'));
 },
 'st-plastic-mech'(svg){
  svg.append(el('line',{x1:40,y1:82,x2:220,y2:82,stroke:'#8a9a95','stroke-dasharray':'3 3'}),
   el('polyline',{points:'40,82 130,122 220,82',fill:'none',stroke:'#256d62','stroke-width':2.5}),
   el('circle',{cx:130,cy:122,r:5,fill:'#a14c22'}),el('circle',{cx:220,cy:82,r:5,fill:'#a14c22'}),
   el('text',{x:54,y:146,fill:'#256d62','font-size':11,'font-weight':700},'跨中位移：外跨 3M_{p}·θ'),
   el('line',{x1:264,y1:82,x2:468,y2:82,stroke:'#8a9a95','stroke-dasharray':'3 3'}),
   el('polyline',{points:'264,82 366,122 468,82',fill:'none',stroke:'#a14c22','stroke-width':2.5}),
   el('circle',{cx:264,cy:82,r:5,fill:'#a14c22'}),el('circle',{cx:366,cy:122,r:5,fill:'#a14c22'}),el('circle',{cx:468,cy:82,r:5,fill:'#a14c22'}),
   el('text',{x:284,y:146,fill:'#a14c22','font-size':11,'font-weight':700},'跨中位移：內跨 4M_{p}·θ'));
 },
 'st-composite'(svg){
  svg.append(el('rect',{x:52,y:48,width:186,height:30,fill:'#e3ece7',stroke:'#256d62','stroke-width':2}),
   el('path',{d:'M112,78 L178,78 L178,88 L152,88 L152,138 L178,138 L178,148 L112,148 L112,138 L138,138 L138,88 L112,88 Z',fill:'#dce0d6',stroke:'#203a4a','stroke-width':2}),
   el('line',{x1:130,y1:64,x2:130,y2:78,stroke:'#a14c22','stroke-width':3}),
   el('line',{x1:160,y1:64,x2:160,y2:78,stroke:'#a14c22','stroke-width':3}),
   el('text',{x:256,y:72,fill:'#256d62','font-size':11,'font-weight':700},'每側翼寬取 min(L/8, s/2, e)'),
   el('text',{x:256,y:98,fill:'#a14c22','font-size':11,'font-weight':700},'剪力釘傳遞水平剪力 V\''),
   el('text',{x:256,y:124,fill:'#61726f','font-size':11},'正彎矩全合成 V\' = min(0.85f\'_{c}A_{c}, A_{s}F_{y})'));
 },
 'st-rbs'(svg){
  svg.append(el('rect',{x:58,y:50,width:26,height:106,fill:'#dce0d6',stroke:'#203a4a'}),
   el('path',{d:'M84,68 H128 Q165,96 202,68 H242 V136 H202 Q165,108 128,136 H84 Z',fill:'#e3ece7',stroke:'#203a4a','stroke-width':2}),
   el('line',{x1:165,y1:58,x2:165,y2:148,stroke:'#a14c22','stroke-dasharray':'4 3'}),
   el('text',{x:279,y:79,fill:'#256d62','font-size':11,'font-weight':700},'AISC RBS：削減中央為塑鉸'),
   el('text',{x:279,y:109,fill:'#203a4a','font-size':11},'M_{f} = M_{pr} + V_{RBS}S_{h}'));
 },
 'st-panel-zone'(svg){
  svg.append(el('path',{d:'M56,78 H116 V43 H177 V78 H235 V125 H177 V156 H116 V125 H56 Z',fill:'#e3ece7',stroke:'#203a4a','stroke-width':2}),
   el('rect',{x:116,y:78,width:61,height:47,fill:'#fae4d8',stroke:'#a14c22','stroke-width':2}),
   el('path',{d:'M116,125 L177,78',fill:'none',stroke:'#a14c22','stroke-dasharray':'4 3'}),
   el('text',{x:266,y:77,fill:'#a14c22','font-size':11,'font-weight':700},'梁柱接頭的腹板交會區'),
   el('text',{x:266,y:108,fill:'#203a4a','font-size':11},'一般規定與耐震專章分別檢核'));
 },
 'st-cjp'(svg){
  svg.append(el('rect',{x:52,y:71,width:202,height:62,fill:'#dce0d6',stroke:'#203a4a','stroke-width':2}),
   el('polygon',{points:'116,71 184,71 155,133 145,133',fill:'#fae4d8',stroke:'#a14c22','stroke-width':2}),
   el('text',{x:274,y:81,fill:'#a14c22','font-size':11,'font-weight':700},'全滲透槽銲有效喉厚為薄板厚'),
   el('text',{x:274,y:108,fill:'#203a4a','font-size':11},'有效面受剪須查母材和銲材'));
 },
 'st-brace-imbalance'(svg){
  svg.append(el('line',{x1:44,y1:65,x2:242,y2:65,stroke:'#203a4a','stroke-width':5}),
   el('line',{x1:54,y1:142,x2:143,y2:65,stroke:'#256d62','stroke-width':4}),
   el('line',{x1:232,y1:142,x2:143,y2:65,stroke:'#a14c22','stroke-width':4,'stroke-dasharray':'6 3'}));
  arrowDown(svg,143,72,120,'#a14c22');
  svg.append(el('text',{x:50,y:158,fill:'#256d62','font-size':11},'受拉降伏'),
   el('text',{x:190,y:158,fill:'#a14c22','font-size':11},'受壓挫屈'),
   el('text',{x:268,y:81,fill:'#256d62','font-size':11,'font-weight':700},'臺灣壓側殘餘力 0.3φ_{c}P_{n}'),
   el('text',{x:268,y:111,fill:'#203a4a','font-size':11},'梁接點承受不平衡力'));
 },
 'st-fatigue-range'(svg){
  svg.append(el('path',{d:'M48,144 V54 M48,101 H242',fill:'none',stroke:'#203a4a','stroke-width':1.2}),
   el('path',{d:'M52,100 Q76,39 100,100 T148,100 T196,100 T244,100',fill:'none',stroke:'#256d62','stroke-width':2.4}),
   el('path',{d:'M62,70 H244 M62,130 H244',fill:'none',stroke:'#a14c22','stroke-dasharray':'4 3'}),
   el('text',{x:250,y:73,fill:'#203a4a','font-size':11},'f_{max}'),
   el('text',{x:250,y:133,fill:'#203a4a','font-size':11},'f_{min}'),
   el('text',{x:320,y:83,fill:'#256d62','font-size':11,'font-weight':700},'Δf = f_{max} − f_{min}'),
   el('text',{x:320,y:113,fill:'#203a4a','font-size':11},'依細節及反覆次數查表'));
 },
 'st-baseplate'(svg){
  svg.append(el('rect',{x:96,y:48,width:56,height:54,fill:'#dce0d6',stroke:'#203a4a','stroke-width':2}),
   el('rect',{x:62,y:102,width:124,height:14,fill:'#a14c22'}),
   el('rect',{x:36,y:116,width:176,height:38,fill:'#e3ece7',stroke:'#256d62','stroke-width':1.8}),
   el('text',{x:236,y:76,fill:'#203a4a','font-size':11,'font-weight':700},'鋼柱底板承壓與抗彎：'),
   el('text',{x:236,y:100,fill:'#256d62','font-size':11},'臺灣承壓 φ_{c}=0.60；圍束放大 ≤ 2'),
   el('text',{x:236,y:124,fill:'#a14c22','font-size':11},'同心均壓板厚依懸臂抗彎'));
 },

 // ── 耐震與結構動力（9 種精準圖解）──
 'dyn-sdof'(svg){
  svg.append(el('rect',{x:126,y:48,width:84,height:40,rx:4,fill:'#e4f0ec',stroke:'#256d62','stroke-width':2}),
   el('text',{x:160,y:73,fill:'#203a4a','font-size':13,'font-weight':700},'m'),
   el('polyline',{points:'146,88 138,100 154,112 138,124 154,136 146,148',fill:'none',stroke:'#203a4a','stroke-width':2}),
   el('line',{x1:190,y1:88,x2:190,y2:118,stroke:'#a14c22','stroke-width':2}),
   el('rect',{x:180,y:112,width:20,height:16,fill:'none',stroke:'#a14c22','stroke-width':2}),
   el('line',{x1:190,y1:128,x2:190,y2:148,stroke:'#a14c22','stroke-width':2}),
   el('line',{x1:100,y1:148,x2:236,y2:148,stroke:'#203a4a','stroke-width':2.5}),
   el('text',{x:256,y:74,fill:'#256d62','font-size':12,'font-weight':700},'ω_{n} = √(k / m)；T_{n} = 2π/ω_{n}'),
   el('text',{x:256,y:100,fill:'#a14c22','font-size':11},'c_{c} = 2mω_{n}；ζ = c / c_{c}'),
   el('text',{x:256,y:126,fill:'#61726f','font-size':11},'單位配對：kg 與 N/m'));
 },
 'dyn-decay'(svg){
  svg.append(el('line',{x1:46,y1:104,x2:286,y2:104,stroke:'#8a9a95'}),
   el('path',{d:'M46,52 Q68,52 78,104 Q88,148 108,148 Q128,148 138,104 Q148,74 168,74 Q188,74 198,104 Q208,124 228,124 Q248,124 258,104',fill:'none',stroke:'#256d62','stroke-width':2.2}),
   el('path',{d:'M46,52 Q150,64 268,94',fill:'none',stroke:'#a14c22','stroke-dasharray':'4 3','stroke-width':2}),
   el('text',{x:300,y:76,fill:'#a14c22','font-size':11,'font-weight':700},'指數包絡 exp(−ζω_{n}t)'),
   el('text',{x:300,y:102,fill:'#256d62','font-size':11,'font-weight':700},'同側峰值 δ=(1/n)ln(|u_{0}|/|u_{n}|)'),
   el('text',{x:300,y:128,fill:'#61726f','font-size':11},'小阻尼近似 ζ ≈ δ / (2π)'));
 },
 'dyn-freq-resp'(svg){
  svg.append(
   el('rect',{x:112,y:44,width:48,height:106,fill:'#fde4e1',opacity:0.85}),
   el('line',{x1:48,y1:150,x2:266,y2:150,stroke:'#203a4a','stroke-width':1.5}),
   el('line',{x1:48,y1:44,x2:48,y2:150,stroke:'#203a4a','stroke-width':1.5}),
   el('path',{d:'M48,126 Q116,120 136,52 Q156,122 256,144 L256,150 L48,150 Z',fill:'#f9d4ce',opacity:0.45}),
   el('path',{d:'M48,126 Q116,120 136,52 Q156,122 256,144',fill:'none',stroke:'#c24136','stroke-width':2.8}),
   el('circle',{cx:136,cy:52,r:5,fill:'#c24136',class:'svg-pulse'}),
   el('line',{x1:114,y1:84,x2:158,y2:84,stroke:'#256d62','stroke-width':2.2}),
   el('text',{x:114,y:42,fill:'#c24136','font-size':10,'font-weight':700},'共振危險區'),
   el('text',{x:126,y:164,fill:'#c24136','font-size':10,'font-weight':700},'r ≈ 1（小阻尼）'));
  diagramAside(svg,el('rect',{x:280,y:48,width:222,height:102,rx:8,fill:'#fffdf9',stroke:'#f0d5d1'}),
   el('text',{x:292,y:72,fill:'#c24136','font-size':11,'font-weight':700},'r=1 時 R_{d}=1/(2ζ)'),
   el('text',{x:292,y:96,fill:'#256d62','font-size':11},'位移峰值 r_{peak}=√(1−2ζ²)'),
   el('text',{x:292,y:120,fill:'#203a4a','font-size':11},'半功率寬度：ζ ≈ (f_{2}−f_{1})/(2f_{n})'));
 },
 'dyn-trans'(svg){
  svg.append(
   // Red amplify zone vs Green isolate zone
   el('rect',{x:48,y:44,width:104,height:106,fill:'#fde4e1',opacity:0.75}),
   el('rect',{x:152,y:44,width:124,height:106,fill:'#ddf2e7',opacity:0.85}),
   el('line',{x1:48,y1:150,x2:276,y2:150,stroke:'#203a4a','stroke-width':1.5}),
   el('line',{x1:48,y1:44,x2:48,y2:150,stroke:'#203a4a','stroke-width':1.5}),
   el('line',{x1:48,y1:114,x2:276,y2:114,stroke:'#61726f','stroke-dasharray':'4 3'}),
   el('path',{d:'M48,114 Q102,102 118,52 Q134,92 152,114 Q192,138 268,144',fill:'none',stroke:'#203a4a','stroke-width':2.6}),
   el('circle',{cx:152,cy:114,r:5,fill:'#1e7a56',class:'svg-pulse'}),
   el('line',{x1:152,y1:44,x2:152,y2:150,stroke:'#1e7a56','stroke-dasharray':'3 3','stroke-width':1.8}),
   el('text',{x:54,y:58,fill:'#c24136','font-size':10,'font-weight':700},'越裝越震 (TR＞1)'),
   el('text',{x:164,y:58,fill:'#1e7a56','font-size':10,'font-weight':700},'有效隔振區 (TR＜1)'),
   el('text',{x:130,y:164,fill:'#1e7a56','font-size':10,'font-weight':700},'r = √2 (1.414)'),
   // Machine on springs icon
   el('rect',{x:336,y:54,width:110,height:42,rx:6,fill:'#e6eef8',stroke:'#2c4c7c','stroke-width':2,class:'svg-float'}),
   el('text',{x:356,y:80,fill:'#2c4c7c','font-size':11,'font-weight':700},'振動設備'),
   el('polyline',{points:'356,96 348,105 364,114 348,123 356,132',fill:'none',stroke:'#1e7a56','stroke-width':2.2}),
   el('polyline',{points:'426,96 418,105 434,114 418,123 426,132',fill:'none',stroke:'#1e7a56','stroke-width':2.2}),
   el('rect',{x:316,y:132,width:150,height:14,rx:3,fill:'#dce0d6',stroke:'#203a4a'}),
   el('text',{x:318,y:160,fill:'#1e7a56','font-size':11,'font-weight':700},'軟彈簧須滿足 r ＞ 1.414'));
 },
 'dyn-pulse'(svg){
  svg.append(
   // Left: sharp impulse spike
   el('line',{x1:40,y1:146,x2:190,y2:146,stroke:'#203a4a','stroke-width':1.5}),
   el('line',{x1:40,y1:44,x2:40,y2:146,stroke:'#203a4a','stroke-width':1.5}),
   el('rect',{x:56,y:56,width:38,height:90,rx:3,fill:'#f8d0c8',stroke:'#c24136','stroke-width':2.2,class:'svg-pulse'}),
   el('text',{x:62,y:106,fill:'#c24136','font-size':12,'font-weight':700},'I'),
   el('text',{x:52,y:50,fill:'#c24136','font-size':10,'font-weight':700},'極短重擊 F(t)'),
   el('text',{x:52,y:161,fill:'#61726f','font-size':10},'面積＝衝量 I'),
   // Arrow
   el('line',{x1:198,y1:98,x2:236,y2:98,stroke:'#ba8942','stroke-width':2.8}),
   el('polygon',{points:'244,98 234,92 234,104',fill:'#ba8942'}),
   // Right: free response wave
   el('line',{x1:256,y1:102,x2:484,y2:102,stroke:'#8a9a95','stroke-dasharray':'3 3'}),
   el('path',{d:'M256,102 Q284,48 312,102 Q340,152 368,102 Q396,54 424,102 Q452,148 480,102',fill:'none',stroke:'#256d62','stroke-width':2.6,class:'svg-flow'}),
   el('line',{x1:284,y1:75,x2:284,y2:102,stroke:'#c24136','stroke-width':2}),
   el('text',{x:294,y:66,fill:'#c24136','font-size':11,'font-weight':700},'無阻尼 |u|_{max}=|I|/(mω_{n})'),
   el('text',{x:274,y:160,fill:'#256d62','font-size':11,'font-weight':700},'瞬時衝量造成速度跳量 I/m'));
 },
 'dyn-mdof'(svg){
  svg.append(el('line',{x1:88,y1:152,x2:88,y2:52,stroke:'#8a9a95','stroke-dasharray':'3 3'}),
   el('polyline',{points:'88,152 124,102 146,52',fill:'none',stroke:'#256d62','stroke-width':2.8}),
   el('circle',{cx:124,cy:102,r:5.5,fill:'#256d62'}),el('circle',{cx:146,cy:52,r:5.5,fill:'#256d62'}),
   el('line',{x1:226,y1:152,x2:226,y2:52,stroke:'#8a9a95','stroke-dasharray':'3 3'}),
   el('polyline',{points:'226,152 260,102 204,52',fill:'none',stroke:'#a14c22','stroke-width':2.8}),
   el('circle',{cx:260,cy:102,r:5.5,fill:'#a14c22'}),el('circle',{cx:204,cy:52,r:5.5,fill:'#a14c22'}),
   el('text',{x:294,y:72,fill:'#256d62','font-size':11,'font-weight':700},'正交性：{φ_{1}}ᵀ[M]{φ_{2}} = 0'),
   el('text',{x:294,y:98,fill:'#a14c22','font-size':11,'font-weight':700},'完整振態 ΣM^{*}_{n}={ι}ᵀ[M]{ι}'),
   el('text',{x:294,y:124,fill:'#61726f','font-size':11},'組合：頻率分離 SRSS；相近 CQC'));
 },
 'dyn-spectrum'(svg){
  svg.append(el('line',{x1:48,y1:150,x2:278,y2:150,stroke:'#203a4a','stroke-width':1.5}),
   el('line',{x1:48,y1:44,x2:48,y2:150,stroke:'#203a4a','stroke-width':1.5}),
   el('path',{d:'M48,114 L63.2,60 L124,60 Q153,93 200,105 Q222,111 238,114 L270,114',fill:'none',stroke:'#256d62','stroke-width':2.8}),
   el('line',{x1:124,y1:60,x2:124,y2:150,stroke:'#ba8942','stroke-dasharray':'3 3'}),
   el('text',{x:96,y:54,fill:'#256d62','font-size':11,'font-weight':700},'高原段 S_{DS}'),
   el('text',{x:104,y:164,fill:'#ba8942','font-size':10,'font-weight':700},'T^{D}_{0}'),
   el('text',{x:294,y:76,fill:'#203a4a','font-size':11,'font-weight':700},'偽加速度與位移'),
   el('text',{x:294,y:100,fill:'#a14c22','font-size':11,'font-weight':700},'S_{a}=ω_{n}S_{v}=ω_{n}²S_{d}'),
   el('text',{x:294,y:124,fill:'#61726f','font-size':11},'長週期平台 0.4S_{DS}（5% 阻尼）'));
 },
 'dyn-base-shear'(svg){
  svg.append(el('rect',{x:150,y:46,width:84,height:108,fill:'#f2efe6',stroke:'#203a4a','stroke-width':2}),
   el('line',{x1:150,y1:73,x2:234,y2:73,stroke:'#203a4a'}),
   el('line',{x1:150,y1:100,x2:234,y2:100,stroke:'#203a4a'}),
   el('line',{x1:150,y1:127,x2:234,y2:127,stroke:'#203a4a'}));
  arrowRight(svg,46,50,146,'#a14c22');arrowRight(svg,72,76,146,'#a14c22');arrowRight(svg,98,102,146,'#a14c22');arrowRight(svg,120,130,146,'#a14c22');
  svg.append(el('text',{x:256,y:72,fill:'#256d62','font-size':11,'font-weight':700},'V_{D}=[I/(1.4α_{y})](S_{aD}/F_{u})_{m}W'),
   el('text',{x:256,y:98,fill:'#a14c22','font-size':11,'font-weight':700},'頂層 F_{t} 取 0.07TV，上限 0.25V'),
   el('text',{x:256,y:124,fill:'#61726f','font-size':11},'其餘按 W_{i}·h_{i} / Σ(W_{i}·h_{i}) 分配'));
 },
 'dyn-isolation'(svg){
  svg.append(el('rect',{x:76,y:48,width:126,height:66,fill:'#f2efe6',stroke:'#203a4a','stroke-width':2}),
   el('text',{x:102,y:86,fill:'#203a4a','font-size':11,'font-weight':700},'上部剛體平移'),
   el('rect',{x:88,y:114,width:24,height:18,fill:'#256d62'}),
   el('rect',{x:166,y:114,width:24,height:18,fill:'#256d62'}),
   el('line',{x1:56,y1:132,x2:220,y2:132,stroke:'#203a4a','stroke-width':2.5}),
   el('text',{x:246,y:72,fill:'#256d62','font-size':11,'font-weight':700},'T_{eD}=2π√[W/(gK_{eD})]'),
   el('text',{x:246,y:98,fill:'#a14c22','font-size':11,'font-weight':700},'D_{D}=[S_{aD}(T_{eD})/B]·W/K_{eD}'),
   el('text',{x:246,y:124,fill:'#61726f','font-size':11},'按有效週期選 B_{S} 或 B_{1}'));
 },
 'dyn-ssi'(svg){
  svg.append(el('rect',{x:96,y:44,width:96,height:62,fill:'#f2efe6',stroke:'#203a4a','stroke-width':2}),
   el('rect',{x:76,y:106,width:136,height:14,fill:'#dce0d6',stroke:'#203a4a'}),
   el('polyline',{points:'96,120 90,130 102,140 90,150',fill:'none',stroke:'#256d62','stroke-width':2}),
   el('polyline',{points:'192,120 186,130 198,140 186,150',fill:'none',stroke:'#256d62','stroke-width':2}),
   el('text',{x:236,y:74,fill:'#256d62','font-size':11,'font-weight':700},'基礎平動 k_{x} ＋ 搖擺 k_{θ} 柔度'),
   el('text',{x:236,y:100,fill:'#a14c22','font-size':11,'font-weight':700},'T̃ = T·√[1 + k/k_{x} + kh²/k_{θ}]'),
   el('text',{x:236,y:126,fill:'#61726f','font-size':11},'土壤平動及搖擺柔度模型'));
 },


 'dyn-pushover'(svg){
  svg.append(el('path',{d:'M52,42 V150 H270 M52,150 L123,79 Q157,62 256,63',fill:'none',stroke:'#256d62','stroke-width':2.4}),
   el('path',{d:'M77,47 Q142,56 162,80 Q198,115 256,127',fill:'none',stroke:'#a14c22','stroke-width':2,'stroke-dasharray':'5 3'}),
   el('circle',{cx:151,cy:71,r:4.5,fill:'#c24136'}),
   el('text',{x:56,y:53,fill:'#203a4a','font-size':11},'S_{a}/g'),
   el('text',{x:243,y:164,fill:'#203a4a','font-size':11},'S_{d}'),
   el('text',{x:175,y:58,fill:'#256d62','font-size':11},'容量譜'),
   el('text',{x:176,y:115,fill:'#a14c22','font-size':11},'修正需求譜'));
  diagramAside(svg,el('text',{x:286,y:84,fill:'#256d62','font-size':11},'S_{a}/g=V_{b}/(α_{1}W)'),
   el('text',{x:286,y:111,fill:'#a14c22','font-size':11},'S_{d}=Δ_{roof}/(Γ_{1}φ_{1,roof})'));
 },
 'dyn-tmd'(svg){
  svg.append(el('rect',{x:98,y:93,width:132,height:36,rx:4,fill:'#e4eee9',stroke:'#256d62','stroke-width':2}),
   el('rect',{x:128,y:43,width:66,height:25,rx:4,fill:'#fae4d2',stroke:'#a14c22','stroke-width':2}),
   el('polyline',{points:'161,68 156,74 166,81 161,93',fill:'none',stroke:'#203a4a','stroke-width':1.8}),
   el('polyline',{points:'161,129 154,136 168,142 161,152',fill:'none',stroke:'#203a4a','stroke-width':1.8}),
   el('line',{x1:118,y1:152,x2:204,y2:152,stroke:'#203a4a','stroke-width':2}),
   el('text',{x:149,y:60,fill:'#a14c22','font-size':11},'m_{d}'),
   el('text',{x:149,y:115,fill:'#256d62','font-size':11},'m'));
  arrowRight(svg,52,111,94,'#c24136');
  svg.append(el('text',{x:53,y:103,fill:'#c24136','font-size':10},'簡諧外力'));
  diagramAside(svg,el('text',{x:270,y:79,fill:'#256d62','font-size':11},'質量比 μ=m_{d}/m'),
   el('text',{x:270,y:105,fill:'#a14c22','font-size':11},'等峰調諧 ω_{d}/ω_{n}=1/(1+μ)'));
 },
 'dyn-bridge-hinge'(svg){
  svg.append(el('line',{x1:66,y1:150,x2:242,y2:150,stroke:'#203a4a','stroke-width':2}),
   el('line',{x1:140,y1:150,x2:140,y2:46,stroke:'#8a9a95','stroke-dasharray':'4 3'}),
   el('path',{d:'M140,150 Q141,125 154,109 L207,46',fill:'none',stroke:'#256d62','stroke-width':3}),
   el('path',{d:'M140,150 Q141,125 154,109',fill:'none',stroke:'#a14c22','stroke-width':4}),
   el('text',{x:109,y:126,fill:'#a14c22','font-size':11},'塑鉸長 L_{p}'),
   el('text',{x:199,y:65,fill:'#256d62','font-size':11},'柱頂'));
  diagramAside(svg,el('text',{x:264,y:75,fill:'#a14c22','font-size':11},'θ_{p}=(φ_{u}−φ_{y})L_{p}'),
   el('text',{x:264,y:104,fill:'#256d62','font-size':11},'Δ_{p}=θ_{p}(L−L_{p}/2)'));
 },
 'dyn-step-pulse'(svg){
  svg.append(el('path',{d:'M48,42 V149 H272 M48,149 H72 V62 H145 V149',fill:'none',stroke:'#256d62','stroke-width':2.4}),
   el('path',{d:'M48,149 H72 L166,62 H270',fill:'none',stroke:'#a14c22','stroke-width':2,'stroke-dasharray':'5 3'}),
   el('text',{x:78,y:55,fill:'#256d62','font-size':11},'矩形脈衝'),
   el('text',{x:182,y:55,fill:'#a14c22','font-size':11},'斜坡後維持'),
   el('text',{x:249,y:164,fill:'#203a4a','font-size':11},'時間 t'));
  diagramAside(svg,el('text',{x:286,y:81,fill:'#256d62','font-size':11},'矩形脈衝：以半週期為界'),
   el('text',{x:286,y:108,fill:'#a14c22','font-size':11},'瞬間施加且維持：放大 2 倍'));
 },

 // ── 土壤與大地工程（11 種精準圖解）──
 'soil-phase'(svg){
  svg.append(el('rect',{x:54,y:48,width:104,height:32,rx:3,fill:'#ffffff',stroke:'#203a4a','stroke-width':1.6}),
   el('text',{x:106,y:68,fill:'#61726f','font-size':11,'text-anchor':'middle'},'空氣 V_{a}（重 0）'),
   el('rect',{x:54,y:80,width:104,height:42,fill:'#cce7f5',stroke:'#247399','stroke-width':1.6}),
   el('text',{x:106,y:105,fill:'#1c5978','font-size':11,'font-weight':700,'text-anchor':'middle'},'孔隙水 V_{w} = S·e'),
   el('rect',{x:54,y:122,width:104,height:52,rx:3,fill:'#e8d5b2',stroke:'#8f6224','stroke-width':1.8}),
   el('text',{x:106,y:152,fill:'#5e4014','font-size':11.5,'font-weight':700,'text-anchor':'middle'},'土粒固體 V_{s} = 1'));
  badge(svg,186,54,296,'萬用口訣：S · e = w · G_{s}（蛇 ＝ 烏龜）','#fcece4','#b85226','#ecc4b2');
  badge(svg,186,90,296,'把固體體積令為 1 → 孔隙 V_{v} = e、總體積 = 1+e','#eef5f6','#1e6f78','#c5dce0');
  badge(svg,186,126,296,'重量大小鐵律：γ_{sat} ≥ γ ≥ γ_{d} ＞ γ\'','#f8efe0','#624c24','#e0cfa8');
 },
 'soil-compact'(svg){
  svg.append(el('line',{x1:50,y1:150,x2:268,y2:150,stroke:'#203a4a','stroke-width':1.5}),
   el('line',{x1:50,y1:44,x2:50,y2:150,stroke:'#203a4a','stroke-width':1.5}),
   el('path',{d:'M64,132 Q142,56 226,126',fill:'none',stroke:'#256d62','stroke-width':2.6}),
   el('path',{d:'M164,50 Q210,82 260,122',fill:'none',stroke:'#a14c22','stroke-dasharray':'4 3','stroke-width':2}),
   el('circle',{cx:142,cy:78,r:4.5,fill:'#256d62'}),
   el('text',{x:114,y:68,fill:'#256d62','font-size':10,'font-weight':700},'(OMC, γ_{d,max})'),
   el('text',{x:284,y:76,fill:'#a14c22','font-size':11,'font-weight':700},'零空氣孔隙上限（S=100%）'),
   el('text',{x:284,y:102,fill:'#256d62','font-size':11},'γ_{d} = γ / (1 + w)'),
   el('text',{x:284,y:128,fill:'#61726f','font-size':11},'γ_{zav} = G_{s}·γ_{w} / (1 + w·G_{s})'));
 },
 'soil-seepage'(svg){
  svg.append(el('rect',{x:48,y:54,width:186,height:32,fill:'#efe6cf',stroke:'#ba8942'}),
   el('rect',{x:48,y:86,width:186,height:32,fill:'#e3ece7',stroke:'#256d62'}),
   el('rect',{x:48,y:118,width:186,height:32,fill:'#d5eaf5',stroke:'#2b7399'}));
  arrowRight(svg,62,70,136,'#a14c22');arrowDown(svg,196,60,142,'#2b7399');
  svg.append(el('text',{x:254,y:74,fill:'#a14c22','font-size':11,'font-weight':700},'水平滲流 k_{H} = Σ(k_{i}·H_{i})/ΣH_{i}（大主導）'),
   el('text',{x:254,y:100,fill:'#2b7399','font-size':11,'font-weight':700},'垂直滲流 k_{V} = ΣH_{i}/Σ(H_{i}/k_{i})（小卡關）'),
   el('text',{x:254,y:126,fill:'#256d62','font-size':11},'達西 v = k·i；孔隙流速 v_{s} = v/n'));
 },
 'soil-stress21'(svg){
  svg.append(el('rect',{x:116,y:50,width:84,height:16,fill:'#203a4a'}),
   el('polygon',{points:'116,66 200,66 244,142 72,142',fill:'#e4f0ec',stroke:'#256d62','stroke-width':1.8}),
   el('text',{x:142,y:108,fill:'#256d62','font-size':11,'font-weight':700},'2:1 擴散'),
   el('text',{x:268,y:78,fill:'#203a4a','font-size':11,'font-weight':700},'基礎底面下深度 z 處：'),
   el('text',{x:268,y:104,fill:'#256d62','font-size':11,'font-weight':700},'Δσ = Q / [(B + z)(L + z)]'),
   el('text',{x:268,y:128,fill:'#61726f','font-size':11},'深越深擴散面積越大、增量越小'));
 },
 'soil-consol-elog'(svg){
  svg.append(el('line',{x1:50,y1:48,x2:50,y2:150,stroke:'#203a4a','stroke-width':1.5}),
   el('line',{x1:50,y1:150,x2:266,y2:150,stroke:'#203a4a','stroke-width':1.5}),
   el('polyline',{points:'68,68 152,82 242,140',fill:'none',stroke:'#256d62','stroke-width':2.6}),
   el('circle',{cx:152,cy:82,r:4.5,fill:'#a14c22'}),
   el('line',{x1:152,y1:82,x2:152,y2:150,stroke:'#a14c22','stroke-dasharray':'3 3'}),
   el('text',{x:90,y:66,fill:'#256d62','font-size':10,'font-weight':700},'C_{s}（硬）'),
   el('text',{x:194,y:102,fill:'#a14c22','font-size':10,'font-weight':700},'C_{c}（軟）'),
   el('text',{x:142,y:164,fill:'#a14c22','font-size':10,'font-weight':700},'σ\'_{c}'),
   el('text',{x:284,y:76,fill:'#203a4a','font-size':11,'font-weight':700},'跨過 σ\'_{c} 拆兩段累加：'),
   el('text',{x:284,y:102,fill:'#256d62','font-size':11},'分母必有 (1 + e_{0})，用 log_{10}'),
   el('text',{x:284,y:126,fill:'#61726f','font-size':11},'次壓密 S_{s} = [C_{α}·H_{p}/(1+e_{p})]·log_{10}(t_{2}/t_{1})'));
 },
 'soil-drainage'(svg){
  svg.append(el('rect',{x:42,y:48,width:176,height:24,rx:3,fill:'#f2e2c2',stroke:'#ba8942','stroke-width':1.5}),
   el('text',{x:130,y:64,fill:'#624c24','font-size':10.5,'font-weight':700,'text-anchor':'middle'},'▲ 上方透水砂層（前門逃生）'),
   el('rect',{x:42,y:72,width:176,height:76,fill:'#ddebe6',stroke:'#256d62','stroke-width':1.8}),
   el('rect',{x:42,y:148,width:176,height:24,rx:3,fill:'#f2e2c2',stroke:'#ba8942','stroke-width':1.5}),
   el('text',{x:130,y:164,fill:'#624c24','font-size':10.5,'font-weight':700,'text-anchor':'middle'},'▼ 下方透水砂層（後門逃生）'),
   el('line',{x1:42,y1:110,x2:218,y2:110,stroke:'#256d62','stroke-dasharray':'5 3','stroke-width':1.6}),
   el('line',{x1:130,y1:106,x2:130,y2:76,stroke:'#c24136','stroke-width':2.8,class:'svg-pulse'}),
   el('line',{x1:130,y1:114,x2:130,y2:144,stroke:'#c24136','stroke-width':2.8,class:'svg-pulse'}),
   el('text',{x:138,y:96,fill:'#c24136','font-size':11,'font-weight':700},'H_{dr} = H/2'));
  badge(svg,236,54,258,'雙門同時排水 → 路徑減半、時間快 4 倍！','#fdeae8','#c24136','#f0c4bf');
  badge(svg,236,92,258,'公式：t = T_{v} · H_{dr}² / C_{v}（平方效應）','#eef5f6','#1e6f78','#c5dce0');
  badge(svg,236,130,258,'必背時間因數：T_{50} = 0.197 ｜ T_{90} = 0.848','#f8efe0','#624c24','#e0cfa8');
 },
 'soil-mohr'(svg){
  svg.append(el('line',{x1:50,y1:148,x2:266,y2:148,stroke:'#203a4a','stroke-width':1.5}),
   el('line',{x1:50,y1:44,x2:50,y2:148,stroke:'#203a4a','stroke-width':1.5}),
   el('path',{d:'M106,148 A52,52 0 0,1 210,148',fill:'#e4f0ec',stroke:'#256d62','stroke-width':2.2}),
   el('line',{x1:50,y1:122,x2:246,y2:58,stroke:'#a14c22','stroke-width':2.2}),
   el('text',{x:56,y:118,fill:'#a14c22','font-size':10,'font-weight':700},'c\''),
   el('text',{x:282,y:74,fill:'#a14c22','font-size':11,'font-weight':700},'莫耳-庫倫：τ_{f} = c\' + σ\'tanφ\''),
   el('text',{x:282,y:100,fill:'#256d62','font-size':11},'破面角 θ = 45° + φ\'/2'),
   el('text',{x:282,y:126,fill:'#61726f','font-size':11},'UU／CU：不排水剪；CD：排水剪'));
 },
 'soil-wall-press'(svg){
  svg.append(el('polygon',{points:'48,50 76,50 88,150 48,150',fill:'#dce0d6',stroke:'#203a4a','stroke-width':2}),
   el('line',{x1:88,y1:88,x2:234,y2:88,stroke:'#2b7399','stroke-dasharray':'4 3'}),
   el('polygon',{points:'98,50 124,88 158,150 98,150',fill:'#efe6cf',stroke:'#ba8942'}),
   el('polygon',{points:'174,88 242,150 174,150',fill:'#d5eaf5',stroke:'#2b7399'}),
   el('text',{x:264,y:72,fill:'#624c24','font-size':11,'font-weight':700},'無黏聚：σ′_{h,a} = K_{a}σ′_{v}'),
   el('text',{x:264,y:98,fill:'#2b7399','font-size':11,'font-weight':700},'靜水壓 u = γ_{w}h_{w}，另加'),
   el('text',{x:264,y:124,fill:'#a14c22','font-size':11},'長期：傾覆 >2.0、滑動 >1.5'));
 },
 'soil-footing'(svg){
  svg.append(el('rect',{x:54,y:66,width:154,height:24,fill:'#dce0d6',stroke:'#203a4a','stroke-width':2}));
  arrowDown(svg,148,38,64,'#a14c22');
  svg.append(el('polygon',{points:'54,94 208,94 208,144 54,114',fill:'#e4f0ec',stroke:'#256d62','stroke-width':1.6}),
   el('text',{x:232,y:74,fill:'#256d62','font-size':11,'font-weight':700},'條形 q_{ult} = c′N_{c} + q′N_{q} + 0.5γBN_{γ}'),
   el('text',{x:232,y:100,fill:'#a14c22','font-size':11,'font-weight':700},'偏心有效寬度 B\' = B − 2|e_{B}|'),
   el('text',{x:232,y:126,fill:'#61726f','font-size':11},'理想條形、φ_{u}=0：q_{net,ult} = 5.14s_{u}'));
 },
 'soil-pile'(svg){
  svg.append(el('rect',{x:62,y:52,width:146,height:18,fill:'#dce0d6',stroke:'#203a4a','stroke-width':2}),
   el('rect',{x:78,y:70,width:14,height:74,fill:'#61726f'}),
   el('rect',{x:128,y:70,width:14,height:74,fill:'#61726f'}),
   el('rect',{x:178,y:70,width:14,height:74,fill:'#61726f'}),
   el('rect',{x:72,y:70,width:126,height:78,fill:'none',stroke:'#a14c22','stroke-width':2,'stroke-dasharray':'5 3'}),
   el('text',{x:224,y:64,fill:'#256d62','font-size':11,'font-weight':700},'單樁 Q_{ult} = Q_{p} + Q_{s}'),
   el('text',{x:224,y:88,fill:'#256d62','font-size':11},'深埋黏土樁尖常取 Q_{p} = 9s_{u,p}A_{p}'),
   el('text',{x:224,y:112,fill:'#a14c22','font-size':11,'font-weight':700},'群樁取 min(η·n·Q_{ult}, Q_{block})'),
   el('text',{x:224,y:136,fill:'#61726f','font-size':11},'軟土沉陷產生向下負摩擦力'));
 },
 'soil-excav-slope'(svg){
  svg.append(el('rect',{x:42,y:72,width:154,height:38,fill:'#e3ece7',stroke:'#256d62'}),
   el('rect',{x:42,y:110,width:154,height:38,fill:'#d5eaf5',stroke:'#2b7399'}),
   el('text',{x:66,y:95,fill:'#203a4a','font-size':10,'font-weight':700},'上覆土重 Σ(γ_{t,i}·h_{i}) ↓'),
   el('text',{x:54,y:133,fill:'#2b7399','font-size':10,'font-weight':700},'承壓層頂面水壓 u_{底} ↑'),
   el('polygon',{points:'236,148 452,148 452,66',fill:'#efe6cf',stroke:'#ba8942','stroke-width':2}),
   el('line',{x1:236,y1:148,x2:452,y2:66,stroke:'#2b7399','stroke-width':2.2,'stroke-dasharray':'5 3'}),
   el('text',{x:316,y:134,fill:'#a14c22','font-size':10,'font-weight':700},'平行滲流：浮重比 γ\'/γ_{sat}'));
 }
};

export function pickFormulaDiagram(topic,card){
 if(card.diag&&FORMULA_DRAWERS[card.diag])return card.diag;
 const t=plainFormulaNotation(card.name+' '+card.formula);
 if(topic==='structural-analysis'){
  if(/懸臂.*端彎矩|懸臂.*M0/.test(t))return 'cant-m0';
  if(/懸臂.*集中力|懸臂.*P0/.test(t))return 'cant-p0';
  if(/懸臂.*部分均佈/.test(t))return 'cant-part';
  if(/懸臂.*均佈/.test(t))return 'cant-w0';
  if(/懸臂.*三角/.test(t))return 'cant-tri';
  if(/簡支.*端彎矩|簡支.*M0/.test(t))return 'ss-m0';
  if(/簡支.*偏心集中/.test(t))return 'ss-p-ecc';
  if(/簡支.*集中力|簡支.*P0/.test(t))return 'ss-p0';
  if(/簡支.*均佈/.test(t))return 'ss-w0';
  if(/簡支.*三角/.test(t))return 'ss-tri';
  if(/沉陷/.test(t))return 'settlement-beam';
  if(/固端|兩端固定|三力矩|傾角變位|彎矩分配|抗轉勁度|對稱結構|撐梁/.test(t))return 'fixed-beam';
  if(/桁架|靜不定度/.test(t))return 'truss-zero';
  if(/溫差|溫度/.test(t))return 'thermal-bar';
  if(/三鉸拱/.test(t))return 'arch-3hinge';
  if(/彈簧|力法|諧合/.test(t))return 'spring-prop';
  if(/P-Δ|單柱|歐拉|剛架節點/.test(t))return 'p-delta';
  if(/影響線|絕對最大彎矩/.test(t))return 'influence-tri';
  return 'graphic-mult';
 }
 if(topic==='reinforced-concrete'){
  if(/彈性模數|Ec|破裂模數/.test(t))return 'rc-ec-curve';
  if(/折減係數|拉控門檻/.test(t))return 'rc-phi-trans';
  if(/雙筋/.test(t))return 'rc-doubly';
  if(/T 形梁/.test(t))return 'rc-tbeam';
  if(/穿孔|不平衡彎矩|獨立基礎/.test(t))return 'rc-punch';
  if(/剪力|箍筋|剪力牆/.test(t))return 'rc-shear-stirrup';
  if(/柱|長細|δns|δs|最小偏心/.test(t))return 'rc-col-pm';
  if(/扭力/.test(t))return 'rc-torsion';
  if(/深梁|壓拉桿|STM|牛腿/.test(t))return 'rc-deep-stm';
  if(/耐震|Mpr|強柱弱梁|接頭|塑鉸區/.test(t))return 'rc-seismic-joint';
  if(/預力/.test(t))return 'rc-prestress';
  if(/彎鉤|伸展|搭接/.test(t))return 'rc-hook';
  return 'rc-singly';
 }
 if(topic==='steel-structures'){
  if(/受拉|淨斷面|塊狀剪力|交錯|剪力滯後/.test(t))return 'st-tension-net';
  if(/柱.*挫屈|Fcr|有效長度|節點勁度|組合受壓/.test(t))return 'st-col-fcr';
  if(/寬厚比|局部挫屈|壓降伏/.test(t))return 'st-plate-bt';
  if(/側向扭轉|LTB|塑性彎矩|雙向受彎|腹板剪力|撓度|強柱弱梁/.test(t))return 'st-ltb-curve';
  if(/互制|B1|B2/.test(t))return 'st-interaction';
  if(/填角銲|全滲透/.test(t))return 'st-weld-throat';
  if(/疲勞/.test(t))return 'st-fatigue-range';
  if(/斜撐.*不平衡力/.test(t))return 'st-brace-imbalance';
  if(/偏心/.test(t))return 'st-ecc-weld';
  if(/螺栓|滑動/.test(t))return 'st-bolt-layout';
  if(/塑性分析|崩塌|SCBF/.test(t))return 'st-plastic-mech';
  if(/合成鋼梁/.test(t))return 'st-composite';
  if(/底板/.test(t))return 'st-baseplate';
  return 'st-col-fcr';
 }
 if(topic==='structural-dynamics'){
  if(/對數衰減|自由振動/.test(t))return 'dyn-decay';
  if(/傳遞率|TR/.test(t))return 'dyn-trans';
  if(/脈衝|衝量|杜哈梅/.test(t))return 'dyn-pulse';
  if(/簡諧|共振|半功率|不平衡力/.test(t))return 'dyn-freq-resp';
  if(/二自由度|多自由度|正交|參與|有效振態|SRSS|CQC|Newmark|Rayleigh|勁度矩陣|靜力凝聚|解耦|樓層水平力/.test(t))return 'dyn-mdof';
  if(/反應譜|鐵三角|經驗基本週期|三水準|折減係數 Fu/.test(t))return 'dyn-spectrum';
  if(/總橫力|豎向分配|下限|層間變位|雙向地震|扭轉|附屬構件/.test(t))return 'dyn-base-shear';
  if(/隔震|TMD|Pushover|橋梁/.test(t))return 'dyn-isolation';
  if(/土構互制|SSI/.test(t))return 'dyn-ssi';
  return 'dyn-sdof';
 }
 if(/三相|孔隙比|含水量|相對密度|阿太堡|級配|SPT/.test(t))return 'soil-phase';
 if(/夯實|零空氣|改良/.test(t))return 'soil-compact';
 if(/達西|滲透|層狀土|有效應力|流網|砂湧/.test(t))return 'soil-seepage';
 if(/Boussinesq|2:1/.test(t))return 'soil-stress21';
 if(/排水|時間因數|PVD/.test(t))return 'soil-drainage';
 if(/壓密|壓縮指數|次壓密|Skempton/.test(t))return 'soil-consol-elog';
 if(/莫耳|三軸/.test(t))return 'soil-mohr';
 if(/土壓|擋土牆|靜止土壓|庫倫|朗金/.test(t))return 'soil-wall-press';
 if(/淺基礎|Terzaghi|承載力|彈性立即/.test(t))return 'soil-footing';
 if(/單樁|群樁|負摩擦/.test(t))return 'soil-pile';
 return 'soil-excav-slope';
}

export function renderFormulaDiagramSvg(topic,card){
 const key=pickFormulaDiagram(topic,card);
 const svg=el('svg',{viewBox:'0 0 520 245',role:'img','aria-label':plainFormulaNotation(card.name),class:'guide-svg'});
 frame(svg,card.name,card.mnemonic||card.formula,topic);
 FORMULA_DRAWERS[key](svg);
 for(const label of svg.querySelectorAll('text')){
  const parts=formulaNotationParts(label.textContent);
  if(!parts.some(part=>part.script))continue;
  const size=Number(label.getAttribute('font-size'));
  let previousShift=0;
  const spans=parts.map(part=>{
   const shift=part.script==='sub'?size*.24:part.script==='sup'?-size*.38:0;
   const attributes={dy:shift-previousShift};
   if(part.script){
    attributes['font-size']='78%';
    attributes['data-script']=part.script;
   }
   previousShift=shift;
   return el('tspan',attributes,part.text);
  });
  label.replaceChildren(...spans);
 }
 return svg;
}


const COMPACT_WIDTH=320;
const CALLOUT_INSET=28;
// Separate the 44 px touch targets on a narrow card.
const CALLOUT_SPACING=56;
let nextAnnotationId=0;
let dismissOpenAnnotation=null;

function calloutPosition(anchor,height,used){
 const inset=CALLOUT_INSET;
 const clamp=(value,max)=>Math.min(max-inset,Math.max(inset,value));
 const desired={x:clamp(anchor.x,COMPACT_WIDTH),y:clamp(anchor.y,height)};
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const fits=point=>used.every(other=>distance(point,other)>=CALLOUT_SPACING);
 if(fits(desired))return desired;

 // Keep the number close to its anchor and reserve room around earlier numbers.
 let nearest,shortest=Infinity;
 for(let y=inset;y<=height-inset;y+=14){
  for(let x=inset;x<=COMPACT_WIDTH-inset;x+=14){
   const candidate={x,y},offset=distance(candidate,desired);
   if(offset>=shortest||!fits(candidate))continue;
   nearest=candidate;
   shortest=offset;
  }
 }
 return nearest??desired;
}

function addCalloutLeader(leaders,anchor,position){
 const color='#203a4a';
 const {x,y}=position;
 if(Math.hypot(x-anchor.x,y-anchor.y)<=12)return;
 leaders.append(
  el('line',{x1:anchor.x,y1:anchor.y,x2:x,y2:y,stroke:'#fff','stroke-width':4}),
  el('line',{x1:anchor.x,y1:anchor.y,x2:x,y2:y,stroke:color,'stroke-width':1.4}),
  el('circle',{cx:anchor.x,cy:anchor.y,r:2.5,fill:color,stroke:'#fff','stroke-width':1})
 );
}

function positionAnnotation(popup,surface,button){
 const viewport=window.visualViewport;
 const margin=10,gap=8;
 const top=(viewport?.offsetTop??0)+margin,left=(viewport?.offsetLeft??0)+margin;
 const bottom=top+(viewport?.height??window.innerHeight)-2*margin;
 const right=left+(viewport?.width??window.innerWidth)-2*margin;
 const drawing=surface.getBoundingClientRect(),pin=button.getBoundingClientRect();
 const width=Math.min(352,drawing.width,right-left);
 popup.style.width=`${width}px`;
 popup.style.maxHeight=`${bottom-top}px`;
 const height=popup.offsetHeight;
 // Use space outside the drawing first, so the active note leaves its geometry visible.
 const below=drawing.bottom+gap,above=drawing.top-gap-height;
 const byPin=pin.bottom+gap<=bottom-height?pin.bottom+gap:pin.top-gap-height;
 const y=below<=bottom-height?below:above>=top?above:byPin;
 popup.style.top=`${Math.max(top,Math.min(y,bottom-height))}px`;
 popup.style.left=`${Math.max(left,Math.min(drawing.left+(drawing.width-width)/2,right-width))}px`;
}

function addCalloutButton(surface,popup,position,height,number,caption){
 const button=document.createElement('button'),badge=document.createElement('span');
 button.type='button';
 button.className='formula-diagram-pin';
 button.dataset.callout=String(number);
 button.setAttribute('aria-label',`標註 ${number}`);
 button.setAttribute('aria-expanded','false');
 button.setAttribute('aria-controls',popup.id);
 button.setAttribute('aria-describedby',caption.id);
 button.style.left=`${100*position.x/COMPACT_WIDTH}%`;
 button.style.top=`${100*position.y/height}%`;
 badge.textContent=String(number);
 button.append(badge);
 button.onclick=()=>{
  const wasOpen=button.getAttribute('aria-expanded')==='true';
  dismissOpenAnnotation?.();
  if(wasOpen)return;

  const controller=new AbortController(),{signal}=controller;
  const close=()=>{
   controller.abort();
   button.setAttribute('aria-expanded','false');
   popup.hidden=true;
   dismissOpenAnnotation=null;
  };
  dismissOpenAnnotation=close;
  button.setAttribute('aria-expanded','true');
  popup.replaceChildren(`${number}　`,...[...caption.childNodes].map(child=>child.cloneNode(true)));
  popup.hidden=false;
  positionAnnotation(popup,surface,button);

  const dismissOutside=event=>{
   if(!button.contains(event.target)&&!popup.contains(event.target))close();
  };
  document.addEventListener('pointerdown',dismissOutside,{signal});
  document.addEventListener('focusin',dismissOutside,{signal});
  document.addEventListener('keydown',event=>{
   if(event.key!=='Escape')return;
   event.preventDefault();
   event.stopPropagation();
   close();
  },{signal,capture:true});
  window.addEventListener('scroll',event=>{
   if(event.target!==popup)close();
  },{signal,capture:true,passive:true});
  window.addEventListener('resize',close,{signal});
  button.closest('dialog')?.addEventListener('close',close,{signal});
  const details=button.closest('details');
  details?.addEventListener('toggle',()=>{if(!details.open)close();},{signal});
 };
 surface.append(button);
}

function insetLabel({x,y,aside},bounds){
 // Labels in the drawing's margin can sit above arrows or below axes.
 const extraX=14,extraY=22;
 return !aside&&x>=bounds.x-extraX&&x<=bounds.x+bounds.width+extraX&&y>=bounds.y-extraY&&y<=bounds.y+bounds.height+extraY;
}

function diagramList(tag,kind,label){
 const list=document.createElement(tag);
 list.className='formula-diagram-'+kind;
 list.setAttribute('aria-label',label);
 list.setAttribute('role','list');
 return list;
}

function addDiagramCaption(list,text,number){
 const item=document.createElement('li');
 if(number!==undefined){
  const pin=document.createElement('span');
  pin.className='formula-diagram-number';
  pin.textContent=String(number);
  item.append(pin);
 }
 const caption=document.createElement('span');
 setFormulaText(caption,text);
 item.append(caption);
 list.append(item);
 return caption;
}

// The container must be visible so the drawing bounds include the rendered geometry.
export function mountCompactFormulaDiagram(container,topic,card){
 const figure=document.createElement('figure');
 figure.className='formula-compact';
 const surface=document.createElement('div');
 surface.className='formula-diagram-surface';
 const canvas=el('svg',{viewBox:'0 0 320 180',role:'img','aria-label':plainFormulaNotation(card.name),class:'guide-svg'});
 const artwork=el('g');
 FORMULA_DRAWERS[pickFormulaDiagram(topic,card)](artwork);
 const texts=[...artwork.querySelectorAll('text')].map(label=>({
  value:label.textContent,
  x:Number(label.getAttribute('data-callout-x')??label.getAttribute('x')),
  y:Number(label.getAttribute('y')),
  aside:!!label.closest('[data-diagram-aside]'),
  label
 }));
 for(const {label} of texts)label.remove();
 for(const aside of artwork.querySelectorAll('[data-diagram-aside]'))aside.remove();

 canvas.append(artwork);
 surface.append(canvas);
 figure.append(surface);
 container.replaceChildren(figure);

 const bounds=artwork.getBBox();
 const scale=Math.min(248/Math.max(1,bounds.width),144/Math.max(1,bounds.height));
 const labelCount=texts.filter(entry=>insetLabel(entry,bounds)).length;
 const touchSpace=2*CALLOUT_INSET+Math.ceil(labelCount/4)*CALLOUT_SPACING;
 const height=Math.max(124,Math.ceil(bounds.height*scale+54),touchSpace);
 const dx=(COMPACT_WIDTH-bounds.width*scale)/2-bounds.x*scale;
 const dy=(height-bounds.height*scale)/2-bounds.y*scale;
 const theme=THEMES[topic]??THEMES['structural-analysis'];
 canvas.setAttribute('viewBox',`0 0 ${COMPACT_WIDTH} ${height}`);
 canvas.style.backgroundColor=theme.bg;
 artwork.setAttribute('transform',`translate(${dx} ${dy}) scale(${scale})`);

 const labels=diagramList('ol','labels','圖中編號標註'),notes=diagramList('ul','notes','圖解補充');
 const leaders=el('g',{'data-callout-leaders':''}),positions=[];
 const popup=document.createElement('div');
 popup.id=`formula-annotation-${++nextAnnotationId}`;
 popup.className='formula-diagram-annotation';
 popup.setAttribute('role','status');
 popup.hidden=true;
 canvas.append(leaders);
 surface.append(popup);
 for(const entry of texts){
  const {value,x,y}=entry;
  if(!insetLabel(entry,bounds)){
   addDiagramCaption(notes,value);
   continue;
  }
  const anchor={
   x:Math.min(COMPACT_WIDTH-3,Math.max(3,dx+x*scale)),
   y:Math.min(height-3,Math.max(3,dy+(y-5)*scale))
  };
  const position=calloutPosition(anchor,height,positions);
  positions.push(position);
  addCalloutLeader(leaders,anchor,position);
  const caption=addDiagramCaption(labels,value,positions.length);
  caption.id=`${popup.id}-${positions.length}`;
  addCalloutButton(surface,popup,position,height,positions.length,caption);
 }
 if(positions.length){
  const hint=document.createElement('p');
  hint.className='formula-diagram-tap-hint';
  hint.textContent='點圖上的編號看標註。';
  surface.before(hint);
 }
 const caption=document.createElement('figcaption');
 if(labels.childElementCount)caption.append(labels);
 if(notes.childElementCount)caption.append(notes);
 figure.append(caption);
}
