// Operator-only. Never execute --create before explicit owner approval of prerequisites.
// Expected run under verified legacy project vercel env run (read-only), no secret CLI args or files.
// Official docs: https://developers.cloudflare.com/hyperdrive/configuration/tls-ssl-certificates-for-hyperdrive/
import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {X509Certificate} from 'node:crypto';
const account='b92155512e8604bae644ef0e55f94749',origin='db.xtvnduxnnrydafxlxmur.supabase.co',name='raymond-gray-platform-production',caName='raymond-gray-platform-supabase-root-2021';
const ca=readFileSync(new URL('../cloudflare/supabase-production-root-ca.crt',import.meta.url),'utf8');
assert.equal(new X509Certificate(ca).fingerprint256,'80:70:25:AD:50:D4:ED:21:9D:2C:9C:7D:29:9C:00:4F:82:4E:B0:0C:F7:F6:5A:FE:F6:07:D0:7B:72:E6:CA:FA');
const profile=process.env.RG_CLOUDFLARE_OAUTH_PROFILE;if(!profile)throw Error('Explicit existing authenticated operator profile required');
const raw=readFileSync(profile,'utf8'),match=raw.match(/^oauth_token\s*=\s*"([^"]+)"/m);if(!match)throw Error('Existing OAuth credential unavailable');
const token=match[1];const endpoint='https://api.cloudflare.com/client/v4/accounts/'+account;async function api(path,method='GET',body){const r=await fetch(endpoint+path,{method,headers:{authorization:'Bearer '+token,'content-type':'application/json'},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(120000)});let x;try{x=await r.json()}catch{throw Error('Cloudflare returned non-JSON status '+r.status)}if(!r.ok||!x.success)throw Error('Cloudflare status '+r.status+' codes '+(x.errors||[]).map(e=>e.code).join(','));return x.result;}
const existing=await api('/hyperdrive/configs');const clash=existing.filter(x=>x.name===name);if(clash.length){const v=clash[0];if(clash.length!==1||v.origin.host!==origin||v.origin.database!=='postgres'||v.origin.user!=='postgres'||v.caching?.disabled!==true||v.mtls?.sslmode!=='verify-full')throw Error('Conflicting Hyperdrive name; no update');console.log('Exact existing candidate:',v.id);process.exit(0)}
const certs=await api('/mtls_certificates');let cert=certs.find(x=>x.name===caName);
if(cert){if(!cert.ca||!cert.certificates||new X509Certificate(cert.certificates).fingerprint256!==new X509Certificate(ca).fingerprint256)throw Error('Conflicting CA name; refuse');}
if(!process.argv.includes('--create')){console.log('Read-only preflight: exact target, no conflicting Hyperdrive, matching CA existing:',Boolean(cert));process.exit(0)}
const u=new URL(process.env.DATABASE_URL);assert.equal(u.hostname,'aws-0-eu-west-3.pooler.supabase.com');assert.equal(u.username,'postgres.xtvnduxnnrydafxlxmur');assert.equal(u.pathname,'/postgres');assert.ok(u.password);
if(!cert){cert=await api('/mtls_certificates','POST',{ca:true,certificates:ca,name:caName});assert.ok(cert.id);console.log('Public vendor root CA uploaded:',cert.id)}
let binding=await api('/hyperdrive/mtls/bind','POST',{enabled:true,mtls_certificate_id:cert.id});for(let attempts=0;binding.binding_status==='pending_deployment'&&attempts<12;attempts++){await new Promise(r=>setTimeout(r,5000));binding=await api('/hyperdrive/mtls/bind','POST',{enabled:true,mtls_certificate_id:cert.id});}
if(binding.binding_status!=='active')throw Error('CA not yet active; no database connection created');
const config=await api('/hyperdrive/configs','POST',{name,origin:{scheme:'postgres',host:origin,port:5432,database:'postgres',user:'postgres',password:decodeURIComponent(u.password)},mtls:{ca_certificate_id:cert.id,sslmode:'verify-full'},caching:{disabled:true},origin_connection_limit:5});
const v=await api('/hyperdrive/configs/'+config.id);
assert.equal(v.origin.host,origin);assert.equal(v.origin.database,'postgres');assert.equal(v.origin.user,'postgres');assert.equal(v.mtls.sslmode,'verify-full');assert.equal(v.mtls.ca_certificate_id,cert.id);assert.equal(v.caching.disabled,true);
console.log('Private production Hyperdrive created with vendor-verified CA, cache disabled and exact direct Supabase endpoint. ID:',v.id);
