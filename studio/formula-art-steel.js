import {endCases,kText} from './column-length.js?v=0.41.0';
import {ink,blue,teal,rust,gold,muted,ice,mint,peach,path,guide,dot,box,arrow,label,aside,sketch,axes,hinged,dots} from './formula-art.js?v=0.41.0';

function material(svg){
 // Undeformed reference in dashed line, displaced outline in colour.
 svg.append(
  guide('M51 72H132V112H51Z'),box(40,77,103,30,mint,teal),
  arrow(39,92,18,92,teal),arrow(144,92,165,92,teal),
  guide('M211 61H287V117H211Z'),
  path('M211 117L235 61H311L287 117Z',blue,2,ice),
  arrow(244,53,299,53,blue),arrow(279,124,224,124,blue),
  guide('M389 66H470V116H389Z'),box(375,76,109,30,peach,rust),
  arrow(374,91,354,91),arrow(485,91,503,91),
  arrow(429,50,429,74),arrow(429,132,429,108),
  label(91,150,'軸向伸長  E = 2040',teal,14,'middle',91,148),
  label(260,150,'剪切變形  G = 810',blue,14,'middle',260,148),
  label(429,150,'橫向收縮  ν = 0.30',rust,14,'middle',429,148),
  aside(label(260,181,'E、G 單位為 tf/cm²　｜　F_{y}、F_{u} 依鋼材規格、厚度或題設',ink,12)));
}

function resistance(svg){
 // A single marker per limit-state group, including its factor and scope.
 const rows=[
  [0.90,'拉力降伏、一般受彎、腹板剪力',teal],
  [0.85,'一般受壓',gold],
  [0.75,'拉力斷裂、填角銲有效面剪力',rust]
 ];
 rows.forEach(([factor,mode,color],i)=>{
  const y=65+41*i;
  svg.append(box(25,y-10,176,20,'#e3e9ef','none',5),
   box(25,y-10,176*factor,20,color,'none',5),
   label(216,y+5,`φ = ${factor.toFixed(2)}　${mode}`,color,14,'start',25+176*factor,y));
 });
 svg.append(aside(label(260,187,'螺栓拉剪、孔壁承壓取 0.75　｜　摩阻抗滑另依孔型查表',ink,12)));
}

function tensionMethods(svg){
 const plate=(y,net)=>[
  box(24,y-17,110,34,ice,blue),...(net?dots([80],y,'#fff',8):[]),
  path(`M80 ${y-20}v40`,net?rust:teal,2,'none','4 3')
 ];
 svg.append(...plate(100,false),...plate(156,true),
  label(150,105,'總斷面降伏　ASD 0.60 F_{y}　LRFD φ = 0.90',teal,14,'start',29,100),
  label(150,161,'淨斷面拉裂　ASD 0.50 F_{u}　LRFD φ = 0.75',rust,14,'start',29,156),
  aside(label(265,61,'受拉檢核　｜　ASD 容許應力與 LRFD 折減係數',blue,13)));
}

function lengths(svg,compact=false){
 // Curves run from top to bottom. A horizontal cap restrains rotation.
 const shapes=[
  'M0 0C0 20 21 17 21 39S0 58 0 78',
  'M0 0C38 30 0 56 0 78',
  'M0 0C28 26 28 52 0 78',
  'M24 0C24 32 0 46 0 78',
  'M24 0C10 23 0 47 0 78',
  'M24 0C24 30 15 53 0 78'
 ];
 const pin=(x,y)=>[dot(x,y,ink,5),dot(x,y,'white',3)];
 endCases.forEach((row,i)=>{
  const cx=compact?52+(i%3)*104:50+i*84,y=compact&&i>=3?221:65;
  const x=cx-10,side=i>=3,top=x+(side?24:0);
  const curve=path(shapes[i],teal,3);
  curve.setAttribute('transform',`translate(${x} ${y})`);
  svg.append(guide(`M${x} ${y}v78`),curve);
  if('cf'.includes(row.id))svg.append(...pin(x,y+78));
  else svg.append(box(x-13,y+76,26,5,ink));
  if('bc'.includes(row.id))svg.append(...pin(top,y));
  else if(row.id!=='e')svg.append(box(top-13,y-3,26,5,ink));
  if(side)svg.append(arrow(x,y-14,top,y-14,blue));
  if(compact){
   const caption=row.ends+'，理論 '+kText(row.theory)+' → 設計建議 '+kText(row.design);
   svg.append(label(cx,y+96,caption,blue,13,'middle',cx,y+98));
  }else{
   svg.append(label(cx,163,row.short,blue,13),label(cx,182,kText(row.theory)+'→'+kText(row.design),teal,12));
  }
 });
}

