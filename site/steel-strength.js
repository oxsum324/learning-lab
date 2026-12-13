// Taiwan LRFD §§10.4(3), 8.2. Use consistent units, with phi=1 for nominal resistance.
export function blockShear({Agv,Ant,Anv,Agt,Fy,Fu,phi=1}){
 const shear=.6*Fu*Anv,tension=Fu*Ant;
 // §10.4(3). At equality both inequalities apply.
 const tied=Math.abs(shear-tension)<=4*Number.EPSILON*Math.max(shear,tension);
 let limit=shear+tension;
 if(tied||tension>shear)limit=Math.min(limit,.6*Fy*Agv+tension);
 if(tied||shear>tension)limit=Math.min(limit,shear+Fy*Agt);
 return phi*limit;
}

export function beamColumn(axial,bending){
 return axial>=.2 ? axial+(8/9)*bending : axial/2+bending;
}
