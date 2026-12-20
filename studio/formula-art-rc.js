import {bars,sizes} from '../rebar.js?v=0.35.0';
import {ink,blue,teal,rust,ice,peach,path,guide,dot,box,arrow,label,sketch,axes,dots} from './formula-art.js?v=0.35.0';

function areas(svg){
 for(const [i,size] of sizes.entries()){
  const area=bars(1,size).cm2;
  const x=77+(i%4)*122,y=i<4?69:143;
  svg.append(dot(x,y,i%2?blue:teal,7*Math.sqrt(Number(area))),
   label(x,y+39,'D'+size+'  '+area+' cm²',blue,12,'middle',x,y));
 }
}

const column=()=>[box(77,63,110,110,ice),box(88,74,88,88,'none',teal,6),
 ...dots([96,168],82),...dots([96,168],154)];
const beam=()=>[box(58,62,158,99,ice),box(68,72,138,79,'none',teal,6),...dots([86,132,178],136,rust,8)];
const tendon=()=>[box(69,58,125,111),guide('M69 113H194'),...dots([94,132,170],147,teal,6)];
const slab=()=>[box(39,59,197,114,ice),box(118,100,39,32,peach,rust),path('M97 79H178V153H97Z',teal,2,'none','5 3')];

export const rcDrawings={
 'rc-nonsway':sketch(()=>[guide('M130 72V164'),path('M130 72Q199 118 130 164',blue,5),arrow(130,44,130,70),
  dot(130,72),dot(130,164),label(80,76,'端矩 M_{1}',ink,12,'middle',130,72),label(80,168,'端矩 M_{2}',ink,12,'middle',130,164),label(198,118,'柱身彎曲',blue,12,'middle',164,118)],
  '無側移、柱間無橫載','C_{m} = 0.6 − 0.4(M_{1}/M_{2})','δ_{ns} 至少取 1.0','放大後 M_{c} = δ_{ns} M_{2}'),
 'rc-capacity':sketch(()=>[box(40,98,193,33),arrow(40,158,40,133),arrow(233,69,233,96),path('M40 61L233 169',teal,3),
  label(74,52,'M_{pr,1}',teal),label(203,188,'M_{pr,2}',teal),label(131,154,'淨跨 l_{n}')],
  '反曲率端矩的剪力大小','兩端可能彎矩絕對值相加','除以淨跨，再疊加垂直載重剪力'),
 'rc-confinement':sketch(()=>[...column(),path('M132 74V162M88 118H176',teal,2),
  ...dots([132],82),...dots([132],154),...dots([96,168],118),label(132,52,'核心區 A_{ch}'),label(132,192,'直線閉合箍',teal)],
  '高軸力或高強度混凝土','P_{u} ＞ 0.3 A_{g} f_{c}′','或 f_{c}′ ＞ 700 kgf/cm²','另檢核第三式圍束量'),
 'rc-loss':sketch(()=>[axes(),path('M43 72Q112 124 237 139',rust,3),dot(43,72),label(86,60,'張拉端 f_{pj}'),label(188,108,'沿程損失',rust),label(209,183,'距離 x')],
  '後拉摩擦損失如左圖','轉角 α 與距離 x 進入指數項','先拉另算彈性縮短'),
 'rc-areas':areas,
 'rc-clear':sketch(()=>[...beam(),path('M94 109H124M94 103V115M124 103V115',rust),label(109,98,'淨距',rust)],
  '量鋼筋表面間的空隙','25 mm、主筋直徑、','骨材粒徑的 4/3，取最大值'),
 'rc-cover':sketch(()=>[...beam(),guide('M58 62H33M86 136H33M58 161H33'),path('M39 62V136',blue,3),path('M39 136V161',rust,3),
  label(28,106,'d',blue),label(27,155,'y_{s}',rust),label(136,184,'單排拉力筋形心')],
  '有效深度 d = h − y_{s}','從受壓面量至拉力筋形心','多排時按鋼筋面積加權'),
 'rc-cracking':sketch(()=>[...beam(),path('M86 110H132M86 105V115M132 105V115',rust),label(109,97,'中心距 s',rust),
  path('M178 144V161',blue,2),label(176,184,'淨保護層 c_{c}',blue)],
  '開裂控制取兩上限較小值','第一式扣除 2.5 c_{c}','間距與保護層皆用 mm'),
 'rc-deep':sketch(()=>[box(39,78,201,76),box(39,154,22,11,ink),box(218,154,22,11,ink),
  path('M50 151L140 80L229 151',rust,5),arrow(140,44,140,77),label(81,65,'頂面載重'),label(139,183,'底部支承間淨跨 l_{n}'),label(26,120,'h')],
  '能形成直接斜壓桿','淨跨 ≤ 4h 或集中力','距支承面 ≤ 2h'),
 'rc-corbel':sketch(()=>[box(45,55,58,119),path('M103 83H220V117L103 160Z',blue,2,ice),
  path('M62 96H206',teal,4),path('M103 83V160',rust,2,'none','4 3'),arrow(178,49,178,80),arrow(183,69,226,69),
  label(149,52,'V_{u}'),label(222,56,'N_{uc}'),label(122,181,'剪力面',rust)],
  '牛腿簡式要同時符合','a_{v} / d ≤ 1，N_{uc} ≤ V_{u}','剪力摩擦筋須穿越剪力面'),
 'rc-bars':sketch(()=>[...column(),label(132,51,'矩形箍示例'),label(132,125,'A_{g}'),label(132,190,'主筋共 4 根',rust)],
  '一般非預力柱','1% ≤ A_{st} / A_{g} ≤ 8%','特殊抗彎矩構架柱上限 6%'),
 'rc-ecc':sketch(()=>[box(81,95,115,72),guide('M138 46V170'),arrow(175,45,175,93),path('M138 74H175',teal,2),
  label(154,63,'e',teal),label(201,55,'P_{u}',rust),label(138,186,'柱深 h')],
  '最小偏心距 1.5 + 0.03h','h 與偏心距用 cm','乘 P_{u} 得 M_{2,min}'),
 'rc-sway':sketch(()=>[guide('M48 160V80H174V160'),path('M48 160L90 80H216L174 160',teal,4),
  arrow(34,80,87,80),arrow(151,46,151,77),label(67,61,'Δ_{o}'),label(186,56,'ΣP_{u}'),label(212,136,'l_{c}')],
  '整層側移指標 Q','Q ≤ 0.05 可視為無側移','δ_{s} = 1 / (1 − Q) ≥ 1.0'),
 'rc-temperature':sketch(()=>[box(35,84,203,63,ice),...dots([51,85,119,153,187,221],129,teal),
  path('M51 68H85M51 63V73M85 63V73'),label(68,56,'s'),label(137,112,'板厚 h')],
  '溫度收縮竹節鋼筋','配筋率至少 0.0018','間距不超過 5h 及 450 mm'),
 'rc-slab':sketch(()=>[box(37,76,192,87,ice),...[37,229].flatMap(x=>[71,158].map(y=>box(x-5,y,10,10,ink))),
  label(133,63,'計算方向 l_{n}'),label(133,125,'垂直跨度 l_{2}'),arrow(202,94,202,150,teal)],
  '總靜力彎矩 M_{0} = q_{u} l_{2} l_{n}² / 8','內跨負彎矩 0.65 M_{0}','內跨正彎矩 0.35 M_{0}'),
 'rc-punch-min':sketch(()=>[...slab(),label(137,50,'臨界周長 b_{0}',teal),label(137,192,'柱長短邊比 β',rust)],
  '三式共用 λ_{s} λ √f_{c}′ b_{0} d','比較基本式、柱形 β 修正、','柱位 α_{s} 修正，取最小值'),
 'rc-transfer':sketch(()=>[box(43,79,186,75,ice,blue),box(43,79,74.4,75,peach,rust),label(80,111,'γ_{v}',rust),
  label(80,134,'40%',rust),label(172,111,'γ_{f}',blue),label(172,134,'60%',blue)],
  '臨界周界 b_{1} = b_{2} 的例子','γ_{v} 由偏心剪力傳遞','γ_{f} 由彎曲傳遞'),
 'rc-lap':sketch(()=>[path('M36 107H179',teal,7),path('M99 125H238',rust,7),guide('M99 69V149M179 69V149'),
  path('M99 78H179'),label(139,62,'搭接長度 l_{st}'),label(141,171,'兩根受拉鋼筋')],
  '甲級  ψ_{g} l_{d}','乙級  1.3 ψ_{g} l_{d}','都要與 30 cm 取大值'),
 'rc-continuity':sketch(()=>[box(36,55,31,123),box(211,55,31,123),box(67,78,144,77),
  path('M48 89H229M48 144H229',teal,4),label(139,64,'上層連續筋',teal),label(139,178,'下層連續筋',teal)],
  '上下各至少兩根連續主筋','接頭面正強度至少負強度一半','全跨兩向另驗 1/4 下限'),
 'rc-hinge':sketch(()=>[box(33,57,46,119),box(79,87,163,55),box(79,87,94,55,peach,rust),
  ...[88,101,114,127,140,153,166,196,226].map(x=>path('M'+x+' 92v45',teal,2)),
  label(127,72,'密箍區 2h',rust),label(120,165,'首支 ≤ 50 mm',teal,12,'middle',88,141)],
  '自支承柱面起算','s 比較 d/4、150 mm','及各等級主筋直徑倍數'),
 'rc-crack-moment':sketch(()=>[...tendon(),path('M110 113V147',rust),label(99,133,'e',rust),label(131,189,'底緣受拉')],
  '低鋼腱向下偏心','底緣預壓 P_{e}/A + P_{e}e/S_{b}','加 f_{r}，再乘 S_{b}'),
 'rc-tendon':sketch(()=>[...tendon(),path('M75 70H188',rust,4),path('M53 58V147M49 58H57M49 147H57',teal),
  label(38,107,'d_{p}',teal),label(131,184,'預力鋼腱',teal)],
  '極限狀態鋼腱應力 f_{ps}','由 f_{pu} 扣除配筋影響','分清 d 與 d_{p}'),
 'rc-footing':sketch(()=>[...slab(),path('M199 59V173',rust,3),label(114,50,'穿孔 d/2',teal,12,'middle',137,79),
  label(183,191,'單向剪力 d',rust,12,'middle',199,150)],
  '混凝土柱直接支承，無鋼底板','從柱面向外量','柱面另驗彎矩')
};
