// Reinforced and prestressed concrete: experiments built around past-paper topics.
import {C,board,axes,reader,samples,fix,niceMax,px,set,pathOf,mix} from './stage.js?v=0.73.0';
import {num,clamp,signed,ease,bisect,title,right,table} from './parts.js?v=0.73.0';
import {beta1Code,rcPhi112} from '../mechanics-models.js?v=0.73.0';

const ES=2.04e6,range=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));

// Simply supported prestressed beam, 40 x 80 cm: midspan stresses at transfer and in service.
// Compression is positive, forces in tf, stresses in kgf/cm2.
export function computePrestressRange(p={}){
 const P=num(p.P,150),e=num(p.e,24),w=num(p.w,1.5),L=num(p.L,12),eta=1-num(p.loss,20)/100,b=40,h=80,fc=350,fci=280;
 const A=b*h,S=b*h*h/6,w0=b*h/1e4*2.4,M0=w0*L*L/8,MT=(w0+w)*L*L/8,s0=M0*1e5/S,sT=MT*1e5/S,ci=.6*fci,ti=.8*Math.sqrt(fci),cs=.6*fc,ts=2*Math.sqrt(fc);
 const at=(N,m)=>({top:1000*N*(1/A-e/S)+m,bottom:1000*N*(1/A+e/S)-m}),initial=at(P,s0),service=at(eta*P,sT);
 // Bounds on 1000/P at eccentricity x. The first three are lower bounds, the last is an upper bound.
 const lines=x=>({it:1e6*(x/S-1/A)/(ti+s0),ib:1e6*(1/A+x/S)/(ci+s0),st:1e6*eta*(1/A-x/S)/(cs-sT),sb:1e6*eta*(1/A+x/S)/(sT-ts)});
 const bounds=x=>{const l=lines(x);return {low:Math.max(l.it,l.ib,cs>sT?l.st:-Infinity),high:sT>ts?l.sb:Infinity};},b0=bounds(e),Pmin=1000/b0.high,Pmax=1000/b0.low;
 const checks=[['it','傳遞時頂面拉應力',-initial.top,ti],['ib','傳遞時底面壓應力',initial.bottom,ci],['st','使用時頂面壓應力',service.top,cs],['sb','使用時底面拉應力',-service.bottom,ts]];
 const worst=checks.reduce((m,c)=>c[2]/c[3]>m[2]/m[3]?c:m),bad=checks.filter(c=>c[2]>c[3]+1e-6),zone=bad.length>1?'both':bad.length?bad[0][0]:'ok';
 return {P,e,w,L,eta,b,h,A,S,fc,fci,w0,M0,MT,s0,sT,ci,ti,cs,ts,initial,service,lines,bounds,Pmin,Pmax,checks,worst,zone,kern:h/6,
  zoneLabel:{ok:'四項容許應力都符合',it:'傳遞時頂面拉應力過大',ib:'傳遞時底面壓應力過大',st:'使用時頂面壓應力過大',sb:'使用時底面拉應力過大',both:'兩項以上容許應力不符'}[zone],
  modeNote:zone==='ok'?`e＝${fix(e,0)} cm 時，初始預力的可行範圍是 ${fix(Pmin)}～${fix(Pmax)} tf。剛施預力時載重最小，怕反拱面開裂；使用時載重最大，怕底面開裂。`
   :Pmin>Pmax?`e＝${fix(e,0)} cm 時沒有可行的預力量。${worst[1]} ${fix(worst[2])} kgf/cm²，超過容許值 ${fix(worst[3])}。加大偏心距或斷面才有解。`
   :`${worst[1]} ${fix(worst[2])} kgf/cm²，超過容許值 ${fix(worst[3])}。這個偏心距下，P 要在 ${fix(Pmin)}～${fix(Pmax)} tf 之間。`};
}
const prestress={
 compute:computePrestressRange,
 tone:r=>r.zone==='ok'?'safe':'danger',
 kpis:r=>[['傳遞時頂面',signed(r.initial.top),'kgf/cm²'],['傳遞時底面',signed(r.initial.bottom),'kgf/cm²'],['使用時頂面',signed(r.service.top),'kgf/cm²'],['使用時底面',signed(r.service.bottom),'kgf/cm²'],['可行 P 下限',fix(r.Pmin),'tf'],['可行 P 上限',fix(r.Pmax),'tf']],
 draw(r){
  const k=board('預力梁的拱起與跨中應力分布'),x0=50,x1=430,y=84,H=34,X=u=>x0+(x1-x0)*u,shape=u=>4*u*(1-u);
  title(k,'跨中斷面應力（壓為正）');const stage=right(k,'');
  k.pin(x0,y+H/2+15);k.pin(x1,y+H/2+15,{roller:true});
  const body=k.path('M0 0',{fill:C.body,stroke:C.edge}),tendon=k.glow('M0 0',C.amber,3),axis=k.path('M0 0',{stroke:C.faint,dash:'5 5',width:1.2}),loads=samples(9,()=>k.arrow(C.red,2.4));
  const top=176,D=112,mid=[132,360],big=Math.max(...[r.initial,r.service].flatMap(s=>[Math.abs(s.top),Math.abs(s.bottom)]),r.ci*.6),s=78/big;
  [['傳遞時（自重）',r.initial,-r.ti,r.ci],['使用時（全部載重）',r.service,-r.ts,r.cs]].forEach(([name,v,lo,hi],i)=>{
   const x=mid[i]-26;k.text(x+26,top-14,name,{at:'middle',size:13.5,fill:C.soft});k.line(x,top,x,top+D,C.edge,2);
   const zero=v.top*v.bottom<0?top+D*v.top/(v.top-v.bottom):null,part=(a,ya,c,yc)=>k.path(pathOf([[x,ya],[x+s*a,ya],[x+s*c,yc],[x,yc]])+'Z',{fill:(a+c)>0?C.blue:C.red,stroke:(a+c)>0?C.blue:C.red,opacity:.62});
   if(zero===null)part(v.top,top,v.bottom,top+D);else{part(v.top,top,0,zero);part(0,zero,v.bottom,top+D);}
   for(const [val,yy] of [[v.top,top],[v.bottom,top+D]]){const bad=val>hi+1e-6||val<lo-1e-6;k.text(x+Math.max(0,s*val)+8,yy+(yy===top?13:-4),signed(val)+(bad?' ✕':''),{size:14.5,weight:700});}
  });
  k.text(16,top+13,'頂',{size:13.5,fill:C.soft});k.text(16,top+D-3,'底',{size:13.5,fill:C.soft});k.text(240,322,'藍：壓應力　紅：拉應力　✕：超過容許值',{at:'middle',size:13,fill:C.soft});
  const p=board('可行的預力量與偏心距'),emax=32,ymax=16,g=axes(p,{x:[0,emax,'偏心距 e（cm）'],y:[0,ymax,'1000／初始預力 P（1/tf）'],ny:4}),pts=samples(64,u=>{const x=u*emax,b=r.bounds(x);return [x,b.low,b.high];}),ok=pts.filter(q=>q[2]>q[1]);
  if(ok.length>1)g.area([...ok.map(q=>[q[0],Math.min(q[2],40)]),...ok.map(q=>[q[0],q[1]]).reverse()],C.teal,.3);
  const get=n=>samples(32,u=>({x:u*emax,v:r.lines(u*emax)[n]})),set4={it:C.blue,ib:C.amber,sb:C.red};for(const n in set4)g.curve(get(n),set4[n],2.2);if(r.cs>r.sT)g.curve(get('st'),C.faint,1.8,'6 5');
  const dot=p.dot(g.X(r.e),clamp(g.Y(1000/r.P),g.y0,g.y0+g.h),r.zone==='ok'?C.teal:C.red,6);p.text(g.X(r.e)+(r.e>22?-14:14),clamp(g.Y(1000/r.P)-10,g.y0+18,g.y0+g.h-8),`P ${fix(r.P,0)} tf`,{at:r.e>22?'end':'start',weight:700});
  return {scene:k.svg,chart:p.svg,legend:[[C.teal,'可行範圍'],[C.blue,'傳遞頂拉'],[C.amber,'傳遞底壓'],[C.red,'使用底拉'],[C.faint,'使用頂壓','dash']],probe:reader(p,g,[{name:'P 上限線',color:C.amber,points:samples(64,u=>({x:u*emax,v:Math.max(0,r.bounds(u*emax).low)})),unit:'',d:2},{name:'P 下限線',color:C.red,points:get('sb'),unit:'',d:2}],'e','cm',1),tick(t){
   // The parabolic tendon bends the beam exactly like an upward uniform load.
   const u=(1-Math.cos(t*.9))/2,net=mix(r.M0,r.MT,u)*1e5-1000*mix(1,r.eta,u)*r.P*r.e,bow=clamp(net/4e6,-1,1)*15,yy=v=>y+bow*shape(v),edge=o=>samples(24,v=>[X(v),yy(v)+o]);
   body.setAttribute('d',pathOf([...edge(-H/2),...edge(H/2).reverse()])+'Z');axis.setAttribute('d',pathOf(edge(0)));tendon.d(samples(24,v=>[X(v),yy(v)+r.e/r.h*H*shape(v)]));
   loads.forEach((a,i)=>{const xx=X((i+.5)/10),end=yy((i+.5)/10)-H/2-2;a.to(xx,end-22*u,xx,end);});stage.textContent=u<.5?'傳遞時':'使用時';dot.pulse(t);
  }};
 }
};

