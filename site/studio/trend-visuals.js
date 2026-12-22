import {TREND_LESSONS} from './trend-lessons.js?v=0.55.1';

const teal='#19675e',rust='#a44822',ink='#243f50',grey='#829893';
const charts={
 'sa-t4':['門型剛架的共同側移',['柱頂可轉動','兩端轉角相同','左右柱各分擔 V/2'],({path,text,arrow})=>{
  path('M43 166V68H193V166',grey,2,true);
  path('M43 166C43 133 71 101 78 68C128 79 178 57 228 68C221 101 193 133 193 166',teal,4);
  path('M25 166H61M175 166H211',ink,5);
  arrow(23,48,77,48);text(87,53,'V＝126 kN');text(126,99,'Δ →',rust);
  text(60,192,'固定');text(182,192,'固定');
 }],
 'sa-t5':['三角桁架的實載與熱伸長',['斜桿受壓','底弦受拉並升溫','B 端水平自由'],({path,text,arrow,dot})=>{
  path('M61 155L142 47L223 155',teal,4);path('M61 155H223',rust,4);
  path('M51 171L61 155L71 171ZM213 171L223 155L233 171Z',ink);
  for(const x of [217,229])dot(x,176,3,ink);
  arrow(142,12,142,43);text(154,32,'120 kN');text(106,54,'C');text(40,146,'A');text(230,146,'B');text(101,141,'AB  +30°C',rust);text(125,190,'6 m');path('M33 47V155',grey,1.5,true);text(4,97,'4 m');
 }],
 'rc-t4':['等值壓力塊的分區',['中央寬度 30 cm','兩側外伸共 50 cm','兩合力分開取矩'],({box,text,path,dot})=>{
  path('M38 52H244V76H181V180H101V76H38Z',ink,3);
  box(39,53,62,22,'#eab998');box(181,53,62,22,'#eab998');box(102,53,78,31,'#78b7a8');
  path('M75 91H211',rust,2,true);text(196,111,'中性軸',rust);
  for(const x of [116,141,166])dot(x,165,5,ink);
  for(const x of [128,154])dot(x,150,5,ink);
  text(95,38,'80 cm');text(121,122,'腹板');text(18,103,'翼緣');
 }],
 'rc-t5':['平衡點的線性應變分布',['上緣壓縮 3‰','中性軸應變為零','拉筋恰達降伏'],({path,text,box,dot})=>{
  box(20,37,89,135,'#e0eae5');box(20,37,89,62,'#e9b999');
  for(const y of [50,159])for(const x of [34,54,74,94])dot(x,y,5,ink);
  path('M184 37V172M184 37H250M184 159H140',grey);
  path('M250 37L140 159',teal,3);path('M20 110H252',rust,2,true);
  text(175,26,'壓 3‰');text(122,103,'ε＝0',rust);text(128,189,'拉 2‰');
 }],
 'st-t4':['側撐對兩軸挫屈長度的影響',['兩軸 K＝1，繞 x 軸維持全長','繞 y 軸分成兩段','重新比較兩軸 KL/r'],({path,text,dot})=>{
  path('M61 47V175M192 47V175',grey,2,true);
  path('M61 47Q141 111 61 175M192 47Q232 79 192 111Q152 143 192 175',teal,3);
  path('M192 111H243',rust,4);dot(192,111,5,rust);
  text(27,30,'繞 x 軸');text(163,30,'繞 y 軸');text(222,96,'側撐',rust);text(23,196,'600 cm');text(136,196,'2 × 300 cm');
 }],
 'st-t5':['淨斷面直線與折線路徑',['灰色虛線穿兩孔','橘色折線穿三孔','兩段各加回 s²/(4g)'],({box,path,text,dot,arrow})=>{
  box(45,42,179,128,'#dcece6');path('M117 42V170',grey,3,true);
  path('M117 42V66L146 106L117 146V170',rust,3);
  for(const [x,y] of [[117,66],[146,106],[117,146]])dot(x,y,8,ink);
  arrow(45,106,10,106);arrow(224,106,259,106);text(77,28,'沿長向受拉');text(62,193,'s＝40，g＝60 mm');
 }],
 'sd-t4':['由同向峰值辨識阻尼',['相隔四個週期','振幅降至一半','時間差 2.00 s'],({path,text,dot})=>{
  const curve=f=>Array.from({length:161},(_,i)=>(i?'L':'M')+(22+i*1.45)+' '+(114-f(i))).join(' ');
  const env=i=>63*2**(-i/160);
  path('M17 114H262',grey);path(curve(env),rust,2,true);
  const phase=i=>Math.PI*i/20;
  path(curve(i=>env(i)*(Math.cos(phase(i))+Math.LN2/(8*Math.PI)*Math.sin(phase(i)))),teal,2.5);
  dot(22,51,4,rust);dot(254,82.5,4,rust);text(19,33,'16 mm');text(206,62,'8 mm');text(90,191,'4 Td');
 }],
 'sd-t5':['兩振態的樓層相對位移',['一振態同向','二振態反向','層間差先算再組合'],({path,text,dot})=>{
  for(const x of [43,194])path('M'+x+' 48V174',grey,2,true);
  path('M15 174H264',ink,3);path('M43 174L78 111L113 48',teal,3);path('M194 174L254 111L164 48',rust,3);
  for(const [x,y,s,c] of [[78,111,'1',teal],[113,48,'2',teal],[254,111,'2',rust],[164,48,'−1',rust]]){dot(x,y,5,c);text(x-19,y+(s==='2'&&y===111?-28:-10),s,c);}
  text(47,195,'φ₁');text(186,195,'φ₂');
 }],
 'sf-t4':['兩組有效主應力的破壞線',['橫軸為有效圍壓','縱軸為有效大主應力','斜率 N，截距 B'],({path,text,dot})=>{
  path('M36 22V175H257',ink);path('M36 170L234 26',teal,3);
  for(const [x,y,s] of [[146,90,'甲'],[234,26,'乙']]){dot(x,y,5,rust);text(x+8,y+(s==='甲'?23:6),s,rust);}
  path('M146 90H234V26',grey,2,true);text(46,32,'σ′₁');text(221,197,'σ′₃');text(12,168,'B');
 }],
 'sf-t5':['分層單樁的側阻與端阻',['填土只計覆土壓力','砂層沿深度積分','黏土段長度待求'],({box,text,arrow,path})=>{
  box(18,21,243,29,'#e4e7df');box(18,50,243,56,'#f3dfb9');box(18,106,243,91,'#d7e8eb');
  path('M18 50H261','#397c9e',2,true);box(69,19,30,147,ink);
  text(125,42,'填土 4 m');text(125,83,'砂土 8 m');text(125,142,'黏土');text(125,167,'貫入 L');
  for(const y of [94,150])for(const x of [55,111])arrow(x,y,x,y-24);
  arrow(84,193,84,168);
 }]
};

