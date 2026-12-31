// Interactive Structural Mechanics Parameter Sandbox (pure SVG + DOM).
import {
 LAB_MODULES,computeRcPm,computeRcSlender,computeSteelLtb,
 computeContinuousBeam,computeSdfResonance,computeRankineWall
} from './mechanics-models.js?v=0.71.0';

const NS='http://www.w3.org/2000/svg';
function el(tag,text,cls){
 const n=document.createElement(tag);
 if(text!==undefined)n.textContent=text;
 if(cls)n.className=cls;
 if(tag==='button')n.type='button';
 return n;
}
function svgEl(tag,attrs={},text){
 const n=document.createElementNS(NS,tag);
 for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));
 if(text!==undefined)n.textContent=text;
 return n;
}
function createSvg(w,h,label){
 const svg=svgEl('svg',{viewBox:`0 0 ${w} ${h}`,role:'img','aria-label':label,class:'lab-svg'});
 svg.append(svgEl('rect',{x:0,y:0,width:w,height:h,rx:10,fill:'#ffffff'}));
 return svg;
}
const fmt=(v,d=1)=>Number.isFinite(v)?v.toFixed(d):'∞';

// --- SVG Renderers for All 6 Core Structural Mechanics Labs ---

function drawRcPmSvg(res){
 const W=740,H=390;
 const svg=createSvg(W,H,'RC 柱 P-M 互制曲線與斷面應變圖');
 // Left chart: M-P interaction
 const x0=68,y0=34,pw=380,ph=310;
 const maxM=Math.max(15,Math.ceil(Math.max(...res.curve.map(pt=>pt.Mn))*1.18/10)*10);
 const maxP=Math.max(50,Math.ceil((res.P0*1.12)/50)*50);
 const minP=Math.min(-20,Math.floor((res.curve.at(-1).Pn*1.15)/20)*20);
 const sx=m=>x0+(m/maxM)*pw;
 const sy=p=>y0+ph-((p-minP)/(maxP-minP))*ph;

 // Grid
 for(let i=0;i<=5;i++){
  const gx=x0+(pw*i)/5,mVal=(maxM*i)/5;
  svg.append(svgEl('line',{x1:gx,y1:y0,x2:gx,y2:y0+ph,stroke:'#e2e8f0','stroke-width':1}));
  svg.append(svgEl('text',{x:gx,y:y0+ph+16,'text-anchor':'middle',fill:'#64748b','font-size':11},mVal.toFixed(0)));
 }
 for(let i=0;i<=5;i++){
  const pVal=minP+((maxP-minP)*i)/5,gy=sy(pVal);
  svg.append(svgEl('line',{x1:x0,y1:gy,x2:x0+pw,y2:gy,stroke:Math.abs(pVal)<1e-6?'#94a3b8':'#e2e8f0','stroke-width':Math.abs(pVal)<1e-6?1.4:1}));
  svg.append(svgEl('text',{x:x0-8,y:gy+4,'text-anchor':'end',fill:'#64748b','font-size':11},pVal.toFixed(0)));
 }
 // Zero axis
 const yZero=sy(0);
 svg.append(svgEl('line',{x1:x0,y1:yZero,x2:x0+pw,y2:yZero,stroke:'#64748b','stroke-width':1.3}));
 svg.append(svgEl('line',{x1:x0,y1:y0,x2:x0,y2:y0+ph,stroke:'#334155','stroke-width':1.6}));
 svg.append(svgEl('text',{x:x0+pw/2,y:H-8,'text-anchor':'middle',fill:'#0f172a','font-size':12,'font-weight':700},'彎矩強度 Mn / φMn (tf·m)'));
 svg.append(svgEl('text',{x:18,y:y0+ph/2,'text-anchor':'middle',fill:'#0f172a','font-size':12,'font-weight':700,transform:`rotate(-90 18 ${y0+ph/2})`},'軸壓力 Pn / φPn (tf)'));

 // Nominal curve (dashed)
 const nomPath=res.curve.map((pt,i)=>`${i?'L':'M'}${sx(pt.Mn).toFixed(1)},${sy(pt.Pn).toFixed(1)}`).join(' ');
 svg.append(svgEl('path',{d:nomPath,fill:'none',stroke:'#94a3b8','stroke-width':1.8,'stroke-dasharray':'6 4'}));

 // Design curve colored by zone (phiPn, phiMn)
 const zoneColor={compression:'#dc2626',transition:'#d97706',tension:'#0284c7'};
 for(let i=1;i<res.curve.length;i++){
  const a=res.curve[i-1],b=res.curve[i];
  svg.append(svgEl('line',{
   x1:sx(a.phiMn),y1:sy(a.phiPn),x2:sx(b.phiMn),y2:sy(b.phiPn),
   stroke:zoneColor[b.zone]??'#0284c7','stroke-width':3.2,'stroke-linecap':'round'
  }));
 }

 // Cap horizontal guide & Balanced / Tension markers
 const yCap=sy(res.phiPnMax);
 svg.append(svgEl('line',{x1:x0,y1:yCap,x2:sx(res.balanced.phiMn)+25,y2:yCap,stroke:'#dc2626','stroke-width':1,'stroke-dasharray':'3 3'}));
 svg.append(svgEl('text',{x:x0+6,y:yCap-5,fill:'#b91c1c','font-size':10.5,'font-weight':700},`φPn,max = ${res.phiPnMax.toFixed(0)} tf`));

 // Balanced ray from origin
 const bx=sx(res.balanced.phiMn),by=sy(res.balanced.phiPn);
 svg.append(svgEl('line',{x1:x0,y1:yZero,x2:sx(res.balanced.Mn),y2:sy(res.balanced.Pn),stroke:'#f59e0b','stroke-width':1.1,'stroke-dasharray':'4 4'}));
 svg.append(svgEl('circle',{cx:bx,cy:by,r:4.5,fill:'#f59e0b',stroke:'#fff','stroke-width':1.4}));
 svg.append(svgEl('text',{x:bx+8,y:by-7,fill:'#b45309','font-size':10.5,'font-weight':700},'平衡點 (εt=εty)'));

 // Tension boundary marker (112 code ety+0.003)
 const tx=sx(res.tensionBoundary.phiMn),ty=sy(res.tensionBoundary.phiPn);
 svg.append(svgEl('circle',{cx:tx,cy:ty,r:4.5,fill:'#0284c7',stroke:'#fff','stroke-width':1.4}));
 svg.append(svgEl('text',{x:tx+8,y:ty+14,fill:'#0369a1','font-size':10.5,'font-weight':700},'拉控點 (φ=0.90)'));

 // Operating point + eccentricity ray
 const op=res.current;
 const ox=sx(op.phiMn),oy=sy(op.phiPn);
 svg.append(svgEl('line',{x1:x0,y1:yZero,x2:ox,y2:oy,stroke:'#0f172a','stroke-width':1.2,'stroke-dasharray':'2 3'}));
 svg.append(svgEl('circle',{cx:sx(op.Mn),cy:sy(op.Pn),r:4,fill:'#64748b',stroke:'#fff','stroke-width':1.2}));
 svg.append(svgEl('circle',{cx:ox,cy:oy,r:9,fill:zoneColor[op.zone],'fill-opacity':.2}));
 svg.append(svgEl('circle',{cx:ox,cy:oy,r:5.5,fill:zoneColor[op.zone],stroke:'#ffffff','stroke-width':2}));

 // Legend top-right of left chart
 svg.append(svgEl('rect',{x:x0+pw-152,y:y0+4,width:148,height:54,rx:7,fill:'#f8fafc',stroke:'#cbd5e1'}));
 const leg=[[zoneColor.compression,'壓控 φ='+res.phiC.toFixed(2)],[zoneColor.transition,'過渡區 線性內插'],[zoneColor.tension,'拉控 φ=0.90']];
 leg.forEach(([col,txt],idx)=>{
  svg.append(svgEl('line',{x1:x0+pw-142,y1:y0+17+idx*15,x2:x0+pw-124,y2:y0+17+idx*15,stroke:col,'stroke-width':3}));
  svg.append(svgEl('text',{x:x0+pw-118,y:y0+21+idx*15,fill:'#334155','font-size':10.5,'font-weight':600},txt));
 });

 // Right panel: Live Cross-Section & Strain Distribution
 const rx=490,ry=46,rw=84,rh=250;
 svg.append(svgEl('text',{x:rx+108,y:26,'text-anchor':'middle',fill:'#0f172a','font-size':12.5,'font-weight':700},'斷面與即時應變分布'));
 svg.append(svgEl('rect',{x:rx,y:ry,width:rw,height:rh,rx:4,fill:'#f1f5f9',stroke:'#334155','stroke-width':2}));
 const yScale=v=>ry+(Math.min(res.h,Math.max(0,v))/res.h)*rh;
 // Whitney compression block a
 const aH=yScale(op.a)-ry;
 svg.append(svgEl('rect',{x:rx+2,y:ry+2,width:rw-4,height:Math.max(0,aH-2),fill:'#fee2e2','fill-opacity':.75}));
 // Rebars
 const yTopBar=yScale(res.dp),yBotBar=yScale(res.d);
 for(const bxOff of [18,rw/2,rw-18]){
  svg.append(svgEl('circle',{cx:rx+bxOff,cy:yTopBar,r:4.5,fill:'#dc2626'}));
  svg.append(svgEl('circle',{cx:rx+bxOff,cy:yBotBar,r:4.5,fill:op.epsT>=res.etLimit?'#0284c7':op.epsT>=res.ety?'#d97706':'#64748b'}));
 }
 // Neutral axis line
 const yNA=yScale(op.c);
 if(op.c<=res.h){
  svg.append(svgEl('line',{x1:rx-10,y1:yNA,x2:rx+rw+148,y2:yNA,stroke:'#0f172a','stroke-width':1.3,'stroke-dasharray':'5 3'}));
  svg.append(svgEl('text',{x:rx-12,y:yNA+4,'text-anchor':'end',fill:'#0f172a','font-size':10.5,'font-weight':700},`c=${op.c.toFixed(1)}`));
 }
 // Strain diagram axis
 const axX=rx+rw+68;
 svg.append(svgEl('line',{x1:axX,y1:ry,x2:axX,y2:ry+rh,stroke:'#94a3b8','stroke-width':1.4}));
 const strainScale=15500; // px per unit strain (0.003 -> 46.5px)
 const xTopStrain=axX-0.003*strainScale;
 const botStrainClamped=Math.max(-0.003,Math.min(0.0065,op.epsT));
 const xBotStrain=axX+botStrainClamped*strainScale;
 const strainPoly=`M${axX},${ry} L${xTopStrain.toFixed(1)},${ry} L${xBotStrain.toFixed(1)},${yBotBar.toFixed(1)} L${axX},${yBotBar.toFixed(1)} Z`;
 svg.append(svgEl('path',{d:strainPoly,fill:zoneColor[op.zone],'fill-opacity':.18,stroke:zoneColor[op.zone],'stroke-width':2}));
 svg.append(svgEl('text',{x:xTopStrain-4,y:ry-6,'text-anchor':'middle',fill:'#b91c1c','font-size':10.5,'font-weight':700},'εcu=0.003'));
 svg.append(svgEl('text',{x:axX+4,y:yBotBar+18,fill:zoneColor[op.zone],'font-size':11,'font-weight':700},`εt = ${op.epsT.toFixed(5)}`));
 svg.append(svgEl('text',{x:rx+rw/2,y:ry+rh+20,'text-anchor':'middle',fill:'#475569','font-size':11},`${res.b} × ${res.h} cm`));
 svg.append(svgEl('text',{x:rx+rw/2,y:ry+rh+36,'text-anchor':'middle',fill:'#0369a1','font-size':10.5,'font-weight':700},`a = ${op.a.toFixed(1)} cm (β₁=${res.b1.toFixed(2)})`));
 return svg;
}