// T beam in positive bending: when does the stress block leave the flange?
export function computeTBeam(p={}){
 const As=num(p.As,50),bf=num(p.bf,100),hf=num(p.hf,12),bw=num(p.bw,35),d=num(p.d,60),fc=num(p.fc,280),fy=4200,b1=beta1Code(fc),ety=fy/ES,f=.85*fc/1000;
 const comp=(c,b)=>{const a=b1*c;return a<=hf?{C:f*b*a,y:a/2}:{C:f*(b*hf+bw*(a-hf)),y:(b*hf*hf/2+bw*(a-hf)*(a+hf)/2)/(b*hf+bw*(a-hf))};};
 function run(as,b=bf){
  const c=bisect(c=>comp(c,b).C-as*Math.min(fy,ES*.003*(d-c)/c)/1000,.2,d*.999),a=b1*c,et=.003*(d-c)/c,fs=Math.min(fy,ES*et),k=comp(c,b),Mn=as*fs/1000*(d-k.y)/100,{phi}=rcPhi112(et,ety,false);
  return {c,a,et,fs,Mn,phi,phiMn:phi*Mn,C:k.C,y:k.y};
 }
 const now=run(As),Asf=f*(bf-bw)*hf/(fy/1000),edge=f*bf*hf/(fy/1000),web=now.a>hf+1e-9,cT=.003*d/(ety+.006),limit=comp(cT,bf).C/(fy/1000),top=Math.ceil(Math.max(limit*1.25,60)/10)*10;
 const minAs=Math.max(.8*Math.sqrt(fc)/fy,14/fy)*bw*d,zone=now.et<ety+.003-1e-9?'over':web?'web':'flange',rect=As*(d-As*(fy/1000)/(2*f*bf))*(fy/1000)/100;
 return {As,bf,hf,bw,d,fc,fy,b1,ety,...now,Asf,edge,limit,minAs,web,zone,rect,flangeC:f*(bf-bw)*Math.min(hf,now.a),webC:f*bw*now.a,top,
  curve:range(70,t=>{const x=2+(top-2)*t;return {x,v:run(x).phiMn};}),plain:range(70,t=>{const x=2+(top-2)*t;return {x,v:run(x,bw).phiMn};}),
  zoneLabel:{over:'未達拉力控制：鋼筋太多',web:'壓力塊跨入腹板：真正的 T 梁',flange:'壓力塊在翼板內：當矩形梁算'}[zone],
  modeNote:zone==='over'?`εt＝${fix(now.et,4)}，小於拉力控制的 ${fix(ety+.003,4)}。φ 降到 ${fix(now.phi,3)}，加鋼筋幾乎不再增加強度，規範也不允許梁這樣設計。`
   :web?`a＝${fix(now.a)} cm，超過翼板厚 ${fix(hf,0)} cm。壓力要分成兩塊：兩側翼板 ${fix(f*(bf-bw)*hf)} tf，腹板 ${fix(f*bw*now.a)} tf，再分別取力臂。`
   :`a＝${fix(now.a)} cm，沒有超過翼板厚 ${fix(hf,0)} cm，直接用寬度 ${fix(bf,0)} cm 的矩形梁公式。鋼筋超過 ${fix(edge)} cm² 才會跨入腹板。`};
}
const tbeam={
 compute:computeTBeam,
 tone:r=>r.zone==='over'?'danger':r.zone==='web'?'warn':'safe',
 kpis:r=>[['φMn',fix(r.phiMn),'tf·m'],['壓力塊深度 a',fix(r.a),'cm'],['中性軸 c',fix(r.c),'cm'],['拉力筋應變 εt',fix(r.et,4),''],['折減係數 φ',fix(r.phi,3),''],['平衡翼板的 Asf',fix(r.Asf),'cm²']],
 draw(r){
  const k=board('T 形斷面的壓力塊、應變與內力'),s=Math.min(180/r.bf,200/(r.d+7)),cx=112,y0=62,h=r.d+7,Y=v=>y0+v*s,bf=r.bf*s,bw=r.bw*s;
  title(k,'斷面、應變、內力');right(k,`As ${fix(r.As)} cm²`);
  k.path([[cx-bf/2,y0],[cx+bf/2,y0],[cx+bf/2,Y(r.hf)],[cx+bw/2,Y(r.hf)],[cx+bw/2,Y(h)],[cx-bw/2,Y(h)],[cx-bw/2,Y(r.hf)],[cx-bf/2,Y(r.hf)],[cx-bf/2,y0]],{fill:C.body,stroke:C.edge,width:2});
  const wing=Math.min(r.a,r.hf);for(const sgn of [-1,1])k.rect(sgn<0?cx-bf/2:cx+bw/2,y0,(bf-bw)/2,wing*s,{fill:C.blue,opacity:.85});k.rect(cx-bw/2,y0,bw,r.a*s,{fill:C.amber,opacity:.85});
  const n=Math.max(2,Math.min(8,Math.round(r.As/8.14)));for(let i=0;i<n;i++)k.circle(cx-bw/2+8+(bw-16)*(n===1?.5:i/(n-1)),Y(r.d),4,{fill:C.red});k.line(cx-bf/2-6,Y(r.c),cx+bf/2+6,Y(r.c),C.teal,1.6,'6 4');
  k.text(cx,Y(h)+22,`bf ${fix(r.bf,0)}　bw ${fix(r.bw,0)} cm`,{at:'middle',size:13.5,fill:C.soft});
  const ex=262,es=52/.012,cap=Math.min(r.et,.011);k.line(ex,y0,ex,Y(r.d),C.edge,1.5);k.path(pathOf([[ex,y0],[ex-.003*es,y0],[ex+cap*es,Y(r.d)],[ex,Y(r.d)]]),{stroke:C.teal,width:2.2});k.text(ex-14,y0-9,'0.003',{at:'middle',size:13});k.text(ex+4,Y(r.d)+22,`εt ${fix(r.et,4)}`,{at:'middle',size:13.5});
  const fx=350,F=v=>16+46*v/(r.As*r.fy/1000),list=[[r.flangeC,wing/2,C.blue,'翼板'],[r.webC,r.a/2,C.amber,'腹板']];k.line(fx,y0,fx,Y(r.d)+6,C.edge,1.5);
  const arrows=list.map(([v,y,color])=>[k.arrow(color,4),v,y]),T=k.arrow(C.red,4.6);
  k.text(fx+12,y0-9,`翼板 ${fix(r.flangeC)}`,{size:13.5});k.text(fx+12,Math.max(Y(r.a)+22,y0+44),`腹板 ${fix(r.webC)}`,{size:13.5});k.text(fx+12,Y(r.d)+22,`T ${fix(r.As*r.fs/1000)} tf`,{size:13.5});
  const p=board('鋼筋量與設計彎矩'),g=axes(p,{x:[0,r.top,'拉力鋼筋 As（cm²）'],y:[0,niceMax(Math.max(...r.curve.map(q=>q.v))*1.05),'設計彎矩 φMn（tf·m）']});
  g.band(0,r.edge,C.teal,'a 在翼板內');g.band(r.edge,r.limit,C.amber,'跨入腹板');g.band(r.limit,r.top,C.red,'鋼筋過多',{top:true});g.curve(r.plain,C.faint,1.9,'6 5');g.curve(r.curve,C.blue);
  const dot=p.dot(g.X(r.As),g.Y(r.phiMn),C.blue,5.5);
  return {scene:k.svg,chart:p.svg,legend:[[C.blue,'T 梁 φMn'],[C.faint,'只有腹板寬的矩形梁','dash']],probe:reader(p,g,[{name:'T 梁',color:C.blue,points:r.curve,unit:'tf·m',d:1},{name:'矩形梁',color:C.soft,points:r.plain,unit:'tf·m',d:1}],'As','cm²',1),tick(t){
   const w=.94+.06*Math.sin(t*3);for(const [a,v,y] of arrows)a.to(fx+F(v)*w+12,Y(y),fx+2,Y(y));T.to(fx+2,Y(r.d),fx+2+F(r.As*r.fs/1000)*w+12,Y(r.d));dot.pulse(t);
  }};
 }
};