export function trendVisuals(el){
 return Object.fromEntries(Object.entries(charts).map(([id,[title,notes,paint]])=>[id,{
  title,notes,coeffs:TREND_LESSONS[id].coeffs,
  draw(svg){
   const add=(tag,attrs,label)=>svg.append(el(tag,attrs,label));
   const box=(x,y,width,height,fill)=>add('rect',{x,y,width,height,fill});
   const text=(x,y,s,fill=ink)=>add('text',{x,y,fill,'font-size':17,'font-weight':600},s);
   const path=(d,stroke=ink,width=2,dashed=false)=>add('path',{d,stroke,fill:'none','stroke-width':width,'stroke-dasharray':dashed?'5 4':'none'});
   const dot=(cx,cy,r,fill)=>add('circle',{cx,cy,r,fill});
   function arrow(x,y,u,v){
    const a=Math.atan2(v-y,u-x),dx=8*Math.cos(a),dy=8*Math.sin(a);
    add('line',{x1:x,y1:y,x2:u,y2:v,stroke:rust,'stroke-width':2.5,'data-vector':'exam'});
    path('M'+(u-dx+dy/2)+' '+(v-dy-dx/2)+'L'+u+' '+v+'L'+(u-dx-dy/2)+' '+(v-dy+dx/2),rust,2.5);
   }
   svg.setAttribute('viewBox','0 0 270 210');
   box(0,0,270,210,'#fffdf8');
   paint({text,path,box,dot,arrow});


  }
 }]));
}
