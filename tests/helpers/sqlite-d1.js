// A real SQLite database behind the small part of the D1 interface that we use.
import {DatabaseSync} from 'node:sqlite';

export function sqliteD1(){
 const db=new DatabaseSync(':memory:');
 const stats={queries:0,failNext:false};
 const run=statement=>{
  stats.queries++;
  if(stats.failNext){stats.failNext=false;throw Error('D1_ERROR: simulated outage');}
  try{return db.prepare(statement.sql).all(...statement.values);}
  catch(e){throw Error('D1_ERROR: '+e.message);}
 };
 const DB={
  prepare:sql=>({sql,values:[],bind(...values){return {...this,values};},async all(){return {results:run(this).map(row=>({...row}))};}}),
  async batch(statements){
   db.exec('BEGIN');
   try{const out=statements.map(s=>({results:run(s)}));db.exec('COMMIT');return out;}
   catch(e){db.exec('ROLLBACK');throw e;}
  }
 };
 return {DB,stats,rows:(sql,...values)=>db.prepare(sql).all(...values).map(row=>({...row}))};
}
