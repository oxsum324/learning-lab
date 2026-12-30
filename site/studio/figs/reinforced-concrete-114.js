import {fig,ink,teal,rust,blue,grey,pale} from '../step-parts.js?v=0.69.0';

export const FIGURES={
'past-reinforced-concrete-114-1':[
 fig('懸臂長','懸臂長度','柱面的彎矩臨界斷面',206,'基腳被土往上頂，柱面外側像一支倒過來的懸臂，長 1.3 m。彎矩在柱面最大，只算這一段的淨反力。',k=>{
  const X=m=>36+94*m,y=92;k.box(X(0),y,X(3)-X(0),44,'#e8edf0');k.box(X(1.3),28,X(1.7)-X(1.3),64,'#e8edf0');k.force(X(1.5),6,X(1.5),26,'216 tf',rust,[X(1.5)+44,22]);
  k.load(X(0),X(3),y+44,'淨反力 24 tf/m²',{up:true,h:18,color:teal});k.line([[X(1.7),40],[X(1.7),148]],blue,2,'6 5');k.line([[X(0)+8,y+36],[X(3)-8,y+36]],blue,2.4);k.across(X(1.7),X(3),72,'1.3 m',blue);k.across(X(0),X(1.3),72,'1.3 m',blue);k.text(X(1.7)+8,52,'臨界斷面',blue,'start');k.across(X(0),X(3),202,'');
 }),
 fig('破壞周長','臨界周界的邊長','穿孔剪力的破壞範圍',236,'柱子會帶著一塊混凝土一起往下穿。破壞面離柱面 d/2＝25 cm，所以是邊長 90 cm 的方框。框外的淨反力才會造成穿孔剪力。',k=>{
  const s=64,x=30,y=22,c=x+1.5*s,q=y+1.5*s;k.box(x,y,3*s,3*s,pale,ink);k.box(c-.45*s,q-.45*s,.9*s,.9*s,'#fff',rust);k.box(c-.2*s,q-.2*s,.4*s,.4*s,'#c9d4da');
  k.across(c-.45*s,c+.45*s,q-.45*s-12,'90 cm',rust);k.text(c,q+5,'柱');k.across(x,x+3*s,230,'3 m');k.upright(c+.45*s+12,q+.2*s,q+.45*s,'d/2',1,rust);
  k.text(236,70,'框外的土壓',teal,'start');k.text(236,92,'合力 196.56 tf',teal,'start');k.text(236,130,'周長 360 cm',rust,'start');k.text(236,152,'能擋 239.45 tf',blue,'start');
 })],
'past-reinforced-concrete-114-2':[
 fig('負彎矩 Mpr','負彎矩 Mpr','柱面負彎矩的內力',236,'上排 8-D32 拉力用 1.25 倍降伏強度，是 341.88。下緣的混凝土 210.05 加壓筋 131.83 與它平衡。力的單位 tf。',k=>{
  k.rc3({b:60,h:85,c:17.305,a:14.71,s:1.95,x:78,flip:true,Cc:'210.05',Ccy:14,na:'',rows:[{d:9,n:6,f:'131.83',fy:-5},{d:76,n:8,t:1,f:'341.88'}]});
 }),
 fig('地震造成的剪力','地震引起的剪力','端彎矩造成的剪力',226,'地震讓梁兩端同方向轉動，一端是負彎矩、另一端是正彎矩。兩者相加除以淨跨 9 m 就是 45.54。再加重力的 9，柱面剪力是 54.54。',k=>{
  const a=70,b=290,y=76;k.beam(a,b,y,8);k.box(a-22,40,22,72,'#e8edf0');k.box(b,40,22,72,'#e8edf0');k.load(a,b,y-3,'2 tf/m',{h:14});k.turn(a+4,y,false,'',{r:22,color:blue});k.turn(b-4,y,false,'',{r:22,color:blue});k.text(a-10,130,'232.51',blue);k.text(b+10,130,'177.34',blue);k.text(180,100,'9 m',blue);
  const X=t=>a+(b-a)*t,Y=v=>210-1.1*v;k.diag([[0,54.54],[1,36.54]],X,Y);k.text(a-6,Y(54.54)+8,'54.54',rust,'end');k.guide(`M${a} ${Y(45.54)}H${b}`);k.text(180,Y(45.54)+20,'地震 45.54',teal);k.text(b+8,Y(4),'剪力',grey,'start');
 }),
 fig('配置範圍','配置範圍','加密箍筋的位置',164,'柱面起 2 倍梁深、也就是 170 cm 內要加密，間距 12 cm。第一支離柱面不超過 5 cm。兩端都要做。',k=>{
  const X=c=>50+1.5*c,y=46,h=64;k.box(20,24,30,108,'#e8edf0');k.box(50,y,290,h,'#eef2f4');for(let c=5;c<=170;c+=12)k.line([[X(c),y+7],[X(c),y+h-7]],teal,2.2);k.line([[50,y+8],[338,y+8]],blue,2.4);k.line([[50,y+h-8],[338,y+h-8]],blue,2.4);
  k.across(50,X(170),152,'170 cm',teal);k.across(X(53),X(65),36,'12',teal);k.text(35,18,'柱',grey);
 })],
'past-reinforced-concrete-114-3':[
 fig('箍筋圍住的面積','圍起來的面積','箍筋中心線圍出的範圍',250,'抗扭只看箍筋中心線圍起來的框，不是梁的外緣。短邊、長邊各扣掉兩個 4.635。扭矩越大，這圈剪力流越大。單位 cm。',k=>{
  const s=2.7,x=120,y=36,g=4.635*s,w=40*s,h=70*s;k.box(x,y,w,h,'#eef2f4');k.box(x+g,y+g,30.73*s,60.73*s,pale,teal);k.bars(x+g+9,x+w-g-9,y+h-g-9,4,4.5);k.bars(x+g+9,x+w-g-9,y+g+9,2,4.5);
  k.arrow(x+g+24,y+g,x+w-g-24,y+g,'flow',rust);k.arrow(x+w-g,y+g+46,x+w-g,y+h-g-46,'flow',rust);k.arrow(x+w-g-24,y+h-g,x+g+24,y+h-g,'flow',rust);k.arrow(x+g,y+h-g-46,x+g,y+g+46,'flow',rust);
  k.across(x,x+w,24,'40');k.across(x+g,x+w-g,y+h+20,'30.73',teal);k.upright(x-14,y,y+h,'70',-1);k.upright(x+w+16,y+g,y+h-g,'60.73',1,teal);k.text(x+w/2,y+h/2-4,'面積',teal);k.text(x+w/2,y+h/2+16,'1866.2',teal);
 })],
'past-reinforced-concrete-114-4':[
 fig('應力公式','上緣應力','三種應力相加',224,'預力 P 造成均勻壓應力。自重和活載讓上緣受壓、下緣受拉。鋼腱往下偏 e，效果剛好相反。三張圖相加就是實際應力。',k=>{
  const y=44,h=128,one=(x,p,name,c)=>{k.line([[x,y],[x,y+h]],ink,1.8);const[q,r]=p;if(q*r>0)k.poly([[x,y],[x-q,y],[x-r,y+h],[x,y+h]],c,ink);else{k.poly([[x,y],[x-q,y],[x,y+h/2]],q>0?'#f8e3da':'#dbeaf9',ink);k.poly([[x,y+h/2],[x-r,y+h],[x,y+h]],r>0?'#f8e3da':'#dbeaf9',ink);}k.text(x-2,y+h+24,name);};
  k.box(18,y,46,h,'#eef2f4');k.guide(`M18 ${y+h/2}H64`);k.dot(41,y+h*.8);k.text(48,y+h*.8-8,'');k.upright(76,y+h/2,y+h*.8,'e',1);
  one(152,[32,32],'P/A','#f8e3da');one(230,[24,-24],'M/S');one(312,[-28,28],'Pe/S');k.text(172,y+h/2+5,'＋');k.text(264,y+h/2+5,'＋');
  k.text(160,214,'紅是壓應力，藍是拉應力',grey,'start');k.text(41,y+h+24,'斷面');
 }),
 fig('答案','答案','跨中鋼腱可以放的範圍',246,'最嚴的兩個條件留下來：傳遞時上緣不能拉裂，e 最多 37.24；使用時下緣不能拉裂，e 最少 −15.07。負值表示放在形心上方也還可以。單位 cm。',k=>{
  const s=1.7,x=60,y=24,Y=e=>y+(60+e)*s;k.box(x,y,40*s,120*s,'#eef2f4');k.box(x,Y(-15.067),40*s,(37.238+15.067)*s,pale,teal);k.guide(`M${x-6} ${Y(0)}H190`);k.text(x+20*s,Y(0)-6,'形心',grey);
  k.guide(`M${x+40*s} ${Y(37.238)}H190`);k.guide(`M${x+40*s} ${Y(-15.067)}H190`);k.upright(196,Y(0),Y(37.238),'下偏最多 37.24',1,rust);k.upright(196,Y(-15.067),Y(0),'上偏最多 15.07',1,rust);k.across(x,x+40*s,240,'40');k.upright(x-10,y,Y(60),'120',-1);
 })]
};