function drawRcSlenderSvg(res){
 const W=740,H=370;
 const svg=createSvg(W,H,'RC 長細柱 P-δ 彎矩放大係數與側向撓曲圖');
 const x0=68,y0=34,pw=410,ph=290;
 const maxX=Math.max(res.c100.pCap*1.06,res.Pu*1.12,100);
 const maxY=4.0;
 const sx=pu=>x0+(Math.min(maxX,pu)/maxX)*pw;
 const sy=d=>y0+ph-((Math.min(maxY,Math.max(1.0,d))-1.0)/(maxY-1.0))*ph;

 for(let i=0;i<=5;i++){
  const gx=x0+(pw*i)/5,val=(maxX*i)/5;
  svg.append(svgEl('line',{x1:gx,y1:y0,x2:gx,y2:y0+ph,stroke:'#e2e8f0'}));
  svg.append(svgEl('text',{x:gx,y:y0+ph+16,'text-anchor':'middle',fill:'#64748b','font-size':11},val.toFixed(0)));
 }
 for(let d=1.0;d<=4.0;d+=0.5){
  const gy=sy(d);
  svg.append(svgEl('line',{x1:x0,y1:gy,x2:x0+pw,y2:gy,stroke:'#e2e8f0'}));
  svg.append(svgEl('text',{x:x0-8,y:gy+4,'text-anchor':'end',fill:'#64748b','font-size':11},d.toFixed(1)));
 }
 svg.append(svgEl('line',{x1:x0,y1:y0,x2:x0,y2:y0+ph,stroke:'#334155','stroke-width':1.6}));
 svg.append(svgEl('line',{x1:x0,y1:y0+ph,x2:x0+pw,y2:y0+ph,stroke:'#334155','stroke-width':1.6}));
 svg.append(svgEl('text',{x:x0+pw/2,y:H-8,'text-anchor':'middle',fill:'#0f172a','font-size':12,'font-weight':700},'設計軸壓力 Pu (tf)'));
 svg.append(svgEl('text',{x:20,y:y0+ph/2,'text-anchor':'middle',fill:'#0f172a','font-size':12,'font-weight':700,transform:`rotate(-90 20 ${y0+ph/2})`},'彎矩放大係數 δns'));

 // Asymptote lines 0.75 Pc (112 vs 100)
 const xCap112=sx(res.c112.pCap),xCap100=sx(res.c100.pCap);
 svg.append(svgEl('line',{x1:xCap112,y1:y0,x2:xCap112,y2:y0+ph,stroke:'#dc2626','stroke-width':1.6,'stroke-dasharray':'5 4'}));
 svg.append(svgEl('text',{x:xCap112-4,y:y0+14,'text-anchor':'end',fill:'#dc2626','font-size':10.5,'font-weight':700},`112 穩定上限 ${res.c112.pCap.toFixed(0)} tf`));
 svg.append(svgEl('line',{x1:xCap100,y1:y0,x2:xCap100,y2:y0+ph,stroke:'#94a3b8','stroke-width':1.3,'stroke-dasharray':'4 4'}));
 svg.append(svgEl('text',{x:xCap100-4,y:y0+28,'text-anchor':'end',fill:'#64748b','font-size':10},`100 舊版 ${res.c100.pCap.toFixed(0)} tf`));

 // Curves
 const pathOf=pts=>pts.filter(pt=>pt.delta<=maxY).map((pt,i)=>`${i?'L':'M'}${sx(pt.Pu).toFixed(1)},${sy(pt.delta).toFixed(1)}`).join(' ');
 const p100=pathOf(res.curve100),p112=pathOf(res.curve112);
 if(p100)svg.append(svgEl('path',{d:p100,fill:'none',stroke:'#94a3b8','stroke-width':2,'stroke-dasharray':'6 4'}));
 if(p112)svg.append(svgEl('path',{d:p112,fill:'none',stroke:'#0284c7','stroke-width':3}));

 // Operating point
 const ox=sx(res.Pu),oy=sy(res.deltaActive);
 const dotColor=res.zone==='critical'?'#dc2626':res.zone==='short'?'#0d9488':'#0284c7';
 svg.append(svgEl('line',{x1:ox,y1:y0+ph,x2:ox,y2:oy,stroke:dotColor,'stroke-width':1.2,'stroke-dasharray':'3 3'}));
 svg.append(svgEl('circle',{cx:ox,cy:oy,r:9,fill:dotColor,'fill-opacity':.2}));
 svg.append(svgEl('circle',{cx:ox,cy:oy,r:5.5,fill:dotColor,stroke:'#fff','stroke-width':2}));
 svg.append(svgEl('text',{x:Math.min(x0+pw-95,ox+10),y:Math.max(y0+22,oy-10),fill:dotColor,'font-size':12,'font-weight':750},`δns = ${fmt(res.deltaActive,3)}`));

 // Right schematic: Single vs Double Curvature P-δ column
 const cx=615,cyTop=56,cyBot=300;
 svg.append(svgEl('text',{x:cx,y:26,'text-anchor':'middle',fill:'#0f172a','font-size':12.5,'font-weight':700},res.mRatio>=0?'單曲率側撓（M₁/M₂ ≥ 0）':'雙曲率反彎（M₁/M₂ < 0）'));
 svg.append(svgEl('line',{x1:cx,y1:cyTop,x2:cx,y2:cyBot,stroke:'#cbd5e1','stroke-width':2,'stroke-dasharray':'4 4'}));
 const amp=Math.min(44,Math.max(8,(res.deltaActive-1)*24+12));
 const deflPath=res.mRatio>=0
  ?`M${cx},${cyTop} Q${cx+amp*1.8},${(cyTop+cyBot)/2} ${cx},${cyBot}`
  :`M${cx},${cyTop} C${cx+amp*1.4},${cyTop+70} ${cx-amp*1.4},${cyBot-70} ${cx},${cyBot}`;
 svg.append(svgEl('path',{d:deflPath,fill:'none',stroke:dotColor,'stroke-width':4,'stroke-linecap':'round'}));
 // Axial load Pu arrow
 svg.append(svgEl('line',{x1:cx,y1:cyTop-22,x2:cx,y2:cyTop-4,stroke:'#dc2626','stroke-width':2.6}));
 svg.append(svgEl('polygon',{points:`${cx},${cyTop-2} ${cx-5},${cyTop-11} ${cx+5},${cyTop-11}`,fill:'#dc2626'}));
 svg.append(svgEl('text',{x:cx+10,y:cyTop-10,fill:'#dc2626','font-size':11.5,'font-weight':700},`Pu=${res.Pu} tf`));
 svg.append(svgEl('text',{x:cx,y:cyBot+24,'text-anchor':'middle',fill:'#334155','font-size':11.5,'font-weight':650},`klu/r = ${res.slenderness.toFixed(1)} (門檻 ${res.limit.toFixed(1)})`));
 svg.append(svgEl('text',{x:cx,y:cyBot+42,'text-anchor':'middle',fill:'#0369a1','font-size':11},`Cm = ${res.Cm.toFixed(2)}`));
 return svg;
}