// Seismic beam: probable moments at both faces fix the design shear.
export function computeCapacityShear(p={}){
 const ln=num(p.ln,6),top=num(p.top,6),bottom=num(p.bottom,4),wu=num(p.wu,3),legs=num(p.legs,2),b=40,h=70,d=63,cover=7,fc=280,fy=4200,bar=5.07,db=2.54,f=.85*fc/1000,b1=.85,fpr=1.25*fy;
 function probable(As,As2){
  const steel=c=>{const e=.003*(c-cover)/c,fs=clamp(ES*e,-fpr,fpr);return As2*(fs-(b1*c>cover?.85*fc:0))/1000;},T=As*fpr/1000,c=bisect(c=>f*b*b1*c+steel(c)-T,1,d*.95),a=b1*c;
  return {M:(f*b*a*(d-a/2)+steel(c)*(d-cover))/100,c,a,et:.003*(d-c)/c};
 }
 const neg=probable(top*bar,bottom*bar),pos=probable(bottom*bar,top*bar),VE=(neg.M+pos.M)/ln,Vg=wu*ln/2,Ve=VE+Vg,least=VE-Vg,share=VE/Ve,zero=share>=.5,Vc=zero?0:.53*Math.sqrt(fc)*b*d/1000;
 const Vs=Math.max(0,Ve/.75-Vc),Av=legs*1.267,need=Vs>0?Av*fy/1000*d/Vs:Infinity,cap=Math.min(d/4,15,6*db),s=Math.min(need,cap),maxVs=2.12*Math.sqrt(fc)*b*d/1000,zone=Vs>maxVs?'big':need<cap?'shear':zero?'detail':'gravity';
 const line=dir=>range(40,t=>({x:ln*t,v:dir*VE+Vg-wu*ln*t}));
 return {ln,top,bottom,wu,legs,b,h,d,fc,fy,neg,pos,VE,Vg,Ve,least,share,zero,Vc,Vs,Av,need,cap,s,maxVs,zone,right:line(-1),left:line(1),gravity:range(40,t=>({x:ln*t,v:Vg-wu*ln*t})),
  zoneLabel:{big:'剪力過大：斷面要加大',shear:'剪力強度控制箍筋間距',detail:'細部規定控制箍筋間距',gravity:'重力剪力占多數：Vc 可以計入'}[zone],
  modeNote:`兩端可能彎矩轉向相同，地震剪力＝（${fix(neg.M)}＋${fix(pos.M)}）／${fix(ln)}＝${fix(VE)} tf，占總剪力 ${fix(100*share,0)}%。${zero?'達到一半，而且軸力很小，所以塑鉸區的 Vc 取零。':'不到一半，Vc 可以計入。'}箍筋間距取 ${fix(s)} cm。`};
}
const capacity={
 compute:computeCapacityShear,
 tone:r=>r.zone==='big'?'danger':r.zone==='shear'?'warn':r.zone==='detail'?'info':'safe',
 kpis:r=>[['負彎矩 Mpr⁻',fix(r.neg.M),'tf·m'],['正彎矩 Mpr⁺',fix(r.pos.M),'tf·m'],['地震引致剪力',fix(r.VE),'tf'],['設計剪力 Ve',fix(r.Ve),'tf'],['強度需要的間距',r.need>99?'＞99':fix(r.need),'cm'],['規定最大間距',fix(r.cap),'cm']],
 draw(r){
  const k=board('兩端形成塑鉸的梁與柱面剪力'),x0=92,x1=388,y=150,H=36,X=u=>x0+(x1-x0)*u;
  title(k,'兩端塑鉸，雙曲率變形');const dir=right(k,'');
  for(const x of [x0-18,x1+18]){k.rect(x-18,62,36,176,{fill:'#182c4b',stroke:C.edge});}
  const body=k.path('M0 0',{fill:C.body,stroke:C.edge}),steelTop=k.path('M0 0',{stroke:C.red,width:1+r.top*.5}),steelBottom=k.path('M0 0',{stroke:C.red,width:1+r.bottom*.5}),stirrups=k.path('M0 0',{stroke:C.edge,width:1.1}),hinges=[0,1].map(()=>k.circle(0,0,10,{fill:C.amber})),V=[0,1].map(()=>k.arrow(C.teal,4)),arcs=[0,1].map(()=>k.glow('M0 0',C.amber,3)),tips=[0,1].map(()=>k.arrow(C.amber,3));
  for(let i=0;i<11;i++)k.arrow(C.blue,1.7).to(X((i+.5)/11),80,X((i+.5)/11),102);k.text(X(.5),70,`wu ${fix(r.wu)} tf/m`,{at:'middle',size:13.5});
  const M=[0,1].map(i=>k.text(i?x1+18:x0-18,256,'',{at:'middle',size:13.5})),S=[0,1].map(i=>k.text(i?x1-26:x0+26,214,'',{at:i?'end':'start',size:14,weight:600}));
  k.text(240,286,`塑鉸區長 2h＝${fix(2*r.h,0)} cm，箍筋間距 ${fix(r.s)} cm`,{at:'middle',size:13.5,fill:C.soft});k.text(240,310,'紅線：主筋　橘圈：塑鉸',{at:'middle',size:13,fill:C.soft});
  const p=board('兩個地震方向的剪力圖'),top=niceMax(r.Ve*1.05),g=axes(p,{x:[0,r.ln,'離左柱面距離（m）'],y:[-top,top,'剪力（tf）']});
  g.band(0,Math.min(2*r.h/100,r.ln/2),C.amber,'塑鉸區');g.band(Math.max(r.ln-2*r.h/100,r.ln/2),r.ln,C.amber,'塑鉸區');g.curve(r.gravity,C.faint,1.9,'6 5');g.curve(r.left,C.blue);g.curve(r.right,C.red);
  const dots=[p.dot(g.X(0),g.Y(r.Ve),C.blue,5),p.dot(g.X(r.ln),g.Y(-r.Ve),C.red,5)];p.text(g.X(0)+14,g.Y(r.Ve)-7<g.y0+14?g.y0+16:g.Y(r.Ve)-7,`Ve ${fix(r.Ve)}`,{weight:700});
  return {scene:k.svg,chart:p.svg,legend:[[C.blue,'地震向左'],[C.red,'地震向右'],[C.faint,'只有重力','dash']],probe:reader(p,g,[{name:'向左',color:C.blue,points:r.left,unit:'tf',d:1},{name:'向右',color:C.red,points:r.right,unit:'tf',d:1}],'x','m',2),tick(t){
   const a=Math.sin(t*1.15),go=a>=0?1:-1,q=Math.abs(a)**.5*go,line=o=>samples(30,u=>[X(u),y+o-q*19*(Math.sin(2*Math.PI*u)*.72)]);
   body.setAttribute('d',pathOf([...line(-H/2),...line(H/2).reverse()])+'Z');steelTop.setAttribute('d',pathOf(line(-H/2+5)));steelBottom.setAttribute('d',pathOf(line(H/2-5)));
   const zone=Math.min(.5,2*r.h/100/r.ln),dx=Math.max(.012,r.s/100/r.ln),us=[];for(let u=dx/2;u<=zone;u+=dx)us.push(u,1-u);stirrups.setAttribute('d',us.map(u=>{const m=y-q*19*Math.sin(2*Math.PI*u)*.72;return `M${px(X(u))} ${px(m-H/2+4)}V${px(m+H/2-4)}`;}).join('')||'M0 0');
   hinges.forEach((c,i)=>{const u=i?.955:.045;set(c,{cx:px(X(u)),cy:px(y-q*19*Math.sin(2*Math.PI*u)*.72),opacity:(.2+.6*Math.abs(q)).toFixed(2)});});
   // Sway to the left bends the left end negatively and pushes its shear up.
   const left=go>0?r.neg.M:r.pos.M,rightM=go>0?r.pos.M:r.neg.M;dir.textContent=go>0?'地震向左':'地震向右';M[0].textContent='Mpr '+fix(left);M[1].textContent='Mpr '+fix(rightM);
   const turn=go>0?-1:1;[x0-18,x1+18].forEach((cx,i)=>{const pts=samples(16,u=>{const th=turn>0?-2.5+u*2.7:-.6-u*2.7;return [cx+27*Math.cos(th),y+27*Math.sin(th)];});arcs[i].d(pts);const [e,f0]=[pts.at(-1),pts.at(-3)];tips[i].to(f0[0],f0[1],e[0]+(e[0]-f0[0]),e[1]+(e[1]-f0[1]));});
   const vl=go*r.VE+r.Vg,vr=-go*r.VE-(-r.Vg);[[vl,x0+10],[vr,x1-10]].forEach(([v,x],i)=>{const n=14+30*Math.abs(v)/r.Ve,base=y+H/2+44;if(v>0)V[i].to(x,base,x,base-n);else V[i].to(x,base-n,x,base);S[i].textContent=`V ${fix(Math.abs(v))}`;});
   dots[go>0?0:1].pulse(t);
  }};
 }
};

