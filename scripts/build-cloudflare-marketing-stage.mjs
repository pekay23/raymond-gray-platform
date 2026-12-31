// Reproduces the private marketing-only candidate. Never deploys or accesses a live DB.
import { readFile,writeFile,mkdir,copyFile,readdir,access,mkdtemp,rm } from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {resolve,join} from 'node:path';
const root=process.cwd(), generated=resolve(root,'.open-next');
const live=process.argv.includes('--production-build');
const prod=live||process.argv.includes('--production-preflight');
const readonlyStage=process.argv.includes('--readonly-stage');
if (readonlyStage && prod) throw Error('Read-only stage build cannot use production mode');
const cfg=JSON.parse(await readFile(prod?'wrangler.production.jsonc':readonlyStage?'wrangler.marketing-readonly-stage.jsonc':'wrangler.jsonc','utf8'));
if(cfg.name!==(prod?'raymond-gray-platform':'raymond-gray-platform-staging')||cfg.account_id!=='b92155512e8604bae644ef0e55f94749'||!cfg.assets?.run_worker_first||cfg.preview_urls!==false)throw Error('Explicit private configuration required');
let stageVars={...cfg.vars};
if(prod){
 if(cfg.workers_dev!==false)throw Error('Public workers.dev disabled on production');
 const expectedRoutes=[{pattern:'www.raymond-gray.org',custom_domain:true},{pattern:'raymond-gray.org',custom_domain:true}];
 if(live){if(stageVars.RG_PROD_RELEASE_STATE!=='live'||JSON.stringify(cfg.routes)!==JSON.stringify(expectedRoutes)||JSON.stringify(cfg.triggers?.crons)!==JSON.stringify(['0 0 * * *'])||cfg.hyperdrive?.length!==1||cfg.hyperdrive[0].binding!=='PLATFORM_DB'||cfg.hyperdrive[0].id!=='c461374a65e54edaa690a4ed3d4e8f9d')throw Error('Exact verified live configuration required');}
 else if(cfg.routes||cfg.triggers?.crons?.length||stageVars.RG_PROD_RELEASE_STATE!=='private-preflight')throw Error('Private production artifact cannot contain routes or schedule');
 const metadata=process.env.RG_PRODUCTION_PUBLIC_KEYS_FILE?JSON.parse(await readFile(process.env.RG_PRODUCTION_PUBLIC_KEYS_FILE,'utf8')):{url:'https://xtvnduxnnrydafxlxmur.supabase.co',keys:[{type:'publishable',key:process.env.RG_PRODUCTION_SUPABASE_PUBLISHABLE_KEY}]};const key=metadata.keys.find(k=>k.type==='publishable')?.key;
 if(metadata.url!=='https://xtvnduxnnrydafxlxmur.supabase.co'||!key?.startsWith('sb_publishable_'))throw Error('Exact production public key rejected');
 // Only public legacy production config is build-time; all real credentials supplied privately at runtime.
 stageVars={...stageVars,RG_PLATFORM_DB_MODE:'',NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:key,NEXT_PUBLIC_RG_STAGE_NO_SW:'0',DATABASE_URL:'postgresql://synthetic:synthetic@127.0.0.1:19999/synthetic?sslmode=require',OIDC_CLIENT_ID:'synthetic-build-only',OIDC_CLIENT_SECRET:'synthetic-build-only'};
}else if(readonlyStage){
 if(cfg.name!=='raymond-gray-platform-staging'||cfg.main!=='.open-next/marketing-readonly-stage.ts'||cfg.vars.RG_STAGE_RELEASE_MODE!=='marketing-readonly'||cfg.preview_urls!==false||cfg.routes||cfg.triggers?.crons?.length||cfg.services?.length!==1||cfg.services[0].binding!=='AUTH_IDENTITY'||cfg.services[0].service!=='raymond-gray-auth-staging'||cfg.vars.DATABASE_URL||cfg.vars.SECONDARY_DATABASE_URL)throw Error('Exact protected read-only stage build config required');
 // Build-only synthetic values. No real stage/provider secret, no production public config.
 stageVars={RG_RUNTIME:'cloudflare',RG_STAGE_RELEASE_MODE:'marketing-readonly',BUILD_FOR_CLOUDFLARE:'1',NEXT_PUBLIC_RG_STAGE_NO_SW:'1',NEXT_PUBLIC_SITE_URL:'https://raymond-gray-platform-staging.mazisiparkes.workers.dev',NEXT_PUBLIC_APP_URL:'https://raymond-gray-platform-staging.mazisiparkes.workers.dev',NEXT_PUBLIC_DOMAIN:'raymond-gray-platform-staging.mazisiparkes.workers.dev',NEXT_PUBLIC_SUPABASE_URL:'https://example.invalid',NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:'synthetic-stage-unused',OIDC_ISSUER:'https://example.invalid',DATABASE_URL:'postgresql://synthetic:synthetic@127.0.0.1:19999/synthetic',SECONDARY_DATABASE_URL:''};
}else if(new URL(stageVars.DATABASE_URL).hostname!=='127.0.0.1'||stageVars.OIDC_ISSUER!=='https://example.invalid'||stageVars.SECONDARY_DATABASE_URL)throw Error('Only synthetic stage environment is permitted');
const env={PATH:process.env.PATH,HOME:process.env.HOME,BUN_INSTALL_CACHE_DIR:process.env.BUN_INSTALL_CACHE_DIR,NODE_OPTIONS:'--max_old_space_size=8192',NEXT_TELEMETRY_DISABLED:'1',WRANGLER_SEND_METRICS:'false',NEXT_PRIVATE_STANDALONE:'true',NEXT_PRIVATE_OUTPUT_TRACE_ROOT:root,BUILD_FOR_CLOUDFLARE:'1',...stageVars,AUTH_SECRET:'synthetic-build-only-secret-not-a-real-secret-01234567890',NEXTAUTH_SECRET:'synthetic-build-only-secret-not-a-real-secret-01234567890'};
function run(cmd,args){const r=spawnSync(cmd,args,{cwd:root,env,stdio:'inherit'});if(r.status!==0)throw Error(`${cmd} exited ${r.status}`);}
const exists=async p=>access(p).then(()=>true,()=>false);
if(!process.argv.includes('--skip-next-build')) {run('./node_modules/.bin/prisma',['generate']);run('./node_modules/.bin/next',['build']);}
if(prod)run('./node_modules/.bin/serwist',['build']);
// Next 16.4.6 Turbopack sometimes traces Node proxy but omits the exact emitted
// entry module from standalone. Restore only that file when both traces exist.
const original='.next/server/middleware.js',standalone='.next/standalone/.next/server/middleware.js';
if(await exists(original)&&await exists(original+'.nft.json')&&await exists('.next/standalone/.next/server')&&!(await exists(standalone)))await copyFile(original,standalone);
run('./node_modules/.bin/opennextjs-cloudflare',['build','--skipNextBuild']);
await writeFile(join(generated,'cloudflare/next-env.mjs'),'export const production = {}, development = {}, test = {}\n');
const workerFile=join(generated,'worker.js');const text=await readFile(workerFile,'utf8');const from='await import("./server-functions/default/handler.mjs")',to='await import("./lazy-server/handler.mjs")';if(text.split(from).length!==2)throw Error('Unexpected OpenNext server module layout');
const temporary=await mkdtemp(join(generated,'.split-build-'));const entry=join(generated,'server-functions/default/handler-entry.mjs');
try{
 await writeFile(entry,"export { handler } from './handler.mjs';\n",{flag:'wx'});
 const config=join(temporary,'handler-build.json'),output=join(temporary,'output');await writeFile(config,JSON.stringify({name:'platform-handler-split-build',main:entry,compatibility_date:cfg.compatibility_date,compatibility_flags:['nodejs_compat'],workers_dev:false,preview_urls:false,minify:true,upload_source_maps:false}));
 run('./node_modules/.bin/wrangler',['deploy','--config',config,'--dry-run','--outdir',output]);
 const names=await readdir(output);if(!names.includes('handler-entry.js')||names.filter(n=>n.endsWith('-query_compiler_fast_bg.wasm')).length!==1||names.some(n=>n!=='handler-entry.js'&&n!=='README.md'&&!n.endsWith('.wasm')))throw Error('Unexpected split module set');
 const lazy=join(generated,'lazy-server');await mkdir(lazy,{recursive:true});await copyFile(join(output,'handler-entry.js'),join(lazy,'handler.mjs'));for(const name of names.filter(n=>n.endsWith('.wasm')))await copyFile(join(output,name),join(lazy,name));
 await writeFile(workerFile,text.replace(from,to));
}finally{await rm(entry,{force:true});await rm(temporary,{recursive:true,force:true});}
const wrapper=await readFile('cloudflare-stage-worker.ts','utf8');await writeFile(join(generated,'staging.ts'),wrapper.replace('"./.open-next/worker.js"','"./worker.js"').replace('"./src/lib/cloudflare-request-scope"','"../src/lib/cloudflare-request-scope"'));
const functional=await readFile('cloudflare-functional-stage-worker.ts','utf8');await writeFile(join(generated,'functional-stage.ts'),functional.replace('"./.open-next/worker.js"','"./worker.js"').replaceAll('"./src/lib/','"../src/lib/'));
const production=await readFile('cloudflare-production-worker.ts','utf8');await writeFile(join(generated,'production.ts'),production.replace('"./.open-next/worker.js"','"./worker.js"').replaceAll('"./src/lib/','"../src/lib/'));
const readonly=await readFile('cloudflare-marketing-readonly-stage-worker.ts','utf8');await writeFile(join(generated,'marketing-readonly-stage.ts'),readonly.replace('"./.open-next/worker.js"','"./worker.js"').replaceAll('"./src/lib/','"../src/lib/'));
console.log('Private artifact generated. No deployment performed.');
