import {retention,validReason} from '../site/studio/drive-issues.js';

// The event table is separate from the rolling OAuth grant. Revoking a grant
// must neither resurrect it nor erase the reason a renewal failed.
export class DriveActivity{
 constructor(sql){
  this.sql=sql;
  sql.exec(`CREATE TABLE IF NOT EXISTS drive_activity(
   id INTEGER PRIMARY KEY AUTOINCREMENT, owner TEXT NOT NULL, origin TEXT NOT NULL,
   since INTEGER NOT NULL, kind TEXT NOT NULL, at INTEGER NOT NULL,
   activity TEXT NOT NULL, topic TEXT NOT NULL, outcome TEXT NOT NULL, reason TEXT,
   delayed INTEGER NOT NULL, request TEXT)`);
  sql.exec('CREATE INDEX IF NOT EXISTS activity_age ON drive_activity(at)');
  sql.exec('CREATE INDEX IF NOT EXISTS activity_feed ON drive_activity(owner,origin,at DESC,id DESC)');
  sql.exec('CREATE INDEX IF NOT EXISTS activity_last ON drive_activity(owner,origin,since,kind,activity,topic,at DESC,id DESC)');
  sql.exec('CREATE UNIQUE INDEX IF NOT EXISTS activity_once ON drive_activity(owner,origin,since,request) WHERE request IS NOT NULL');
 }
 prune(now=Date.now()){
  this.sql.exec('DELETE FROM drive_activity WHERE at<=?',now-retention);
  const first=this.sql.exec('SELECT MIN(at) AS at FROM drive_activity').toArray()[0].at;
  return first===null?null:first+retention;
 }
 record(owner,device,{activity,outcome,topic='',reason,at=Date.now(),delayed=false,request=null}){
  if(!owner||!device||at<=Date.now()-retention)return false;
  const {origin,kind='unknown'}=device,since=device.since??device.until-retention;
  const key=[owner,origin,since,kind,activity,topic];
  const last=this.sql.exec(`SELECT at,outcome,reason FROM drive_activity
   WHERE owner=? AND origin=? AND since=? AND kind=? AND activity=? AND topic=?
   ORDER BY at DESC,id DESC LIMIT 1`,...key).toArray()[0];
  const issue=outcome==='failed'?(validReason(reason)?reason:'unknown'):null;
  const rows=this.sql.exec(`INSERT OR IGNORE INTO drive_activity
   (owner,origin,since,kind,activity,topic,at,outcome,reason,delayed,request)
   VALUES(?,?,?,?,?,?,?,?,?,?,?) RETURNING id`,...key,at,outcome,issue,delayed?1:0,request).toArray();
  return !!rows.length&&!delayed&&!!issue&&last?.reason!==issue;
 }
 seed(data){
  if(!data.sub||data.historyReady)return;
  for(const d of Object.values(data.devices)){
   if(d.auto)this.record(data.sub,d,{activity:'auto',at:d.auto.at,outcome:d.auto.ok?'success':'failed',request:'prior-auto'});
   if(d.sync)this.record(data.sub,d,{activity:'sync',...d.sync,request:'prior-sync'});
  }
  data.historyReady=true;
 }
 page(owner,origin,{before,kind,filter}={},now=Date.now()){
  const where=['owner=?','origin=?','at>?'],args=[owner,origin,now-retention];
  if(kind){where.push('kind=?');args.push(kind);}
  if(filter==='failed')where.push("outcome='failed'");
  if(filter==='auto'||filter==='sync'){where.push('activity=?');args.push(filter);}
  if(before){
   where.push('(at,id)<(?,?)');
   args.push(...before.split('-').map(Number));
  }
  const rows=this.sql.exec(`SELECT id,at,since,kind,activity,topic,outcome,reason,delayed FROM drive_activity
   WHERE ${where.join(' AND ')} ORDER BY at DESC,id DESC LIMIT 21`,...args).toArray();
  const more=rows.length>20;
  if(more)rows.pop();
  const last=rows.at(-1);
  return {asOf:now,events:rows,next:more?last.at+'-'+last.id:null};
 }
}
