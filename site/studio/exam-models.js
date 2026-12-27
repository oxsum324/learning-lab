// Coordinates in m. Each member [i,j,w,EI multiplier] runs from i to j.
// w acts in negative local y. Prescribed support translations are positive up.
const pin='xy',fix='xyr',roll='y';
const down=p=>[0,-p],right=p=>[p,0];
function frame(nodes,segments,loads,options={}){
 return {nodes,members:segments.split(' ').map(s=>[s[0],s[1],Number(s.slice(2)||0)]),loads,...options};
}
function portal(h,b,p,EI=1,column=1){
 return {nodes:{A:[0,0,fix],B:[0,h],C:[b,h],D:[b,0,fix]},
  members:[['A','B',0,column],['B','C'],['C','D',0,column]],loads:{B:right(p)},EI};
}
function beam(L,w,caption,left=pin,end=roll,loads={}){
 return frame({A:[0,0,left],B:[L,0,end]},'AB'+w,loads,{caption,unit:'tf'});
}
const normalized='採 L＝EI＝1，圖示為單位載重的相對量。';
const analysis={
 1151:frame({A:[0,5,fix],B:[12,5],C:[12,0],D:[16,0,fix]},'AB5 CD5',{},
  {EI:240000,links:[['B','C',10000]],caption:'彈簧連接 B 與 C，高差僅示意。圖表下梁由 C 向 D，詳解位置則自固定端 D 量。'}),
 1153:frame({C:[0,0,fix],B:[0,5],A:[0,9],D:[12,9,pin],E:[12,5,fix]},'AB BC AD20 BE25',{},
  {caption:'各桿圖值為截面矩，換成順時針正的桿端矩時起點同號、終點反號。'}),
 1154:{nodes:{A:[0,0,fix],B:[0,6],C:[12,6],D:[12,2,fix]},
  members:[['A','B',10,1.6],['B','C',5,1.2],['D','C',0,1]],EI:100000,
  caption:'依原卷勁度求解的延伸檢核，考卷只要求組裝矩陣。'},
 1051:frame({A:[0,0,pin],B:[0,2],C:[2,2],D:[4,2],E:[4,0,fix]},'AB BC CD DE',{D:right(50)},{hinges:{C:0},reverse:true,caption:'依詳解沿 A 至 E 展開，截面矩取切開後左段順時針為正，剪力同步反號。'}),
 1052:frame({A:[0,0,fix],B:[0,1],I:[.5,1],C:[1,1,roll]},'AB BI IC',{I:down(1)},{caption:normalized+'移動力置於 BC 跨中 I。'}),
 1053:frame({C:[0,20],D:[0,0,fix]},'CD',{C:[2.115,0,25.3]},
  {caption:'只取 CD 自由體。C 端逆時針 25.3，D 端逆時針 17，水平剪力 (25.3＋17)/20＝2.115。原圖未註斜桿角度。'}),
 1054:frame({M:[0,0,pin],N:[1,0],O:[2,0,roll]},'MN NO',{N:down(100)},
  {caption:'取右側 MO 梁。原卷未標跨距，示意設 MN＝NO＝1 m。HM 與 NP 不傳力。'}),
 1061:frame({A:[0,0,pin],B:[0,4],C:[0,8],D:[3,4],E:[6,0,pin]},'AB BC AD BD CD DE',{B:right(9),C:right(12)},{truss:true,EA:1}),
 1062:frame({a:[0,0,fix],c:[2,0],b:[3,0,fix]},'ac1 cb1',{}, {hinges:{c:0},caption:'依代入檢核取 m＝2、n＝1、w＝1。'}),
 1063:frame({A:[0,0,pin],B:[0,4],C:[6,4],I:[6,2],D:[6,0,pin]},'AB BC45 CI ID',{C:right(-60),I:right(-60)}),
 1072:frame({A:[0,1,fix],B:[0,0],I:[.5,0],C:[1,0],D:[1,-1,fix]},'AB BI IC CD',{I:down(1)},{caption:normalized}),
 1073:frame({A:[0,5],B:[5,5],C:[10,5],D:[15,5],G:[10,0,fix]},'AB BC CD CG',{D:down(100)},
  {EI:1000,springs:{B:[100]},caption:'AE 鬆弛。受拉 BF 以 k＝EA/L 表示，B 上移時纜力向下。'}),
 1074:frame({A:[0,4,roll],B:[5,4],C:[10,4],D:[15,4],E:[20,4,roll],F:[2,0,fix],G:[18,0,fix]},
  'AB BC CD DE FB DG',{C:down(1)},{EI:800,caption:'互等定理的虛載重置於 C。'}),
 1081:frame({A:[12,0,roll],B:[12,9],C:[0,0,pin],D:[0,9]},'AB BD DC CA AD CB',{B:right(144*51.84/22.8)},
  {truss:true,EA:1,caption:'AD 首次失效前一刻。兩斜桿交叉處未相接。'}),
 1083:frame({A:[0,0,pin],B:[1,0,roll,-1/12],C:[2,0,roll,-1/12],D:[3,0,roll]},'AB1 BC1 CD1',{},
  {caption:'取 L＝EI＝w＝1，含 B、C 沉陷 Δ＝1/12 與滿載的合成結果。'}),
 1084:frame({A:[0,0,fix],I:[0,.5],B:[0,1],C:[1,0,pin],J:[1,.5],D:[1,1],E:[2,1,roll]},
  'AI IB CJ JD BD DE1',{I:right(1),J:right(1),E:right(1)},{hinges:{B:10},caption:'代入例取 P＝Q＝R＝w＝L＝EI＝1。B 兩側轉角由轉動彈簧耦合。'}),
 1091:frame({a:[0,3,fix],b:[4,3],I:[6,1.5],c:[8,0,'x']},'ab bI Ic',{I:down(68)}),
 1092:frame({a:[0,4,fix],b:[4,4],I:[6,4],c:[8,4],d:[12,4,fix],e:[0,0,fix],f:[4,0],J:[6,0],g:[8,0],h:[12,0,fix]},
  'ab bI Ic cd ef fJ Jg gh bf cg',{I:down(12),J:down(12)},{EI:20000}),
 1093:{nodes:{a:[0,0,pin],b:[2,0,roll],I:[3,0],c:[4,0],d:[7,0,fix]},members:[['a','b'],['b','I'],['I','c'],['c','d',0,1.5]],
  loads:{I:down(1)},hinges:{c:0},caption:'移動單位力置於距 a 端 3 m 的 I。'},
 1094:frame({h:[0,0,fix],e:[0,3.2,'yr']},'he',{e:right(30)},
  {EI:81920,caption:'取底層單柱 h→e 自由體，剛梁約束頂端轉角。'}),
 1101:frame({a:[0,0,roll],I:[2,0],b:[4,0],c:[8,0],d:[10,0,fix]},'aI Ib bc cd',{I:down(36),b:down(36)},{hinges:{c:0},springs:{b:[15000]},EI:10000}),
 1102:frame({a:[0,3,roll],b:[3,3],e:[9,3],f:[12,3,roll],c:[3,0,pin],d:[9,0,roll]},'ab be ef cb de cd',{f:right(24)},{EI:20000}),
 1103:frame({a:[0,0,pin],b:[3,0],c:[6,0],d:[9,0],e:[12,0,pin],f:[3,4],g:[6,4],h:[9,4]},
  'ab bc cd de fg gh bf cg dh af bg gd he',{c:down(1)},{truss:true,EA:1,caption:'取單位力走到 c 的瞬間。'}),
 1111:frame({d:[0,0,roll],c:[5,0],b:[10,0],a:[15,0,fix]},'dc cb ba',{c:down(72),b:down(72)},
  {EI:250000,springs:{c:[6000,-.008]},hinges:{b:0},caption:'代回彈簧座下沉 8 mm，核對題給矩圖。'}),
 1112:frame({a:[0,0,pin],b:[0,2],c:[0,4],d:[4,4],I:[4,6],e:[4,8,pin]},'ab bc cd dI Ie',{b:right(30),I:right(30)},{EI:40000}),
 1114:frame({a:[0,0,fix],b:[0,3.6,'yr'],m:[4,0,fix],I:[4,7.2,'yr']},'ab mI',{b:right(245),I:right(55)},
  {EI:97200,caption:'分取長、短兩根底柱，I 在 m 正上方。柱頂剪力由層間位移反算。'}),
 1121:frame({A:[0,0],B:[2,0,roll],C:[6,0],D:[10,0,pin,-.003],E:[12,0],F:[6,4]},'AB BC CD DE CF',{F:right(28.125)},
  {EI:20000,caption:'水平力與 D 沉陷同時作用，觀察 E 端撓度抵消。'}),
 1122:frame({A:[0,4,pin],B:[8,4],D:[3,0,roll],C:[5,0]},'AB BC CD DA AC BD',{B:down(30)},{truss:true,EA:200000}),
 1123:frame({A:[0,0,pin],B:[0,6],I:[2,6],C:[4,6,roll],D:[8,6,fix]},'AB-20 BI IC CD',{I:down(-50)}),
 1131:frame({A:[0,0,roll],B:[4,0],C:[8,0],D:[12,0,fix]},'AB BC CD',{A:[0,0,200],B:down(100)},
  {EI:635.97338/.04,hinges:{C:0},caption:'按控制剛度繪製，撓度極值在 B、C 之間。'}),
 1132:{nodes:{A:[0,0],B:[4,0,roll],C:[8,0],D:[12,0],E:[16,0],F:[20,0,pin,-.012],G:[24,0],
   H:[0,3],I:[4,3],J:[8,3],K:[12,3],L:[16,3],M:[20,3],N:[24,3]},
  members:'AB BC CD DE EF FG HI IJ JK KL LM MN AH BI CJ DK EL FM GN HB BJ JD DL LF FN'.split(' ').map(s=>[...s,0,1,s==='CD'?.003:s==='DE'?-.0036:0]),
  truss:true,EA:15000,caption:'F 下沉 12 mm，代回 CD 自由伸長 3 mm、DE 縮短 3.6 mm。靜定桁架無外力，變形不生內力。'},
 1133:{...portal(1,1.5,1),hinges:{C:0},caption:normalized+'C 為內鉸，取解得的 Lb/L＝1.5。'},
 1134:{...portal(14,7,100,425000,2),caption:'第一折點 P＝100 kN，尚未進入塑性重分配。'},
 1141:{...portal(1,1,1),loads:{C:right(1)},caption:normalized},
 1142:frame({A:[0,0,fix],B:[4,0],F:[6,0],C:[8,0,roll],D:[12,0],E:[16,0,roll]},'AB BF FC CD DE',{D:down(1)},
  {hinges:{B:0,D:0},caption:'移動力置於 D。各段取相同 EI 示意撓曲方向。'}),
 1143:{nodes:{A:[0,0,fix],I:[1/3,0],P:[.5,0],J:[2/3,0],B:[1,0,fix]},members:[['A','I'],['I','P',0,2],['P','J',0,2],['J','B']],
  loads:{P:down(1)},caption:normalized+'只取 qA＝qB＝0 的固定端載重項。'}
};