const holes=()=>[box(46,77,182,84,ice,blue),...dots([97,176],98,ink,6),...dots([97,176],140,ink,6)];
const joint=()=>[path('M133 62V165',ink,15),path('M46 113H220',blue,9),dot(133,113,rust,7)];

export const steelDrawings={
 'st-material':material,
 'st-resistance':resistance,
 'st-asd-lrfd':tensionMethods,
 'st-tension-check':sketch(()=>[...holes(),path('M65 77V161',teal,3),path('M176 77V161',rust,3,'none','5 3'),
  arrow(46,119,21,119),arrow(228,119,253,119),label(65,65,'A_{g}',teal),label(176,181,'A_{e} = U A_{n}',rust)],
  '全斷面降伏  0.90 F_{y} A_{g}','淨斷面拉裂  0.75 F_{u} A_{e}','兩者取小值'),
 'st-block':sketch(()=>[...holes(),path('M46 98H176V140H46',rust,3,'none','6 3'),path('M176 98V140',teal,4),
  arrow(228,119,253,119),label(106,65,'順力方向受剪',rust),label(179,181,'垂直方向受拉',teal,12,'middle',176,119)],
  '比較 F_{u} A_{nt} 與 0.6 F_{u} A_{nv}','前者較大或相等 → 剪降伏＋拉裂','後者較大 → 剪裂＋拉降伏'),
 'st-lengths':lengths,
 'st-flexural-torsion':sketch(()=>[guide('M76 59H188M132 59V163M99 163H165'),
  path('M104 47L210 78M157 63L128 162M97 153L159 171',blue,8),arrow(132,110,148,110),
  path('M179 106Q200 109 187 133',rust),arrow(194,120,187,133),
  label(71,112,'側彎',blue),label(212,151,'扭轉',rust)],
  '單對稱斷面','F_{ey} 與 F_{ez} 耦合','含 H 的根式取減號'),
 'st-plastic-moment':sketch(()=>[guide('M26 111H247M69 60V162M190 60V162'),
  path('M69 60H31L107 162H69Z',blue,2,ice),path('M190 60H152V111H228V162H190Z',teal,2,mint),
  label(69,182,'初降伏',blue),label(190,182,'全塑性',teal)],
  'M_{y} = F_{y} S','M_{p} = F_{y} Z','形狀因數  Z / S'),
 'st-web-shear':sketch(()=>[axes(),path('M43 72H125Q137 76 155 89Q178 118 239 132',teal,3),
  guide('M125 72V164M155 89V164'),label(68,62,'V_{n}'),label(121,183,'50a_{0}'),label(165,183,'62a_{0}'),label(216,153,'h / t_{w}')],
  '腹板剪力分三段（示意）','先看 h / t_{w} 與兩個分界','φ_{v} = 0.90'),
 'st-amplify':sketch(()=>[guide('M65 76V160M165 76V160'),path('M65 76Q110 118 65 160M165 160C165 110 205 126 205 76',blue,4),
  arrow(65,48,65,75),arrow(205,48,205,75),arrow(142,76,197,76,teal),
  label(68,181,'B_{1} 桿內彎曲'),label(187,181,'B_{2} 樓層側移')],
  'B_{1} 至少取 1','B_{2} 依整層軸力與側移計算','分清單桿與整層'),
 'st-bolt-interaction':sketch(()=>[axes(),path('M43 76H112L224 153',rust,3),guide('M112 76V164'),
  label(83,64,'F_{t} 上限 7.5'),label(177,105,'9.8 − k f_{v}',rust),label(222,182,'f_{v}')],
  'F10T 承壓型（tf/cm²）','水平段與斜線取小值','驗算 f_{t} ≤ 0.75 F_{t}'),
 'st-tension-slender':sketch(()=>[box(54,101,166,25,mint,teal),arrow(54,114,18,114),arrow(220,114,255,114),
  path('M54 82H220M54 76V88M220 76V88',muted),label(137,73,'構材長度 L'),label(137,148,'最小迴轉半徑 r')],
  '受拉構材  L / r','建議不超過 300','受拉圓桿除外'),
 'st-lag':sketch(()=>[path('M57 58H79V133H221V155H57Z',blue,2,ice),...dots([113,155,197],144,teal,7),
  label(127,92,'未直接連接肢',blue,12,'middle',68,92),label(159,177,'栓接肢',teal)],
  '各肢直接傳力  A_{e} = A_{n}','部分肢栓接  A_{e} = U A_{n}','依斷面、接合位置及栓數選 U'),
 'st-joint-ratio':sketch(()=>[...joint(),label(157,77,'柱',ink),label(208,99,'梁',blue)],
  '節點勁度比 G','分子 Σ(I_{c} / L_{c})','分母 Σ(I_{b} / L_{b})'),
 'st-column-plate':sketch(()=>[path('M70 72H194M132 72V160M70 160H194',blue,12),path('M132 80V152',teal,9),
  label(132,56,'翼板 b_{f} / (2t_{f})',blue),label(181,120,'腹板 h / t_{w}',teal,12,'middle',132,116)],
  '純壓熱軋 I 型柱  λ_{r}','翼板  25 / √F_{y}','腹板  68 / √F_{y}','F_{y} 用 tf/cm²'),
 'st-built-up':sketch(()=>[box(41,87,194,19,ice),box(41,111,194,19,ice),...[69,139,209].map(x=>box(x-4,80,8,57,teal,teal)),
  path('M69 66H139M69 61V71M139 61V71'),label(104,56,'接合間距 a'),label(137,155,'單肢迴轉半徑 r_{i}')],
  '緊貼螺栓且接合處受剪','整體長細比與 a / r_{i}','平方相加再開根號'),
 'st-elastic-ltb':sketch(()=>[guide('M43 111H232'),path('M43 111Q138 38 232 111',teal,4),hinged(43,111),hinged(232,111),
  path('M43 151H232M43 145V157M232 145V157',muted),label(138,62,'側向彎曲',teal),label(138,172,'無側撐長度 L_{b}')],
  '彈性臨界彎矩 M_{cr}','扭轉剛度 GJ 與翹曲剛度 EC_{w}','另計入彎矩修正 C_{b}'),
 'st-biaxial':sketch(()=>[axes(),path('M43 65L228 164H43Z',teal,2,mint),label(74,55,'弱軸比 1'),label(207,183,'強軸比 1'),label(99,144,'合格區',teal)],
  '無軸力的雙向彎曲','強軸比 ＋ 弱軸比 ≤ 1.0'),
 'st-service':sketch(()=>[guide('M43 91H233'),path('M43 91Q138 173 233 91',teal,3),hinged(43,91),hinged(233,91),
  arrow(138,92,138,132),label(138,78,'跨度 L'),label(138,154,'活載撓度 Δ_{L}',rust)],
  '一般活載  L / 360','吊車軌道梁  L / 500','電動吊車  L / 800 至 L / 1200'),
 'st-local-web':sketch(()=>[box(41,90,194,64),path('M41 90H235M41 154H235',ink,7),box(41,75,31,12,peach,rust),box(151,75,31,12,peach,rust),
  arrow(56,45,56,74),arrow(167,45,167,74),guide('M72 90L94 154M151 90L128 154M182 90L205 154'),
  label(69,176,'端部 ≤ d'),label(168,176,'內部 ＞ d')],
  '支承長度 N，腹板局部降伏','端部取 2.5k + N','內部取 5k + N','腹板皺褶另驗'),
 'st-bolt-spacing':sketch(()=>[...holes(),path('M46 68H176M46 63V73M97 63V73M176 63V73'),label(71,55,'邊距'),label(137,55,'孔距 ≥ 3d')],
  '標準孔中心量至板邊','M20 剪斷邊 32 mm','軋壓或熱切割邊 25 mm'),
 'st-slip':sketch(()=>[box(43,91,151,25,ice),box(84,116,151,25,mint),box(129,82,15,68,muted),path('M84 116H194',rust,4),
  arrow(43,103,20,103),arrow(235,129,257,129),arrow(136,49,136,80,blue),label(180,67,'預拉力 T_{b}',blue),label(137,171,'摩擦面 N_{s}',rust,12,'middle',136,116)],
  '抗滑  1.13 μ T_{b} N_{b} N_{s}','標準孔 φ = 1.0','規範 A 級塗裝 μ = 0.33'),
 'st-weld-size':sketch(()=>[box(42,132,194,22),box(42,78,113,54),path('M155 132V94L193 132Z',rust,2,peach),
  path('M62 78V132M57 78H67M57 132H67',teal),label(86,109,'板厚 t',teal),label(202,94,'銲腳 a',rust)],
  '沿板邊最大銲腳（mm）','t ＜ 6 取 t，t ≥ 6 取 t − 1.5','另註明滿喉深者除外','最小銲腳另查表'),
 'st-strong-column':sketch(()=>[...joint(),...dots([81,185],113,rust,7),label(166,79,'強柱',ink),label(195,145,'梁塑鉸',rust,12,'middle',185,113)],
  '臺灣韌性抗彎矩構架','柱端計入軸力影響','柱梁強度比 ≥ 1.25','橫向支撐另查')
};
