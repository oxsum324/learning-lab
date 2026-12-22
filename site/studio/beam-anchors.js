import {mixed} from './couplers.js?v=0.59.2';
import {fy} from './bar-envelope.js?v=0.59.2';
import {bars} from '../rebar.js?v=0.59.2';

// Hypothetical test certificates, never a catalogue of commercial anchors.
// The group pitch and edge requirements already include the device envelope.
export const devices={
 M1:{rated:28,depth:240,pitch:60,approved:true},
 M2:{rated:36,depth:260,pitch:62,approved:true},
 MX:{rated:38,depth:240,pitch:64,approved:false}
};
export const endings={straight:'直筋',hook:'90° 標準彎鉤',M1:'機錨 M1',M2:'機錨 M2',MX:'機錨 MX'};
export const connections={through:'同位直通',left:'搭入左跨',right:'搭入右跨',mixLeft:'逐支選配於左跨',mixRight:'逐支選配於右跨',batchLeft:'分批搭入左跨',batchRight:'分批搭入右跨',split:'兩側各自機錨 M2'};
export const batched=mode=>mode==='batchLeft'||mode==='batchRight';
export const lapMode=mode=>mode==='left'||mode==='right'||batched(mode)||mixed(mode);

export function rowGrid(m){
 const {dev:v,s}=m;
 const slots=m.top?Array.from({length:v.count},(_,i)=>i):m.rem.positions;
 const y=slots.map(i=>v.edge-s.b/2+i*v.pitch);
 const pitch=Math.min(...y.slice(1).map((p,i)=>p-y[i]));
 return {slots,y,pitch,z:m.top?v.edge:v.d,cover:350-y.at(-1)-v.db/2};
}

export function anchor(m,width,mode,internal=false){
 const {dev:v,tc,s,top}=m,{db}=v;
 const {slots,pitch,cover}=rowGrid(m);
 const available=internal?width/2-30:width-40;
 const force=fy*v.bar.one/1000;
 const issues=[];
 const base={mode,available,force,cover,pitch,issues,internal};
 if(mode==='straight'){
  if(available+1e-8<v.ld)issues.push('直筋自柱面不足以發展 fy，試算彎鉤或核可裝置');
  return {...base,required:v.ld};
 }
 if(mode==='hook'){
  const ath=8*bars(1,16).one,ahs=slots.length*v.bar.one;
  const r=ath>=.4*ahs||pitch>=6*db?1:1.6,o=cover>=65||cover>=6*db?1:1.25;
  const c=Math.min(1,.6+tc.fc/1050);
  const raw=10*fy*r*o*c*(db/10)**1.5/(23*Math.sqrt(tc.fc));
  const required=Math.max(raw,8*db,150);
  const bend=(v.size<=25?6:8)*db,tail=12*db;
  const height=(bend+db)/2+tail;
  const opposite=bars(1,top?s.bottomSize:s.topSize).diameter;
  const room=s.h-v.edge-40-m.g.tie.diameter-opposite-30;
  if(available+1e-8<required)issues.push('彎鉤投影伸展不足');
  if(available<bend/2+db||room+1e-8<height)issues.push('彎曲部或直尾淨空不足');
  return {...base,r,o,c,ath,ahs,raw,bend,tail,height,room,required};
 }
 const device=devices[mode];
 if(!device)throw Error('請選擇端部錨定方式');
 if(!device.approved)issues.push('裝置缺核可與等效證明');
 if(device.rated<force)issues.push('單支試驗承載力未達 Ab fy');
 if(available<device.depth||pitch<device.pitch||cover<65)issues.push('機錨埋深、中心距或側向保護層不足');
 return {...base,device,required:device.depth};
}

// Table 25.4.2.3, conservatively use the "other" row for both members
// in a splice. Apply the 300 mm floor only after factoring the raw value.
export function spliceLengths(a,b,fc,top){
 const [small,large]=[a,b].sort((p,q)=>p.db-q.db);
 const raw=v=>fy*(top?1.3:1)*v.db/((v.size<=19?4.4:3.5)*Math.sqrt(fc));
 const ld=raw(large),st=1.3*raw(small);
 return {ld,st,classA:Math.max(300,ld,raw(small)),required:Math.max(300,ld,st)};
}
