import {buildPushPayload} from '@block65/webcrypto-web-push';
import {deviceNames,activityName,advice} from '../site/studio/drive-issues.js';

const enc=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
export async function signingKey(storage){
 let key=await storage.get('notification-key');
 if(!key){
  const pair=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
  const jwk=await crypto.subtle.exportKey('jwk',pair.privateKey);
  key={publicKey:enc(await crypto.subtle.exportKey('raw',pair.publicKey)),privateKey:jwk.d,
   subject:'https://oxsum324.github.io/learning-lab/'};
  await storage.put('notification-key',key);
 }
 return key;
}

// A browser subscription is not a general-purpose callback URL.
export function subscription(value){
 const {endpoint,keys}=value??{};
 if(typeof endpoint!=='string'||endpoint.length>3000||typeof keys?.auth!=='string'||typeof keys?.p256dh!=='string'||
    !/^[\w-]{22}$/.test(keys.auth)||!/^B[\w-]{86}$/.test(keys.p256dh))return null;
 let url;
 try{url=new URL(endpoint);}catch{return null;}
 if(url.protocol!=='https:'||url.port||url.username||url.password||url.hash||url.pathname==='/')return null;
 const host=url.hostname;
 if(!(host==='fcm.googleapis.com'&&url.pathname.startsWith('/fcm/')||
  host==='updates.push.services.mozilla.com'&&url.pathname.startsWith('/wpush/')||
  host==='web.push.apple.com'||host.endsWith('.notify.windows.com')))return null;
 return {endpoint:url.href,keys:{auth:keys.auth,p256dh:keys.p256dh}};
}

export async function pushNotice(net,keys,sub,event){
 const stage=event.stage==='renew'?'續期':event.stage==='sync'?'同步與收據核對':'驗證';
 const data=JSON.stringify(event.cloud?{title:'學習平台 · 七天雲端'+stage+'未完成',
  body:advice(event.reason),tag:'learning-lab-cloud'}:event.test?{title:'學習平台 · 推播測試',body:'這台裝置可以收到續期與同步失敗通知。',tag:'learning-lab-test',test:event.test}:{title:(event.proof?'【關頁測試】':'')+'學習平台 · '+deviceNames[event.kind]+' '+activityName(event.activity)+'失敗',
  body:event.proof?'模擬同步失敗，正式紀錄未變更。'+advice(event.reason):advice(event.reason),
  proof:event.proof,tag:event.proof?'learning-lab-background':'learning-lab-'+event.kind+'-'+event.activity});
 const payload=await buildPushPayload({data,options:{ttl:event.proof?240:900}},sub,keys);
 const response=await net(sub.endpoint,{...payload,redirect:'manual',signal:AbortSignal.timeout(10000)});
 return response.status;
}