function endMoments(L,w,ma,mb,caption){
 return beam(L,w,caption,pin,roll,{A:[0,0,-ma],B:[0,0,mb]});
}
const concrete={
 1051:beam(7.5,4,'重力組合 1.2D＋1.6L，未疊加地震。',fix,fix),
 1052:endMoments(7.5,3.4,-57.96,36.17,'梁段自由體，左負右正，端矩採詳解約值。'),
 1092:beam(8,15,'簡支梁的因數化均載。'),
 1094:frame({A:[0,0,pin],B:[15,0,roll],C:[30,0,roll]},'AB1.6 BC1.6',{}, {unit:'tf',caption:'均載引起的內力，未疊加預力。'}),
 1101:beam(8,9.36,'採因數化重力組合，剪力檢核位置為距端 0.60 m。'),
 1104:beam(12,1.6,'單看題給靜載重，分階段應力另加預力及活載。'),
 1113:frame({A:[0,0,pin],I:[20/3,0],J:[40/3,0],B:[20,0,roll]},'AI2.0904 IJ2.0904 JB2.0904',
  {I:down(40),J:down(40)},{unit:'tf',caption:'重力控制組合，取距端 0.78 m 的剪力。'}),
 1123:beam(3.5,2.5,'以 A 為固定面，偏心扭矩另取剪力乘偏心距。',fix,''),
 1132:beam(3,7.375,'以 A 為固定面，採距面 d 處剪力控制的均載上限。',fix,''),
 1134:beam(12,-120*2.2/144,'鋼腱等效橫載及端作用。圖中彎矩除以 P 為壓力線偏心距。',fix,roll,{A:[0,-13.5,-30],B:down(8.5)}),
 1142:endMoments(9,2,-232.51543,177.33746,'左負右正可能端矩，示意等效梁段。反向地震取鏡像。'),
 1144:beam(12,2.652,'自重加活載，尚未疊加預力。')
};