function drawSteelLtbSvg(res){
 const W=740,H=380;
 const svg=createSvg(W,H,'H 型鋼梁側扭挫屈三區段曲線');
 const x0=68,y0=34,pw=632,ph=228;
 const maxY=Math.ceil((res.Mp*1.18)/10)*10;
 const sx=lb=>x0+(Math.min(res.maxLb,lb)/res.maxLb)*pw;
 const sy=m=>y0+ph-(Math.min(maxY,m)/maxY)*ph;

 // Three zone background shading
 const xLp=sx(res.Lp),xLr=sx(res.Lr);
 svg.append(svgEl('rect',{x:x0,y:y0,width:Math.max(0,xLp-x0),height:ph,fill:'#d1fae5','fill-opacity':.35}));
 svg.append(svgEl('rect',{x:xLp,y:y0,width:Math.max(0,xLr-xLp),height:ph,fill:'#fef3c7','fill-opacity':.38}));
 svg.append(svgEl('rect',{x:xLr,y:y0,width:Math.max(0,x0+pw-xLr),height:ph,fill:'#fee2e2','fill-opacity':.30}));

 for(let i=0;i<=6;i++){
  const gx=x0+(pw*i)/6,val=(res.maxLb*i)/6;
  svg.append(svgEl('line',{x1:gx,y1:y0,x2:gx,y2:y0+ph,stroke:'#e2e8f0'}));
  svg.append(svgEl('text',{x:gx,y:y0+ph+16,'text-anchor':'middle',fill:'#64748b','font-size':11},val.toFixed(0)));
 }
 for(let i=0;i<=4;i++){
  const mv=(maxY*i)/4,gy=sy(mv);
  svg.append(svgEl('line',{x1:x0,y1:gy,x2:x0+pw,y2:gy,stroke:'#e2e8f0'}));
  svg.append(svgEl('text',{x:x0-8,y:gy+4,'text-anchor':'end',fill:'#64748b','font-size':11},mv.toFixed(0)));
 }
 svg.append(svgEl('line',{x1:x0,y1:y0,x2:x0,y2:y0+ph,stroke:'#334155','stroke-width':1.6}));
 svg.append(svgEl('line',{x1:x0,y1:y0+ph,x2:x0+pw,y2:y0+ph,stroke:'#334155','stroke-width':1.6}));
 svg.append(svgEl('text',{x:x0+pw/2,y:y0+ph+34,'text-anchor':'middle',fill:'#0f172a','font-size':12,'font-weight':700},'側向無支撐長度 Lb (cm)'));
 svg.append(svgEl('text',{x:20,y:y0+ph/2,'text-anchor':'middle',fill:'#0f172a','font-size':12,'font-weight':700,transform:`rotate(-90 20 ${y0+ph/2})`},'標稱彎矩強度 Mn (tf·m)'));

 // Lp & Lr vertical thresholds
 svg.append(svgEl('line',{x1:xLp,y1:y0,x2:xLp,y2:y0+ph,stroke:'#059669','stroke-width':1.5,'stroke-dasharray':'5 3'}));
 svg.append(svgEl('text',{x:xLp+4,y:y0+15,fill:'#065f46','font-size':10.5,'font-weight':700},`Lp=${res.Lp.toFixed(0)}`));
 svg.append(svgEl('line',{x1:xLr,y1:y0,x2:xLr,y2:y0+ph,stroke:'#dc2626','stroke-width':1.5,'stroke-dasharray':'5 3'}));
 svg.append(svgEl('text',{x:xLr+4,y:y0+15,fill:'#991b1b','font-size':10.5,'font-weight':700},`Lr=${res.Lr.toFixed(0)}`));

 // Zone labels
 svg.append(svgEl('text',{x:(x0+xLp)/2,y:y0+ph-10,'text-anchor':'middle',fill:'#065f46','font-size':10.5,'font-weight':700},'塑性區'));
 svg.append(svgEl('text',{x:(xLp+xLr)/2,y:y0+ph-10,'text-anchor':'middle',fill:'#92400e','font-size':10.5,'font-weight':700},'非彈性 LTB'));
 svg.append(svgEl('text',{x:(xLr+x0+pw)/2,y:y0+ph-10,'text-anchor':'middle',fill:'#991b1b','font-size':10.5,'font-weight':700},'彈性 LTB'));

 // Curves (Cb=1 baseline dashed, Cb active solid)
 const dBase=res.curveBase.map((pt,i)=>`${i?'L':'M'}${sx(pt.Lb).toFixed(1)},${sy(pt.Mn).toFixed(1)}`).join(' ');
 const dCb=res.curveCb.map((pt,i)=>`${i?'L':'M'}${sx(pt.Lb).toFixed(1)},${sy(pt.Mn).toFixed(1)}`).join(' ');
 svg.append(svgEl('path',{d:dBase,fill:'none',stroke:'#64748b','stroke-width':1.8,'stroke-dasharray':'6 4'}));
 svg.append(svgEl('path',{d:dCb,fill:'none',stroke:'#0284c7','stroke-width':3.2}));

 // Mp cap line
 svg.append(svgEl('text',{x:x0+6,y:sy(res.Mp)-6,fill:'#0369a1','font-size':10.5,'font-weight':700},`Mp = ${res.Mp.toFixed(1)} tf·m`));

 // Operating point
 const ox=sx(res.Lb),oy=sy(res.current.Mn);
 const col=res.current.zone==='plastic'?'#059669':res.current.zone==='inelastic'?'#d97706':'#dc2626';
 svg.append(svgEl('line',{x1:ox,y1:y0+ph,x2:ox,y2:oy,stroke:col,'stroke-width':1.4,'stroke-dasharray':'3 3'}));
 svg.append(svgEl('circle',{cx:ox,cy:oy,r:9,fill:col,'fill-opacity':.22}));
 svg.append(svgEl('circle',{cx:ox,cy:oy,r:5.5,fill:col,stroke:'#fff','stroke-width':2}));
 svg.append(svgEl('text',{x:Math.min(x0+pw-135,ox+10),y:Math.max(y0+28,oy-8),fill:col,'font-size':11.5,'font-weight':750},`Mn=${res.current.Mn.toFixed(1)} (φMn=${res.phiMn.toFixed(1)})`));

 // Bottom mini beam bracing span visualizer
 const by=330,bx1=110,bx2=630;
 svg.append(svgEl('rect',{x:bx1,y:by-8,width:bx2-bx1,height:16,rx:3,fill:'#e2e8f0',stroke:'#475569','stroke-width':1.4}));
 const spanPx=Math.max(50,Math.min(bx2-bx1,((res.Lb/res.maxLb)*(bx2-bx1))));
 const midX=(bx1+bx2)/2,s1=midX-spanPx/2,s2=midX+spanPx/2;
 const waveAmp=res.current.zone==='plastic'?2:res.current.zone==='inelastic'?10:18;
 svg.append(svgEl('path',{d:`M${s1},${by} Q${midX},${by-waveAmp*1.6} ${s2},${by}`,fill:'none',stroke:col,'stroke-width':2.5,'stroke-dasharray':'4 3'}));
 for(const px of [s1,s2]){
  svg.append(svgEl('line',{x1:px,y1:by-18,x2:px,y2:by+18,stroke:'#0f172a','stroke-width':2.2}));
  svg.append(svgEl('text',{x:px,y:by-22,'text-anchor':'middle',fill:'#0f172a','font-size':10,'font-weight':700},'側撐'));
 }
 svg.append(svgEl('text',{x:midX,y:by+32,'text-anchor':'middle',fill:'#334155','font-size':11,'font-weight':700},`${res.sec.name} · 當前無支撐跨距 Lb = ${res.Lb} cm（Cb = ${res.Cb.toFixed(2)}）`));
 return svg;
}

