// Private synthetic-only stage. Production routes forbidden.
import handler from "./.open-next/worker.js";
import { withCloudflareRequestScope } from "./src/lib/cloudflare-request-scope";
import { cloudflareRoleGate } from "./src/lib/cloudflare-route-role-gate";
type Env=Record<string,unknown>&{STAGING_ACCESS_TOKEN?:string;AUTH_SECRET?:string;NEXTAUTH_SECRET?:string;DATABASE_URL?:string;ASSETS:{fetch(request:Request):Promise<Response>}};
type Context={waitUntil(promise:Promise<unknown>):void};
const host="raymond-gray-platform-staging.mazisiparkes.workers.dev",schema="cloudflare_migration_fixture";
const denied=(status=404)=>new Response(null,{status,headers:{"cache-control":"no-store","x-robots-tag":"noindex, nofollow"}});
function stageConfig(env:Env) {
 if(env.RG_RUNTIME!=="cloudflare"||env.RG_PLATFORM_FIXTURE_SCHEMA!==schema||env.AUTH_URL!=="https://"+host||env.NEXTAUTH_URL!=="https://"+host||!env.AUTH_SECRET||env.AUTH_SECRET!==env.NEXTAUTH_SECRET||!env.DATABASE_URL||env.SECONDARY_DATABASE_URL||env.RESEND_API_KEY||env.GOOGLE_SHEETS_ID||env.GOOGLE_PRIVATE_KEY||env.SUPER_ADMIN_EMAIL||env.VAPID_PRIVATE_KEY) return false;
 const u=new URL(env.DATABASE_URL);
 return u.hostname==="ep-muddy-morning-ah530x58.c-3.us-east-1.aws.neon.tech"&&u.username==="rg_platform_cloudflare_fixture"&&u.pathname==="/neondb"&&!u.searchParams.has("options")&&!u.searchParams.has("schema");
}
export default {async fetch(request:Request,env:Env,ctx:Context){
 const url=new URL(request.url);if(url.hostname!==host||url.protocol!=="https:")return denied();
 const token=request.headers.get("x-rg-staging-token");if(!token||!env.STAGING_ACCESS_TOKEN||token.length>256)return denied();
 const enc=new TextEncoder();const [a,b]=await Promise.all([crypto.subtle.digest("SHA-256",enc.encode(token)),crypto.subtle.digest("SHA-256",enc.encode(env.STAGING_ACCESS_TOKEN))]);let diff=0;const aa=new Uint8Array(a),bb=new Uint8Array(b);for(let i=0;i<aa.length;i++)diff|=aa[i]^bb[i];if(diff)return denied();
 try {if(!stageConfig(env))return denied(503);} catch {return denied(503);}
 const pathname=url.pathname;
 if(pathname==="/sw.js"||request.headers.get("service-worker")==="script")return denied();
 // Narrow fixture-specific request surface. No account creation/reset, messaging, admin mutations, or uploads in this stage.
 const authApi=/^\/api\/auth\/(?:session|csrf|providers|signin|signout|callback\/credentials|callback\/raymond-gray|signin\/raymond-gray)$/.test(pathname);
 const fixtureApi=/^\/api\/(?:vehicle-bookings|support-services)$/.test(pathname);
 const pages=/^\/(?:admin|staff|technician|client|portal)(?:\/|$)/.test(pathname);
 if(pathname.startsWith("/api/")&&!authApi&&!fixtureApi)return denied();
 if(!["GET","HEAD"].includes(request.method)&&!(authApi||fixtureApi||pathname==="/signin"))return denied(405);
 const gated=await cloudflareRoleGate(request,env.AUTH_SECRET);if(gated)return gated;
 const requestHeaders=new Headers(request.headers);requestHeaders.delete("x-rg-staging-token");
 // Test protected pages read-only and let original application methods enforce role permissions.
 return withCloudflareRequestScope(async()=>{const clean=new Request(request,{headers:requestHeaders});
 const asset=pathname.startsWith("/_next/static/")||/\.(?:webp|png|svg|jpg|jpeg|avif|ico|woff2?|ttf|css|js)$/.test(pathname)?await env.ASSETS.fetch(clean.clone()):null;
 const result:Response=asset&&asset.status!==404?asset:await handler.fetch(clean,env,ctx);const headers=new Headers(result.headers);headers.set("cache-control","private, no-store");headers.set("x-robots-tag","noindex, nofollow");return new Response(result.body,{status:result.status,statusText:result.statusText,headers});},promise=>ctx.waitUntil(promise));
}};
