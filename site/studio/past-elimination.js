// Small systems already derived in the corresponding worked solutions.
// Every row has a nonzero pivot in the printed order. Keep units and scaling
// local to the example, and round only for display.
const pi=Math.PI;
const systems={
 'structural-analysis-115-3':['a、b 為 A、B 順時針轉角乘 EI，列式取節點矩平衡。',['a','b'],[[1.25,.5,360],[.5,32/15,300]]],
 'structural-analysis-105-3':['柱端矩各乘 10。T＝EIθC，R＝EIψ。',['T','R'],[[2,-3,-253],[1,-3,-170]]],
 'structural-analysis-106-3':['最後一欄為移至右側的固定端矩與水平力項。',['b','c','u'],[[17,4,-9,1620],[4,17,-9,-1080],[1,1,-2,540]]],
 'structural-analysis-107-2':['各自由度均除以 PL²/EI，右側只餘固定端矩係數。',['u*','θB*','θC*'],[[24,6,-6,0],[6,8,2,1/8],[-6,2,8,-1/8]]],
 'structural-analysis-107-3':['這是兩索都拉緊的試解。若結果為負，須解除鬆弛的索，再依正文重算。',['X試','Y試'],[[5060,2125,150000],[2125,1060,75000]]],
 'structural-analysis-109-2':['D＝EIδ，T＝EIθ。分別以節點豎力、端矩平衡為兩列。',['D','T'],[[.1875,-.375,6],[-.375,3,6]]],
 'structural-analysis-109-4':['由上到下排列，位移均用 m。右側已除以 30000 kN/m。',['u','v'],[[3,-4,.002],[-4,10,.002]]],
 'structural-analysis-110-2':['前兩列為節點矩平衡，末列為兩柱剪力平衡。',['t','r','u'],[[10,2,-6,0],[2,7,-6,0],[-6,-6,12,108]]],
 'structural-analysis-111-4':['以 kN/mm 組裝。頂層剪力已傳給 c，故第二列右側為 200＋300。',['u','v'],[[100,-50,100],[-50,56.25,500]]],
 'structural-analysis-112-3':['先代入鉸端條件，再取 B、C 兩個節點的力矩平衡。',['b','c'],[[3,1,130],[1,4,50]]],
 'structural-analysis-113-2':['兩列分別來自 C、E 單位虛力，右側是扣除沉陷的位移，單位 mm。',['δ','t'],[[1,1/3,1.8],[1/3,1,-2.6]]],
 'structural-analysis-113-4':['彈性階段各自由度除以 PL²/EI。左上節點的水平力乘 2L 後，右側首項無因次值為 2。',['u*','θB*','θC*'],[[24,-6,-6,2],[-6,8,2,0],[-6,2,8,0]]],
 'structural-dynamics-105-3':['先取振態一與二、一與三。首式右側為 −3×2×1000，次式為 −3×1×1000。此解仍須驗第三對。',['α','β'],[[-1,-2,-6000],[1,-2,-3000]]],
 'structural-dynamics-108-2':['兩個振態分別作為一欄。右側是一、二樓初始位移，單位 m。',['A₁','A₂'],[[1,1,.1],[2,-1,.2]]],
 'structural-dynamics-112-2':['兩式各乘 2ω。右側為 2ζω，係數為 1 及 ω²，先把 Hz 轉為 rad/s。',['α','β'],[[1,(2*pi)**2,.12*pi],[1,(10*pi)**2,pi]]]
};
const fmt=x=>String(Number(x.toPrecision(7))).replace('-','−');
const matrix=a=>'[['+a.map(row=>row.map(fmt).join(',')).join('],[')+']]';

export function elimination(q){
 const system=systems[q.id.slice(5)];
 if(!system)return null;
 const [intro,keys,rows]=system,n=keys.length,a=rows.map(row=>row.slice());
 const lines=[intro,'依 '+keys.join('、')+' 排列未知數，最右欄為常數。增廣矩陣 '+matrix(a)];
 for(let i=0;i<n-1;i++){
  for(let j=i+1;j<n;j++){
   const r=a[j][i]/a[i][i];
   if(!r)continue;
   const op='第 '+(j+1)+' 列 '+(r<0?'加':'減')+' 第 '+(i+1)+' 列的 '+fmt(Math.abs(r))+' 倍';
   a[j]=a[j].map((x,k)=>k<=i?0:x-r*a[i][k]);
   lines.push(op+'，消去 '+keys[i]+'。'+matrix(a));
  }
 }
 const x=[];
 for(let i=n-1;i>=0;i--){
  let b=a[i][n],expr=fmt(b);
  for(let j=i+1;j<n;j++){
   if(!a[i][j])continue;
   b-=a[i][j]*x[j];
   expr+='−('+fmt(a[i][j])+')×('+fmt(x[j])+')';
  }
  x[i]=b/a[i][i];
  lines.push('由第 '+(i+1)+' 列回代，'+keys[i]+'＝('+expr+')/('+fmt(a[i][i])+') ≈ '+fmt(x[i])+'。');
 }
 return {lines,x,rows};
}