function drawContinuousBeamSvg(res){
 const W=740,H=400;
 const svg=createSvg(W,H,'兩跨連續梁載重、剪力圖與彎矩圖');
 const x0=68,pw=614,totalL=2*res.L;
 const sx=x=>x0+(x/totalL)*pw;

 // 1. Beam & loads schematic (y=68)
 const yBeam=72;
 svg.append(svgEl('text',{x:x0,y:24,fill:'#0f172a','font-size':12,'font-weight':700},`兩跨連續梁（各跨 L = ${res.L} m，I₂/I₁ = ${res.ratio.toFixed(1)}，中支承沉陷 ΔB = ${res.deltaMm} mm）`));
 // UDL blocks
 const drawUdl=(xStart,xEnd,qVal,col)=>{
  if(qVal<=0)return;
  const hBar=Math.max(8,(qVal/40)*28);
  svg.append(svgEl('rect',{x:xStart,y:yBeam-hBar-5,width:xEnd-xStart,height:hBar,fill:col,'fill-opacity':.18,stroke:col,'stroke-width':1.2}));
  svg.append(svgEl('text',{x:(xStart+xEnd)/2,y:yBeam-hBar-9,'text-anchor':'middle',fill:col,'font-size':10.5,'font-weight':700},`q = ${qVal} kN/m`));
 };
 drawUdl(sx(0),sx(res.L),res.q1,'#0284c7');
 drawUdl(sx(res.L),sx(totalL),res.q2,'#0d9488');
 // Beam line (deflected slightly if settlement > 0)
 const setPx=res.deltaMm*0.55;
 svg.append(svgEl('path',{d:`M${sx(0)},${yBeam} L${sx(res.L)},${yBeam+setPx} L${sx(totalL)},${yBeam}`,fill:'none',stroke:'#0f172a','stroke-width':4,'stroke-linecap':'round'}));
 // Supports A, B, C
 for(const [px,py,lbl,rVal] of [[sx(0),yBeam,'A',res.RA],[sx(res.L),yBeam+setPx,'B',res.RB],[sx(totalL),yBeam,'C',res.RC]]){
  svg.append(svgEl('polygon',{points:`${px},${py+2} ${px-8},${py+16} ${px+8},${py+16}`,fill:'#e2e8f0',stroke:'#334155','stroke-width':1.5}));
  svg.append(svgEl('text',{x:px,y:py+30,'text-anchor':'middle',fill:rVal<0?'#dc2626':'#334155','font-size':10.5,'font-weight':700},`${lbl}: ${rVal.toFixed(1)} kN`));
 }

 // 2. Shear Force Diagram V(x) (y=190)
 const yV=192,vHalf=42;
 const maxV=Math.max(10,...res.stations.map(s=>Math.abs(s.V)));
 svg.append(svgEl('text',{x:x0-8,y:yV-26,'text-anchor':'end',fill:'#0369a1','font-size':11,'font-weight':700},'剪力 V'));
 svg.append(svgEl('line',{x1:x0,y1:yV,x2:x0+pw,y2:yV,stroke:'#64748b','stroke-width':1.2}));
 const vPts=res.stations.map(s=>`${sx(s.x).toFixed(1)},${(yV-(s.V/maxV)*vHalf).toFixed(1)}`).join(' ');
 svg.append(svgEl('polygon',{points:`${x0},${yV} ${vPts} ${x0+pw},${yV}`,fill:'#0284c7','fill-opacity':.16,stroke:'#0284c7','stroke-width':2}));

 // 3. Bending Moment Diagram M(x) (y=316, positive sagging downward or upward? Standard engineering: positive sagging plotted downward? Use clear labeled upward = + sagging / downward = - hogging OR standard tension side. Let's label explicitly: 上方為負彎矩（頂部受拉），下方為正彎矩（底部受拉） — Taiwan structural engineering convention!)
 const yM=312,mHalf=58;
 const maxM=Math.max(10,...res.stations.map(s=>Math.abs(s.M)));
 svg.append(svgEl('text',{x:x0-8,y:yM-32,'text-anchor':'end',fill:'#dc2626','font-size':10.5,'font-weight':700},'負彎矩(-)'));
 svg.append(svgEl('text',{x:x0-8,y:yM+38,'text-anchor':'end',fill:'#0284c7','font-size':10.5,'font-weight':700},'正彎矩(+)'));
 svg.append(svgEl('line',{x1:x0,y1:yM,x2:x0+pw,y2:yM,stroke:'#334155','stroke-width':1.4}));
 svg.append(svgEl('line',{x1:sx(res.L),y1:yBeam+16,x2:sx(res.L),y2:yM+mHalf+8,stroke:'#cbd5e1','stroke-dasharray':'4 4'}));

 // Positive (tension bottom = plotted downward) & Negative (tension top = plotted upward)
 const mY=mVal=>yM+(mVal/maxM)*mHalf;
 const mPts=res.stations.map(s=>`${sx(s.x).toFixed(1)},${mY(s.M).toFixed(1)}`).join(' ');
 const fillCol=res.reversed?'#dc2626':'#0284c7';
 svg.append(svgEl('polygon',{points:`${x0},${yM} ${mPts} ${x0+pw},${yM}`,fill:fillCol,'fill-opacity':.16,stroke:fillCol,'stroke-width':2.5}));

 // Label MB at center support
 const yMb=mY(res.Mb);
 svg.append(svgEl('circle',{cx:sx(res.L),cy:yMb,r:5,fill:res.Mb<0?'#dc2626':'#059669',stroke:'#fff','stroke-width':1.8}));
 svg.append(svgEl('text',{x:sx(res.L)+8,y:yMb+(res.Mb<0?-6:16),fill:res.Mb<0?'#b91c1c':'#047857','font-size':11.5,'font-weight':750},`MB = ${res.Mb>=0?'+':''}${res.Mb.toFixed(1)} kN·m`));
 svg.append(svgEl('text',{x:x0+pw/2,y:H-8,'text-anchor':'middle',fill:'#475569','font-size':11},'彎矩圖依結構實務繪於受拉側（上方：頂部受拉負彎矩；下方：底部受拉正彎矩）'));
 return svg;
}

