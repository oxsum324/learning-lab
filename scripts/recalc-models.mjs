// Second calculation path. Inputs are the stated data and boundary condition,
// never the stored fields. Use force equilibrium, compatibility and virtual work.
// SI in mechanics and soil. RC converts mm to cm, steel uses cm and tf.
import assert from 'node:assert/strict';
const {PI:pi,sin,cos,tan,hypot,sqrt,log10,min,max,abs}=Math,rad=pi/180;
export function close(a,b,title='',tol=2e-9){
 assert.ok(Number.isFinite(a)&&Number.isFinite(b)&&abs(a-b)<=tol*max(1,abs(b)),title+' '+a+' ≠ '+b);
}
export function solve2(a,b,c,d,x,y){
 const det=a*d-c*b;
 assert.ok(abs(det)>1e-12);
 const u=(d*x-b*y)/det,v=(a*y-c*x)/det;
 close(a*u+b*v,x,'row 1');close(c*u+d*v,y,'row 2');
 return [u,v];
}
function modes(k,m){
 // K = [[2k,-k],[-k,k]]. Recover eigenvalues via trace and determinant.
 const sum=3*k/m,prod=(k/m)**2;
 const hi=(sum+sqrt(sum**2-4*prod))/2;
 const lam=[prod/hi,hi];
 const r=lam.map(t=>2-t*m/k);
 for(let i=0;i<2;i++){
  close(k*(2-r[i]),lam[i]*m,'Kφ row 1');
  close(k*(r[i]-1),lam[i]*m*r[i],'Kφ row 2');
 }
 close(m*(1+r[0]*r[1]),0,'M orthogonality');
 return lam.map(sqrt);
}
function offset(p,h){
 const a=p.x1??p.L/3,b=p.x2??2*p.L/3;
 return h?[b,a]:[a,b];
}
function moment(p,h,z){
 const [a,b]=offset(p,h);
 const ordinate=t=>min(t,z)*(p.L-max(t,z))/p.L;
 return p.P1*ordinate(a)+p.P2*ordinate(b);
}
function ocr(p,q){
 const low=log10(min(q,p.pc)/p.s0),high=max(0,log10(q/p.pc));
 return p.H*(p.Cr*low+p.Cc*high)/(1+p.e);
}
export function calc({model,condition:h,params:p}){
 const {P,L,q,EI,EA,r,k,m,A,B,H,T,Z,d,fy,Fy,Fu,phi,w1,w2,omega}=p;
 const double=h?2:1,sign=h?-1:1;
 switch(model){
 case 'udl':return [q*L**2*(h?.5:.125),q*L*double/2];
 case 'point':case 'influence':{
  const b=L*(h?r:1-r),left=P*b/L;
  return model==='point'?[left,P-left,left*(L-b)]:[left,left/P];
 }
 case 'stability':return [3*(m-p.j)+r+Number(h),r+Number(h)];
 case 'truss':{
  const a=rad*(h?60:p.theta);
  return [P/2/sin(a),P/2/tan(a)];
 }
 case 'cantilever':return [P*L**3/3/EI/double,P*L**2/2/EI/double];
 case 'beam-deflection':case 'service':{
  const K=EI*(model==='service'?1/double:double);
  return [q*L**4/(76.8*K),model==='service'?K:q*L**3/24/K];
 }
 case 'axial':return [P/(double*EA/L),double*EA/L];
 case 'force-flexibility':case 'propped':{
  const free=q*L**4/8/EI,flex=L**3/3/EI,R=h?0:free/flex;
  return model==='propped'?[R,q*L-R,L*(q*L/2-R)]:[free/double,flex/double];
 }
 case 'settlement':{const v=sign*p.delta/(L**3/3/EI);return [-v,v];}
 case 'joint':{const t=p.M/(p.k1+(h?0:p.k2));return [t,p.M-(h?0:p.k2*t)];}
 case 'truss-displacement':{
  const n=.5/sin(rad*p.theta);return [2*n*n*P*L/EA/double,P*n];
 }
 case 'point-deflection':return [P*L**3*double/(48*EI),P*L/4];
 case 'frame':return [P*p.a*double,P,P];
 case 'two-loads':{
  const [a,b]=offset(p,h);
  return [p.P1+p.P2-(p.P1*a+p.P2*b)/L,moment(p,h,L/2)];
 }
 case 'rc-flexure':case 'tbeam':{
  const width=p.bf??p.b*double,t=(p.hf??Infinity)/double;
  const tension=p.As*fy/100,stress=.85*p.fc,area=tension/stress*100;
  const flange=min(area,width*t),web=area-flange,depth=flange/width+web/(p.bw??width);
  const cy=(flange**2/width+web*(depth+flange/width))/(2*area);
  const beta=({210:.85,280:.85,350:.80,420:.75})[p.fc];
  assert.ok(beta&&p.beta1===beta,'pressure block depth ratio '+model);
  const c=depth/beta;
  const nearest=p.gap?p.h-p.cover-({10:9.53,13:12.7})[p.tieSize]-1.5*({29:28.7,32:32.2})[p.mainSize]-p.gap:d;
  assert.ok(p.ecu*(nearest/c-1)>=fy/p.Es,'tensile steel not yielded '+model+' '+JSON.stringify(p));
  return [tension*(d-cy)/1e6,depth];
 }
 case 'rc-column':{
  const net=(p.Ag-p.Ast)/100;
  return [(net*p.fc*(h?.8:p.alpha)+p.Ast/100*fy)/1000,net*100];
 }
 case 'magnify':{const v=max(1,(.45-.3*m)/(.75-r*(h?1.5:1)));return [p.M2*v,v];}
 case 'rc-shear':{
  // Independently work in mm, with stress still in kgf/cm².
  const A=p.barCount*({10:71.33,13:126.7})[p.barSize],s=p.s*double,b=p.b;
  const f=Math.sqrt(p.fc),yieldPerWidth=fy*A/(b*s);
  const rho=506.7*p.outerCount/(b*d),size=Math.sqrt(Math.min(1,500/(250+d)));
  const coeff=yieldPerWidth>=Math.max(3.5,f/5)?.53:Math.min(1.33,2.12*size*rho**(1/3));
  const C=coeff*f*b*d/1e5,S=A*fy*d/s/1e5,V=.75*(S+C);
  return [V-p.Vu,A,C,S,V];
 }
 case 'torsion':{
  const [db,one]=({10:[9.53,71.33],13:[12.7,126.7]})[p.tieSize];
  const offset=2*p.cover+(h?40:0)+db,w=p.b-offset,d=p.h-offset;
  const area=w*d,perimeter=2*(w+d);
  const stress=Math.min(one/p.s,6*198.6/perimeter)*fy/100;
  const nominal=1.7*area*stress/1e6;
  return [.75*nominal-T,one/100,area/100,area*.0085,perimeter/10,nominal,.75*nominal];
 }
 case 'development':{
  const kg=(p.barSize?({13:1.267,16:1.986,19:2.865,22:3.871,25:5.067,29:6.469,32:8.143})[p.barSize]:pi*(p.db/20)**2)*p.fs;
  return [10*kg/(pi*p.db/10*p.tau*(h?.8:1)),kg/1000];
 }
 case 'slab':{const v=q*L**2/(h?12:8);return [v,v*1e5/fy/(p.z/10)*100];}
 case 'punch':{const a=p.bo/10*d/10*(h?1.2:1);return [1000*p.Vu/a,a*100];}
 case 'capacity':case 'steel-capacity':case 'rc-capacity':return [(2*p.M+sign*q*L*L/2)/L,2*p.M/L];
 case 'prestress':case 'prestress-range':{
  const stress=1000*P/(A/100),bend=sign*P*1e5*p.e/Z;
  return model==='prestress'?[stress+bend,stress-bend]:[min(1,p.fc/double/stress-1)*Z/A,stress];
 }
 case 'loss':{const v=p.P0-p.ri*p.P0;return [v-(h?0:p.rl*v),v];}
 case 'steel-tension':{const y=.9*Fy*p.Ag;return [min(y,.75*Fu*p.An*(h?.8:1)),y];}
 case 'block':{
  const s=.6*Fu*p.Av,t=Fu*p.At/double;
  return [min(s+t,s<=t?.6*Fy*p.Agv+t:Infinity,s>=t?s+Fy*p.Agt:Infinity),s];
 }
 case 'buckling':return [p.E*p.I*(pi/(p.K*L))**2,p.K*L];
 case 'steel-bending':return [(h?p.S:Z)*Fy/100,p.S*Fy/100];
 case 'ltb':return [sqrt(p.E*p.Iy*p.GJ*(pi/(p.Lb*double))**2)/100,p.Lb*double];
 case 'steel-shear':{const vy=Fy*p.Aw*.6;return [vy*p.Cv*(h?.8:1),vy];}
 case 'interaction':case 'steel-interaction':{
  const a=p.Pu/p.Pc,b=p.Mr*(h?1.5:1);
  if(model==='interaction')return [a+b,1-a];
  return a<.2?[a/2+b,1-a/2]:[(9*a+8*b)/9,9*(1-a)/8];
 }
 case 'bolt':return [p.V/p.n/double,p.n*double*p.Rn];
 case 'weld':return [p.F*(.707*p.w/10)*(p.L/10)*double,.707*p.w];
 case 'eccentric':{
  const J=4*hypot(p.a,p.b)**2,t=sign*p.V*p.e/J;
  return [hypot(t*p.b,t*p.a+p.V/4),J];
 }
 case 'plastic':return [(h?8:4)*p.Mp/L,h?3:1];
 case 'fatigue':{const v=p.dF/(A*(h?.8:1));return [v,v/p.allow];}
 case 'h-section':{
  const b=p.b/10,t=p.tf/10,w=p.tw/10*double,height=p.h/10,hw=height-2*t;
  const ix=2*b*t*(t*t/12+((height-t)/2)**2)+w*hw**3/12;
  return [ix,2*b*t+w*hw,2*ix/height];
 }
 case 'asdlrfd':return [phi*p.Rn*(h?.8:1),p.Rn/p.Omega];
 case 'classification':return [p.b*double/p.t/p.limit,p.b*double/p.t];
 case 'torsional':{const v=p.ECw*(pi/(L*double*p.r0))**2;return [p.GJ/p.r0**2+v,v];}
 case 'period':{const t=2*pi*sqrt(double*m/k);return [2*pi/t,t];}
 case 'free':return [hypot(p.u0,h?0:p.v0/omega),2*pi/omega];
 case 'damping':{
  const x=Math.log(p.ratio)/(double*2*pi),v=1/hypot(1,x);
  return [x*v,omega*v];
 }
 case 'harmonic':{const t=h?1:r,s=hypot(k*(1-t*t),2*p.z*k*t);return [p.F/s,k/s];}
 case 'impulse':return [double*p.I/m/omega,double*p.I/m];
 case 'spectrum':{const v=p.Sa*T*double/(2*pi);return [v*T*double/(2*pi),v];}
 case 'two-dof':return modes(double*k,m);
 case 'rayleigh':return solve2(1,w1*w1,1,w2*w2,2*w1*p.z*double,2*w2*p.z*double);
 case 'modal':{
  const v=sign*r,Lm=m+m*v,Mm=m+m*v*v;
  return [Lm**2/Mm,Lm/Mm];
 }
 case 'srss':return [sqrt(p.R1**2+p.R2**2+(h?2*p.rho*p.R1*p.R2:0)),abs(p.R1)+abs(p.R2)];
 case 'newmark':{const dt=p.dt/double,v=p.v0+dt*(p.a0+p.a1)/2;return [v,dt*(p.v0+v)/2];}
 case 'base-shear':{const f=p.V/(1+(h?3:2)*w2/w1);return [p.V-f,f];}
 case 'drift':return [double*p.delta/p.h,P/p.V*double*p.delta/p.h];
 case 'isolation':return [2*pi*sqrt(double*m/k),p.D*k/double];
 case 'bridge':{const v=3*EI*double/L**3;return [2*pi*sqrt(m/v),v];}
 case 'phase':{const w=p.e*(h?1:p.S)/p.Gs;return [w,9.81*p.Gs*(1+w)/(1+p.e)];}
 case 'effective':{const u=h?0:9.81*p.z;return [q+p.z*p.gamma-u,u];}
 case 'darcy':return [p.dh/(L/(k*A*double)),p.dh/L];
 case 'layer-k':{const x=(p.k1+p.k2)/2,y=2/(1/p.k1+1/p.k2);return [h?y:x,x/y];}
 case 'seepage':{const v=(p.Gs-1)/(1+p.e);return [v/p.i/(h?1.5:1),v];}
 case 'compaction':{const v=p.gamma*(h?.95:1)/(1+p.w);return [v/p.gdmax,v];}
 case 'stress-increment':{const R=hypot(p.z,h?0:r);return [1.5*P/(pi*p.z**2)*(p.z/R)**5,R];}
 case 'consolidation':{const f=p.s0+p.ds/double;return [H*p.Cc*(log10(f)-log10(p.s0))/(1+p.e0),f];}
 case 'consolidation-time':return [p.Tv*(H*double/2)**2/p.Cv,H*double/2];
 case 'mohr':{const v=p.sn/double*tan(rad*phi);return [p.c+v,v];}
 case 'triaxial':{const s=p.s3-(h?0:p.u);return [s+q,s];}
 case 'bearing':{const v=p.gamma*B*p.N/2;return [v/p.FS/(h?1.5:1),v];}
 case 'footing-eccentric':{const v=P/(B*L),e=sign*P*p.e/(L*B**2/6);return [v+e,v-e];}
 case 'pile':{const s=pi*p.D*L*p.fs;return [pi*(p.D/2)**2*p.qb+sign*s,s];}
 case 'pile-group':{const v=p.Q*p.eta*(h?.75:1);return [v*p.n,v];}
 case 'earth':{const v=sign*sin(rad*phi),coef=(1-v)/(1+v);return [coef*p.gamma*H**2/2,coef];}
 case 'wall':{const v=p.mu*p.W*(h?.7:1);return [v/P,v];}
 case 'uplift':{const v=A*9.81*p.h*(h?1.5:1);return [p.W/v,v];}
 case 'slope':return [tan(phi*rad)/tan(p.beta*rad)/double,tan(p.beta*rad)];
 case 'liquefaction':{const v=p.CRR*p.MSF;return [v/(p.CSR*(h?1.25:1)),v];}
 case 'oc-consolidation':return [ocr(p,h?120:p.sf),p.pc/p.s0];
 case 'elastic-settlement':return [q/p.E*B*p.I*(1-p.nu**2)*(h?.8:1),q/p.E];
 default:throw Error('Unknown '+model);
 }
}

