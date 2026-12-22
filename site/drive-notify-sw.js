// Notifications only. No fetch handler, caching, OAuth tokens or progress data.
self.addEventListener('push',event=>{
 let data;
 try{data=event.data.json();}catch{}
 event.waitUntil(self.registration.showNotification(data?.title||'學習平台連線異常',{
  body:data?.body||'請開啟「備份與還原」查看最近歷程。',tag:data?.tag||'learning-lab-drive'
 }).then(async()=>{
  if(!data?.test)return;
  for(const client of await self.clients.matchAll({type:'window',includeUncontrolled:true})){
   if(client.url.startsWith(self.registration.scope))client.postMessage({driveTest:data.test});
  }
 }));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 const url=new URL('studio/?view=backup&history=1',self.registration.scope);
 event.waitUntil(self.clients.openWindow(url.href));
});