function drawSdfResonanceSvg(res){
 const W=740,H=380;
 const svg=createSvg(W,H,'單自由度動力放大 Rd 與基礎隔震傳遞率 TR 曲線');
 const x0=68,y0=34,pw=632,ph=292;
 const maxR=3.5,maxY=6.0;
 const sx=rv=>x0+(rv/maxR)*pw;
 const sy=val=>y0+ph-(Math.min(maxY,val)/maxY)*ph;

 // Zone shading: Stiffness (0-0.7), Resonance (0.7-sqrt2), Isolation (>sqrt2)
 const xStiff=sx(0.7),xIso=sx(Math.SQRT2);
 svg.append(svgEl('rect',{x:x0,y:y0,width:xStiff-x0,height:ph,fill:'#f1f5f9','fill-opacity':.7}));
 svg.append(svgEl('rect',{x:xStiff,y:y0,width:xIso-xStiff,height:ph,fill:'#fee2e2','fill-opacity':.35}));
 svg.append(svgEl('rect',{x:xIso,y:y0,width:x0+pw-xIso,height:ph,fill:'#d1fae5','fill-opacity':.38}));

 for(let rTick=0;rTick<=3.5;rTick+=0.5){
  const gx=sx(rTick);
  svg.append(svgEl('line',{x1:gx,y1:y0,x2:gx,y2:y0+ph,stroke:'#e2e8f0'}));
  svg.append(svgEl('text',{x:gx,y:y0+ph+16,'text-anchor':'middle',fill:'#64748b','font-size':11},rTick.toFixed(1)));
 }
 for(let yTick=0;yTick<=6;yTick+=1){
  const gy=sy(yTick);
  svg.append(svgEl('line',{x1:x0,y1:gy,x2:x0+pw,y2:gy,stroke:yTick===1?'#94a3b8':'#e2e8f0','stroke-width':yTick===1?1.4:1}));
  svg.append(svgEl('text',{x:x0-8,y:gy+4,'text-anchor':'end',fill:'#64748b','font-size':11},String(yTick)));
 }
 svg.append(svgEl('line',{x1:x0,y1:y0,x2:x0,y2:y0+ph,stroke:'#334155','stroke-width':1.6}));
 svg.append(svgEl('line',{x1:x0,y1:y0+ph,x2:x0+pw,y2:y0+ph,stroke:'#334155','stroke-width':1.6}));
 svg.append(svgEl('text',{x:x0+pw/2,y:H-8,'text-anchor':'middle',fill:'#0f172a','font-size':12,'font-weight':700},'頻率比 r = ω / ωn'));
 svg.append(svgEl('text',{x:20,y:y0+ph/2,'text-anchor':'middle',fill:'#0f172a','font-size':12,'font-weight':700,transform:`rotate(-90 20 ${y0+ph/2})`},'放大倍率 Rd / 傳遞率 TR'));

 // Reference vertical lines at r=1 and r=sqrt(2)
 svg.append(svgEl('line',{x1:sx(1),y1:y0,x2:sx(1),y2:y0+ph,stroke:'#dc2626','stroke-width':1.3,'stroke-dasharray':'4 4'}));
 svg.append(svgEl('text',{x:sx(1)+4,y:y0+15,fill:'#b91c1c','font-size':10.5,'font-weight':700},'r = 1 共振'));
 svg.append(svgEl('line',{x1:xIso,y1:y0,x2:xIso,y2:y0+ph,stroke:'#059669','stroke-width':1.5,'stroke-dasharray':'5 3'}));
 svg.append(svgEl('text',{x:xIso+5,y:y0+15,fill:'#065f46','font-size':10.5,'font-weight':700},'r = √2 (1.414) 隔震門檻'));

 // Curves: Rd (cyan solid), TR (emerald solid)
 const dRd=res.curve.map((pt,i)=>`${i?'L':'M'}${sx(pt.r).toFixed(1)},${sy(pt.Rd).toFixed(1)}`).join(' ');
 const dTr=res.curve.map((pt,i)=>`${i?'L':'M'}${sx(pt.r).toFixed(1)},${sy(pt.TR).toFixed(1)}`).join(' ');
 svg.append(svgEl('path',{d:dRd,fill:'none',stroke:'#0284c7','stroke-width':2.6,'stroke-dasharray':'6 3'}));
 svg.append(svgEl('path',{d:dTr,fill:'none',stroke:'#0d9488','stroke-width':3.2}));

 // Invariant crossover dot (sqrt(2), 1)
 svg.append(svgEl('circle',{cx:xIso,cy:sy(1),r:5,fill:'#059669',stroke:'#fff','stroke-width':1.6}));
 svg.append(svgEl('text',{x:xIso+8,y:sy(1)-8,fill:'#065f46','font-size':10.5,'font-weight':700},'所有阻尼不動點 (√2, 1)'));

 // Current operating points
 const ox=sx(res.r),yRd=sy(res.current.Rd),yTr=sy(res.current.TR);
 svg.append(svgEl('line',{x1:ox,y1:y0+ph,x2:ox,y2:Math.min(yRd,yTr),stroke:'#0f172a','stroke-width':1.2,'stroke-dasharray':'3 3'}));
 svg.append(svgEl('circle',{cx:ox,cy:yRd,r:5,fill:'#0284c7',stroke:'#fff','stroke-width':1.8}));
 svg.append(svgEl('circle',{cx:ox,cy:yTr,r:6,fill:'#0d9488',stroke:'#fff','stroke-width':2}));

 // Legend
 svg.append(svgEl('rect',{x:x0+pw-196,y:y0+28,width:188,height:48,rx:7,fill:'#f8fafc',stroke:'#cbd5e1'}));
 svg.append(svgEl('line',{x1:x0+pw-184,y1:y0+44,x2:x0+pw-158,y2:y0+44,stroke:'#0284c7','stroke-width':2.6,'stroke-dasharray':'5 3'}));
 svg.append(svgEl('text',{x:x0+pw-152,y:y0+48,fill:'#0f172a','font-size':11,'font-weight':700},`動力放大 Rd = ${res.current.Rd.toFixed(2)}`));
 svg.append(svgEl('line',{x1:x0+pw-184,y1:y0+64,x2:x0+pw-158,y2:y0+64,stroke:'#0d9488','stroke-width':3.2}));
 svg.append(svgEl('text',{x:x0+pw-152,y:y0+68,fill:'#0f172a','font-size':11,'font-weight':700},`基礎傳遞 TR = ${res.current.TR.toFixed(2)}`));
 return svg;
}

