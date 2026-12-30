// Set a typed formula the way an equation editor would: stacked fractions,
// roots over the whole radicand, real subscripts and superscripts.
// Input is the one-line text already used in the solutions, for example
// "q＝P/A＋6M/(BL²)". Output is a small tree, turned into MathML for the page
// and into a number by the tests.

const NS='http://www.w3.org/1998/Math/MathML';
const SUP={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁻':'−','⁺':'+','ᵀ':'T','ᴰ':'D','ᶠ':'f','ᵐ':'m','ⁿ':'n','ᵇ':'b'};
const SUB={'₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9','ₙ':'n','ₘ':'m','ᵢ':'i','₋':'−','ₓ':'x'};
const FUNCTIONS=['sinh','cosh','atan','asin','acos','sin','cos','tan','log','exp','max','min'];
// Letters that stay together and upright: units, labels and abbreviations.
const WORDS=new Set('FS LL PI LI DL OCR SRSS TR AB BC CD AD AC BD BE DB DC AE CB SH CR ES rad mm cm tf kN kgf MPa kPa af de cd ac AEFB'.split(' '));
// Runs of letters that are a product, or whose subscript the general rule
// (first letter is the symbol, the rest its subscript) would get wrong.
// "_" marks a subscript, a space marks a product.
const table=text=>new Map(text.trim().split(/\s*;\s*/).map(x=>x.split('=')));
const RUNS=table(`EI=E I;Lx=L x;EIv=E I v;EIu=E I u;EIL=E I L;EA=E A;GJ=G J;EGJA=E G J A;PL=P L;KL=K L;wL=w L;wLx=w L x;wLA=w L A;mL=m L;mLx=m L x;mgL=m g L;ML=M L;QL=Q L;
kx=k x;ky=k y;kr=k r;kd=k d;kU=k U;ku=k u;Kx=K x;wx=w x;wz=w z;wm=w m;wn=w n;ws=w s;wt=w t;wh=w h;ab=a b;ax=a x;bx=b x;aC=a C;bA=b A;aY=a Y;bh=b h;bd=b d;bt=b t;ct=c t;pt=p t;at=a t;as=a s;mn=m n;nm=n m;zx=z x;gz=g z;gL=g L;cL=c L;uL=u L;
ds=d s;dx=d x;dt=d t;dM=d M;mx=m x;my=m y;md=m d;mu=m u;mv=m v;cx=c x;cy=c y;cv=c v;cu=c u;kv=k v;nAs=n A_s;nM=n M;nm=n m;pnL=p n L;zKa=z K_a;ad=a d;vAt=v A t;bwd=b_w d;klu=k l_u;wuL=w_u L;wgL=w_g L;frS=f_r S;yFu=y F_u;
xR=x_R;xB=x_B;xL=x_L;yR=y_R;qA=q_A;qB=q_B;tA=t_A;tB=t_B;mA=m_A;mB=m_B;mD=m_D;vE=v_E;vC=v_C;wG=w_G;wGs=w G_s;wD=w_D;wE=w_E;fB=f_B;fC=f_C;nCD=n_CD;nDE=n_DE;nBC=n_BC;nAD=n_AD;nAB=n_AB;
SsD=S_s^D;SSD=S_S^D;S1D=S_1^D;SD1=S_D1;SM1=S_M1;mxHx=m_x H_x;MwY=M_wy;SaD=S_aD;FEXX=F_EXX;rT=r_T;Pe1x=P_e1x;Pe1y=P_e1y;B1x=B_1x`);
const BY_TOPIC={
 'structural-analysis':table('Hh=H h;Hx=H x;Ms=M s;Px=P x;Pz=P z;Rz=R z;Xm=X m;Xn=X n;Xs=X s;Xx=X x;Yx=Y x'),
 'structural-dynamics':table('Mv=M v;Wx=W x'),
 'reinforced-concrete':table('dt=d_t;mu=m_u;cu=c_u;cv=c_v;Px=P_x;kd=k d'),
 'steel-structures':table('kv=k_v;tf=t_f;Ld=L d'),
 'soil-foundations':table('cu=c_u;cv=c_v;Se=S e')
};
// A Greek letter followed by Latin letters is a symbol with a subscript,
// except for these, which are products.
const GREEK_PRODUCT=/^(?:[πΣ∂]|Δ(?!C$|A$|B$|i$|y$)|[φϕ](?=[A-Z])|φ(?=rn$)|[ωΩ](?=[tTvFU])|ζ(?=r)|ρ(?=r)|[λμαβγθσψδξΓ]′?(?=L|T$|H$|M|P$|W$|R[A-Z]$|S|N|A[a-z])|[δμ](?=u|dx)|γ′?(?=z|ad|D$)|α(?=cu)|ω(?=ζ))/;
const GREEK=/[\u0370-\u03ff∂]/,LATIN=/[A-Za-z]/,CJK=/[\u4e00-\u9fff]/;
const OPERATORS={'+':'+','＋':'+','−':'−','-':'−','±':'±','∓':'∓','×':'×','÷':'÷','·':'⋅','＝':'=','=':'=','≤':'≤','≥':'≥','＜':'<','<':'<','＞':'>','>':'>','≈':'≈','≒':'≒','∝':'∝','→':'→','…':'…'};
const RELATION='=≤≥<>≈≒∝→';
const OPEN={'(':')','（':'）','[':']','{':'}'};

// ── Reading ────────────────────────────────────────────────────────────────
function atoms(run,topic){
 const out=[];let rest=run;
 while(rest){
  const word=rest.match(/^[A-Za-z]+/)?.[0]??'';
  if(!out.length&&WORDS.has(rest)&&!BY_TOPIC[topic]?.has(rest)){out.push({t:'word',v:rest});return out;}
  if(topic==='soil-foundations'&&rest==='PL'){out.push({t:'word',v:'PL'});return out;}
  const fn=FUNCTIONS.find(f=>rest.startsWith(f)&&!(f==='max'||f==='min')||rest===f);
  if(fn){out.push({t:'fn',v:fn});rest=rest.slice(fn.length);continue;}
  const whole=BY_TOPIC[topic]?.get(rest)??RUNS.get(rest),special=whole??BY_TOPIC[topic]?.get(word)??RUNS.get(word),used=whole?rest:word;
  if(special&&!/^[0-9]/.test(rest.slice(used.length))){
   for(const part of special.split(' ')){
    const m=part.match(/^([^_^]*)(?:_([^^]*))?(?:\^(.*))?$/);
    out.push({t:'id',v:m[1],sub:m[2]??'',sup:m[3]??''});
   }
   rest=rest.slice(used.length);
   const tail=rest.match(/^([′″⁗]*)([₀-₉ₙₘᵢₓ]*)([′″⁗]*)/),last=out.at(-1);
   last.prime=(last.prime??'')+tail[1]+tail[3];last.sub+=[...tail[2]].map(c=>SUB[c]).join('');
   rest=rest.slice(tail[0].length);continue;
  }
  // Symbol, then its subscript: lower case after a capital, capitals after M, N, V, …
  const inner=rest.slice(1).search(/(?:sinh?|cosh?|tan|log)(?![a-z])/);
  const head=inner>=0?rest.slice(0,inner+1):rest;
  const m=head.match(/^([A-Z])([′″⁗]*)([A-Z]{1,2}(?![a-z])|[a-z]*)([0-9]*)([₀-₉ₙₘᵢₓ]*(?:(?<=[₀-₉])min)?)([′″⁗]*)/)??head.match(/^([a-z])([′″⁗]*)([a-z]*)([0-9]*)([₀-₉ₙₘᵢₓ]*)([′″⁗]*)/);
  out.push({t:'id',v:m[1],prime:m[2]+m[6],sub:m[3]+m[4]+[...m[5]].map(c=>SUB[c]??c).join(''),sup:''});
  rest=rest.slice(m[0].length);
 }
 return out;
}

export function tokens(text,topic=''){
 const out=[];let i=0,space=false;
 const push=t=>{out.push({...t,space});space=false;};
 const s=text.replace(/\bbc(?= 段)/,'b\u200bc');
 while(i<s.length){
  const c=s[i],rest=s.slice(i);
  if(c===' '||c==='　'){space=true;i++;continue;}
  if(c==='\u200b'){i++;continue;}
  let m;
  if(m=rest.match(/^\d+(?:\.\d+)?/)){push({t:'num',v:m[0]});i+=m[0].length;continue;}
  if(c==='½'){push({t:'num',v:'½'});i++;continue;}
  if(SUP[c]){m=rest.match(/^[⁰¹²³⁴-⁹⁻⁺ᵀᴰᶠᵐⁿᵇ]+/);push({t:'sup',v:[...m[0]].map(x=>SUP[x]).join('')});i+=m[0].length;continue;}
  if(SUB[c]){m=rest.match(/^[₀-₉ₙₘᵢ₋]+/);push({t:'low',v:[...m[0]].map(x=>SUB[x]).join('')});i+=m[0].length;continue;}
  if(c==='\u0304'||c==='\u0308'){push({t:'over',v:c==='\u0304'?'¯':'¨'});i++;continue;}
  if(c==='ȳ'){push({t:'id',v:'y',sub:''});push({t:'over',v:'¯'});i++;continue;}
  if(LATIN.test(c)||c==='ℓ'){
   m=rest.match(/^[A-Za-zℓ][A-Za-z0-9′″⁗₀-₉ₙₘᵢₓ]*/);
   // Digits belong to a symbol (K11) but not to a function argument (sin5t).
   let run=m[0];const fn=run.match(/(?:sinh?|cosh?|a?tan|log)(?=\d)/);if(fn)run=run.slice(0,fn.index+fn[0].length);
   if(run[0]==='ℓ'){push({t:'id',v:'ℓ',sub:[...run.slice(1)].map(x=>SUB[x]??'').join('')});i+=run.length;continue;}
   atoms(run,topic).forEach(a=>push(a));i+=run.length;continue;
  }
  if(GREEK.test(c)){
   m=rest.match(/^[\u0370-\u03ff∂]([′″⁗]*)([₀-₉ₙₘᵢ]*)([′″⁗]*)([A-Za-z]*)/);
   if(c==='Σ'&&/^A[yd]$/.test(m[4])){push({t:'id',v:'Σ'});push({t:'id',v:'A'});push({t:'id',v:m[4][1]});i+=3;continue;}
   const product=c==='∂'||m[2]||c==='λ'&&m[4]==='x'&&topic==='structural-dynamics'||GREEK_PRODUCT.test(c+m[1]+m[4]);
   if(product||!m[4]){
    push({t:'id',v:c,prime:m[1]+m[3],sub:[...m[2]].map(x=>SUB[x]).join('')});
    i+=1+m[1].length+m[2].length+m[3].length;
    // What follows is a new factor even though no space was typed.
    continue;
   }
   const fn=m[4].search(/sin|cos|tan/);
   let sub=fn>=0?m[4].slice(0,fn):m[4].match(/^(?:[a-z]+|[A-Z]{1,2}(?![a-z]))/)?.[0]??'';
   // ωd t typed as ωdt or ωDt
   if(/^ω[dD]t$/.test(c+sub))sub=sub[0];if(c==='ω'&&m[4].startsWith('Dt'))sub='D';
   const digits=rest.slice(1+m[1].length+sub.length).match(/^[₀-₉0-9]*/)[0],after=sub?rest.slice(1+m[1].length+sub.length+digits.length).match(/^[′″]*/)[0]:'';
   push({t:'id',v:c,prime:m[1]+after,sub:sub+[...digits].map(x=>SUB[x]??x).join('')});
   i+=1+m[1].length+sub.length+digits.length+after.length;continue;
  }
  if(CJK.test(c)){
   m=rest.match(/^[\u4e00-\u9fff]+/);const prev=out.at(-1);
   if(!space&&prev&&(prev.t==='id'||prev.t==='int')&&m[0].length<=2&&!/^[的即]/.test(m[0])){prev.sub=(prev.sub??'')+m[0];i+=m[0].length;continue;}
   push({t:'word',v:m[0],cjk:true});i+=m[0].length;continue;
  }
  if(OPERATORS[c]){push({t:'op',v:OPERATORS[c]});i++;continue;}
  if(c==='/'){push({t:'/'});i++;continue;}
  if(c==='^'){push({t:'^'});i++;continue;}
  if(c==='√'||c==='∛'){push({t:'root',v:c});i++;continue;}
  if(c==='∫'){push({t:'int',v:'∫'});i++;continue;}
  if(c==='°'||c==='%'){push({t:'post',v:c});i++;continue;}
  if(c==='＊'||c==='*'){push({t:'star'});i++;continue;}
  if(c==='|'){push({t:'bar'});i++;continue;}
  if(OPEN[c]){push({t:'open',v:c});i++;continue;}
  if(')）]}'.includes(c)){push({t:'close',v:c});i++;continue;}
  // As,min is one symbol.
  if(c===','&&!space&&(m=rest.match(/^,(?:min|max)/))&&out.at(-1)?.sub){out.at(-1).sub+=m[0];i+=m[0].length;continue;}
  push({t:'mark',v:c});i++;
 }
 return out;
}

// Grammar: list → item (mark item)*; item → [sign] product (operator product)*;
// product → factors joined by ×, · or nothing, where "/" puts everything
// already read in the product over the next factor.
export function parse(text,topic=''){
 const T=tokens(text,topic);let i=0;
 const peek=()=>T[i],row=items=>items.length===1?items[0]:{k:'row',items};
 function list(stop){
  const items=[];
  while(i<T.length&&!stop(peek())){
   const t=peek();
   if(t.t==='mark'){i++;items.push({k:'mark',v:t.v});continue;}
   if(t.t==='close'||t.t==='sup'||t.t==='post'||t.t==='star'||t.t==='over'||t.t==='^'||t.t==='/')throw new Error('Unexpected '+(t.v??t.t)+' in '+text);
   if(t.t==='op'&&!'×÷⋅'.includes(t.v)){i++;items.push({k:'op',v:t.v,unary:!items.length||['op','mark'].includes(items.at(-1).k)});continue;}
   if(t.t==='op')throw new Error('Unexpected '+t.v+' in '+text);
   items.push(...product(stop));
  }
  return items;
 }
 const starts=t=>t&&['num','id','fn','word','open','root','int','bar'].includes(t.t);
 function product(stop){
  let done=[],chain=[];
  while(i<T.length&&!stop(peek())){
   const t=peek();
   if(t.t==='int'){done.push(...chain);chain=[];i++;const limits={sub:t.sub,sup:''};
    while(['low','sup'].includes(peek()?.t))limits[peek().t==='low'?'sub':'sup']=T[i++].v;
    done.push({k:'int',...limits});continue;}
   if(starts(t)){
    // Words end a product: "適用於 Fcr/Fy" is not a numerator.
    if(t.space&&chain.at(-1)?.k==='word'&&chain.at(-1).cjk||t.space&&t.t==='word'&&t.cjk){done.push(...chain,{k:'gap'});chain=[];}
    else if(t.space&&chain.length&&chain.at(-1).k!=='times')chain.push({k:'thin'});
    chain.push(factor(stop));continue;
   }
   if(t.t==='op'&&'×÷⋅'.includes(t.v)&&(chain.length||done.length)){
    i++;chain.push({k:'times',v:t.v});
    if(peek()?.t==='op'&&peek().v==='−'){i++;chain.push({k:'op',v:'−',unary:true},factor(stop));}
    continue;
   }
   if(t.t==='/'){
    if(!chain.length)throw new Error('Nothing over / in '+text);
    i++;const under=denominator(stop),last=chain.at(-1);
    // a/b/c is a over b×c.
    if(last.k==='frac'&&last.fresh)last.den=row([...unwrap(last.den),{k:'times',v:'×'},...unwrap(under)]);
    else chain=[{k:'frac',num:strip(row(chain)),den:strip(under),fresh:true}];
    continue;
   }
   break;
  }
  return [...done,...chain];
 }
 const unwrap=n=>n.k==='row'?n.items:[n];
 const strip=n=>n.k==='group'&&n.open!=='|'?n.body:n;
 function denominator(stop){
  if(peek()?.t==='op'&&peek().v==='−'){i++;return row([{k:'op',v:'−',unary:true},factor(stop)]);}
  if(!starts(peek()))throw new Error('Nothing under / in '+text);
  const sum=peek().v==='Σ',grouped=peek().t==='open',items=[factor(stop)];
  // "wL²/2EI": letters written against the number belong to it. After a
  // closing bracket they do not: "(M/EI)x".
  if(sum&&peek()?.t==='open')return row([...items,factor(stop)]);
  while(!grouped&&i<T.length&&!stop(peek())&&['num','id','root','fn'].includes(peek().t)&&(!peek().space||sum&&peek().t==='id')){
   if(peek().space)items.push({k:'thin'});items.push(factor(stop));
  }
  return row(items);
 }
 function factor(stop){
  const t=T[i++];let n;
  if(t.t==='num')n={k:'num',v:t.v};
  else if(t.t==='word')n={k:'word',v:t.v,cjk:t.cjk};
  else if(t.t==='id')n={k:'id',v:t.v,sub:t.sub??'',prime:t.prime??'',sup:t.sup??''};
  else if(t.t==='open'){
   const close=OPEN[t.v],body=list(x=>x.t==='close'&&x.v===close);
   if(i>=T.length)throw new Error('Missing '+close+' in '+text);
   i++;n={k:'group',open:t.v==='（'?'(':t.v,close:close==='）'?')':close,body:row(body)};
  }else if(t.t==='bar'){
   const body=list(x=>x.t==='bar');i++;n={k:'group',open:'|',close:'|',body:row(body)};
  }else if(t.t==='root'){
   let body=factor(()=>false);if(body.k==='pow'&&body.base.k==='group')throw new Error('Power on a root in '+text);
   if(body.k==='group')body=body.body;
   n={k:'root',cube:t.v==='∛',body};
  }else if(t.t==='fn'){
   let power=null;if(peek()?.t==='sup')power=T[i++].v;
   if(t.v==='exp'&&peek()?.t==='open'){const g=factor(stop);return {k:'pow',base:{k:'id',v:'e',sub:'',prime:'',sup:'',euler:true},exp:g.body,call:true};}
   const args=[];
   if(peek()?.t==='open')args.push(factor(stop));
   else while(i<T.length&&!stop(peek())&&['num','id'].includes(peek().t)&&(!peek().space||!args.length))args.push(factor(stop));
   return {k:'fn',v:t.v,power,arg:row(args)};
  }else throw new Error('Unexpected '+(t.v??t.t)+' in '+text);
  for(;;){
   const p=peek();
   if(p?.t==='sup'){i++;n={k:'pow',base:n,exp:{k:'num',v:p.v}};}
   else if(p?.t==='low'){i++;n={k:'low',base:n,v:p.v};}
   else if(p?.t==='star'){i++;n.k==='id'?n.sup='∗':n={k:'pow',base:n,exp:{k:'num',v:'∗'}};}
   else if(p?.t==='over'){i++;n={k:'over',base:n,v:p.v};}
   else if(p?.t==='post'){i++;n={k:'post',base:n,v:p.v};}
   else if(p?.t==='^'){
    i++;const e=[];if(peek()?.t==='op'){e.push({k:'op',v:T[i++].v,unary:true});}
    if(peek()?.t==='open'){const g=factor(stop);if(e.length)e.push(g);else e.push(g.body);}
    else while(i<T.length&&['num','id'].includes(peek().t)&&(!peek().space||e.length<2))e.push(factor(stop));
    n={k:'pow',base:n,exp:row(e)};
   }else return n;
  }
 }
 const items=list(()=>false);
 if(i<T.length)throw new Error('Left over in '+text);
 return items;
}

// ── Checking ───────────────────────────────────────────────────────────────
// Value of an arithmetic tree, so tests can show that the stacked form still
// means what the one-line form meant.
export function valueOf(items){
 const rad=Math.PI/180;
 const one=n=>{
  switch(n.k){
  case 'num':return n.v==='½'?.5:Number(n.v.replace('−','-'));
  case 'id':if(n.v==='π')return Math.PI;break;
  case 'row':return valueOf(n.items);
  case 'group':return n.body.k==='row'?valueOf(n.body.items):one(n.body);
  case 'frac':return one(n.num)/one(n.den);
  case 'root':return n.cube?Math.cbrt(one(n.body)):Math.sqrt(one(n.body));
  case 'pow':return n.base.euler?Math.exp(one(n.exp)):one(n.base)**one(n.exp);
  case 'post':return n.v==='°'?one(n.base)*rad:one(n.base)/100;
  case 'fn':{const x=one(n.arg),y=n.v.startsWith('a')?Math[n.v](x)/rad:n.v==='log'?Math.log10(x):Math[n.v](x);return n.power?y**Number(n.power):y;}
  }
  throw new Error('No value for '+n.k+' '+(n.v??''));
 };
 let sum=0,sign=1,product=null,divide=false;
 const flush=()=>{if(product!==null)sum+=sign*product;product=null;sign=1;};
 for(const n of items){
  if(n.k==='thin'||n.k==='gap')continue;
  if(n.k==='op'){
   if(n.unary&&product!==null){product=-product;continue;}
   if(!n.unary)flush();if(n.v==='−')sign=-sign;else if(n.v!=='+')throw new Error('No value for '+n.v);continue;
  }
  if(n.k==='times'){divide=n.v==='÷';continue;}
  const v=one(n);product=product===null?v:divide?product/v:product*v;divide=false;
 }
 flush();return sum;
}

// ── Drawing ────────────────────────────────────────────────────────────────
const el=(tag,attrs={},...children)=>({tag,attrs,children});
const upright=v=>v.length>1||/[\d−+∗\u4e00-\u9fff]/.test(v);
const symbol=v=>/^[\d.−+]+$/.test(v)?el('mn',{},v):CJK.test(v)?el('mtext',{},v):upright(v)?el('mi',{mathvariant:'normal'},v):el('mi',{},v);
const operator=(v,a)=>el('mo',a,v);
function draw(n){
 switch(n.k){
 case 'num':return n.v==='½'?el('mfrac',{},el('mn',{},'1'),el('mn',{},'2')):n.v==='∗'?operator('∗',{}):el('mn',{},n.v);
 case 'word':return el(n.cjk?'mtext':'mi',n.cjk?{}:{mathvariant:'normal'},n.v);
 case 'id':{
  const base=n.v?symbol(n.v):el('mrow'),up=n.prime+(n.sup&&n.sup!=='∗'?'':n.sup),sup=up?operator(up.replace('⁗','′′′′'),{}):n.sup?symbol(n.sup):null,sub=n.sub?symbol(n.sub):null;
  return sup&&sub?el('msubsup',{},base,sub,sup):sup?el('msup',{},base,sup):sub?el('msub',{},base,sub):base;
 }
 case 'row':return el('mrow',{},...drawAll(n.items));
 case 'group':return el('mrow',{},operator(n.open,{fence:'true',stretchy:'true'}),draw(n.body),operator(n.close,{fence:'true',stretchy:'true'}));
 case 'frac':return el('mfrac',{},el('mrow',{},draw(n.num)),el('mrow',{},draw(n.den)));
 case 'root':return n.cube?el('mroot',{},el('mrow',{},draw(n.body)),el('mn',{},'3')):el('msqrt',{},draw(n.body));
 case 'pow':return el('msup',{},draw(n.base),el('mrow',{},draw(n.exp)));
 case 'over':return el('mover',{accent:'true'},draw(n.base),operator(n.v,{}));
 case 'post':return el('mrow',{},draw(n.base),el('mi',{mathvariant:'normal'},n.v));
 case 'fence':return operator(n.v,{stretchy:'false',lspace:'0.05em',rspace:'0.05em'});
 case 'low':return el('msub',{},draw(n.base),symbol(n.v));
 case 'int':return n.sup?el('msubsup',{},operator('∫',{}),symbol(n.sub??''),symbol(n.sup)):n.sub?el('msub',{},operator('∫',{}),symbol(n.sub)):operator('∫',{});
 case 'fn':{
  const name=el('mi',{},n.v.startsWith('a')?n.v.slice(1):n.v),power=(n.power??'')+(n.v.startsWith('a')?'−1':'');
  return el('mrow',{},power?el('msup',{},name,el('mn',{},power)):name,el('mspace',{width:n.arg.k==='group'?'0':'0.17em'}),draw(n.arg));
 }
 case 'times':return operator(n.v,{lspace:'0.2em',rspace:'0.2em'});
 case 'op':return operator(n.v,n.unary?{form:'prefix',lspace:'0',rspace:'0'}:{form:'infix',lspace:'0.25em',rspace:'0.25em'});
 case 'thin':return el('mspace',{width:'0.17em'});
 case 'gap':return el('mspace',{width:'0.4em'});
 case 'mark':return el('mtext',{},n.v===','?', ':n.v);
 }
 throw new Error('Cannot draw '+n.k);
}
const drawAll=items=>items.map(draw);

const size=n=>n==null?0:typeof n==='string'?n.length:n.k==='frac'?Math.max(size(n.num),size(n.den)):n.k==='row'?n.items.reduce((s,x)=>s+size(x),0):n.k==='pow'?size(n.base)+.7*size(n.exp):n.k==='fn'?n.v.length+size(n.arg):n.k==='group'||n.k==='root'?2+size(n.body):n.k==='id'?1+.7*(n.sub+n.sup).length:n.k==='op'||n.k==='times'?2:n.k==='thin'?.3:(n.v??'').length+size(n.base);
const sums=n=>n.k==='row'&&n.items.some(x=>x.k==='op'&&!x.unary);
// A bar or bracket wider than the line cannot wrap. Open it up: the sum goes in
// plain brackets, term by term, and the denominator follows a division sign.
export function loosen(items,limit){
 return items.flatMap(n=>{
  if(size(n)<=limit)return [n];
  if(n.k==='group'&&sums(n.body))return [{k:'fence',v:n.open},...loosen(n.body.items,limit),{k:'fence',v:n.close}];
  if(n.k==='frac'&&size(n.num)>limit){
   const top=n.num.k==='row'?n.num.items:[n.num],inside=loosen(top,limit);
   if(!sums(n.num)&&inside.length===top.length)return [n];
   const under=sums(n.den)||n.den.k==='row'&&n.den.items.some(x=>x.k==='times')?{k:'group',open:'(',close:')',body:n.den}:n.den;
   return [...(sums(n.num)?[{k:'fence',v:'('},...inside,{k:'fence',v:')'}]:inside),{k:'times',v:'÷'},under];
  }
  return [n];
 });
}

// A long line may break before an operator, so each term is its own <math>.
export function pieces(items){
 const out=[[]];
 for(const n of items){
  const last=out.at(-1),short=last.filter(x=>x.k!=='thin').length<2&&last[0]?.k!=='frac';
  if((n.k==='op'&&!n.unary||n.k==='gap')&&last.some(x=>x.k!=='op'&&x.k!=='fence')&&!(short&&RELATION.includes(n.v)))out.push([]);
  out.at(-1).push(n);
  if(n.k==='mark'&&!/^[（]$/.test(n.v))out.push([]);
 }
 return out.filter(p=>p.length);
}
export const markup=items=>pieces(items).map(p=>el('math',{displaystyle:'true'},...drawAll(p)));

function build(t){
 if(typeof t==='string')return document.createTextNode(t);
 const e=document.createElementNS(NS,t.tag);
 for(const [k,v] of Object.entries(t.attrs))e.setAttribute(k,v);
 e.append(...t.children.map(build));return e;
}
// The left-hand side of "R＝P/A", so that a formula, its substitution and its
// result can be lined up on the equals sign.
export function sides(text){
 const m=text.match(/^([^＝≤≥＜＞，；]{1,9})＝([^＝≤≥＜＞，；]+)$/);
 return m&&!/[/＋−×√(（\[]/.test(m[1])?[m[1],m[2]]:null;
}

// The typed text is shown as it is if it cannot be read.
export function mathView(node,text,topic,equals=false){
 const box=node('span',undefined,'math-line');
 let items;try{items=parse(text,topic);}catch{box.textContent=(equals?'＝':'')+text;return box;}
 items=loosen(items,globalThis.innerWidth<=510?24:80);
 if(equals)items=[{k:'op',v:'='},...items];
 for(const m of markup(items)){const part=node('span',undefined,'math-part');part.append(build(m));box.append(part);}
 return box;
}
