// Uniform vertical gravity loads in tf/m. The external load line has the
// specified offset from the current centreline. Centroidal weight has none.
// Prismatic elastic span. Evaluate every action at the same physical cut.
export const supportNames={
 simple:'左鉸右滾簡支梁',cantilever:'左固定右自由懸臂梁',
 fixed:'兩端固定梁',propped:'左固定右滾撐懸臂梁'
};
export function beamActions({b,h,loading}){
 const {span,x,support,both,extra,live,e,gamma}=loading;
 if(!Object.hasOwn(supportNames,support)||![b,h,span,extra,live,e,gamma].every(n=>Number.isFinite(n)&&n>0)||
  !(support==='simple'?x>0&&x<span/2:x===0)||typeof both!=='boolean'||(support==='cantilever'&&both))
  throw Error('超出全跨均布重力載重及指定檢核位置');
 const self=gamma*b*h/1e6,dead=extra+self;
 const at=(key,a,l)=>{
  const w=a*dead+l*live,offset=a*extra+l*live,m=offset*e/100;
  const R=w*span*({simple:.5,cantilever:1,fixed:.5,propped:5/8})[support];
  const M0=-w*span**2*({simple:0,cantilever:.5,fixed:1/12,propped:1/8})[support];
  const Mu=M0+R*x-w*x*x/2,Vu=R-w*x,Tu=m*((both?span/2:span)-x);
  return {key,a,l,w,offset,m,R,M0,Mu,Vu,Tu};
 };
 return {self,dead,A:at('A',1.4,0),B:at('B',1.2,1.6)};
}
export function topTension(p){
 return p.loading?p.loading.support!=='simple':p.Mu<0;
}