function drawRankineWallSvg(res){
 const W=740,H=390;
 const svg=createSvg(W,H,'朗肯擋土牆主動土壓力與靜水壓力分布圖');
 const yTop=48,wallH=270,yBot=yTop+wallH;
 const sy=z=>yTop+(z/res.H)*wallH;

 // Left half: Retaining wall & soil backfill cross-section
 const wx=150;
 // Backfill soil
 svg.append(svgEl('rect',{x:wx+18,y:yTop,width:170,height:wallH,fill:'#fef3c7','fill-opacity':.45}));
 // Groundwater saturated zone
 if(res.zw<res.H){
  const yw=sy(res.zw);
  svg.append(svgEl('rect',{x:wx+18,y:yw,width:170,height:yBot-yw,fill:'#bae6fd','fill-opacity':.45}));
  svg.append(svgEl('line',{x1:wx+18,y1:yw,x2:wx+188,y2:yw,stroke:'#0284c7','stroke-width':2.2,'stroke-dasharray':'6 3'}));
  svg.append(svgEl('text',{x:wx+182,y:res.zw<=0.6?yw+15:yw-6,'text-anchor':'end',fill:'#0369a1','font-size':11,'font-weight':750},`▼ 地下水位 zw=${res.zw.toFixed(1)}m`));
 }
 // Tension crack zone
 if(res.zc>0.05){
  const yz=sy(res.zc);
  svg.append(svgEl('rect',{x:wx+18,y:yTop,width:28,height:yz-yTop,fill:'#fecaca','fill-opacity':.6,stroke:'#dc2626','stroke-dasharray':'3 2'}));
  svg.append(svgEl('text',{x:wx+52,y:(yTop+yz)/2+4,fill:'#b91c1c','font-size':10.5,'font-weight':700},`張力裂縫 zc=${res.zc.toFixed(2)}m`));
 }
 // Surcharge arrows
 if(res.q>0){
  svg.append(svgEl('line',{x1:wx+20,y1:yTop-20,x2:wx+186,y2:yTop-20,stroke:'#d97706','stroke-width':2}));
  for(let ax=wx+34;ax<=wx+176;ax+=28){
   svg.append(svgEl('line',{x1:ax,y1:yTop-20,x2:ax,y2:yTop-4,stroke:'#d97706','stroke-width':1.5}));
  }
  svg.append(svgEl('text',{x:wx+103,y:yTop-26,'text-anchor':'middle',fill:'#b45309','font-size':11,'font-weight':700},`地表超載 q = ${res.q.toFixed(1)} tf/m²`));
 }
 // Wall body
 svg.append(svgEl('polygon',{points:`${wx},${yTop} ${wx+18},${yTop} ${wx+18},${yBot} ${wx-18},${yBot} ${wx-18},${yBot+18} ${wx+46},${yBot+18} ${wx+46},${yBot} ${wx+18},${yBot}`,fill:'#cbd5e1',stroke:'#334155','stroke-width':1.8}));
 svg.append(svgEl('text',{x:wx-26,y:(yTop+yBot)/2,'text-anchor':'end',fill:'#334155','font-size':11.5,'font-weight':700},`H = ${res.H.toFixed(1)} m`));

 // Resultant thrust arrow on wall
 const yAct=yBot-(res.yBar/res.H)*wallH;
 svg.append(svgEl('line',{x1:wx+86,y1:yAct,x2:wx+24,y2:yAct,stroke:'#dc2626','stroke-width':3.2}));
 svg.append(svgEl('polygon',{points:`${wx+20},${yAct} ${wx+32},${yAct-6} ${wx+32},${yAct+6}`,fill:'#dc2626'}));
 svg.append(svgEl('text',{x:wx+90,y:yAct+4,fill:'#b91c1c','font-size':11.5,'font-weight':750},`P總=${res.Ptotal.toFixed(1)} tf/m`));
 svg.append(svgEl('text',{x:wx+90,y:yAct+19,fill:'#475569','font-size':10.5},`作用高 ȳ = ${res.yBar.toFixed(2)} m`));

 // Right half: Stacked Pressure Distribution (Effective Earth Pressure + Hydrostatic Water Pressure)
 const px0=405,pw=290;
 const maxStress=Math.max(4,Math.ceil(Math.max(...res.profile.map(pt=>pt.total))*1.15));
 const sp=val=>px0+(val/maxStress)*pw;
 svg.append(svgEl('text',{x:px0+pw/2,y:24,'text-anchor':'middle',fill:'#0f172a','font-size':12,'font-weight':700},'側向壓力分布：有效土壓 σ′a（琥珀）＋ 靜水壓 u（青藍）'));
 svg.append(svgEl('line',{x1:px0,y1:yTop,x2:px0,y2:yBot,stroke:'#334155','stroke-width':1.6}));
 svg.append(svgEl('line',{x1:px0,y1:yBot,x2:px0+pw,y2:yBot,stroke:'#334155','stroke-width':1.6}));

 // Earth pressure polygon
 const paPoly=[`${px0},${yTop}`,...res.profile.map(pt=>`${sp(pt.pa).toFixed(1)},${sy(pt.z).toFixed(1)}`),`${px0},${yBot}`].join(' ');
 svg.append(svgEl('polygon',{points:paPoly,fill:'#f59e0b','fill-opacity':.34,stroke:'#d97706','stroke-width':2}));

 // Water pressure stacked polygon
 const uPoly=[
  ...res.profile.map(pt=>`${sp(pt.pa).toFixed(1)},${sy(pt.z).toFixed(1)}`),
  ...[...res.profile].reverse().map(pt=>`${sp(pt.total).toFixed(1)},${sy(pt.z).toFixed(1)}`)
 ].join(' ');
 svg.append(svgEl('polygon',{points:uPoly,fill:'#0ea5e9','fill-opacity':.34,stroke:'#0284c7','stroke-width':2}));

 // Bottom stress tick labels
 const lastPt=res.profile.at(-1);
 svg.append(svgEl('text',{x:sp(lastPt.pa),y:yBot+16,'text-anchor':'middle',fill:'#b45309','font-size':10.5,'font-weight':700},`σ′a=${lastPt.pa.toFixed(1)}`));
 if(lastPt.u>0.05){
  svg.append(svgEl('text',{x:sp(lastPt.total),y:yBot+30,'text-anchor':'middle',fill:'#0369a1','font-size':10.5,'font-weight':700},`總壓=${lastPt.total.toFixed(1)} tf/m²`));
 }
 svg.append(svgEl('text',{x:px0+pw/2,y:H-8,'text-anchor':'middle',fill:'#475569','font-size':11},`Ka = ${res.Ka.toFixed(3)} · Kp = ${res.Kp.toFixed(2)} · 傾倒彎矩 Mo = ${res.Mtotal.toFixed(1)} tf·m/m`));
 return svg;
}

