import {fig,ink,teal,rust,blue,grey,pale,steel} from '../step-parts.js?v=0.70.0';

const D=(r,z)=>1/Math.sqrt((1-r*r)**2+(2*z*r)**2),T=(r,z)=>D(r,z)*Math.sqrt(1+(2*z*r)**2);
const curves=(k,f,A)=>{const {X,Y}=A,top=k===null?0:Y(6);for(const [z,c] of [[.01,grey],[.05,teal],[.2,rust]]){let run=[];const out=[];for(let i=0;i<=600;i++){const r=3.2*i/600,v=f(r,z);if(v<=6)run.push([X(r),Y(v)]);else if(run.length){out.push(run);run=[];}}out.push(run);for(const p of out)if(p.length>1)k.line(p,c,2.8);}return top;};

export const FIGURES={
'past-structural-dynamics-109-1':[
 fig('放大因子','動力放大因子','動力放大因子的曲線',226,'頻率比是 1 時共振，阻尼越大，尖峰越低：阻尼 20% 只有 2.5 倍。加阻尼器消能，就是把這個尖峰壓下來。',k=>{
  const A=k.axes({x:[0,3.3],y:[0,6.4],left:44,right:336,top:26,bottom:176,xName:'頻率比',yName:'放大因子'}),{X,Y}=A;curves(k,D,A);k.dot(X(1),Y(2.5));k.text(X(1),194,'1');k.guide(`M${X(1)} ${Y(0)}V${Y(6.2)}`);k.text(X(1.32),Y(5.4),'阻尼 1%、5%，尖峰超出圖面',teal,'start');k.text(X(1.32),Y(2.6),'阻尼 20%，最多 2.5',rust,'start');k.text(X(0)-6,Y(1)+5,'1',ink,'end');
 }),
 fig('傳導比','被動傳導率','傳到結構的加速度',226,'頻率比超過 1.414，傳上去的加速度就比地面小，這就是隔震。過了這點，阻尼越大反而傳得越多。',k=>{
  const A=k.axes({x:[0,3.3],y:[0,6.4],left:44,right:336,top:26,bottom:176,xName:'頻率比',yName:'傳導比'}),{X,Y}=A;k.poly([[X(1.4142),Y(0)],[X(3.2),Y(0)],[X(3.2),Y(6)],[X(1.4142),Y(6)]],pale);curves(k,T,A);k.guide(`M${X(0)} ${Y(1)}H${X(3.2)}`);k.dot(X(1.4142),Y(1));k.text(X(1.4142),194,'1.414',rust);k.text(X(2.35),Y(4.4),'隔震有效的範圍',teal);k.text(X(2.35),Y(2.6),'阻尼 20% 在上面',rust);k.text(X(0)-6,Y(1)+5,'1',ink,'end');
 })],
'past-structural-dynamics-109-2':[
 fig('累計','累積','有效質量累積到多少',156,'只用第一振態是 92.07%，還不到 95%。加上第二振態變成 99.55%，超過門檻，所以取兩個振態就夠了。',k=>{
  const x=30,s=3;k.box(x,58,92.067*s,34,pale,teal);k.box(x+92.067*s,58,7.4878*s,34,'#f8e3da',rust);k.line([[x+95*s,44],[x+95*s,106]],blue,2.6,'6 5');k.text(x+46*s,80,'第一振態 92.07%',teal);k.text(x+95*s,34,'95% 門檻',blue);k.text(340,124,'第二振態 7.49%',rust,'end');k.guide(`M${x+97*s} 92V108`);
 }),
 fig('SRSS','屋頂最大位移','兩個振態的屋頂位移',222,'第一振態讓屋頂移 250.4 mm，第二振態只有 8.7 mm。平方和開根號後是 250.6 mm，幾乎全由第一振態決定。',k=>{
  const b=160,y=[118,76,34],d=(x,v,n,c,t,s)=>{k.guide(`M${x} ${b}V26`);k.ground(x-20,x+20,b);k.line([[x,b],...v.map((q,i)=>[x+q*s,y[i]])],c,3);v.forEach((q,i)=>k.dot(x+q*s,y[i],4.5,c));k.text(x+v[2]*s+(v[2]<0?-10:10),y[2]+5,t,c,v[2]<0?'end':'start');k.text(x,b+28,n);};
  d(60,[.46346,.86379,1],'第一振態',teal,'250.42',56);d(262,[1.24698,.55496,-1],'第二振態',rust,'−8.69',22);k.text(180,213,'屋頂位移 mm，第二振態有放大',grey);
 })],
'past-structural-dynamics-109-3':[
 fig('累計','累積','有效質量累積到多少',156,'第一振態占 87.40%，還不到 95%。加上第二振態的 8.69%，累積 96.08%，超過門檻，取兩個振態。',k=>{
  const x=30,s=3;k.box(x,58,87.399*s,34,pale,teal);k.box(x+87.399*s,58,8.6856*s,34,'#f8e3da',rust);k.box(x+96.085*s,58,3.915*s,34,'#fff',grey);k.line([[x+95*s,44],[x+95*s,106]],blue,2.6,'6 5');k.text(x+43*s,80,'第一振態 87.40%',teal);k.text(x+95*s,34,'95% 門檻',blue);k.text(340,124,'第二振態 8.69%',rust,'end');k.guide(`M${x+91*s} 92V108`);
 }),
 fig('頻率比 β','頻率比','兩個振態的頻率差多遠',206,'兩個頻率很接近時，相關係數接近 1，振態會互相影響。本題頻率差 2.92 倍，係數幾乎是零，所以 CQC 和 SRSS 的答案差不多。',k=>{
  const {X,Y,plot}=k.axes({x:[.6,3.3],y:[0,1.12],left:46,right:336,top:26,bottom:158,xName:'頻率比 β',yName:'相關係數'}),z=.03,f=b=>8*z*z*(1+b)*b**1.5/((1-b*b)**2+4*z*z*b*(1+b)**2);plot(f,.6,3.2,teal,3,'none',400);k.dot(X(1),Y(1));k.dot(X(2.9158),Y(f(2.9158)));k.guide(`M${X(1)} ${Y(0)}V${Y(1)}`);k.text(X(1),176,'1');k.text(X(2.9158),176,'2.92',rust);k.text(X(1)+12,Y(1)+5,'頻率相同',teal,'start');k.text(X(2.6),Y(.16),'幾乎不相關',rust);
 })],
'past-structural-dynamics-109-4':[
 fig('最大考量地震','最大考量地震：50 年內','50 年內遇到的機率',156,'房子用 50 年，中小地震幾乎一定會遇到，設計地震大約一成，最大考量地震只有 2%。越少遇到的地震，容許的損壞越多。',k=>{
  k.compare([['中小地震',81.112,'81.1%'],['設計地震',9.9918,'10.0%',blue],['最大考量',1.9801,'2.0%',rust]],{x:88,y:20,scale:2.5,step:38,h:22});
 }),
 fig('兩者的比','中小度地震和設計地震的比','哪一個地震力比較大',206,'兩者的比是 F_u/3。韌性很好的結構，設計地震折減得多，F_u 超過 3 時，中小地震的力反而比較大。',k=>{
  const {X,Y,plot}=k.axes({x:[1,4.6],y:[0,1.7],left:46,right:336,top:26,bottom:158,xName:'折減係數 F_u',yName:'V＊/V'});plot(u=>u/3,1,4.5);k.guide(`M${X(1)} ${Y(1)}H${X(4.5)}`);k.guide(`M${X(3)} ${Y(0)}V${Y(1)}`);k.dot(X(3),Y(1));k.text(X(1)-6,Y(1)+5,'1',ink,'end');k.text(X(3),176,'3');k.text(X(2),Y(1.16),'設計地震控制');k.text(X(3.9),Y(.72),'中小地震控制',rust);
 })]
};