// Additional problem. x is the datum printed in the question.
export function strengthCheck(p,depth){
 const beta=({210:.85,280:.85,350:.8,420:.75})[p.fc];
 const nearestSurface=p.cover+({10:9.53,13:12.7})[p.tieSize];
 const dt=p.h-nearestSurface-({16:15.9,19:19.1,22:22.2,25:25.4,29:28.7,32:32.2})[p.mainSize]/2;
 const et=.003*(dt*beta/depth-1),yieldStrain=p.fy/p.Es;
 const phi=Math.max(.65,Math.min(.90,.65+(et-yieldStrain)/.012));
 return {beta,dt,et,phi};
}
export function follow(c,x,[a,b,z]=calc(c)){
 const {params:p,condition:h,model}=c;
 const {P,L,r,EI,omega,m,H,phi}=p,d=h?2:1;
 switch(model){
 case 'udl':return a+x*L/(h?2:4);
 case 'point':return z+x*(L*r)*(L-L*r)/2;
 case 'stability':return 3*(p.j+2*x)-b;
 case 'truss':{
  const t=rad*(h?60:p.theta);
  return solve2(cos(t),-cos(t),sin(t),sin(t),x,P)[0];
 }
 case 'frame':return (p.a*d)+x*p.h/P;
 case 'cantilever':return 1000*L**2*(P*L/3+x/2)/EI/d;
 case 'beam-deflection':return 1000*L**3*(5*p.q*L+8*x)/384/EI/d;
 case 'point-deflection':return 1000*d*L**2*(3*P+2*x*L)/48/EI;
 case 'truss-displacement':return a*1000+.012*x*L/sin(p.theta*rad);
 case 'propped':return (p.q*L**4/8/EI-x/1000)/(L**3/3/EI);
 case 'force-flexibility':return x*a/(1+b*x);
 case 'settlement':return x*L**2/2-(3*x*L/8+a)*L;
 case 'joint':return p.M*x/(p.k1+x+(h?0:p.k2));
 case 'influence':return a+(x*L/2)*.25;
 case 'two-loads':return moment(p,h,L/4)+3*x*L*L/32;
 case 'axial':return P*(1-b/(b+x));
 case 'rc-flexure':case 'tbeam':return strengthCheck(p,b).phi*a/(x*x/8);
 case 'rc-column':return (.52*a-1.2*x)/1.6;
 case 'magnify':return (x-a)/b;
 case 'rc-shear':return 2*(p.Vu+a)/(x-.002*p.d);
 case 'torsion':return (a+p.T)/x;
 case 'development':return pi*p.db*x*p.tau*(h?.8:1)/1e5-b;
 case 'service':return (a-L/360+x*L**3/(48*b))*1000;
 case 'slab':return 126.7*p.fy*p.z/x/1e5-a;
 case 'punch':return a*(1-18*x/p.Vu);
 case 'rc-capacity':case 'steel-capacity':case 'capacity':return abs(b)+p.q*L/2+x/2;
 case 'prestress':return a-x*1e8/p.Z;
 case 'loss':return a*x/100/18;
 case 'prestress-range':return b*(1+a*p.A/p.Z)-x*1e8/p.Z;
 case 'asdlrfd':return min(a/1.6-.75*x,b-x);
 case 'h-section':return 18/b+100*x/z;
 case 'steel-tension':return p.An-x/p.Fu/(h?.6:.75);
 case 'block':return .75*a-x;
 case 'buckling':return a*(1-x*p.K*p.K/p.I);
 case 'torsional':return b/((100-x)/100)**2-b;
 case 'classification':return p.t/d-p.b*(100-x)/100/p.limit;
 case 'steel-bending':return 4*a/x-.325*x;
 case 'ltb':return pi*sqrt(p.E*p.Iy*p.GJ)/(140*x);
 case 'steel-shear':return 2*a/7-10*x/49;
 case 'steel-interaction':return x*b-x*p.Mr*(h?1.5:1);
 case 'bolt':return p.n*min(x,p.Rn*d)-p.V;
 case 'weld':return x*100/(.707*p.w*p.F*d);
 case 'eccentric':return x/max(...[-1,1].map(t=>hypot(.25+t*p.a*p.e/b,p.b*p.e/b)));
 case 'plastic':return (4*p.Mp*d-x*L*L/2)/L;
 case 'fatigue':return b+x/13/p.allow;
 case 'period':return .02*x*sqrt(p.k*m*d);
 case 'free':return 1000*(cos(x*omega)*p.u0+(h?0:p.v0/omega*sin(x*omega)));
 case 'damping':return x/(p.ratio**(3/d));
 case 'harmonic':return ((h?1:r)*sqrt(p.k/x))**2*a;
 case 'impulse':return a*1000*sqrt(1.36-1.2*cos(omega*x));
 case 'spectrum':return 200*a/x;
 case 'two-dof':return solve2(1/a,a,1/b,b,x/50,x/50)[0];
 case 'rayleigh':return (a+b*x*x)*50/x;
 case 'modal':return x*m*b;
 case 'srss':return x*x/(hypot(a,x)+a);
 case 'newmark':return 2.4*x+2400*b+18*a;
 case 'base-shear':return p.V*(x+p.h)+a*p.h*(h?2:1);
 case 'drift':return (100+x)/(100+x-100*b);
 case 'interaction':return x*(b-p.Mr*(h?1.5:1));
 case 'bridge':return 2*pi*sqrt(m*(b+x)/(b*x));
 case 'isolation':return 100*x/(4*pi*(b*p.D/2));
 case 'phase':return x*9.81*(h?1:p.S)*p.e/(1+p.e);
 case 'effective':return x*(p.z*p.gamma+p.q-b)+b;
 case 'darcy':return x*p.A*L*d/a/3600;
 case 'seepage':return 9.81*x*(1-1/a)*b;
 case 'compaction':return x*(b/(p.gdmax*.96)-1);
 case 'stress-increment':return a+1.5*x/(pi*p.z**2);
 case 'oc-consolidation':return (ocr(p,(h?120:p.sf)+x)-a)*1000;
 case 'consolidation-time':return p.Cv/(1-x/100);
 case 'mohr':return (a-x)/tan(rad*phi);
 case 'triaxial':{
  // Solve circle tangency by monotonically increasing the friction angle.
  let lo=0,hi=pi*.49;
  for(let i=0;i<60;i++){
   const t=(lo+hi)/2;
   if((a+b)*sin(t)+2*x*cos(t)<a-b)lo=t;else hi=t;
  }
  close((a+b)*sin(lo)+2*x*cos(lo),a-b,'tangency');
  return lo/rad;
 }
 case 'consolidation':return H*1000*p.Cc/(1+p.e0)*(log10(b+x)-log10(b));
 case 'bearing':return a/(1/(p.B*x)+.18/(x*p.B**2/6));
 case 'footing-eccentric':return min(a,b)*L*p.B**2/6-x;
 case 'pile':return (x+(h?b:-b))/(pi*(p.D/2)**2);
 case 'pile-group':return min(a,x)-210;
 case 'earth':return b*H**2*(p.gamma*H/6+x/2);
 case 'wall':return 1.6*(P+x)-a*P;
 case 'uplift':return .8*(p.W+x)/(9.81*p.A);
 case 'slope':return Math.atan(tan(rad*phi)/(x*d))/rad;
 case 'liquefaction':return (a-x)*100/x;
 case 'elastic-settlement':return p.q*(x-1000*a)/(1000*a);
 default:throw Error(model);
 }
}
