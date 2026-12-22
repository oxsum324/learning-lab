// Symbolic diagrams for the seven sets. Geometry and labels show given data only.
export function focusSketch(id,{path,rect,dot,label,arrow,pin,bars,datum,ink,teal,accent,sand,blue}){
 function udl(x,y,w){
  path('M'+x+' '+y+'h'+w,accent);
  for(let i=0;i<=4;i++)arrow(x+w*i/4,y,x+w*i/4,y+26);
 }
 function base(x,y){path('M'+(x-17)+' '+y+'h34',ink,5,false,{'data-support':'fixed'});}
 function spring(x,y){path('M'+x+' '+y+'v8l-6 5 12 8 -12 8 12 8 -6 5v8',teal,2);}
 function axes(x=47){path('M'+x+' 28V166H311');}
 function I(x){
  rect(x,34,100,13);rect(x+45,47,10,104);rect(x,151,100,13);
  datum(x-20,99,x+120,99);datum(x+50,22,x+50,180);
 }
 switch(id){
  case 'structural-analysis:0':
   path('M25 62H198M198 112H313',ink,4);
   path('M25 42V83M313 91V135',ink,6,false,{'data-support':'fixed'});
   spring(198,62);udl(36,30,153);udl(208,80,96);
   label(33,103,'A');label(176,86,'B');label(180,130,'C');label(308,155,'D');
   label(75,125,'均載 w');label(213,147,'彈簧 k',teal);
   return '兩自由端由同一支豎向彈簧連結';
  case 'structural-analysis:1':
  case 'structural-analysis:2':{
   const wheel=id.endsWith('1');
   path('M29 109H308',teal,5);
   pin(151,109,true);
   if(wheel){
    pin(29,109);pin(308,109,true);arrow(206,42,206,105);label(206,30,'P');
    arrow(95,67,172,67,blue);label(111,50,'行進');
   }else{
    path('M29 85V134',ink,6,false,{'data-support':'fixed'});pin(308,109);
    udl(39,74,100);udl(161,74,139);label(90,54,'w');label(230,54,'q');
   }
   label(29,155,'A');label(151,155,'B');label(308,155,'C');
   return '兩跨連續梁，B 處梁連續';
  }
  case 'structural-analysis:3':
   path('M80 166V55H263V166',teal,5);base(80,166);base(263,166);
   arrow(21,55,75,55);label(34,40,'P');label(80,189,'A');label(80,39,'B');
   label(263,39,'C');label(263,189,'D');label(170,80,'梁跨 L');label(126,128,'柱高 h');
   return '雙固定腳門架承受節點水平力';
  case 'structural-analysis:4':
   path('M49 145L170 67',accent,5);path('M170 67L291 145',teal,5);
   pin(49,145);pin(291,145);dot(170,67);arrow(170,17,170,59);arrow(177,67,254,67);
   label(148,33,'P');label(230,49,'H');label(149,59,'C');label(49,183,'A');label(291,183,'B');label(123,135,'升溫',accent);
   return '左桿自由熱伸長，兩支承均無位移';
  case 'reinforced-concrete:0':
   path('M44 25H238V56H197V179H85V56H44Z',teal,2);
   bars(103,145,4,25);bars(103,164,4,25);
   label(278,47,'翼板');label(264,104,'腹板');label(266,162,'兩排拉筋');
   return 'T 梁底部兩排各四支拉筋';
  case 'reinforced-concrete:1':
   rect(46,27,108,150);rect(56,37,88,130,'none',teal);
   bars(66,48,4,23);bars(66,156,4,23);
   datum(197,27,197,177);path('M197 27H252L164 156H197',accent);
   label(283,33,'壓');label(232,163,'拉');label(251,104,'應變');
   return '柱兩面配筋與線性應變示意';
  case 'reinforced-concrete:2':
   rect(138,18,64,170);rect(28,70,284,62,sand,ink);
   path('M33 80H305M33 122H305',accent,3);datum(170,18,170,188);
   label(70,51,'連續梁');label(257,51,'連續梁');label(253,168,'連續柱');
   return '梁柱接頭立面，橫向無梁';
  case 'reinforced-concrete:3':
   rect(48,23,106,157);datum(32,101,299,101);
   dot(101,148,7,accent);arrow(285,148,165,148);label(231,132,'有效預力');
   label(236,86,'形心軸');label(101,197,'梁底');
   return '鋼腱位於斷面形心下方';
  case 'reinforced-concrete:4':
   rect(18,31,138,138);rect(65,78,44,44,sand,ink);
   rect(184,117,141,39);rect(236,52,37,65,sand,ink);
   path('M191 147H317',accent,2);arrow(254,10,254,43);
   for(let i=0;i<5;i++)arrow(193+i*31,188,193+i*31,160,blue);
   label(87,192,'平面');label(210,89,'剖面');
   return '中心柱方形基腳與均布淨反力';
  case 'steel-structures:0':
   rect(47,28,244,150);arrow(47,105,10,105);arrow(291,105,328,105);
   for(const [x,y] of [[120,61],[120,142],[206,61],[206,142],[245,101]])dot(x,y,7,'white');
   datum(120,28,120,178);path('M206 28V61L245 101L206 142V178',accent,2,true);
   label(165,198,'直線與折線候選路徑');
   return '受力平行長邊，兩條淨斷面路徑示意';
  case 'steel-structures:1':
   I(34);path('M246 48V155',teal,6);arrow(246,7,246,43);arrow(246,198,246,160);
   path('M246 103l19 -10v20Z');label(294,108,'側撐');label(170,93,'x');label(99,22,'y');
   return '雙對稱鋼柱與單向柱中側撐位置示意';
  case 'steel-structures:2':
   path('M54 111H285',teal,5);pin(54,111);pin(285,111,true);
   udl(54,77,231);arrow(6,111,48,111);arrow(333,111,291,111);
   label(168,57,'均布載重');label(168,159,'僅兩端側撐');
   return '受軸壓與均布載重的簡支梁柱';
  case 'steel-structures:3':
   path('M67 40V166M170 40V166',teal,8);datum(119,27,119,181);datum(30,103,298,103);
   arrow(291,45,291,103);dot(119,103);label(292,30,'P');label(204,91,'偏心距 e');label(119,197,'銲道間距 b');
   return '銲群平面與外力作用線';
  case 'steel-structures:4':
   path('M75 175V30H259V175M75 105H259',ink,4);
   path('M75 175L167 105L259 175M75 105L167 30L259 105',teal,3);
   pin(75,175);pin(259,175);arrow(15,30,67,30);arrow(15,105,67,105);
   label(167,91,'上層');label(167,166,'下層');
   return '兩層對稱斜撐與簡支樓梁';
  case 'structural-dynamics:0':
   path('M40 47V144H242',ink,4);
   path('M40 74H60l7 -8 12 16 12 -16 12 16 12 -16 8 8H158',teal,2);
   path('M40 115H77M114 104H77V126H114M99 106V124M99 115H158',ink,2);
   rect(158,58,84,72);dot(176,136);dot(224,136);
   arrow(250,90,320,90);arrow(246,144,318,144);
   label(200,99,'m');label(282,71,'x(t)');label(278,169,'y(t)');label(95,51,'k');label(138,105,'c');
   return '以水平方向地動與絕對位移為正，彈簧及阻尼器並聯';
  case 'structural-dynamics:1':
  case 'structural-dynamics:2':
   path('M70 167V38H220V167M70 102H220',teal,3);
   rect(61,30,168,16,sand,ink);rect(61,94,168,16,sand,ink);
   base(70,167);base(220,167);
   label(147,75,'二樓');label(147,140,'一樓');
   if(id.endsWith('1'))arrow(234,102,314,102);else arrow(242,167,316,167);
   return id.endsWith('1')?'第一樓層受簡諧力':'兩層同向地動輸入';
  case 'structural-dynamics:3':
   rect(129,54,83,40);path('M33 46V104M33 76H52l7 -7 12 14 12 -14 12 14 12 -14 8 7H129');
   dot(145,102);dot(193,102);path('M112 107H228M170 94L226 175',ink,3);
   datum(170,94,170,184);dot(226,175,8,accent);label(251,167,'m');label(169,80,'M');
   arrow(217,71,308,71);label(255,56,'P');label(224,132,'L');
   return '可動台車、無質量擺桿與集中質量';
  case 'structural-dynamics:4':
   axes();label(31,29,'ζ');label(307,188,'ω');
   dot(107,108,5,teal);dot(249,66,5,teal);
   datum(107,108,107,166);datum(249,66,249,166);
   label(107,89,'校準一');label(249,47,'校準二');
   return '以兩個圓頻率與阻尼比校準';
  case 'soil-foundations:0':
   rect(66,23,117,158,'white',ink);rect(66,57,117,43,'#d5edf9',blue);rect(66,100,117,81,sand,ink);
   label(235,48,'空氣');label(235,85,'水');label(235,148,'土粒');
   return '固定體積的三相圖';
  case 'soil-foundations:1':
   rect(54,61,226,85,sand,ink);label(163,107,'飽和黏土層');
   for(let i=0;i<6;i++)arrow(67+i*40,23,67+i*40,54);
   label(166,174,'排水邊界依題設');
   return '均布載重下的一維壓密層';
  case 'soil-foundations:2':
   rect(56,39,132,141,sand,ink);path('M43 39H206M43 144H206',blue,3);
   datum(56,103,220,103);dot(124,103,4,accent);label(259,44,'地表');label(263,108,'觀察點');label(265,149,'原水位');
   return '水位升至地表，應力比較固定在同一點';
  case 'soil-foundations:3':
   rect(99,51,203,116,sand,ink);rect(99,118,203,49,'#d5edf9',blue);
   path('M99 50V170H30',teal,7);label(211,99,'回填砂');label(214,149,'浸水區');
   for(let i=0;i<5;i++)arrow(126+i*38,11,126+i*38,46);
   return '光滑牆背、地面超載與局部浸水';
  case 'soil-foundations:4':
   rect(124,53,92,100,sand,ink);
   arrow(170,11,170,48);arrow(170,197,170,158);
   arrow(60,103,120,103);arrow(280,103,220,103);label(78,90,'圍壓');label(213,31,'軸壓');
   return '三軸壓縮，最大主應力沿試體軸向';
  default:throw Error('缺少複合題圖 '+id);
 }
}