function mechanism(L,mp,fixedLeft){
 const a=L*(Math.SQRT2-1),w=2*mp/a**2;
 return {...endMoments(L,w,fixedLeft?-mp:0,fixedLeft?0:-mp,'機構階段，以端偶矩表示塑鉸。折線為虛位移，非彈性撓度。'),collapse:fixedLeft?L-a:a};
}
const steel={
 1153:beam(6,10,'一階受力圖，另施加兩端同軸壓力。二階彎矩見 B₁ 計算。',pin,roll,{A:right(120),B:right(-120)}),
 1083:frame({A:[0,9,pin],B:[0,6,'x'],C:[0,0,pin]},'AB BC',{B:[0,-12,-12]},
  {unit:'tf',EA:2040*83.4,EI:2040*23500/10000,caption:'將偏心力移至 B，另加順時針 12 tf·m。強軸彎曲，AB 受拉、BC 受壓。'}),
 1092:mechanism(8,115.599,false),
 1103:mechanism(12,221.55,true),
 1133:frame({A:[0,0,pin],C:[3,0,roll],B:[6,0]},'AC CB',{B:down(14)},{unit:'tf',caption:'C 為中間支承，取強軸設計荷重 1.2D＋1.6L。'}),
 1144:frame({A:[0,0,pin],I:[.5,0],B:[1,0,roll]},'AI IB',{A:[0,0,1],I:down(8),B:[0,0,-1]},
  {unit:'tf',collapse:.5,caption:'詳解例取 L＝1 m、Mp＝1 tf·m。兩固定端塑鉸以端偶矩表示，跨中 I 成鉸時形成機構。'})
};
const dynamics={
 1062:{...portal(1,1,1),caption:'靜力凝縮代入例，取 h＝ℓ＝1 m、兩種 EI 均為 1。以單位水平力求側移及兩個無質量轉角。'}
};
export function modelFor(q){
 return ({'structural-analysis':analysis,'reinforced-concrete':concrete,'steel-structures':steel,'structural-dynamics':dynamics})[q.topic]?.[q.year*10+q.no];
}
