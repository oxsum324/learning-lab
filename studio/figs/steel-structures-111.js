import {fig,ink,teal,rust,blue,grey,pale,steel,peach} from '../step-parts.js?v=0.69.0';

export const FIGURES={
'past-steel-structures-111-1':[
 fig('內寬','板的內寬','箱柱斷面',214,'寬厚比用兩側板之間的淨寬，不是外寬。外寬 80 扣掉兩片 3.2 cm 的板，剩 73.6。單位 cm。',k=>{
  const s=1.95,x=102,y=26,w=80*s,t=3.2*s;k.box(x,y,w,w,steel);k.box(x+t,y+t,w-2*t,w-2*t,'#fff');k.across(x+t,x+w-t,y+w/2,'73.6',teal);k.across(x,x+w,206,'80');k.upright(x+w+16,y,y+t,'3.2',1);k.guide(`M${x+w/2} ${y-6}V${y+w+6}`);
 }),
 fig('互制值','互制值','壓力和彎矩一起用掉多少',148,'整條是強度的上限 1。壓力先用掉 0.433，兩個方向的彎矩再加上去，合計 0.642，還沒碰到上限。',k=>{
  const x=30,s=290,y=44,p=.43265,m=.64226;k.box(x,y,s,34,'#fff');k.box(x,y,p*s,34,peach,rust);k.box(x+p*s,y,(m-p)*s,34,pale,teal);k.text(x+p*s/2,y+23,'壓力 0.433',rust);k.text(x+(p+m)/2*s,y+23,'彎矩',teal);k.text(x+(m+1)/2*s,y+23,'剩餘',grey);
  k.across(x,x+m*s,108,'合計 0.642');k.text(x+s,34,'1',ink);k.text(x,34,'0',ink);
 })],
'past-steel-structures-111-2':[
 fig('孔邊有效寬','有效寬度的上限','孔邊的受拉斷面',226,'插銷往右拉。通過孔中心的斷面被切成兩邊，靠外側的淨寬 65 mm。規範每側最多只能算 56 mm，圖中深色就是有效部分。',k=>{
  const s=.56,x=30,y=26,H=300*s,r=50*s,cx=x+230,cy=y+H-115*s;k.box(x,y,230+115*s,H,steel);k.ring(cx,cy,r);k.box(cx-4,cy+r,8,56*s,teal,teal);k.box(cx-4,cy-r-56*s,8,56*s,teal,teal);
  k.force(cx,cy,cx+92,cy,'450 kN',rust,[cx+66,cy-10]);k.arrow(x+60,y+H/2,x+8,y+H/2,'force',rust);k.text(cx-14,cy-r-10,'56',teal,'end');k.text(cx-14,cy+r+20,'56',teal,'end');k.text(cx-r-6,cy+5,'孔徑 100',blue,'end');k.across(cx+r,cx+r+65*s,214,'65');k.text(x+52,y+22,'板寬 300',blue);
 }),
 fig('剪斷面積','破壞線的長度','孔後方被剪出',210,'插銷可能把孔後方的鋼板整塊推出去。剪開的是上下兩條線，每條長度＝端部淨距 65＋半個孔 50＝115 mm，再乘板厚 20。',k=>{
  const s=1.05,cx=130,cy=96,r=50*s,e=cx+r+65*s;k.poly([[30,20],[e,20],[e,178],[30,178]],steel,ink);k.poly([[cx,cy-r],[e,cy-r],[e,cy+r],[cx,cy+r]],peach);k.ring(cx,cy,r);k.line([[cx,cy-r],[e,cy-r]],rust,3.2,'8 5');k.line([[cx,cy+r],[e,cy+r]],rust,3.2,'8 5');
  k.force(cx,cy,e+44,cy,'',rust);k.across(cx,e,cy-r-14,'115',rust);k.text(cx-14,cy+5,'孔 100',blue);k.across(cx+r,e,cy+r+30,'65');k.text(e+10,cy-14,'拉力',rust,'start');
 }),
 fig('最小的','四種破壞方式','四種壞法的可用強度',196,'哪一種最先壞，強度就由它決定。孔邊拉斷 504 最小，仍大於需要的 450。單位 kN。',k=>{
  k.compare([['整片降伏',1242,'1242'],['孔邊拉斷',504,'504',rust],['剪斷',621,'621'],['孔壁承壓',621,'621']],{x:86,y:22,scale:.18,step:34,limit:[450,'需要 450']});
 })],
'past-steel-structures-111-3':[
 fig('柱續接處','柱的續接','重要銲道在哪裡',236,'地震時彎矩在梁端和柱腳最大，柱可能受拉。所以要特別檢查三個位置：梁翼板與柱面、柱續接處、柱與底板。',k=>{
  const y=214;for(const x of[96,264]){k.box(x-9,24,18,y-24,steel);k.box(x-24,y,48,8,'#b9c6ce');}for(const Y of[60,140]){k.box(105,Y-9,150,18,steel);}
  for(const x of[96,264])k.line([[x-14,100],[x+14,100]],rust,4);for(const [a,b] of[[105,60],[255,60],[105,140],[255,140]]){k.line([[a,b-11],[a,b+11]],teal,4);}for(const x of[96,264])k.line([[x-14,y],[x+14,y]],blue,4);
  k.text(180,48,'梁翼板與柱面',teal);k.text(180,104,'柱續接',rust);k.text(180,218,'柱與底板',blue);k.guide('M112 100H146');k.guide('M214 100H248');k.guide('M126 213H144');k.guide('M216 213H234');
 }),
 fig('超音波 UT','超音波檢驗 UT','超音波怎麼找內部缺陷',196,'探頭斜著把聲波送進鋼板，遇到未熔合或夾渣就反射回來。所以它能找銲道內部的缺陷，磁粉和目視只看得到表面。',k=>{
  k.box(20,90,320,60,steel);k.poly([[200,90],[250,90],[232,150],[218,150]],'#c9b8a8',ink);k.box(74,68,40,22,'#dbeaf9',blue);k.text(94,58,'探頭',blue);k.line([[100,90],[160,150],[214,98]],teal,2.4,'7 5');k.arrow(160,150,212,100,'flow',teal);k.line([[212,94],[224,122]],rust,4);
  k.text(225,78,'銲道',ink);k.text(290,124,'缺陷',rust);k.guide('M228 114H270');k.text(130,174,'聲波在板內反射',teal);
 })],
'past-steel-structures-111-4':[
 fig('什麼時候梁比較強','強梁弱柱的條件','鋼材 A 的所有組合',262,'橫軸是柱的降伏強度，縱軸是梁的。正方形是所有可能組合。斜線以上的三角形，梁比柱強，就是不想要的情形。三角形佔 15.625%。',k=>{
  const X=v=>84+(v-300)*.95,Y=v=>212-(v-300)*.95;k.box(X(300),Y(500),190,190,'#eef2f4');k.poly([[X(300),Y(375)],[X(400),Y(500)],[X(300),Y(500)]],peach,rust);k.line([[X(300),Y(375)],[X(400),Y(500)]],rust,3);
  k.text(X(300)-6,Y(300)+5,'300',blue,'end');k.text(X(300)-6,Y(375)+5,'375',rust,'end');k.text(X(300)-6,Y(500)+8,'500',blue,'end');k.text(X(300),232,'300',blue);k.text(X(400),232,'400',rust);k.text(X(500),232,'500',blue);k.text(X(400),254,'柱的降伏強度 MPa',grey);k.text(14,120,'梁',grey,'start');
  k.guide(`M${X(400)} ${Y(500)}V${Y(300)}`);k.text(X(328),Y(462),'失敗',rust);k.text(X(430),Y(390),'柱較強',teal);k.text(X(400)+10,Y(480),'y＝1.25x',rust,'start');
 }),
 fig('用途','兩種鋼材的機率差幾倍','鋼材 B 的所有組合',214,'鋼材 B 限制在 300～400，三角形只剩一小角，機率 2.5%。限制降伏強度的上限，就是避免梁意外變得比柱強。',k=>{
  const s=1.6,X=v=>110+(v-300)*s,Y=v=>184-(v-300)*s;k.box(X(300),Y(400),100*s,100*s,'#eef2f4');k.poly([[X(300),Y(375)],[X(320),Y(400)],[X(300),Y(400)]],peach,rust);k.line([[X(300),Y(375)],[X(320),Y(400)]],rust,3);
  k.text(X(300)-6,Y(300)+4,'300',blue,'end');k.text(X(300)-6,Y(400)+5,'400',blue,'end');k.text(X(300)-6,Y(375)+10,'375',rust,'end');k.text(X(300)+4,206,'300',blue);k.text(X(400),206,'400',blue);k.text(X(320)+6,Y(400)-6,'320',rust);k.text(X(400)+12,Y(385),'失敗 2.5%',rust,'start');k.text(X(350),Y(350),'柱較強',teal);
 })]
};
