import {DatabaseSync} from 'node:sqlite';

// Run the same statements as the SQLite Durable Object.
export function activityDatabase(){
 const db=new DatabaseSync(':memory:');
 return {exec(query,...args){
  const results=db.prepare(query).all(...args);
  return {toArray:()=>results};
 }};
}
