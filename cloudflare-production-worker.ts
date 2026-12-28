// Initial deployment must have no custom domain, route, workers.dev or preview URL.
// Production activation requires complete credentials and explicit release mode.
import handler from "./.open-next/worker.js";
import { withCloudflareRequestScope } from "./src/lib/cloudflare-request-scope";
import { cloudflareRoleGate } from "./src/lib/cloudflare-route-role-gate";
import { completeSLAScheduledResponse } from "./src/lib/cloudflare-sla-scheduled-response";
type Env=Record<string,unknown>&{AUTH_SECRET?:string;NEXTAUTH_SECRET?:string;DATABASE_URL?:string;CRON_SECRET?:string;WEBHOOK_SECRET?:string;IOT_WEBHOOK_SECRET?:string;ASSETS:{fetch(request:Request):Promise<Response>}};
type Context={waitUntil(promise:Promise<unknown>):void};
const host="www.raymond-gray.org",origin="https://"+host;
const fail=(status=503)=>new Response(null,{status,headers:{"cache-control":"no-store"}});
function safeProduction(env:Env) {
 if(env.RG_RUNTIME!=="cloudflare"||env.BUILD_FOR_CLOUDFLARE!=="1"||env.RG_PLATFORM_FIXTURE_SCHEMA||env.STAGING_ACCESS_TOKEN||env.OIDC_AUTH_STAGE_GATE_TOKEN||env.AUTH_IDENTITY||!env.AUTH_PRODUCTION||env.RG_PLATFORM_AUTH_SERVICE!=="production"||env.SECONDARY_DATABASE_URL||env.AUTH_URL!==origin||env.NEXTAUTH_URL!==origin||env.DATABASE_URL||!env.PLATFORM_DB||env.RG_PLATFORM_DB_MODE!=="hyperdrive"||env.RG_PLATFORM_HYPERDRIVE_ORIGIN!=="db.xtvnduxnnrydafxlxmur.supabase.co:5432/postgres"||!env.NEXTAUTH_SECRET||env.OIDC_ISSUER!=="https://auth.raymond-gray.org/api/auth"||!env.OIDC_CLIENT_ID||!env.OIDC_CLIENT_SECRET||!env.RESEND_API_KEY||env.NEXT_PUBLIC_SUPABASE_URL!=="https://xtvnduxnnrydafxlxmur.supabase.co"||!env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)return false;
 if(env.AUTH_SECRET && env.AUTH_SECRET!==env.NEXTAUTH_SECRET)return false;
 return Boolean((env.PLATFORM_DB as {connectionString?: string}).connectionString);
}
function fullyReady(env:Env){return env.RG_PROD_RELEASE_STATE==="live"&&Boolean(env.WEBHOOK_SECRET&&env.IOT_WEBHOOK_SECRET&&env.CRON_SECRET)}
async function app(request:Request,env:Env,ctx:Context):Promise<Response>{
 const path=new URL(request.url).pathname;
 return withCloudflareRequestScope(async()=>{
  const asset=path.startsWith("/_next/static/")||/\.(?:webp|png|svg|jpg|jpeg|avif|ico|woff2?|ttf|css|js)$/.test(path)?await env.ASSETS.fetch(request.clone()):null;
  const response:Response=asset&&asset.status!==404?asset:await handler.fetch(request,env,ctx);
  // Never let the edge cache portal, HTML, API or authenticated responses.
  if(!asset||asset.status===404||path.startsWith("/api/")||request.headers.has("cookie")||request.headers.has("authorization")||response.headers.has("set-cookie")){
   const headers=new Headers(response.headers);headers.set("cache-control","private, no-store");return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
  }
  return response;
 },promise=>ctx.waitUntil(promise));
}
export default {
 async fetch(request:Request,env:Env,ctx:Context){
  const url=new URL(request.url);try{if(!safeProduction(env)||url.protocol!=="https:")return fail();}catch{return fail();}
  if(url.hostname==="raymond-gray.org"){const redirect=new URL(request.url);redirect.hostname=host;return Response.redirect(redirect,307);}
  if(url.hostname!==host)return fail(404);
  if(url.pathname==="/api/migration-preflight-internal"&&env.RG_PROD_RELEASE_STATE!=="private-preflight")return fail(404);
  if(!fullyReady(env)){
   if(env.RG_PROD_RELEASE_STATE!=="private-preflight"||!["GET","HEAD"].includes(request.method)||request.headers.has("cookie")||request.headers.has("authorization"))return fail();
   if(url.pathname==="/sw.js"||request.headers.get("service-worker")==="script")return fail(404);
   if(url.pathname.startsWith("/api/")&&!["/api/auth/session","/api/migration-preflight-internal","/api/vehicle-bookings","/api/support-services"].includes(url.pathname))return fail(405);
   if(/^\/(?:admin|staff|technician|client|portal|auth)(?:\/|$)/.test(url.pathname))return fail(404);
  }
  // Never accept legacy public cron URLs; native scheduler alone invokes handler below.
  if(url.pathname==="/api/cron/sla-monitor")return fail(404);
  const gated=await cloudflareRoleGate(request,env.NEXTAUTH_SECRET);if(gated)return gated;
  return app(request,env,ctx)
 },
 async scheduled(controller:{cron:string},env:Env,ctx:Context) {
  if(controller.cron!=="0 0 * * *"||!safeProduction(env)||!fullyReady(env)||!env.CRON_SECRET)throw new Error("Cloudflare SLA schedule disabled or invalid");
  const request=new Request(origin+"/api/cron/sla-monitor",{headers:{authorization:"Bearer "+env.CRON_SECRET}});
  const response=await app(request,env,ctx);
  await completeSLAScheduledResponse(response);
 }
};
