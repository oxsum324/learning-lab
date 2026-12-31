import {el} from './formula-art.js?v=0.73.0';
import {chart,curve} from './archive-plots.js?v=0.73.0';

// 反應譜取值圖。原卷印曲線者，直接在原卷譜圖上標點；題目給分段式者，畫出分段線與取值點。
// 掃描圖座標以原卷整頁像素計。axis 依序為橫軸 0 與最大值的 x、縱軸 0 與最大值的 y。
const rust='#ad431f',teal='#11695e';
const scans={
 '105-4':{step:1,page:'105-0315-2',size:[1750,2478],box:[835,925,714,520],
  axis:[903,1529.5,1348.5,948],max:[2,1.5],points:[[.8004,.80],[.2930,.97],[.2145,.72]],
  tip:'先算週期再讀圖，順序不能反。第二振態落在最陡的一段，週期差 0.01 s，讀值約差 0.04 g，要用直尺對格線。三點都在圖上直接讀，不必內插公式。'},
 '108-3':{step:1,page:'108-0315-2',size:[1750,2476],box:[770,690,905,640],
  axis:[851.5,1647,1219,709],max:[2,1.5],points:[[1,.50]],
  tip:'原卷給的是彈性譜。先讀彈性值 0.50 g，算出彈性基底剪力後才除以韌性 5。譜圖讀值不要先除。'}
};
const laws={
 '107-1':{step:2,law:T=>Math.min(.15/T,.3),points:[.25189],x:[0,.25,.5,.75,1],y:[0,.1,.2,.3],from:.01,to:1,
  title:'Sa（g）',caption:'橫軸 T（s）· 轉折 T＝0.5 s',tip:'兩式取小。0.15/T 等於 0.3 時 T＝0.5 s，本題 T＝0.252 s 較短，落在平台段，Sa＝0.3 g。'},
 '107-4':{step:1,law:T=>Math.min(.48/T,.8),points:[3.54807],x:[0,.6,1,2,3,4],y:[0,.2,.4,.6,.8],from:.01,to:4,
  title:'Sa（g），未除阻尼折減 B',caption:'橫軸 T（s）· 轉折 T＝0.6 s',tip:'兩式取小，轉折在 T＝0.6 s。隔震週期遠大於轉折，用 0.48/T。圖上是未折減值，再除以 B 才得傳遞加速度 0.08 g。'},
 '109-2':{step:2,law:T=>T<.2?.2+1.5*T:T<1?.5:.5/T,points:[1.7,.5],x:[0,.2,.5,1,1.7,2.5],y:[0,.1,.2,.3,.4,.5],from:0,to:2.5,
  title:'Sa（g）',caption:'橫軸 T（s）· 轉折 0.2、1.0 s',tip:'第一振態 T＝1.7 s 在 0.5/T 段，第二振態 T＝0.5 s 在平台段。第三振態質量門檻已足，不必讀。'},
 '109-3':{step:1,law:f=>f<.1?.01:f<.5?.01+.15*(f-.1):f<=1.5?.07:.105/f,points:[.285,.831],x:[0,[.1,''],.5,1,1.5,2],y:[0,.02,.04,.06,.08],from:0,to:2,
  unit:'m',axis:'頻率（Hz）',title:'譜位移 Sd（m）',caption:'橫軸頻率 f（Hz），不是週期',tip:'橫軸是頻率 Hz，不要先換成週期。縱軸已是位移，不再除以 ω²。第一振態 0.285 Hz 在斜線段，第二振態在平台段。'},
 '111-3':{step:2,law:T=>Math.min(.45/T,.7),points:[2.62496,1.00264],x:[0,.64,1,2,3],y:[0,.2,.4,.6,.8],from:.01,to:3,
  title:'Sa（g）',caption:'橫軸 T（s）· 轉折 T＝0.643 s',tip:'0.45/T 等於 0.7 時 T＝0.643 s。兩個週期都比它長，所以都用 0.45/T，不取 0.7 g。'}
};
const NAMES=['第一振態','第二振態','第三振態'];
const show=x=>String(Number(x.toPrecision(4)));

// 供畫圖、表格與測試共用。
export function spectrumReadings(q){
 if(q.topic!=='structural-dynamics')return;
 const key=q.year+'-'+q.no,scan=scans[key],entry=scan??laws[key];
 if(!entry)return;
 const points=scan?scan.points:entry.points.map(x=>[x,entry.law(x)]);
 return {...entry,scan:!!scan,unit:entry.unit??'g',axisName:entry.axis&&!scan?entry.axis:'週期 T（s）',points};
}

function scanFigure(q,r){
 const [bx,by,bw,bh]=r.box,[x0,x1,y0,y1]=r.axis;
 const px=v=>x0+(x1-x0)*v/r.max[0],py=v=>y0+(y1-y0)*v/r.max[1];
 const svg=el('svg',{viewBox:r.box.join(' '),class:'spectrum-scan',style:`aspect-ratio:${r.box[2]}/${r.box[3]}`,role:'img',
  'aria-label':`${q.year} 年原卷反應譜讀值點。`+r.points.map(([t,s],i)=>`${NAMES[i]} T＝${show(t)} 秒讀 ${s.toFixed(2)} g`).join('，')});
 svg.append(el('image',{href:`../assets/exams/${r.page}.webp`,x:0,y:0,width:r.size[0],height:r.size[1]}));
 for(const [i,[t,s]] of r.points.entries()){
  const x=px(t),y=py(s),color=i%2?teal:rust;
  const below=i===2;
  svg.append(el('path',{d:`M${x} ${y0}V${y}H${x0}`,fill:'none',stroke:color,'stroke-width':4,'stroke-dasharray':'12 7'}),
   el('circle',{cx:x,cy:y,r:9,fill:color,stroke:'white','stroke-width':3}),
   el('text',{x:x+16,y:below?y+40:y-14,fill:color,'font-size':30,'font-weight':700,stroke:'white','stroke-width':7,'paint-order':'stroke','stroke-linejoin':'round'},
    `${'①②③'[i]} ${s.toFixed(2)} g`));
 }
 return svg;
}

export function spectrumFigure(q,node){
 const r=spectrumReadings(q);
 if(!r)return;
 const box=node('div',undefined,'spectrum-reading');
 box.append(node('h3','反應譜取值點'));
 if(r.scan)box.append(scanFigure(q,r));
 else box.append(chart(q,r.title,r.caption,r.x,r.y,[[curve(r.from,r.to,r.law,240)],
  ...r.points.flatMap(([x,y])=>[[[[x,0],[x,y]],rust,'4 3'],[[[x,y]],rust,'none',true]])]));
 const table=node('table',undefined,'past-table'),head=node('tr'),body=node('tbody'),top=node('thead');
 for(const h of ['振態',r.axisName,'讀值（'+r.unit+'）'])head.append(node('th',h));
 top.append(head);
 for(const [i,[x,y]] of r.points.entries()){
  const row=node('tr');
  row.append(node('td',r.points.length>1?NAMES[i]:'本題'),node('td',show(x)),node('td',r.scan?y.toFixed(2):show(y)));
  body.append(row);
 }
 table.append(top,body);
 box.append(table,node('p',r.tip));
 return box;
}
