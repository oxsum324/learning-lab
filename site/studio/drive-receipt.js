const API='https://www.googleapis.com';

// Only app-owned verification folders and private, read-back-verified receipts.
export async function saveReceipt(net,token,folderId,name,evidence){
 const auth={Authorization:'Bearer '+token};
 const api=async(path,init={})=>{
  const r=await net(API+path,{...init,credentials:'omit',redirect:'error',headers:{...auth,...init.headers},signal:AbortSignal.timeout(20000)});
  if(!r.ok)throw Error('Receipt unavailable');
  return r;
 };
 const meta=async id=>{
  if(!/^[\w-]{1,200}$/.test(id))throw Error('Bad Drive ID');
  const f=await (await api('/drive/v3/files/'+id+'?fields=id,ownedByMe,trashed,mimeType,parents,permissions(type,role),appProperties,size')).json();
  if(f.id!==id||f.ownedByMe!==true||f.trashed!==false||f.permissions?.length!==1||
    f.permissions[0].type!=='user'||f.permissions[0].role!=='owner')throw Error('Private storage required');
  return f;
 };
 const folder=await meta(folderId);
 if(folder.mimeType!=='application/vnd.google-apps.folder'||folder.appProperties?.app!=='learning-lab-verification-v1')throw Error('Invalid verification folder');
 const file={name,mimeType:'text/plain',parents:[folderId],appProperties:{app:'learning-lab-renewal-receipt-v1'}};
 const text=JSON.stringify(evidence),boundary='check_'+crypto.randomUUID();
 const body=['--'+boundary,'Content-Type: application/json; charset=UTF-8','',JSON.stringify(file),
  '--'+boundary,'Content-Type: text/plain; charset=UTF-8','',text,'--'+boundary+'--',''].join('\r\n');
 const {id}=await (await api('/upload/drive/v3/files?uploadType=multipart&fields=id',{method:'POST',body,
  headers:{'Content-Type':'multipart/related; boundary='+boundary}})).json();
 const f=await meta(id);
 if(f.mimeType!==file.mimeType||!f.parents?.includes(folderId)||f.appProperties?.app!==file.appProperties.app||
    Number(f.size)!==new TextEncoder().encode(text).length||await (await api('/drive/v3/files/'+id+'?alt=media')).text()!==text)throw Error('Receipt readback failed');
}
