async page=>{
 const browser=page.context().browser(),base=page.url().split('/studio/')[0]+'/studio/?sandbox=1';
 const subjects=['structural-analysis','reinforced-concrete','steel-structures','structural-dynamics','soil-foundations'];
 const report=[],errors=[];
 const check=(x,msg)=>{if(!x)throw Error(msg);};
 for(const [i,topic] of subjects.entries()){
  const width=[375,390,1280,375,1280][i],ctx=await browser.newContext({viewport:{width,height:890},timezoneId:'Asia/Taipei'}),p=await ctx.newPage();
  p.setDefaultTimeout(4500);
  p.on('pageerror',e=>errors.push(String(e)));
  const url=base+'&topic='+topic;
  const fieldset='.step-score';
  const setDay=async day=>p.clock.setFixedTime(new Date('2026-12-'+day+'T10:00:00+08:00'));
  async function selfMark(scope,minus=0){
   await scope.waitFor();
   const inputs=await scope.locator('.score-grid input').all();
   check(inputs.length===4,'rubric');
   for(const [j,input] of inputs.entries())await input.fill(String(Number(await input.getAttribute('max'))-(j===1?minus:0)));
   await scope.getByText('儲存分步自評').click();
   const feedback=await scope.locator('.score-feedback').innerText();
   check(feedback.includes('已存')&&(!minus||feedback.includes('先補')),feedback);
  }
  const fit=async locator=>check(await locator.evaluate(el=>el.scrollWidth<=el.clientWidth+2),'overflow '+topic);
  try{
   await setDay(10);
   await p.goto(url+'&view=trends&set=past115');
   const card=p.locator('.past-card').first();
   await card.locator('.past-solution>summary').click();
   await selfMark(card.locator(fieldset),2);
   await p.reload();
   await p.locator('.past-overview strong').first().waitFor();
   check((await p.locator('.past-overview strong').first().innerText()).includes('已評 1'),'lost marks');
   await setDay(16);
   await p.goto(url+'&plan=1');
   const planner=p.locator('#exam-plan');
   await planner.locator('.exam-pick').first().waitFor();
   check(await planner.locator('button:visible').count()===3,'plan');
   check(await planner.getByText('閉卷重測',{exact:true}).count()===0,'early');
   await setDay(17);
   await p.reload();
   await planner.getByText('閉卷重測',{exact:true}).first().click();
   const dialog=p.locator('dialog.transfer-exam');
   await dialog.waitFor();
   await fit(dialog);
   check(await dialog.locator('.transfer-answer').count()===0,'leak');
   const fields=dialog.locator('[data-tfield]');
   await fields.first().fill('34');
   await dialog.getByText('交卷並展開詳解').click();
   check(await dialog.locator('.transfer-answer').count()===0,'incomplete revealed');
   await dialog.getByText('關閉',{exact:true}).click();
   await planner.getByText('閉卷重測',{exact:true}).first().click();
   check(await fields.first().inputValue()==='34','lost draft');
   const answers=await p.evaluate(async topic=>{
    const {sources,variant}=await import('./exam-plan.js');
    const src=sources().get('past-'+topic+'-115-1');
    return variant(src,src.seed).fields.map(f=>String(Number(f.value.toPrecision(7))));
   },topic);
   check(answers.length===await fields.count(),'key');
   for(const [j,el] of (await fields.all()).entries())await el.fill(i===0&&j===0?'999999':answers[j]);
   await dialog.getByText('交卷並展開詳解').click();
   await dialog.locator('.transfer-answer').waitFor();
   check(await fields.first().isDisabled(),'editable');
   check(await dialog.locator('.is-bad').count()===(i===0?1:0),'wrong grading');
   await fit(dialog);
   await p.reload();
   await planner.getByText('閉卷重測',{exact:true}).first().click();
   await dialog.locator('.transfer-answer').waitFor();
   await selfMark(dialog.locator(fieldset));
   await dialog.getByText('回到每日三題').click();
   const progress=planner.locator('details details');
   await progress.locator('summary').click();
   const detail=await progress.innerText();
   check(detail.includes(i===0?'2026-12-24':'已通過 1'),detail);
   await progress.getByText('上次詳解').click();
   await dialog.locator('.transfer-answer').waitFor();
   check(await dialog.locator('[data-tfield]').count()===0,'editable history');
   await dialog.getByText('關閉',{exact:true}).click();
   await fit(planner);
   await p.goto(url+'&view=trends&set=focus');
   const special=p.locator('#trends-list .focus-score').first();
   await special.locator('summary').click();
   await selfMark(special,1);
   await p.goto(url+'&view=route');
   await p.locator('.route-focus').first().click();
   const extra=p.locator('#focus-day .focus-score');
   await extra.locator('summary').click();
   await selfMark(extra,2);
   await setDay(24);
   await p.goto(base+'&plan=1&topic='+subjects[(i+1)%subjects.length]);
   await planner.locator('select').selectOption(topic);
   await planner.getByText('閉卷重測',{exact:true}).first().click();
   await dialog.waitFor();
   check(p.url().includes('topic='+topic)&&p.url().includes('retry='),'cross-topic');
   check(await dialog.locator('.transfer-answer').count()===0,'cross-topic leak');
   await fit(dialog);
   report.push([topic,width,answers.length,i===0?'repeat':'pass']);
  }catch(e){
   return {report,errors,topic,error:String(e),body:(await p.locator('body').innerText()).slice(-370)};
  }finally{await ctx.close();}
 }
 return {report,errors};
}
