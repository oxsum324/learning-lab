// Short-form solutions for past papers. One entry is one calculation:
// what to find, why in plain words, formula, substitution, result, unit.
// The substitution uses only numbers the reader has already seen, so every
// line can be redone on a calculator; tests/plain-steps.test.js does that.
export const step=(title,why,formula,put,result,unit='',extra={})=>({title,why,formula,put,result,unit,...extra});
// A relation to write down before any number goes in.
export const rule=(title,why,formula,extra={})=>({title,why,formula,...extra});
export const say=(title,why,extra={})=>({title,why,...extra});

export const plainSteps=entry=>entry.parts.flatMap(([part,steps])=>steps.map(s=>({...s,part})));

// Each subject has its own file, fetched only when that subject is open.
// If the fetch fails the full solution is still shown.
export const loadPlain=topic=>import('./plain-'+topic+'.js?v=0.64.0').then(m=>m.PLAIN,()=>({}));
