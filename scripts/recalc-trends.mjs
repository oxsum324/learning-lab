import {solve2,calc,close} from './recalc-models.mjs';
import * as exam from './recalc-exam.mjs';
const {PI:pi,sqrt,hypot,tan,exp,log,log10,min,max}=Math,rad=pi/180;
export function trendRefs(){
 const refs={};
 for(const group of Object.values(exam))group((id,...values)=>refs[id]=values);
 const sd1=refs['sd-e1'];
 const added={'sd-e1':.5*1e7*((sd1[8]-sd1[7])/1000)**2};
 const add=(id,values,x)=>{refs[id]=values;added[id]=x;};
 // Structural analysis. Condense the two equal top rotations.
 add('sa-t1',[120/6,3000/24000,120e3/(6000-3000/4)],120*250/4+750-6000);
 const flex=6**3/3/20000,free=16*6**4/8/20000,R=(free-.018)/flex;
 add('sa-t2',[free/flex,R,16*18-R*6],1000*free);
 const influence=x=>max(0,min(x*8/12,(12-x)/3));
 const maxM=max(...[0,2,4,6,12,14].map(x=>40*influence(x)+60*influence(x-2)));
 add('sa-t3',[influence(4),maxM],(350-5*16)/maxM);
 const portal=spring=>{
  const [v,t]=solve2(9000+spring,-18000,-9000,60000,126,0);
  const M=9000*v-12000*t;
  return [126/v,1000*v,1000*t,M];
 };
 add('sa-t4',portal(0),portal(2100)[3]);
 const ns=-60/.8,nb=-ns*.6;
 const disp=(2*ns*ns*5000/150000+nb*nb*6000/90000)/120,deg=nb/120*6000*12e-6;
 add('sa-t5',[ns,nb,disp,disp+30*deg],-disp/deg);
 // RC. Work in kgf, cm before converting axial forces and moments.
 const pc=(pi/480)**2*.4*12000*sqrt(280)*40**4/12/1.6/1000;
 const delta=(.6+.4*7.5/12)/(1-180/.75/pc);
 add('rc-t1',[pc,delta,12*delta],240/(1-.85/1.4));
 const T=4200*1.25*4*5.067,mp=T*(60-4-1.27-2.54/2-T/238/40/2)/1e5,vs=mp/3;
 const stirrup=2*126.7*2800*534.6/90/1e5;
 if(vs<9||12>=.05*280*40*60/1000||.75*stirrup>2*vs)throw Error('rc-t2 端區條件不符');
 add('rc-t2',[mp,vs+9,253.4/100,stirrup,.75*stirrup],(.75*stirrup-vs)/3);
 const S=30*60**2/6,stress=1/1800+15/S;
 add('rc-t3',[96,45,96000*stress-45e5/S],45e5/S/stress/800);
 const a=8+(5*8.143*4200/238-640)/30,c=a/.85;
 const dt=65-4-1.27-3.22/2-2*(3+3.22)/5;
 add('rc-t4',[a,c,3*((65-4-1.27-3.22/2)/c-1),.9*238*(640*(dt-4)+30*(a-8)*(dt-8-(a-8)/2))/1e5],640*238/4200);
 const cb=45*.003/.005,ab=.85*cb,cc=.238*40*ab,cs=4*5.067*(min(6.3*(1-5/cb),4.2)-.238);
 const ts=4*5.067*4.2,pn=cc+cs-ts,mn=cc*(.25-ab/200)+(cs+ts)*.20;
 add('rc-t5',[cb,pn,mn,100*mn/pn],.65*(mn-.25*pn));
 // Steel. Accumulate the two weld line integrals, combine orthogonal forces.
 const pe=(pi/400)**2*2040*12000,b1=1.28*pe/(pe-60)-.32;
 add('st-t1',[pe,b1,.3+8/9*b1/2],.7*36*9/8/b1);
 const j=40*(6**2+20**2/12),fr=hypot(360*10/j,.6+360*6/j),fw=fr/(.707*.8);
 add('st-t2',[.6,fr,fw],24*2.1/fw);
 add('st-t3',[3*24/3,4*24/(4*1.5),16],(4*24-2*8*4/2)/6);
 const str=s=>{const Fe=2040*(pi/s)**2;return 85*(2.5>2.25*Fe?.877*Fe:2.5*exp(-.419*2.5/Fe));};
 add('st-t4',[150,str(150),100,str(100)],.95*100*4-300);
 const net=1.2*(20-6.9+2*16/24),strength=min(.9*2.5*24,.75*4*net);
 add('st-t5',[15.4*1.2,net,strength,50/strength],sqrt(23*120));
 // Dynamics. Recover modes, project on the influence vector, then combine.
 const [w]=calc({model:'two-dof',params:{k:4000,m:10}}),r=400/(400-w*w);
 add('sd-t1',[w,2*pi/w,r],50*(1+r)**2/(1+r*r));
 const V=8000*.6/(1.4*1.5*2.4),heights=[4,8,12,16];
 add('sd-t2',[V,.4*V],heights.reduce((v,x)=>v+V*x*x/40,0));
 add('sd-t3',[2*pi*sqrt(12000/9.81/7500),1e3*.35/1.4*12000/7500],100*1050/(2*pi*7500*.16));
 const decay=log(2)/2,wd=4*pi,wn=hypot(wd,decay),u=f=>1000/hypot(wn*wn-f*f,2*f*decay);
 add('sd-t4',[decay/wn*100,wn,wn*wn*1000,u(12)],u(sqrt(wn*wn-2*decay*decay)));
 const ratios=[[1,2,3,25],[2,-1,6,150]].map(([l,u,sa,w2])=>{
  const g=(l+u)/(l*l+u*u),mass=(l+u)*g;
  return [g,50*mass,100*sa*mass,1000*sa/w2*g*(u-l)];
 });
 const [lo,hi]=ratios,drift=hypot(lo[3],hi[3]);
 add('sd-t5',[lo[0],lo[1],hypot(lo[2],hi[2]),drift],drift*1.25/36);
 // Soil. Integrate piecewise stresses and keep drag as a demand.
 add('sf-t1',[2000*(.08*log10(1.5)+.4*log10(200/120)),.197*2],.848*8-.394);
 const thrust=6*6+4*6+(20-9.81)*8/3+9.81*8;
 add('sf-t2',[thrust,154/thrust],1.6*thrust-154);
 add('sf-t3',[95/(9.81*8),(20-9.81)*tan(rad*34)/20/tan(rad*20)],8-95/1.45/9.81);
 const [N,B]=solve2(100,1,180,1,320,560);
 add('sf-t4',[N,Math.asin((N-1)/(N+1))/rad,B/2/sqrt(N),250-(340-B)/(N-1)],245*(N-1)+B);
 const sand=.8*pi*8*.3*(72+152)/2,tip=pi*.4**2*720,per=.8*pi*.55*80;
 add('sf-t5',[sand,tip,(2000-tip-sand)/per,(9*per+sand+tip)/2.5],12+(2.5*928-tip-sand)/per);
 const A=(14.8*4+20)/6;
 refs['sa-x1']=[A,34.8-A,3*A-14.8,2*A,2,(17.4*6-14.8*2)/20,3*17.4-14.8];
 const pull=4*506.7*4200/100,d=pull/238/30,n=d/.85;
 const dx=56-4-.953-2.54/2;
 refs['rc-x1']=[pull,d,n,.003*(dx-n)/n,4200/2040000,pull/1000*(dx/100-d/200),1000*(40000/(.9*pull)+d/200)];
 const bolt=hypot(8*288/400,6+6*288/400),limit=24*8/bolt;
 add('ss-x1',[400,288,6,5.76,10.32,bolt,hypot(5.76,6-4.32),limit],limit*12);
 const [u1,u2]=solve2(100000,-40000,-40000,40000,300,480);
 add('sd-x1',[300,480,780,480,1000*u2,780/.009,480/.009],.5*(300*u1+480*u2));
 const base=pi*.16*3000,drag=pi*.8*12*30;
 add('sf-x1',[base,drag,(base+drag)/2.5,base/2.5-drag,(base/2.5-300)/(pi*.8*12)],drag*2.5/(pi*.16));
 close(u2,.025);return {refs,added};
}
