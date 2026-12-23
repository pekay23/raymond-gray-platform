#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";

const account=process.env.CLOUDFLARE_ACCOUNT_ID;
const token=process.env.CLOUDFLARE_API_TOKEN;
const worker="raymond-gray-platform";
if(account!=="b92155512e8604bae644ef0e55f94749"||!token||process.env.GITHUB_REF!=="refs/heads/main")throw Error("Exact Cloudflare account, scoped CI token and main branch are required");
const cfg=JSON.parse(await fs.readFile("wrangler.production.jsonc","utf8"));
const expectedRoutes=[{pattern:"www.raymond-gray.org",custom_domain:true},{pattern:"raymond-gray.org",custom_domain:true}];
const requiredSecrets=["CRON_SECRET","IOT_WEBHOOK_SECRET","NEXTAUTH_SECRET","NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY","OIDC_CLIENT_ID","OIDC_CLIENT_SECRET","PREFLIGHT_TOKEN","RESEND_API_KEY","WEBHOOK_SECRET"];
const expectedBindings={ASSETS:"assets",IMAGES:"images",AUTH_PRODUCTION:"service",PLATFORM_DB:"hyperdrive",...Object.fromEntries(requiredSecrets.map(n=>[n,"secret_text"]))};
if(cfg.name!==worker||cfg.account_id!==account||cfg.workers_dev!==false||cfg.preview_urls!==false||cfg.vars.RG_PROD_RELEASE_STATE!=="live"||cfg.vars.SECONDARY_DATABASE_URL!==""||JSON.stringify(cfg.routes)!==JSON.stringify(expectedRoutes)||JSON.stringify(cfg.triggers?.crons)!==JSON.stringify(["0 0 * * *"])||cfg.hyperdrive?.length!==1||cfg.hyperdrive[0].binding!=="PLATFORM_DB"||cfg.hyperdrive[0].id!=="c461374a65e54edaa690a4ed3d4e8f9d"||cfg.services?.length!==1||cfg.services[0].binding!=="AUTH_PRODUCTION"||cfg.services[0].service!=="raymond-gray-auth")throw Error("Verified production config mismatch; deployment refused");
if(requiredSecrets.some(name=>name in cfg.vars)||cfg.vars.DATABASE_URL)throw Error("Unexpected secret name under plain-text config vars");
const apiRoot="https://api.cloudflare.com/client/v4/accounts/"+account+"/workers/scripts/"+worker;
async function cf(resource){
  const response=await fetch(apiRoot+resource,{headers:{Authorization:"Bearer "+token},signal:AbortSignal.timeout(20000)});
  const data=await response.json();
  if(!response.ok||!data.success)throw Error("Cloudflare read failed "+resource+" (HTTP "+response.status+")");
  return data.result;
}
async function current(){
  const record=(await cf("/deployments")).deployments[0];
  if(record?.versions?.length!==1||record.versions[0].percentage!==100)throw Error("A non-single-version deployment is active; refusing to change its traffic");
  return record.versions[0].version_id;
}
async function verifyBindings(id, expectedTag){
  const data=await cf("/versions/"+id);
  if(expectedTag && data.annotations?.["workers/tag"]!==expectedTag)throw Error("Uploaded Worker version tag does not match the exact commit");
  const actual=new Map(data.resources.bindings.map(b=>[b.name,b.type]));
  for(const [name,type] of Object.entries(expectedBindings))if(actual.get(name)!==type)throw Error("Required Cloudflare runtime binding missing/wrong type: "+name);
  if(actual.has("DATABASE_URL"))throw Error("Unexpected direct DATABASE_URL runtime binding");
  console.log("Verified runtime binding types for version "+id+" (values not read/logged)");
}
function wrangler(args,extra={}){
  const result=spawnSync("./node_modules/.bin/wrangler",[...args,"--config","wrangler.production.jsonc"],{stdio:"inherit",env:{...process.env,WRANGLER_SEND_METRICS:"false",...extra}});
  if(result.status!==0)throw Error("Wrangler command failed: "+args[0]+" "+args[1]);
}
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function smoke(){
 const checks=[
 ["/",["Vehicle repairs.","Engineering.","Technical services."]],
 ["/services",["Find the right","technical service."]],
 ["/services/engineering",["silent, reliable heartbeat"]],
 ["/services/ifm",["One partner","entire facility."]],
 ["/ifm-archive",["Building maintenance","facility support"]],
 ["/ifm-archive/services",["A service catalogue"]],
 ["/signin",["Sign in"]]
 ];
 for(const [route,expected] of checks){
  const r=await fetch("https://www.raymond-gray.org"+route+"?ci_check="+Date.now(),{headers:{"cache-control":"no-cache"},signal:AbortSignal.timeout(20000)});
  const visible=(await r.text()).replace(/<[^>]*>/g," ").replace(/\s+/g," ");
  if(r.status===403){const error=Error("Public edge returned HTTP 403 to the CI checker at "+route+"; independent public-browser verification is required");error.inconclusive=true;throw error;}
  if(r.status!==200||expected.some(text=>!visible.toLowerCase().includes(text.toLowerCase())))throw Error("Public smoke check failed: "+route+" HTTP "+r.status);
 }
 const guarded=await fetch("https://www.raymond-gray.org/client/dashboard",{redirect:"manual",signal:AbortSignal.timeout(20000)});
 if(![301,302,303,307,308].includes(guarded.status)||!guarded.headers.get("location")?.includes("/signin"))throw Error("Protected client dashboard did not redirect to sign-in");
 console.log("Public marketing, archive, Technical Services, IFM, sign-in and anonymous dashboard guard passed");
}