// --- Evaluation Dispatch & KPI Readouts ---

function evaluateModule(modId,vals){
 if(modId==='rc-pm'){
  const r=computeRcPm(vals);
  return {
   svg:drawRcPmSvg(r),
   zone:r.current.capped?'danger':r.current.zone==='compression'?'danger':r.current.zone==='transition'?'warn':'safe',
   zoneLabel:r.current.capped?'觸及軸壓上限 φPn,max':r.current.zoneLabel,
   note:r.modeNote,
   kpis:[
    {label:'設計軸力 φPn',val:fmt(r.current.phiPn,1)+' tf'},
    {label:'設計彎矩 φMn',val:fmt(r.current.phiMn,1)+' tf·m'},
    {label:'最外拉筋應變 εt',val:r.current.epsT.toFixed(5)},
    {label:'強度折減係數 φ',val:r.current.phi.toFixed(3)},
    {label:'112 新版 Ec',val:Math.round(r.ec112).toLocaleString('en-US')+' kgf/cm²'},
    {label:'偏心距 e = Mn/Pn',val:Number.isFinite(r.eCm)?r.eCm.toFixed(1)+' cm':'純彎矩'}
   ]
  };
 }
 if(modId==='rc-slender'){
  const r=computeRcSlender(vals);
  return {
   svg:drawRcSlenderSvg(r),
   zone:r.zone==='short'?'safe':r.zone==='critical'?'danger':'warn',
   zoneLabel:r.zoneLabel,
   note:r.modeNote,
   kpis:[
    {label:'彎矩放大係數 δns',val:fmt(r.deltaActive,3)},
    {label:'細長比 klu/r',val:`${r.slenderness.toFixed(1)} (門檻 ${r.limit.toFixed(1)})`},
    {label:'臨界挫屈載重 Pc',val:r.active.Pc.toFixed(1)+' tf'},
    {label:'穩定上限 0.75 Pc',val:r.active.pCap.toFixed(1)+' tf'},
    {label:'112 vs 100 δns',val:`${fmt(r.delta112,2)} vs ${fmt(r.delta100,2)}`},
    {label:'等值均佈係數 Cm',val:r.Cm.toFixed(2)}
   ]
  };
 }
 if(modId==='steel-ltb'){
  const r=computeSteelLtb(vals);
  return {
   svg:drawSteelLtbSvg(r),
   zone:r.current.zone==='plastic'?'safe':r.current.zone==='inelastic'?'warn':'danger',
   zoneLabel:r.current.zoneLabel,
   note:r.modeNote,
   kpis:[
    {label:'設計彎矩 φbMn',val:r.phiMn.toFixed(1)+' tf·m'},
    {label:'標稱彎矩 Mn',val:r.current.Mn.toFixed(1)+' tf·m'},
    {label:'全塑性彎矩 Mp',val:r.Mp.toFixed(1)+' tf·m'},
    {label:'塑性界限 Lp',val:r.Lp.toFixed(0)+' cm'},
    {label:'彈性界限 Lr',val:r.Lr.toFixed(0)+' cm'},
    {label:'Cb 提昇效益',val:`+${(r.current.Mn-r.baseline.Mn).toFixed(1)} tf·m`}
   ]
  };
 }
 if(modId==='sa-beam'){
  const r=computeContinuousBeam(vals);
  return {
   svg:drawContinuousBeamSvg(r),
   zone:r.reversed?'danger':r.uplift?'warn':'safe',
   zoneLabel:r.zoneLabel,
   note:r.modeNote,
   kpis:[
    {label:'中支承彎矩 MB',val:`${r.Mb>=0?'+':''}${r.Mb.toFixed(1)} kN·m`},
    {label:'左跨最大正彎矩',val:`+${r.M1Max.toFixed(1)} kN·m`},
    {label:'右跨最大正彎矩',val:`+${r.M2Max.toFixed(1)} kN·m`},
    {label:'A 支承反力 RA',val:r.RA.toFixed(1)+' kN'},
    {label:'B 支承反力 RB',val:r.RB.toFixed(1)+' kN'},
    {label:'C 支承反力 RC',val:r.RC.toFixed(1)+' kN'}
   ]
  };
 }
 if(modId==='dyn-resonance'){
  const r=computeSdfResonance(vals);
  return {
   svg:drawSdfResonanceSvg(r),
   zone:r.zone==='isolation'?'safe':r.zone==='resonance'?'danger':'info',
   zoneLabel:r.zoneLabel,
   note:r.modeNote,
   kpis:[
    {label:'動力放大係數 Rd',val:r.current.Rd.toFixed(2)+' 倍'},
    {label:'基礎傳遞率 TR',val:r.current.TR.toFixed(2)+' 倍'},
    {label:'共振尖峰 1/(2ζ)',val:r.peakRd.toFixed(1)+' 倍'},
    {label:'位相角 φ',val:r.current.phaseDeg.toFixed(1)+'°'},
    {label:'隔震門檻 √2',val:'1.414'},
    {label:'隔震效率 (1-TR)',val:r.current.TR<1?`減震 ${((1-r.current.TR)*100).toFixed(0)}%`:'未隔震（放大中）'}
   ]
  };
 }
 const r=computeRankineWall(vals);
 return {
  svg:drawRankineWallSvg(r),
  zone:r.zone==='water-critical'?'danger':r.zone==='tension-crack'?'warn':'safe',
  zoneLabel:r.zoneLabel,
  note:r.modeNote,
  kpis:[
   {label:'總側向推力 P總',val:r.Ptotal.toFixed(1)+' tf/m'},
   {label:'有效土壓推力 Pa',val:r.Pa.toFixed(1)+' tf/m'},
   {label:'靜水壓推力 Pw',val:r.Pw.toFixed(1)+' tf/m'},
   {label:'傾倒彎矩 Mo',val:r.Mtotal.toFixed(1)+' tf·m/m'},
   {label:'合力作用高 ȳ',val:r.yBar.toFixed(2)+' m'},
   {label:'水位增幅 vs 無水',val:`+${r.waterIncreasePct.toFixed(0)}%`}
  ]
 };
}

