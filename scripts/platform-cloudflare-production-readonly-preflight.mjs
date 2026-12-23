// Authorized legacy env run only; no secret output and no mutation. Exact Supabase project.
import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {Client} from 'pg';
const knownHosts=new Set(['aws-0-eu-west-3.pooler.supabase.com','db.xtvnduxnnrydafxlxmur.supabase.co']);
for(const key of ['DATABASE_URL','DATABASE_URL_UNPOOLED']){
 const v=process.env[key];if(!v){console.log(key,'unavailable');continue;}const u=new URL(v);
 if(!knownHosts.has(u.hostname)||u.pathname!=='/postgres'||!['postgres','postgres.xtvnduxnnrydafxlxmur'].includes(u.username)){console.log(key,'nonmatching host/role; not connected',{host:u.hostname,db:u.pathname,role:u.username});continue;}
 console.log(key,'exact Supabase metadata',{host:u.hostname,role:u.username,port:u.port||'5432',db:u.pathname});u.searchParams.delete('sslmode');
 const db=new Client({connectionString:u.href,ssl:{rejectUnauthorized:true,ca:readFileSync(new URL('../cloudflare/supabase-production-root-ca.crt',import.meta.url),'utf8')},connectionTimeoutMillis:12000,query_timeout:12000});
 try{await db.connect();await db.query('BEGIN READ ONLY');const m=(await db.query("select current_database() as database,current_schema() as schema,current_user as role,(select ssl from pg_stat_ssl where pid=pg_backend_pid()) as tls,(select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r') as public_tables")).rows[0];console.log(key,'read-only scope',m,'client TLS verified',db.connection.stream.encrypted===true&&db.connection.stream.authorized===true);
 if(key==='DATABASE_URL'){const settings=(await db.query('select coalesce(bool_or("aiGeminiKey" is not null and length("aiGeminiKey")>0),false) as gemini_configured,coalesce(bool_or("aiOpenRouterKey" is not null and length("aiOpenRouterKey")>0),false) as openrouter_configured,coalesce(bool_or("aiOpenAIKey" is not null and length("aiOpenAIKey")>0),false) as openai_configured from public."SystemSettings"')).rows[0];console.log('provider credentials present in encrypted DB settings (booleans only):',settings);
 const phc=(await db.query(`select count(*) filter (where password like '$argon2%') as argon2_count, count(*) filter (where password like '$argon2%' and password !~ '^\\$argon2(id|i|d)\\$v=(16|19)\\$m=[0-9]+,t=[0-9]+,p=[0-9]+\\$') as unrecognized_phc_count from public."User"`)).rows[0];console.log('legacy Argon2 format counts only:',phc);}
 await db.query('ROLLBACK');
 }catch(e){console.log(key,'read-only preflight failed:',e.code||e.name)}finally{await db.end().catch(()=>{})}
}