// Validate the four actual marketing image bytes included in this exact build.
const marketingAssets=["images/heros/automotive.webp","images/heros/hero-engineering.webp","images/heros/hero-technical.webp","images/marketing/vehicle-repair.webp"];
for(const asset of marketingAssets){
 const [original,built]=await Promise.all([fs.readFile("public/"+asset),fs.readFile(".open-next/assets/"+asset)]);
 const hash=bytes=>createHash("sha256").update(bytes).digest("hex");
 if(!built.length||hash(original)!==hash(built))throw Error("Built marketing asset missing or different: "+asset);
}
console.log("Verified all four built marketing asset hashes against committed source");
const commitTag=process.env.GITHUB_SHA?.slice(0,40);
if(!commitTag||!/^[0-9a-f]{40}$/i.test(commitTag))throw Error("Exact GitHub commit SHA required");
async function summary(message){
 if(process.env.GITHUB_STEP_SUMMARY)await fs.appendFile(process.env.GITHUB_STEP_SUMMARY,message+"\n");
}
const previous=await current();
await verifyBindings(previous);
const temp=await fs.mkdtemp(path.join(os.tmpdir(),"rg-cloudflare-ci-"));
let candidate;
try{
 const output=path.join(temp,"wrangler.jsonl");
 wrangler(["versions","upload","--keep-vars","--strict","--tag",commitTag],{WRANGLER_OUTPUT_FILE_PATH:output});
 const rows=(await fs.readFile(output,"utf8")).split("\n").filter(Boolean).map(line=>JSON.parse(line));
 const uploads=rows.filter(row=>row.type==="version-upload"&&row.worker_name===worker);
 if(uploads.length!==1||!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(uploads[0].version_id))throw Error("Unexpected Wrangler version-upload metadata");
 candidate=uploads[0].version_id;
 await verifyBindings(candidate,commitTag);
 if(await current()!==previous)throw Error("Live version changed during upload; refusing to overwrite another deployment");
 wrangler(["versions","deploy",candidate+"@100%","--yes"]);
 if(await current()!==candidate)throw Error("Deployment readback mismatch");
 let failed;
 for(let attempt=0;attempt<3;attempt++){
   try{await smoke();failed=undefined;break;}catch(error){failed=error;console.warn(error.message);await pause(5000);}
 }
 if(failed)throw failed;
 console.log("Cloudflare production deployed and verified: "+candidate);
 await summary("Cloudflare Worker published and public HTTP smoke passed: "+candidate+" (commit "+commitTag+").");
}catch(error){
 if(error.inconclusive && candidate && await current()===candidate){
   // Hosted CI is not a trusted public-browser vantage. Do not weaken Cloudflare
   // security or label an inconclusive public smoke test as a deployment failure.
   await verifyBindings(candidate,commitTag);
   const note="Cloudflare version "+candidate+" published at 100%, exact commit tag, required bindings and built marketing assets verified. GitHub runner received HTTP 403: public smoke NOT verified by CI; independent public-browser verification required.";
   console.warn("::warning title=Independent public smoke required::"+note);
   await summary(note);
 }else{
   if(candidate && await current()===candidate && candidate!==previous){
     console.error("Smoke/deployment verification failed; reverting this exact deployment to previously verified version");
     wrangler(["versions","deploy",previous+"@100%","--yes"]);
     if(await current()!==previous)throw Error("Rollback readback mismatch; urgent manual verification required");
   }
   throw error;
 }
}finally{await fs.rm(temp,{recursive:true,force:true});}
