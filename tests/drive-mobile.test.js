import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {describeCheck} from '../site/studio/drive-login.js';
import {browserKind} from '../site/studio/browser-week.js';
import {activityName,advice,reasonFor,deviceNames} from '../site/studio/drive-issues.js';

// Exercise the real event handlers. Replace the Google prompt, storage and
// network boundaries only. No live account or device is created here.
const source=readFileSync(new URL('../site/studio/drive-login.js',import.meta.url),'utf8');
const code=source.slice(source.indexOf('export function signInHint')).replaceAll('export function','function');
const settle=()=>new Promise(resolve=>setImmediate(resolve));
async function phone(){
 const nodes={},events={},calls=[],sessions=[],signals=[],dialogs=[];
 const element=()=>({hidden:false,disabled:false,checked:false,textContent:'',
  setAttribute(){},addEventListener(){},scrollIntoView(){},before(el){nodes.enroll=el;},after(el){nodes.stage=el;}});
 const get=id=>nodes[id]??=element();
 const document={createElement:element,getElementById:get,addEventListener(name,fn){events[name]=fn;}};
 const window={addEventListener(name,fn){events[name]=fn;},Notification:{permission:'granted'}};
 const memory={value:null,async read(){return this.value;},async save(record,expected){
  if(expected&&expected!==this.value?.id)return null;
  return this.value={...record,id:expected||'local',week:{since:record.deviceSince}};
 },async remove(){this.value=null;}};
 const client={topicId:'structural-analysis',endpoint:'https://example.org',
  connected(){return !!this.token;},disconnect(){this.token=null;},
  setToken(t){this.token=t;this.expires=Date.now()+3600000;},
  fetcher:async()=>({ok:true,json:async()=>({ready:true,deviceSessions:true,clientId:'test'})}),
  session:async()=>({folderUrl:'https://drive.google.com/drive/folders/mock'})};
 const known=()=>({id:'linked',kind:'device',secret:'existing',until:Date.now()+3600000,week:{since:Date.now()}});
 const api={denied:false,channel:null};
 class Channel{constructor(){api.channel=this;}postMessage(s){signals.push(s);}}
 const mount=runInNewContext(code+'\nmountDriveLogin',{
  DB:'test',describeCheck,AbortSignal,URL,document,window,navigator:{userAgent:'Android Mobile',userAgentData:{mobile:true},onLine:true},
  location:{href:'https://example.org/studio/?view=backup&delivery=1'},BroadcastChannel:Channel,
  deviceVault:()=>memory,deviceNames,browserKind,activityName,reasonFor,advice,setTimeout(){},clearTimeout(){},
  mountDeviceStatus:()=>({start:persistent=>sessions.push(persistent),stop(){},send(){}}),
  mountBrowserWeek:()=>({plan(){},reset(){},opened(){},wantsOpen:()=>false,interrupted(){}}),
  activityAlerts:()=>({reset(){},show(){}}),
  google:{accounts:{oauth2:{
   initTokenClient(opts){return {requestAccessToken(){dialogs.push({type:'short',opts});}};},
   initCodeClient(opts){return {requestCode(){dialogs.push({type:'device',opts});}};}
  }}},
  deviceRequest:async(_,action,body)=>{
   calls.push({action,kind:body?.kind});
   if(api.denied)throw Object.assign(Error('private value'),{status:403});
   return {handle:action==='link'?'server-handle':undefined,access_token:'sample',expires_in:3600,
    until:Date.now()+3600000,deviceSince:Date.now()};
  }
 });
 mount({client,status(){},controls(){},reset(){},history(){}});
 await settle();
 return {api,nodes,events,calls,sessions,signals,dialogs,memory,known,get,document};
}

test('Android 裝置按鈕從同一次點擊要求授權碼，完成後才登記手機',async()=>{
 const f=await phone();
 assert.match(f.nodes.enroll.textContent,/記住這台手機/);
 assert.equal(f.nodes.enroll.hidden,false);
 assert.equal(f.get('drive-remember').checked,false);
 assert.deepEqual(f.calls,[]);
 f.nodes.enroll.onclick();
 assert.equal(f.dialogs[0].type,'device');
 assert.deepEqual(f.calls,[]);
 f.dialogs[0].opts.callback({code:'test'});
 await settle();
 assert.deepEqual(f.calls,[{action:'link',kind:'phone'}]);
 assert.deepEqual(f.sessions,[true]);
 assert.ok(f.nodes.enroll.hidden&&f.nodes.stage.hidden);
 assert.match(f.get('drive-login-note').textContent,/已記住這台裝置/);
 assert.deepEqual(f.signals,['device-linked']);
});

test('Android 僅連接本頁不會冒充登入，已有短效連線也能明確升級',async()=>{
 const f=await phone();
 f.get('cloud-connect').onclick();
 assert.equal(f.dialogs[0].type,'short');
 f.dialogs[0].opts.callback({access_token:'temp',expires_in:3600});
 await settle();
 assert.deepEqual(f.sessions,[false]);
 assert.equal(f.memory.value,null);
 assert.match(f.nodes.stage.textContent,/僅本頁/);
 f.nodes.enroll.onclick();
 f.dialogs[1].opts.callback({code:'test'});
 await settle();
 assert.deepEqual(f.sessions,[false,true]);
 assert.equal(f.memory.value.kind,'device');
});

test('手機原分頁回到前景會讀取另一分頁已保存的登入並向伺服器重新驗證',async()=>{
 const f=await phone();
 f.api.channel.onmessage({data:'device-linked'});await settle();
 assert.deepEqual(f.calls,[]);
 f.document.hidden=true;
 f.memory.value=f.known();
 f.api.channel.onmessage({data:'device-linked'});await settle();
 assert.deepEqual(f.calls,[]);
 f.document.hidden=false;
 f.events.visibilitychange();f.events.pageshow({persisted:true});await settle();
 assert.deepEqual(f.calls,[{action:'resume',kind:'phone'}]);
 assert.deepEqual(f.sessions,[true]);
 assert.equal(f.get('drive-remember').checked,true);
 assert.equal(f.dialogs.length,0);
});

test('裝置已登出時，延遲返回的儲存讀取不能重新登入',async()=>{
 const f=await phone();
 let resolve;
 f.memory.read=()=>new Promise(r=>resolve=r);
 f.events.visibilitychange();
 f.api.channel.onmessage({data:'logout'});
 resolve(f.known());await settle();
 assert.deepEqual(f.calls,[]);
 assert.deepEqual(f.sessions,[]);
});

test('授權視窗丟失可重試，過期回呼、阻擋與帳戶不符不會建立手機紀錄',async()=>{
 const f=await phone();
 f.nodes.enroll.onclick();
 assert.equal(f.get('cloud-retry').hidden,false);
 await f.get('cloud-retry').onclick();
 f.nodes.enroll.onclick();
 f.dialogs[0].opts.callback({code:'too-late'});await settle();
 assert.deepEqual(f.calls,[]);
 f.dialogs[1].opts.error_callback({type:'popup_failed_to_open',message:'private value'});
 assert.match(f.nodes.stage.textContent,/Google 視窗無法開啟/);
 f.api.denied=true;
 f.nodes.enroll.onclick();f.dialogs[2].opts.callback({code:'bad-account'});await settle();
 assert.match(f.nodes.stage.textContent,/帳戶不符/);
 assert.doesNotMatch(f.nodes.stage.textContent,/private value|bad-account/);
 assert.deepEqual(f.sessions,[]);
 assert.equal(f.memory.value,null);
});
