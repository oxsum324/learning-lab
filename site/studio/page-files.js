// Files that only one page or one subject needs. The browser fetches each on first use and keeps it.
const exams={'structural-analysis':'analysis','reinforced-concrete':'concrete','steel-structures':'steel','structural-dynamics':'dynamics','soil-foundations':'soil'};
export const loadPapers=topic=>import(`./papers-${topic}.js?v=0.73.0`);
export const loadExamCases=topic=>import(`./exam-${exams[topic]}.js?v=0.73.0`).then(m=>m.default);
export const loadPastPanel=()=>import('./past-panel.js?v=0.73.0');
export const loadCardParts=()=>import('./card-parts.js?v=0.73.0');
export const loadDesignSets=()=>import('./design-sets.js?v=0.73.0');
export const loadGuides=()=>Promise.all([import('./deep-guides.js?v=0.73.0'),import('./guide-visuals.js?v=0.73.0')]).then(([guides,visuals])=>({...guides,...visuals}));
export const loadFormulaDiagrams=()=>import('./formula-diagrams.js?v=0.73.0');
export const loadDailyDeck=()=>import('./daily-deck.js?v=0.73.0');
export const loadMechanicsLab=()=>import('./mechanics-lab.js?v=0.73.0');
export const loadCloudHistory=()=>import('../cloud-history.js?v=0.73.0');
