// Formula-card data marks sub- and superscripts with _{...} and ^{...}.
const SCRIPT=/([_^])\{([^{}]+)\}/g;

export function plainFormulaNotation(text){
 return text.replace(SCRIPT,'$2');
}

export function formulaNotationParts(text){
 const parts=[];
 let end=0;
 for(const match of text.matchAll(SCRIPT)){
  if(match.index>end)parts.push({text:text.slice(end,match.index)});
  parts.push({text:match[2],script:match[1]==='_'?'sub':'sup'});
  end=match.index+match[0].length;
 }
 if(end<text.length)parts.push({text:text.slice(end)});
 return parts;
}

export function truncateFormulaNotation(text,limit){
 if(plainFormulaNotation(text).length<=limit)return text;
 let remaining=limit-1,result='';
 for(const part of formulaNotationParts(text)){
  if(part.script&&part.text.length>remaining)break;
  const chunk=part.text.slice(0,remaining);
  result+=part.script?(part.script==='sub'?'_':'^')+'{'+chunk+'}':chunk;
  remaining-=chunk.length;
  if(!remaining)break;
 }
 return result+'…';
}

export function setFormulaText(element,text){
 const children=[];
 let symbol;
 for(const part of formulaNotationParts(text)){
  if(!part.script){
   children.push(part.text);
   symbol=null;
   continue;
  }
  if(!symbol){
   const previous=children.at(-1)??'';
   const base=previous.match(/(?:[A-Za-z\p{Script=Greek}\p{M}'′]+|\))$/u)?.[0]??'';
   if(base)children[children.length-1]=previous.slice(0,-base.length);
   symbol=document.createElement('span');
   symbol.className='formula-symbol';
   symbol.append(base);
   children.push(symbol);
  }
  const script=document.createElement(part.script);
  script.className='formula-script';
  script.textContent=part.text;
  symbol.append(script);
 }
 element.replaceChildren(...children);
 return element;
}

export function formulaNode(tag,text,className){
 const element=document.createElement(tag);
 if(className)element.className=className;
 return setFormulaText(element,text);
}
