// Store the physical inputs alongside the derived model parameter. Older
// snapshots without those inputs retain the original direct-given problem.
const fmt=n=>Number(n.toPrecision(7));
export function assignInputs(id,p,i){
 switch(id){
 case 'beam-deflection':case 'point-deflection':
  p.width=[250,280,300,320,260][i];p.depth=[400,450,480,500,420][i];p.modulus=22500;break;
 case 'bolt':
  p.diameter=[20,24,22,18,16][i];p.shearStress=1.8;break;
 case 'period':
  p.weight=[186.39,215.82,235.44,156.96,176.58][i];break;
 case 'effective':
  p.blanket=[1.6,1.1,2.5,1.85,.8][i];p.density=18;break;
 default:return;
 }
 const src=engineeringInput(id,p);
 p[src.key]=src.value;
 return src;
}
export function engineeringInput(id,p){
 if((id==='beam-deflection'||id==='point-deflection')&&p.modulus){
  const {width:b,depth:h,modulus:E}=p,I=b*h**3/12,value=E*I/1e9;
  return {key:'EI',given:`單梁實心矩形，寬 ${b} mm、直立梁深 ${h} mm，E＝${E} MPa。先算毛斷面彎曲勁度`,
   label:'單梁原始彎曲勁度 EI',unit:'kN·m²',value,rule:'對水平形心軸積分 I＝∫y² b dy＝bh³/12，E 用 N/mm²，EI 由 N·mm² 除 10⁹ 換成 kN·m²。',
   expression:`I＝${b}×${h}³/12＝${fmt(I)} mm⁴，EI＝${E}×${fmt(I)}/10⁹＝${fmt(value)} kN·m²。再依本組條件選有效勁度。`};
 }
 if(id==='bolt'&&p.diameter){
  const d=p.diameter,F=p.shearStress,A=Math.PI*(d/10)**2/4,value=F*A;
  return {key:'Rn',given:`栓徑 ${d} mm，剪面通過光桿，題設可用剪應力 ${F} tf/cm²（已含折減）。先算單栓單剪面可用剪力`,
   label:'單栓單剪面可用剪力 Rn',unit:'tf',value,rule:'剪面穿過圓形光桿，按桿徑求面積。每剪面可用剪力 Rn＝Fv Ab，題設已折減。',
   expression:`Ab＝π×(${d}/10)²/4＝${fmt(A)} cm²，Rn＝${F}×${fmt(A)}＝${fmt(value)} tf。有效剪面數只在全群容量計一次。`};
 }
 if(id==='period'&&p.weight){
  const value=p.weight/9.81;
  return {key:'m',given:`原況樓層重量 W＝${p.weight} kN，g＝9.81 m/s²。先算振動質量`,
   label:'原況振動質量 m',unit:'kN·s²/m',value,rule:'重力為質量乘重力加速度。由 W＝mg 換回慣性項所需的 m，與 kN/m 制勁度配套。',
   expression:`m＝${p.weight}/9.81＝${fmt(value)} kN·s²/m。先換算，再計入題設附加質量。`};
 }
 if(id==='effective'&&p.blanket){
  const {blanket:t,density:g}=p,value=t*g;
  return {key:'q',given:`原地面上另鋪大面積均勻填土厚 ${t} m、單位重 ${g} kN/m³，水位維持原地面，填築超額孔壓已消散。先算填土超載`,
   label:'原地面填土超載 q',unit:'kPa',value,rule:'取單位水平面積，上覆填土重量除以面積得 q＝γ填 H，1 kN/m²＝1 kPa。',
   expression:`q＝${g}×${t}＝${fmt(value)} kPa。填土位在水位以上，靜水壓只用原地面以下的水頭。`};
 }
}