export function mountMechanicsLab(root,{topicId,onNavigate}){
 const defaultMod=LAB_MODULES.find(m=>m.topic===topicId)??LAB_MODULES[0];
 let activeId=defaultMod.id;
 const stateByMod=Object.fromEntries(LAB_MODULES.map(m=>[m.id,{...m.defaults}]));

 const banner=el('header',undefined,'view-banner');
 banner.append(
  el('p','核心力學敏感度與規範門檻沙盒','eyebrow'),
  el('h1','結構力學互動參數實驗室'),
  el('p','即時拖曳斷面、載重、阻尼或地下水位參數，親眼觀察控制模式跨過規範門檻的瞬間變化，建立考場與實務直覺。')
 );

 const tabStrip=el('div',undefined,'lab-tabs');
 tabStrip.setAttribute('role','tablist');
 tabStrip.setAttribute('aria-label','選擇力學實驗模型');
 const tabBtns=new Map();
 for(const mod of LAB_MODULES){
  const btn=el('button',undefined,'lab-tab-btn');
  btn.setAttribute('role','tab');
  btn.append(el('span',mod.subjectLabel,'lab-tab-sub'),el('strong',mod.title.split('：')[0]));
  btn.onclick=()=>{activeId=mod.id;renderActive();};
  tabStrip.append(btn);
  tabBtns.set(mod.id,btn);
 }

 const stage=el('div',undefined,'lab-workbench');
 root.replaceChildren(banner,tabStrip,stage);

 function renderActive(){
  const mod=LAB_MODULES.find(m=>m.id===activeId);
  const vals=stateByMod[mod.id];
  for(const [id,btn] of tabBtns){
   btn.setAttribute('aria-selected',String(id===activeId));
   btn.classList.toggle('is-active',id===activeId);
  }

  const headCard=el('div',undefined,'lab-mod-header paper');
  const titleBox=el('div');
  titleBox.append(el('p',mod.subjectLabel+' · 互動實驗模型','eyebrow'),el('h2',mod.title),el('p',mod.subtitle,'muted'));
  const navGroup=el('div',undefined,'lab-mod-links');
  const jumpLesson=el('button',`演練對應課次 D${String(mod.relatedDay).padStart(2,'0')} →`,'secondary');
  jumpLesson.onclick=()=>onNavigate?.({topic:mod.topic,view:'practice',day:mod.relatedDay});
  const jumpFormula=el('button','開啟本科公式庫 →','secondary');
  jumpFormula.onclick=()=>onNavigate?.({topic:mod.topic,view:'formulas'});
  navGroup.append(jumpLesson,jumpFormula);
  headCard.append(titleBox,navGroup);

  const presetsRow=el('div',undefined,'lab-presets');
  presetsRow.append(el('span','考場情境快切：','lab-presets-label'));
  for(const preset of mod.presets){
   const pb=el('button',preset.label,'secondary lab-preset-btn');
   pb.onclick=()=>{
    Object.assign(vals,preset.values);
    renderActive();
   };
   presetsRow.append(pb);
  }
  const resetBtn=el('button','↺ 重設預設值','secondary lab-preset-btn');
  resetBtn.onclick=()=>{
   Object.assign(vals,mod.defaults);
   renderActive();
  };
  presetsRow.append(resetBtn);

  const grid=el('div',undefined,'lab-grid');
  const ctrlPane=el('section',undefined,'lab-controls paper');
  ctrlPane.append(el('p','參數調整滑桿','eyebrow'));

  const sliderRefs=new Map();

  if(mod.sectionChoices){
   const secLbl=el('label','標準 H 型鋼斷面');
   const secSel=el('select');
   for(const ch of mod.sectionChoices)secSel.add(new Option(ch.label,ch.value));
   secSel.value=vals.section;
   secSel.onchange=()=>{vals.section=secSel.value;updateOutput();};
   secLbl.append(secSel);
   ctrlPane.append(secLbl);
  }

  for(const c of mod.controls){
   const wrap=el('div',undefined,'lab-slider-item'+(c.highlight?' is-highlight':''));
   const row=el('div',undefined,'lab-slider-head');
   const lbl=el('label',c.label);
   lbl.htmlFor='lab-slider-'+c.id;
   const valOut=el('output',`${vals[c.id]} ${c.unit}`,'lab-slider-val');
   row.append(lbl,valOut);
   const inp=el('input');
   inp.id='lab-slider-'+c.id;
   inp.type='range';
   inp.min=String(c.min);
   inp.max=String(c.max);
   inp.step=String(c.step);
   inp.value=String(vals[c.id]);
   inp.oninput=()=>{
    vals[c.id]=Number(inp.value);
    syncDynamicRanges();
    updateOutput();
   };
   wrap.append(row,inp);
   ctrlPane.append(wrap);
   sliderRefs.set(c.id,{inp,valOut,cfg:c});
  }

  const visPane=el('section',undefined,'lab-visual paper');
  const modeBanner=el('div',undefined,'lab-mode-banner');
  const modePill=el('strong',undefined,'lab-mode-pill');
  const modeText=el('p',undefined,'lab-mode-text');
  modeBanner.append(modePill,modeText);
  const svgSlot=el('div',undefined,'lab-svg-slot');
  const kpiGrid=el('div',undefined,'lab-kpi-grid');
  visPane.append(modeBanner,svgSlot,kpiGrid);

  grid.append(ctrlPane,visPane);
  stage.replaceChildren(headCard,presetsRow,grid);

  function syncDynamicRanges(){
   if(mod.id==='soil-rankine'){
    const zwRef=sliderRefs.get('zw');
    if(zwRef){
     zwRef.inp.max=String(vals.H);
     if(vals.zw>vals.H){vals.zw=vals.H;zwRef.inp.value=String(vals.zw);}
    }
   }
   if(mod.id==='rc-pm'){
    const cRef=sliderRefs.get('c');
    if(cRef){
     const maxC=Math.round(vals.h*1.4);
     cRef.inp.max=String(maxC);
     if(vals.c>maxC){vals.c=maxC;cRef.inp.value=String(vals.c);}
    }
   }
   if(mod.id==='rc-slender'){
    const puRef=sliderRefs.get('Pu');
    if(puRef){
     const probe=computeRcSlender(vals);
     const maxPu=Math.max(40,Math.floor((probe.active.pCap*0.92)/5)*5);
     puRef.inp.max=String(maxPu);
     if(vals.Pu>maxPu){vals.Pu=maxPu;puRef.inp.value=String(vals.Pu);}
    }
   }
  }

  function formatSliderValue(c,v){
   if(c.id==='spiral')return v>=1?'螺箍筋 (φ=0.75)':'橫箍筋 (φ=0.65)';
   if(c.id==='codeYear')return v===112?'112 新版 (12000√f′c)':'100 舊版 (15000√f′c)';
   return `${v} ${c.unit}`;
  }

  function updateOutput(){
   for(const [id,{valOut,cfg}] of sliderRefs)valOut.textContent=formatSliderValue(cfg,vals[id]);
   const out=evaluateModule(mod.id,vals);
   modeBanner.className='lab-mode-banner is-'+out.zone;
   modePill.textContent='控制模式：'+out.zoneLabel;
   modeText.textContent=out.note;
   svgSlot.replaceChildren(out.svg);
   kpiGrid.replaceChildren(...out.kpis.map(k=>{
    const card=el('div',undefined,'lab-kpi-card');
    card.append(el('span',k.label),el('strong',k.val));
    return card;
   }));
  }

  syncDynamicRanges();
  updateOutput();
 }

 renderActive();
 return {
  selectTopic(nextTopic){
   const m=LAB_MODULES.find(x=>x.topic===nextTopic);
   if(m&&m.id!==activeId){activeId=m.id;renderActive();}
  }
 };
}
