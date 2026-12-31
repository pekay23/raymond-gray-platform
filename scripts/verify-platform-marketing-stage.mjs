// Verification-only: start local Workerd; never read GitHub/Cloudflare secrets,
// publish a version, bind a live service, or contact a real provider.
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import http from "node:http";
const root = process.cwd();
const port = 3793;
const base = "http://127.0.0.1:"+port;
const conf = JSON.parse(await fs.readFile("wrangler.marketing-readonly-stage.jsonc", "utf8"));
if (conf.name !== "raymond-gray-platform-staging" || conf.main !== ".open-next/marketing-readonly-stage.ts" ||
  conf.vars.RG_STAGE_RELEASE_MODE !== "marketing-readonly" || conf.preview_urls || conf.routes || conf.triggers?.crons?.length ||
  conf.vars.DATABASE_URL || conf.secrets?.required?.some(n => n in conf.vars) ||
  conf.services?.length !== 1 || conf.services[0].service !== "raymond-gray-auth-staging") throw Error("Unexpected proposed stage target");
const gate = randomBytes(32).toString("hex"); // disposable local token
const directory = await fs.mkdtemp(path.join(os.tmpdir(),"rg-stage-verify-"));
const local = {...conf,
  main:conf.main,
  assets:conf.assets,
  workers_dev:false, preview_urls:false,
  vars:{RG_RUNTIME:"cloudflare",RG_STAGE_RELEASE_MODE:"marketing-readonly",RG_STAGE_LOCAL_ONLY:"1",STAGING_ACCESS_TOKEN:gate},
};
delete local.account_id;
delete local.services;
delete local.secrets;
// Wrangler resolves the OpenNext asset/chunk graph relative to its config.
const file=path.join(root,".wrangler-marketing-stage-local-"+randomBytes(8).toString("hex")+".jsonc");
await fs.writeFile(file, JSON.stringify(local), {mode:0o600});
const env={PATH:process.env.PATH,HOME:process.env.HOME,WRANGLER_SEND_METRICS:"false",NEXT_TELEMETRY_DISABLED:"1"};
const child=spawn("./node_modules/.bin/wrangler",["dev","--local","--config",file,"--ip","127.0.0.1","--port",String(port),"--persist-to",path.join(directory,"state")],{cwd:root,env,stdio:["ignore","pipe","pipe"]});
let diagnostic="";
for(const stream of [child.stdout,child.stderr])stream?.on("data",chunk=>{diagnostic=(diagnostic+chunk.toString().split(gate).join("[synthetic token]")).slice(-5000);});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let checks=0;
const tokenHeaders={"x-rg-staging-token":gate};
async function check(route, status, options={}) {
  const r=await fetch(base+route,{redirect:"manual",signal:AbortSignal.timeout(15000),...options});
  if(r.status!==status)throw Error(route+": expected "+status+", got "+r.status);
  if(!r.headers.get("cache-control")?.includes("no-store")||r.headers.get("x-robots-tag")!=="noindex, nofollow"||r.headers.has("set-cookie")||!r.headers.get("content-security-policy")?.includes("connect-src 'self'")||!r.headers.get("content-security-policy")?.includes("form-action 'none'"))throw Error("Missing protected response headers for "+route);
  checks++;
  return r;
}
try {
 let ready=false;
 for(let i=0;i<60;i++){try{const r=await fetch(base+"/",{signal:AbortSignal.timeout(5000)});if(r.status===404){ready=true;break;}}catch{}await sleep(1000);}
 if(!ready)throw Error("Local Workerd did not become ready. Last bounded log: "+diagnostic);
 const protectedPaths=["/","/ifm-archive","/images/heros/automotive.webp","/sw.js"];
 for(const p of protectedPaths){await check(p,404);await check(p,404,{headers:{"x-rg-staging-token":"wrong-token"}});}
 // fetch normalizes Host in some Node versions; use a raw HTTP request.
 const wrongHost=await new Promise((resolve,reject)=>{
   const req=http.request({hostname:"127.0.0.1",port,path:"/",headers:{...tokenHeaders,Host:"example.invalid"}},res=>{res.resume();resolve(res.statusCode)});
   req.setTimeout(10000,()=>req.destroy(Error("Local forged Host check timed out")));req.on("error",reject);req.end();
 });
 if(wrongHost!==404)throw Error("Wrong Host was not blocked");checks++;
 for(const p of ["/api/contact","/api/vehicle-bookings","/api/support-services"]){
   await check(p,405,{method:"POST",headers:{...tokenHeaders,"content-type":"application/json"},body:"{}"});
   await check(p,404,{headers:tokenHeaders});
 }
 for(const p of ["/admin/dashboard","/client/dashboard","/signin","/api/auth/session","/sw.js","/secret-vault","/images/unknown-private.png","/_next/static/foo.js.map","/_next/image?url=%2Fimages%2Funknown-private.png&w=640&q=75"]){await check(p,404,{headers:tokenHeaders});}
 for(const [p,head] of [["/","Vehicle repairs."],["/services","Find the right"],["/services/engineering","silent, reliable heartbeat"],["/services/ifm","entire facility"],["/contact","Start with an assessment"]]){
  const r=await check(p,200,{headers:{...tokenHeaders,authorization:"synthetic-denied",cookie:"synthetic=denied","x-forwarded-host":"example.invalid"}});
  const raw=await r.text();
  if(!raw.toLowerCase().replace(/<[^>]*>/g," ").replace(/\s+/g," ").includes(head.toLowerCase())||raw.includes(gate)||raw.includes("synthetic-denied"))throw Error("Unexpected protected rendering on "+p);
  if(p==="/"){const chunk=raw.match(/\/_next\/static\/[^"\s<]+\.js/);if(!chunk)throw Error("No real static chunk found");await check(chunk[0],404);await check(chunk[0],200,{headers:tokenHeaders});}
 }
 await check("/inquiries/example",410,{headers:tokenHeaders});
 await check("/ifm-archive",410,{headers:tokenHeaders});
 await check("/ifm-archive/services",410,{headers:tokenHeaders});
 await check("/images/heros/automotive.webp",200,{headers:tokenHeaders});
 const r=await check("/services/vehicle-repairs",308,{headers:tokenHeaders});
 if(r.headers.get("location")!=="https://vehicleservices.raymond-gray.org/")throw Error("Unexpected vehicle redirect");
 console.log("Protected read-only local Workerd HTTP checks passed: "+checks+"; no provider calls or deployment.");
} finally {
 child.kill("SIGTERM");
 await new Promise(r=>{if(child.exitCode!==null)r();else{child.once("exit",r);setTimeout(r,5000);}});
 await fs.rm(file,{force:true});
 await fs.rm(directory,{recursive:true,force:true});
}
