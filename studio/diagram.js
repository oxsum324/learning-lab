import {canvas} from './case-art.js?v=0.22.1';
import {structure} from './case-structure.js?v=0.22.1';
import {members} from './case-members.js?v=0.22.1';
import {dynamics} from './case-dynamics.js?v=0.22.1';
import {soil} from './case-soil.js?v=0.22.1';

export const CASE_ART={...structure,...members,...dynamics,...soil};

export function problemDiagram(c,worked=false){
 const g=canvas(c,worked),draw=Object.hasOwn(CASE_ART,c.model)&&CASE_ART[c.model];
 if(!draw||!c.params)return g.finish('此舊題請依原稿所列條件作圖');
 return g.finish(draw(g));
}

const numericModels={
 'structural-analysis':['point',{a:'m',L:'m',P:'kN'}],
 'reinforced-concrete':['rc-flexure',{b:'mm',d:'mm',As:'mm²'}],
 'steel-structures':['h-section',{h:'mm',b:'mm',tw:'mm',tf:'mm'}],
 'structural-dynamics':['period',{m:'kg',k:'N/m'}],
 'soil-foundations':['phase',{}]
};
export function numericCase(q){
 const params={...q.numericMeta.parameters};
 const [model,units]=numericModels[q.topic];
 if(model==='point')params.r=params.a/params.L;
 if(model==='h-section')Object.assign(params,{h:params.H,b:params.bf});
 return {model,params,units,title:q.model};
}
export function numericDiagram(q,worked=false){
 return problemDiagram(numericCase(q),worked);
}
