// Rebuild the short-answer references from the five original courses.
const pi=Math.PI,g=9.80665;
export function legacyChecks(courseCheck,read){
 const t=2*pi/20,delta=Math.log(20/14),amp=1/Math.hypot(1-.75**2,.075);
 courseCheck(read('curriculum'),{
  1:[30,30,30*3-10*9/2,3],2:[8,4,8*2],4:[24,24,24*3/2],
  5:[-5*Math.sqrt(13)/3,-5*Math.sqrt(13)/3,10/3],6:[10,10*4,-10],7:[24,24,24*4/2],
  14:[5*4**3/120000,5000*4**4/160000,6,6,12000*6**3/(48*20000)],
  23:[-6*4**2/8,9,48-2*9,9,9**2/12,8000*3**4/160000,1000*3**3/60000,8*3*3/8,24-9]
 });
 courseCheck(read('dynamics-curriculum'),{
  2:[20,t,2000/40000],3:[20,t,0],4:[delta,delta/Math.hypot(delta,2*pi)],
  5:[.75,amp,.05*amp],6:[.05,.05*(1-Math.cos(2)),.1],
  7:[20,.05,40*Math.exp(-6*pi*.05/Math.sqrt(1-.05**2))],14:[20/15,Math.hypot(20,15),10,2*.05*10000*10],
  23:[1,t,1200*.3**2,45/(2*pi*108)]
 });
 const gd=2.65*9.81/1.5,eff=36+2*(20-9.81),ic=20/9.81-1;
 courseCheck(read('soil-curriculum'),{
  2:[gd,1.1*gd,.1*2.65/.5],3:[76,19.62,eff],4:[4/20,2e-5*3/5],5:[2e-5*10*4/20,ic,ic/.8],
  6:[17.5/1.08,17.5/1.08/17],7:[eff,1.2e-5,18/1.1,18/1.1/17,1e-5*8*3/24],
  14:[4,4*5,250,250-40,100-40]
 });
}
export function rcChecks(courseCheck,rc){
 const s=238,layer=3*387.1;
 function col(a){
  const c=a/.85,et=.003*(350/c-1),tension=Math.min(4200,2040000*et)*layer/100;
  const concrete=2.38*400*a,steel=(4200-s)*layer/100;
  const P=(concrete+steel-tension)/1000,M=(concrete*(200-a/2)+150*(steel+tension))/1e6;
  const phi=Math.min(.9,Math.max(.65,.65+(et-4200/2040000)/.012));
  return [P,M,phi*P,phi*M];
 }
 const a23=500-Math.sqrt(500**2-2*84.5/g*1e8/(.9*s*1000));
 const rect=(A,b,d)=>{const depth=A*4200/(s*b),moment=A*4200*(d-depth/2)/1e8;return [depth,moment,.9*moment];};
 const D=560-(40+9.53+25.4/2);
 const a7=D-Math.sqrt(D**2-2*220/g*1e8/(.9*s*300)),v6=2*71.33*4200*D/150/1e5;
 const area=(320-89.53)*(580-89.53),perimeter=2*(900-179.06);
 const t14=1.7*area*4200*Math.min(71.33/150,6*198.6/perimeter)/1e8,v14=1.06*Math.sqrt(280)*180*20/1000;
 courseCheck(rc,{
  2:rect(3*506.7,300,D),3:rect(4*506.7,900,D+100),4:col(170),5:[12/7,120*12/7/g],6:[142.66,.53*Math.sqrt(280)*300*D/1e5,v6,.75*(.53*Math.sqrt(280)*300*D/1e5+v6)],
  7:[a7*s*300/4200,a7,...col(187)],14:[.7133,area/100,area*.0085,perimeter/10,t14,.75*t14,v14,.75*v14],23:[900/g,.75,84.5/g,s*1000*a23/4200]
 });
}
export function steelReferences(){
 const lc=ratio=>ratio/Math.PI*Math.sqrt(2.5/2040),pn=(A,ratio)=>.85*A*2.5/Math.exp(.419*lc(ratio)**2);
 const Ix=(15*30**3-14.2*27.6**3)/12,An=1*(20-2*2.2+4**2/(4*6));
 const checks={
  st_c02_area:[2*15*1.2+.8*27.6,'cm²'],st_c02_rx:[Math.sqrt(Ix/58.08),'cm'],st_c02_sx:[Ix/15,'cm³'],
  st_c03_lrfd_strength:[36,'tf'],st_c03_asd_strength:[24,'tf'],
  st_c04_an:[An,'cm²'],st_c04_ae:[.85*An,'cm²'],st_c04_yield_strength:[45,'tf'],st_c04_fracture_strength:[.75*4.1*.85*An,'tf'],
  st_c05_path_a_strength:[.75*Math.min(.6*4.1*15+4.1*4,.6*4.1*15+2.5*4.5),'tf'],st_c05_path_b_strength:[.75*Math.min(.6*4.1*12+4.1*5.5,.6*4.1*12+2.5*6),'tf'],
  st_c06_slenderness_x:[360/5.5,'—'],st_c06_slenderness_y:[360/3.5,'—'],st_c06_strength_x:[pn(60,360/5.5),'tf'],st_c06_strength_y:[pn(60,360/3.5),'tf'],
  st_w07a_slenderness_y:[120,'—'],st_w07a_strength_y:[pn(60,120),'tf'],st_w07b_yield_strength:[40.5,'tf'],st_w07b_fracture_strength:[.75*4.1*.85*14.5,'tf'],
  st_c07_mn:[20-10*2/6,'tf·m'],st_c07_design_strength:[15,'tf·m'],st_w23b_axial_ratio:[.5,'—'],st_w23b_moment_ratio:[.375,'—'],st_w23b_interaction:[5/6,'—'],
  st_w23a_nominal_strength:[18,'tf·m'],st_w23a_strength:[16.2,'tf·m'],st_w14b_nominal_strength:[24,'tf'],st_w14b_strength:[18,'tf']
 };
 return checks;
}
