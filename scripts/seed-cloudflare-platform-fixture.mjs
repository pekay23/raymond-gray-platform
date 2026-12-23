// Operator-only. Exact nonproduction endpoint and restricted fixture role; no public schema writes.
import { readFileSync,writeFileSync } from 'node:fs';
import {randomBytes} from 'node:crypto';
import {Client} from 'pg';
import argon2 from 'argon2';
import bcrypt from 'bcryptjs';
const url=new URL(readFileSync(0,'utf8').trim());
const schema='cloudflare_migration_fixture';
if(url.hostname!=='ep-muddy-morning-ah530x58.c-3.us-east-1.aws.neon.tech'||url.username!=='rg_platform_cloudflare_fixture'||url.pathname!=='/neondb')throw Error('Exact restricted fixture endpoint required');
url.searchParams.set('sslmode','verify-full');
const db=new Client({connectionString:url.href,options:'-c search_path='+schema,ssl:{rejectUnauthorized:true}});
await db.connect();
try {
 await db.query('BEGIN');
 const p=await db.query("SELECT current_user AS role,current_database() AS database,current_schema() AS schema");
 if(p.rows[0].role!==url.username||p.rows[0].database!=='neondb'||p.rows[0].schema!==schema)throw Error('Fixture role/schema guard failed');
 const tables=await db.query("SELECT count(*) AS outside FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE c.relkind IN ('r','p') AND n.nspname NOT IN ('pg_catalog','information_schema','cloudflare_migration_fixture') AND n.nspname NOT LIKE 'pg_%' AND has_table_privilege(current_user,c.oid,'SELECT,INSERT,UPDATE,DELETE')");
 if(Number(tables.rows[0].outside)!==0)throw Error('Role can access outside fixture');
 const existing=await db.query('SELECT count(*) AS n FROM cloudflare_migration_fixture."User"');
 if(Number(existing.rows[0].n)!==0)throw Error('Fixture already seeded');
 const credentials=[];
 for(const [role,status] of [['SUPER_ADMIN','APPROVED'],['ADMIN','APPROVED'],['STAFF','APPROVED'],['TECHNICIAN','APPROVED'],['CLIENT','APPROVED'],['CLIENT','PENDING'],['CLIENT','SUSPENDED']]){
  const suffix=randomBytes(8).toString('hex'),id='cloudflare_fixture_'+suffix,email='rg-fixture-'+role.toLowerCase()+'-'+suffix+'@example.test',password=randomBytes(24).toString('base64url');
  const hash=role==='CLIENT'?await argon2.hash(password,{type:argon2.argon2id,memoryCost:65536,timeCost:3,parallelism:4}):await bcrypt.hash(password,10);
  await db.query('INSERT INTO cloudflare_migration_fixture."User" (id,name,email,role,status,password,"emailVerified","staffDepartment","isSystemAccount") VALUES ($1,$2,$3,$4,$5,$6,now(),$7,$8)',[id,'Synthetic '+role,email,role,status,hash,role==='STAFF'?'phone_ops':null,role==='SUPER_ADMIN']);
  credentials.push({id,email,password,role,status});
 }
 await db.query('COMMIT');
 writeFileSync(process.argv[2],JSON.stringify({databaseUrl:url.href,credentials}),{mode:0o600,flag:'wx'});
 console.log('Seven wholly synthetic approved/pending/suspended role logins created in dedicated nonproduction fixture schema; credentials saved privately.');
}catch(e){await db.query('ROLLBACK');console.error('Synthetic fixture seed failed:',e.code??e.name);process.exitCode=1}finally{await db.end()}
