import {fig,ink,teal,rust,blue,grey,pale,steel,peach} from '../step-parts.js?v=0.69.0';

const u1=t=>-.5*Math.sin(t)+.51962*Math.sin(.57735*t)+.14142*Math.sin(1.41421*t),u2=t=>.34641*Math.sin(.57735*t)-.14142*Math.sin(1.41421*t);
export const FIGURES={
'past-structural-dynamics-115-1':[
 fig('列式','質量的力平衡','地面先動，結構跟著動',218,'x 是質量離原點的總位移，y 是地面的位移。柱子只感受到兩者的差 x−y，所以彈力是 k(x−y)，阻尼力是 c(x′−y′)。',k=>{
  k.guide('M96 172V28');k.support(150,168,'fixed');k.flex([150,168],[214,62],[0,-106],[0,-106]);k.guide('M150 168V62');k.box(196,40,38,24,steel);k.across(96,150,206,'y',blue);k.across(96,214,30,'x',rust);k.across(150,214,86,'x−y',teal);k.force(196,52,160,52,'',teal);k.text(246,48,'彈力與阻尼力',teal,'start');k.text(246,68,'把它往回拉',teal,'start');k.ground(110,300,172);k.text(286,164,'地面',grey);
 }),
 fig('阻尼的影響','趨勢的文字說明','相位差隨頻率比變化',240,'相位差是結構比地面慢多少。阻尼很小時，過了共振 β＝1 幾乎突然跳到 180°。阻尼越大，曲線越平緩，共振時的相位差也越小。',k=>{
  const g=k.axes({x:[0,2.6],y:[0,190],xName:'β',yName:'φ (°)',left:46,right:326}),f=z=>b=>Math.atan2(2*z*b**3,1-b*b+(2*z*b)**2)*180/Math.PI;g.plot(f(.05),0,2.5,rust,2.8,'none',160);g.plot(f(.2),0,2.5,teal,2.8,'none',120);g.plot(f(.5),0,2.5,blue,2.8);k.guide(`M${g.X(1)} ${g.Y(0)}V${g.Y(186)}`);k.text(g.X(1),g.Y(0)+18,'1',ink);k.guide(`M${g.X(0)} ${g.Y(180)}H${g.X(2.5)}`);k.text(g.X(0)-6,g.Y(180)+5,'180',grey,'end');
  k.text(g.X(1.42),g.Y(160),'ξ＝0.05',rust,'start');k.text(g.X(1.95),g.Y(118),'ξ＝0.2',teal,'start');k.text(g.X(1.8),g.Y(52),'ξ＝0.5',blue,'start');
 })],
'past-structural-dynamics-115-2':[
 fig('列出 K 與 M','右端質量的方程','兩個質量各自的受力',196,'把兩個質量分開畫。中間彈簧的力看兩端位移差，對兩個質量大小相同、方向相反。左邊彈簧接牆，只看 u₂。向右為正。',k=>{
  k.ring(116,84,28,steel);k.ring(268,84,24,steel);k.text(116,89,'3m');k.text(268,89,'2m');k.force(86,84,34,84,'2k u₂',teal,[50,72]);k.force(146,84,196,84,'2k(u₁−u₂)',teal,[180,114]);k.force(242,84,204,84,'',teal);k.force(116,24,150,24,'F sin(Ωt)',rust,[84,29,'end']);k.guide('M116 24V54');k.text(116,140,'內側，位移 u₂',ink);k.text(268,140,'右端，位移 u₁',ink);k.text(180,178,'力＝質量 × 加速度，各寫一條',grey);
 }),
 fig('u₁(t)','u₁ 的完整反應','兩個質量的位移歷時',246,'實際反應是外力頻率和兩個自然頻率的正弦波相加，所以看起來不規則。右端 u₁ 晃得比較大。初始位移和速度都是零，兩條線都從零慢慢開始。',k=>{
  const g=k.axes({x:[0,24],y:[-1.3,1.3],xName:'Ωt',yName:'位移 ÷ (F/k)',left:44,right:334});k.line([[g.X(0),g.Y(0)],[g.X(24),g.Y(0)]],grey,1.4);g.plot(u1,0,23.6,rust,2.8,'none',160);g.plot(u2,0,23.6,blue,2.8,'none',160);k.text(38,g.Y(0)+5,'0',ink,'end');k.text(g.X(16.6),g.Y(1.08),'u₁',rust);k.text(g.X(4.6),g.Y(.52),'u₂',blue);
 })],
'past-structural-dynamics-115-3':[
 fig('第一類，太高','情形一：高度或樓層數','三類要做動力分析的建築',224,'左邊太高，中間形狀突然改變，右邊上下是不同的結構系統。這三類的搖晃方式都偏離簡單的倒三角，靜力法不準。',k=>{
  const y=172,fl=(x,w,n,h,top)=>{for(let i=0;i<n;i++)k.box(x,top-h*(i+1),w,h,steel);};k.ground(20,345,y);fl(48,40,15,9.6,y);k.upright(34,y-144,y,'',-1);k.text(68,20,'50 m 或 15 層',rust);fl(150,80,2,17,y);fl(150,34,4,17,y-34);fl(262,60,3,17,y);for(let i=0;i<3;i++)k.box(262,y-51-17*(i+1),60,17,peach,rust);for(let i=0;i<3;i++)k.line([[262,y-51-17*i],[322,y-68-17*i]],rust,1.6);
  k.text(68,204,'太高');k.text(190,204,'不規則');k.text(292,204,'系統不同');k.text(200,92,'退縮',rust,'start');k.text(292,54,'上下不同',rust);
 })],
'past-structural-dynamics-115-4':[
 fig('水平位置','水平位置','擺錘在哪裡',222,'擺錘的水平位置，是滑塊的位移 x 再加上桿子偏出去的 L sinθ。垂直方向比支點低 L cosθ。',k=>{
  k.box(16,40,8,50,'#9fb0ba');k.guide('M96 30V210');const p=[176,66],L=120,t=26*Math.PI/180,q=[p[0]+L*Math.sin(t),p[1]+L*Math.cos(t)];k.box(p[0]-34,46,68,38,steel);k.line([[24,66],[42,66],[48,58],[56,74],[64,58],[72,74],[80,58],[88,74],[94,66],[142,66]],ink,2);k.text(70,48,'2k',ink);k.line([p,q],ink,3);k.dot(...p,4);k.dot(...q,9,rust);k.guide(`M${p[0]} ${p[1]}V206`);k.arc(...p,60,270,296,blue);k.text(p[0]+16,146,'θ',blue);k.text(q[0]+16,q[1]+5,'m',rust,'start');k.text(p[0]+22,62,'M',ink);k.text(222,116,'L',ink,'start');k.across(96,p[0],30,'x',teal);k.across(p[0],q[0],214,'L sinθ',teal);k.upright(284,p[1],q[1],'L cosθ',1,teal);k.guide(`M${p[0]+36} ${p[1]}H290`);
 }),
 fig('第二條運動方程','第二條運動方程式','擺錘對支點的力矩',216,'擺錘受到重力 mg，把它往回拉。支點加速造成慣性力 m x″，擺動本身造成 mLθ″，方向都和加速度相反。對支點取力矩，三項相加等於零。',k=>{
  const p=[150,36],L=130,t=28*Math.PI/180,q=[p[0]+L*Math.sin(t),p[1]+L*Math.cos(t)];k.guide(`M${p[0]} ${p[1]}V196`);k.line([p,q],ink,3);k.dot(...p,6);k.dot(...q,10,rust);k.force(q[0],q[1]+12,q[0],q[1]+50,'mg',blue,[q[0]+12,q[1]+44,'start']);k.force(q[0]-12,q[1],q[0]-66,q[1],'m x″',rust,[q[0]-74,q[1]+5,'end']);k.force(q[0]-10,q[1]+8,q[0]-52,q[1]+30,'mLθ″',teal,[q[0]-58,q[1]+40,'end']);k.arc(...p,56,270,298,blue);k.text(p[0]+16,110,'θ',blue);k.text(p[0]+12,34,'支點',ink,'start');k.text(224,92,'L',ink,'start');
 })]
};
