// Local-only read-only connection preflight, never deployed.
import {Client} from 'pg';
import {SUPABASE_PRODUCTION_ROOT_CA} from '../src/lib/supabase-root-ca';
export default {async fetch(_r:Request,env:{DATABASE_URL:string}){
 const u=new URL(env.DATABASE_URL);
 if(u.hostname!=='aws-0-eu-west-3.pooler.supabase.com'||u.username!=='postgres.xtvnduxnnrydafxlxmur'||u.pathname!=='/postgres'||(u.port&&u.port!=='5432'))return Response.json({error:'guard'}, {status:403});
 u.searchParams.delete('sslmode');
 const c=new Client({connectionString:u.href,ssl:{rejectUnauthorized:true,ca:SUPABASE_PRODUCTION_ROOT_CA},connectionTimeoutMillis:8000,query_timeout:8000});
 try{await c.connect();await c.query('BEGIN READ ONLY');const result=(await c.query('select current_database() as database,current_schema() as schema,current_user as role')).rows[0];await c.query('ROLLBACK');return Response.json({scope:result});}
 catch(e){return Response.json({error:(e as {code?:string,name?:string}).code??(e as Error).name},{status:503});}finally{await c.end().catch(()=>{})}
}};
