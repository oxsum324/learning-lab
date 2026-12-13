// 0.18.0 (548bf1f) → 0.18.1 (ac5c1b2). Group days by shared teaching material.
export const revisedDays={
 "structural-analysis":{"point":[2],"stability":[3],"frame":[6],"cantilever":[8,10],"beam-deflection":[9,13,28],"point-deflection":[11,14],"propped":[15,17,19,20,21,29],"settlement":[18],"joint":[22,23,30],"trends":["sa-t1","sa-t2","sa-t3"]},
 "reinforced-concrete":{"classic":[4,5,7,14],"rc-flexure":[1,2,7],"tbeam":[3,28],"rc-column":[4,17],"magnify":[5,29],"rc-shear":[6,18,22],"torsion":[8,26],"punch":[13,14,15,24],"rc-capacity":[16,25],"prestress":[19,23,30],"loss":[20],"trends":["rc-t1","rc-t2"]},
 "steel-structures":{"classic":[5,6,7,14],"block":[5],"buckling":[6,14],"torsional":[8],"steel-bending":[10,24],"ltb":[11,26],"steel-interaction":[13,23,29],"eccentric":[18],"plastic":[20,27],"steel-capacity":[22],"trends":["st-t1","st-t2","st-e4"]},
 "structural-dynamics":{"classic":[7],"period":[1,2],"free":[3,7],"damping":[4,29],"harmonic":[5],"two-dof":[9,10,25],"rayleigh":[11,26],"modal":[12,19],"srss":[13,14],"newmark":[15],"base-shear":[17,24,30],"drift":[18],"capacity":[20,27],"interaction":[21],"bridge":[22,28],"isolation":[23],"trends":["sd-t2","sd-t5","sd-e4"]},
 "soil-foundations":{"phase":[1,2],"effective":[3,7],"compaction":[6],"oc-consolidation":[9,25],"consolidation-time":[10],"bearing":[15,24],"footing-eccentric":[16],"pile-group":[18,30],"earth":[19,26],"wall":[20],"uplift":[21],"slope":[22],"liquefaction":[23],"trends":["sf-t2","sf-t3","sf-e3"]}
};

// Only changed answer keys. Current values and units come directly from the live exercises.
export const previousAnswers={
 "reinforced-concrete-c4":{"pn":165.0308719083,"mn":34.39665940969,"phi_pn":107.2700667404,"phi_mn":22.35778782765},
 "reinforced-concrete-c5":{"delta":2.143,"mu":26.22128861538},
 "reinforced-concrete-c7":{"pn":165.0308719083,"mn":34.39665940969,"phi_pn":107.2700667404,"phi_mn":22.35778782765},
 "reinforced-concrete-c14":{"tn":4.86526999536,"phi_tn":3.64895249652,"vc":64.10252226805,"phi_vc":48.07686620813},
 "reinforced-concrete-d05-v0":{"s0":11.01293510016,"s1":1.25},
 "reinforced-concrete-d05-v1":{"s0":12.66487536519,"s1":1.25},
 "reinforced-concrete-d05-v2":{"s0":12.58621154304,"s1":1.428571428571},
 "reinforced-concrete-d05-v4":{"s0":11.01293510016,"s1":1.25},
 "reinforced-concrete-d29-v0":{"s0":15.90757292246,"s1":1.25},
 "reinforced-concrete-d29-v1":{"s0":18.29370886082,"s1":1.25},
 "reinforced-concrete-d29-v2":{"s0":18.18008333995,"s1":1.428571428571},
 "reinforced-concrete-d29-v4":{"s0":15.90757292246,"s1":1.25},
 "rc-t1":{"t0":574.16,"t1":1.46,"t2":17.53},
 "steel-structures-c5":{"st_c05_path_a_strength":32.55},
 "steel-structures-c6":{"st_c06_strength_x":108.0525,"st_c06_strength_y":77.90164},
 "steel-structures-c7":{"st_w07a_strength_y":63.87308},
 "steel-structures-c14":{"st_w23b_interaction":0.875},
 "steel-structures-d05-v0":{"s0":85.936},
 "steel-structures-d05-v1":{"s0":93.9064},
 "steel-structures-d05-v4":{"s0":85.936},
 "steel-structures-d13-v0":{"s0":0.772,"s1":0.628},
 "steel-structures-d13-v1":{"s0":0.8278,"s1":0.5722},
 "steel-structures-d13-v2":{"s0":0.972,"s1":0.628},
 "steel-structures-d13-v4":{"s0":0.772,"s1":0.628},
 "steel-structures-d23-v0":{"s0":0.832,"s1":0.568},
 "steel-structures-d23-v1":{"s0":0.8968,"s1":0.5032},
 "steel-structures-d23-v2":{"s0":1.032,"s1":0.568},
 "steel-structures-d23-v4":{"s0":0.832,"s1":0.568},
 "steel-structures-d29-v0":{"s0":0.868,"s1":0.532},
 "steel-structures-d29-v1":{"s0":0.9382,"s1":0.4618},
 "steel-structures-d29-v2":{"s0":1.068,"s1":0.532},
 "steel-structures-d29-v4":{"s0":0.868,"s1":0.532},
 "st-t1":{"t0":1509.85,"t1":1,"t2":0.744},
 "st-t2":{"t2":3.349},
 "structural-dynamics-c7":{"dy_w07a_amplitude":15.571},
 "sf-t3":{"t0":1.211}
};
