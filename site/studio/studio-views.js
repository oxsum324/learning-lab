export const STUDIO_VIEWS=['daily','lab','practice','corrections','route','trends','formulas','history','backup'];

export function resolveInitialStudioView(search=''){
 const params=new URLSearchParams(search);
 const explicit=params.get('view');
 if(STUDIO_VIEWS.includes(explicit))return explicit;
 if(params.has('card'))return 'formulas';
 if(params.has('day')||params.get('resume')==='1')return 'practice';
 return 'daily';
}
