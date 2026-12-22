import {driveReplica} from './focus-drive.js?v=0.56.0';
import {focusStore,pendingParts} from './focus-records.js?v=0.56.0';

// Exercise the same draft/attempt merge with a fresh browser store on each
// side. Never pass the production log, or use the normal history folder.
function ephemeral(topic){
 const data=new Map();
 return focusStore(topic,true,()=>({getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}));
}

export async function verifyDriveRenewal(client,renew,progress,onFolder=()=>{}){
 const checks=[];
 const mark=(name,step)=>{checks.push(name);progress(step);};
 const start=new Date().toISOString();
 progress('正在向 Google 取得新授權…');
 if(!await renew())throw Error('續期尚未完成。請確認已勾選保持登入，並重新連接 Google。');
 mark('renewed','已續期，正在確認私人驗證資料夾…');
 const generation=client.generation;
 const {folderUrl}=await client.request('/session?space=verification',{method:'POST'});
 const folderId=/^https:\/\/drive\.google\.com\/drive\/folders\/([A-Za-z0-9_-]+)$/.exec(folderUrl)?.[1];
 if(!folderId||generation!==client.generation)throw Error('無法確認私人驗證資料夾。');
 onFolder(folderId);
 const topic=client.topicId,run=crypto.randomUUID();
 const a=ephemeral(topic),b=ephemeral(topic);
 const replica=log=>driveReplica({client,folderId,log,verificationRun:run,onMerge(){}});
 const left=replica(a),right=replica(b);
 const question=(day)=>({id:'focus-'+topic+(day?'-day-1':'-exam-1'),title:'自動續期與同步驗證',prompt:'獨立測試資料',ask:'輸入測試值',day,part:1,fields:[{id:'p0_0',label:'測試值',unit:'',value:42}]});
 const exam=question(0),daily=question(1);
 // A Drive search can briefly lag behind a completed write.
 async function pull(peer,check){
  for(const wait of [0,800,1800,3500]){
   if(wait)await new Promise(resolve=>setTimeout(resolve,wait));
   await peer.run();
   if(check())return;
  }
  throw Error('驗證進度讀回不符，請稍後重試。');
 }
 try{
  mark('folder','正在寫入特訓與加練測試草稿…');
  a.update(exam,['42.0']);a.update(daily,['−１．２']);
  await left.run();
  await pull(right,()=>b.get(exam)?.draft?.values[0]==='42.0'&&b.get(daily)?.draft?.values[0]==='−１．２');
  mark('drafts','草稿已讀回，正在核對錯題…');
  b.update(exam,['41'],[{ok:false}]);
  await right.run();
  await pull(left,()=>pendingParts(a.book()).length===1&&a.get(exam)?.attempts[0]?.values[0]==='41');
  mark('retry','錯題已讀回，正在同步訂正結果…');
  a.update(exam,['42'],[{ok:true}]);
  await left.run();
  await pull(right,()=>{
   const row=b.get(exam);
   return !row?.draft&&row?.attempts.length===2&&row.attempts[0].values[0]==='41'&&
    row.attempts[1].values[0]==='42'&&row.attempts[1].ok[0]&&!pendingParts(b.book()).length&&
    b.get(daily)?.draft?.values[0]==='−１．２';
  });
  mark('correction','續期和雙向同步通過，原錯答與加練草稿均保留。');
  return {version:1,start,end:new Date().toISOString(),checks,stores:2,attempts:2,pending:0};
 }finally{left.stop();right.stop();}
}