// Square footing under a rectangular column: one-way and two-way shear against depth.
export function computeFootingShear(p={}){
 const d=num(p.d,50),Pu=num(p.Pu,216),B=num(p.B,300),c1=num(p.c1,40),c2=40,fc=num(p.fc,280),rho=num(p.rho,.33)/100,root=Math.sqrt(fc),q=Pu/(B*B);
 function at(d){
  const bo=2*(c1+c2+2*d),beta=c1/c2,k=[1.06,.53*(1+2/beta),.265*(2+40*d/bo)],kc=Math.min(...k),punch=.75*kc*root*bo*d/1000,Vp=Math.max(0,Pu-q*(c1+d)*(c2+d)),way=.75*2.12*Math.cbrt(rho)*root*B*d/1000,Vb=Math.max(0,q*B*((B-c2)/2-d));
  return {bo,beta,k,kc,punch,Vp,way,Vb,up:100*Vp/punch,ub:100*Vb/way};
 }
 const now=at(d),ctrl=now.k.indexOf(now.kc),need=f=>{for(let x=20;x<=120;x+=.5)if(f(at(x))<=100)return x;return Infinity;},dp=need(a=>a.up),db=need(a=>a.ub),punch=now.up>100,beam=now.ub>100,zone=punch&&beam?'both':punch?'punch':beam?'beam':'ok';
 return {d,Pu,B,c1,c2,fc,rho,q,...now,ctrl,dp,db,zone,two:range(80,t=>({x:25+65*t,v:at(25+65*t).up})),one:range(80,t=>({x:25+65*t,v:at(25+65*t).ub})),
  zoneLabel:{both:'穿孔與單向剪力都不足',punch:'穿孔剪力不足：柱會沖破基腳',beam:'單向剪力不足：懸臂段斜裂',ok:'兩種剪力都足夠'}[zone],
  modeNote:`穿孔臨界面離柱面 d/2，周長 ${fix(now.bo,0)} cm，由${['基本式 1.06','柱形狀式','周長式'][ctrl]}控制；單向臨界面離柱面 d，寬度是整個基腳。有效深度要 ${fix(dp)} cm 才能通過穿孔，${fix(db)} cm 才能通過單向剪力。`};
}
const footing={
 compute:computeFootingShear,
 tone:r=>r.zone==='ok'?'safe':r.zone==='both'?'danger':'warn',
 kpis:r=>[['穿孔需求 Vu',fix(r.Vp),'tf'],['穿孔強度 φVc',fix(r.punch),'tf'],['單向需求 Vu',fix(r.Vb),'tf'],['單向強度 φVc',fix(r.way),'tf'],['控制係數',fix(r.kc,3),'×√f′c'],['臨界周長 b₀',fix(r.bo,0),'cm']],
 draw(r){
  const k=board('基腳平面的臨界斷面與剖面的沖破錐'),s=150/r.B,cx=100,cy=138,half=r.B*s/2;
  title(k,'平面');k.text(236,26,'剖面',{size:15,weight:700});
  k.rect(cx-half,cy-half,2*half,2*half,{fill:C.body,stroke:C.edge,width:2});const edge=Math.min(half,(r.c2/2+r.d)*s);if(edge<half)k.rect(cx-half,cy+edge,2*half,half-edge,{fill:C.blue,opacity:.4});if(edge<half)k.line(cx-half,cy+edge,cx+half,cy+edge,C.blue,2.6);
  const w=(r.c1+r.d)*s,v=(r.c2+r.d)*s;k.rect(cx-w/2,cy-v/2,w,v,{fill:C.back,opacity:.5});const ring=k.path(pathOf([[cx-w/2,cy-v/2],[cx+w/2,cy-v/2],[cx+w/2,cy+v/2],[cx-w/2,cy+v/2]])+'Z',{stroke:C.amber,width:2.8,dash:'8 5'});k.rect(cx-r.c1*s/2,cy-r.c2*s/2,r.c1*s,r.c2*s,{fill:C.edge});
  k.text(cx,cy+half+24,`B ${fix(r.B,0)} cm`,{at:'middle',size:13.5,fill:C.soft});
  const X=352,z=158/r.B,top=128,D=Math.max(20,r.d*z),bw=r.B*z/2,col=r.c1*z/2;
  k.path(pathOf([[X-bw,top],[X+bw,top],[X+bw,top+D],[X-bw,top+D]])+'Z',{fill:C.body,stroke:C.edge,width:2});const cone=k.group({}),bad=r.up>100;cone.path(pathOf([[X-col,top],[X+col,top],[X+Math.min(bw,col+D),top+D],[X-Math.min(bw,col+D),top+D]])+'Z',{fill:bad?C.red:C.amber,opacity:bad?.6:.3});cone.rect(X-col,top-54,2*col,54,{fill:C.edge});
  const load=k.arrow(C.red,5),soil=samples(8,()=>k.arrow(C.teal,2.2));k.text(X+18+col,72,`Pu ${fix(r.Pu,0)} tf`,{size:14,weight:600});
  table(k,20,464,264,26,[['穿孔剪力　需求／強度',`${fix(r.up,0)}%`,C.amber],['單向剪力　需求／強度',`${fix(r.ub,0)}%`,C.blue]]);
  k.text(20,318,'淨反力 '+fix(r.q*1e4)+' tf/m²',{size:13.5,fill:C.soft});
  const p=board('有效深度與剪力使用率'),g=axes(p,{x:[25,90,'有效深度 d（cm）'],y:[0,300,'需求／設計強度（%）'],ny:6,nx:7});g.hline(100,C.line,'none');p.text(g.x0+g.w-6,g.Y(100)-7,'100%：剛好足夠',{at:'end',size:13,fill:C.soft});g.curve(r.one,C.blue);g.curve(r.two,C.amber);
  const dots=[p.dot(g.X(r.d),Math.max(g.y0,g.Y(r.up)),C.amber,5.5),p.dot(g.X(r.d),Math.max(g.y0,g.Y(r.ub)),C.blue,5.5)];
  return {scene:k.svg,chart:p.svg,legend:[[C.amber,'穿孔（雙向）剪力'],[C.blue,'單向剪力']],probe:reader(p,g,[{name:'穿孔',color:C.amber,points:r.two,unit:'%',d:0},{name:'單向',color:C.blue,points:r.one,unit:'%',d:0}],'d','cm',1),tick(t){
   const m=bad?6*ease((t%3)/1.4):0;cone.root.setAttribute('transform',`translate(0 ${px(m)})`);ring.setAttribute('stroke-dashoffset',px(-t*14));load.to(X,46+m,X,top-56+m);soil.forEach((a,i)=>{const x=X-bw+(i+.5)*2*bw/9,n=14+3*Math.sin(t*3+i);a.to(x,top+D+n+8,x,top+D+4);});dots.forEach(q=>q.pulse(t));
  }};
 }
};
export default {'rc-prestress':prestress,'rc-tbeam':tbeam,'rc-capacity':capacity,'rc-footing':footing};
