// Which exam category each lesson belongs to. Kept here so that the Worker can tag
// a submission without downloading the lesson files. tests/muse-bridge.test.js
// compares every entry with the published lessons and the focus question bank.
// The daily extra (加練) follows exam trends, so its category often differs from its lesson.
const models={
 'structural-analysis':'udl point stability udl truss frame udl cantilever beam-deflection cantilever point-deflection truss-displacement beam-deflection point-deflection propped force-flexibility propped settlement propped propped propped joint joint influence two-loads axial axial beam-deflection propped joint',
 'reinforced-concrete':'rc-flexure rc-flexure tbeam rc-column magnify rc-shear rc-flexure torsion development development service slab punch punch punch rc-capacity rc-column rc-shear prestress loss prestress-range rc-shear prestress punch rc-capacity torsion prestress-range tbeam magnify prestress',
 'steel-structures':'asdlrfd h-section asdlrfd steel-tension block buckling steel-tension torsional classification steel-bending ltb steel-shear steel-interaction buckling bolt bolt weld eccentric weld plastic fatigue steel-capacity steel-interaction steel-bending steel-tension ltb plastic classification steel-interaction steel-tension',
 'structural-dynamics':'period period free damping harmonic impulse free spectrum two-dof two-dof rayleigh modal srss srss newmark spectrum base-shear drift modal capacity interaction bridge isolation base-shear two-dof rayleigh capacity bridge damping base-shear',
 'soil-foundations':'phase phase effective darcy seepage compaction effective stress-increment oc-consolidation consolidation-time mohr triaxial triaxial consolidation bearing footing-eccentric pile pile-group earth wall uplift slope liquefaction bearing oc-consolidation earth stress-increment elastic-settlement seepage pile-group'
};
export const DAY_MODELS=Object.fromEntries(Object.entries(models).map(([topic,list])=>[topic,list.split(' ')]));
export const FOCUS_CODES={
 'structural-analysis':'VIKKT',
 'reinforced-concrete':'MCVPB',
 'steel-structures':'TCMWD',
 'structural-dynamics':'HMRED',
 'soil-foundations':'ACHWT'
};
export const DAY_FOCUS_CODES={
 'structural-analysis':'KVIKTKKTVIITVKKVKKITKKIVTTKVIK',
 'reinforced-concrete':'MPVCBVMCBPPCBMVBCVPMPVBMCVBMCP',
 'steel-structures':'MCDTWCTDWMMWDCTTWDMCWDCMTMTWCD',
 'structural-dynamics':'EMRDHDHERMDMHRERHEMDHERDMDMEHR',
 'soil-foundations':'AWHTCAHWCTTACHWCTWAHWHTACCAWHT'
};
