// 「>」為算式列。@a,b;c,d@ 表示二列二欄，保留矩陣的閱讀順序。
export function stepRow(line,node){
 const formula=line.startsWith('>');
 const row=node('li',undefined,formula?'exam-equation':'exam-text');
 for(const [index,str] of (formula?line.slice(1):line).split('@').entries()){
  if(index%2===0){row.append(str);continue;}
  const matrix=node('span',undefined,'exam-matrix');
  const rows=str.split(';').map(r=>r.split(','));
  matrix.style.gridTemplateColumns='repeat('+rows[0].length+',auto)';
  matrix.setAttribute('role','img');
  matrix.setAttribute('aria-label',rows.length+' 列 '+rows[0].length+' 欄矩陣。'+rows.map(r=>r.join('，')).join('。'));
  for(const r of rows)for(const value of r)matrix.append(node('span',value.replaceAll('-','−')));
  row.append(matrix);
 }
 return row;
}

export function progressiveList(list,node,rest){
 const rows=[...list.children],old=list.nextElementSibling;
 if(old?.classList.contains('step-nav'))old.remove();
 const bar=node('div','','step-nav'),next=node('button','下一步'),all=node('button','顯示全部','secondary');
 const progress=node('span');next.type=all.type='button';progress.setAttribute('role','status');
 let count=1;
 function update(){
  for(const [i,row] of rows.entries())row.hidden=i>=count;
  const done=count>=rows.length;
  if(rest)rest.hidden=!done;
  bar.hidden=done;
  progress.textContent=count+' / '+rows.length+' 步';
 }
 next.onclick=()=>{count++;update();rows[count-1].scrollIntoView({block:'nearest'});};
 all.onclick=()=>{count=rows.length;update();};
 bar.append(next,all,progress);list.after(bar);update();
}
