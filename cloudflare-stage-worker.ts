// Local compatibility probe only. Do not publish or route production traffic here.
import handler from "./.open-next/worker.js";
import { withCloudflareRequestScope } from "./src/lib/cloudflare-request-scope";

type Env={STAGING_ACCESS_TOKEN?:string;ASSETS:{fetch(request:Request):Promise<Response>}};
type Context={waitUntil(promise:Promise<unknown>):void};
const denied=(status=404)=>new Response(null,{status,headers:{"cache-control":"no-store","x-robots-tag":"noindex, nofollow"}});
export default {async fetch(request:Request,env:Env,ctx:Context){
 const token=request.headers.get("x-rg-staging-token");if(!token||!env.STAGING_ACCESS_TOKEN||token.length>256)return denied();
 const enc=new TextEncoder();const [a,b]=await Promise.all([crypto.subtle.digest("SHA-256",enc.encode(token)),crypto.subtle.digest("SHA-256",enc.encode(env.STAGING_ACCESS_TOKEN))]);let diff=0;const aa=new Uint8Array(a),bb=new Uint8Array(b);for(let i=0;i<aa.length;i++)diff|=aa[i]^bb[i];if(diff)return denied();
 const pathname=new URL(request.url).pathname;
 // Never allow the preview to register or populate a service-worker cache.
 if(pathname==="/sw.js"||request.headers.get("service-worker")==="script")return denied();
 // Never serve internal portals or auth completion in marketing-only stage.
 if(/^\/(admin|staff|technician|client|portal|auth)(\/|$)/.test(pathname))return denied();
 if(!["GET","HEAD"].includes(request.method)||pathname.startsWith("/api/")||pathname==="/api")return denied(405);
 const requestHeaders=new Headers(request.headers);requestHeaders.delete("x-rg-staging-token");
 return withCloudflareRequestScope(async()=>{const clean=new Request(request,{headers:requestHeaders});
 const asset=pathname.startsWith("/_next/static/")||/\.(?:webp|png|svg|jpg|jpeg|avif|ico|woff2?|ttf|css|js)$/.test(pathname)?await env.ASSETS.fetch(clean.clone()):null;
 const result:Response=asset&&asset.status!==404?asset:await handler.fetch(clean,env,ctx);const headers=new Headers(result.headers);headers.set("cache-control","private, no-store");headers.set("x-robots-tag","noindex, nofollow");return new Response(result.body,{status:result.status,statusText:result.statusText,headers});},promise=>ctx.waitUntil(promise));
}};
