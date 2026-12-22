// Notifications only. No fetch interception, OAuth tokens or progress data.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));

async function windows(){
 const clients=await self.clients.matchAll({type:'window',includeUncontrolled:true});
 return clients.filter(client=>client.url.startsWith(self.registration.scope));
}

async function delivery(data){
 const before=data?.proof?await windows().catch(()=>null):null;
 const tag=data?.tag||'learning-lab-drive';
 await self.registration.showNotification(data?.title||'學習平台連線異常',{
  body:data?.body||'請開啟「備份與還原」查看最近歷程。',tag
 });
 if(data?.test){
  for(const client of await windows())client.postMessage({driveTest:data.test});
 }
 if(!before||!data?.proof)return;
 const after=await windows();
 const visible=await self.registration.getNotifications({tag}).then(items=>items.some(n=>n.tag===tag)).catch(()=>false);
 const body=JSON.stringify({proof:data.proof,windows:Math.max(before.length,after.length),visible});
 for(let attempt=0;attempt<2;attempt++){
  try{
   const response=await fetch('https://learning-lab-history.oxsum324-learning.workers.dev/device/push-receipt',{
    method:'POST',credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(8000),
    headers:{'Content-Type':'application/json','X-Requested-With':'XMLHttpRequest'},body
   });
   if(response.ok||response.status<500)break;
  }catch{}
 }
}
self.addEventListener('push',event=>{
 let data;
 try{data=event.data.json();}catch{}
 event.waitUntil(delivery(data));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 const path=event.notification.tag==='learning-lab-background'?'studio/?topic=structural-analysis&view=backup&delivery=1':'studio/?topic=structural-analysis&view=backup&history=1';
 event.waitUntil(self.clients.openWindow(new URL(path,self.registration.scope).href));
});
