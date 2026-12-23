import { getToken } from "next-auth/jwt";
import { isRolePolicyPath, routeRoleRedirect } from "./route-role-policy";
const cookieName="__Secure-authjs.session-token";
// Auth.js exact authenticated encrypted session cookie; never accept Authorization as a substitute.
export async function cloudflareRoleGate(request: Request, secret: string | undefined): Promise<Response | null> {
  const url=new URL(request.url);
  if(!isRolePolicyPath(url.pathname)) return null;
  if(!secret || url.protocol!=="https:") return new Response(null,{status:503,headers:{"cache-control":"no-store"}});
  const cookie=request.headers.get("cookie") || "";
  const token=await getToken({req:{headers:new Headers({cookie})},secret,cookieName,salt:cookieName,secureCookie:true});
  const target=routeRoleRedirect(url.pathname, token ? {role:token.role,status:token.status} : null);
  return target ? new Response(null,{status:307,headers:{location:new URL(target,url).href,"cache-control":"no-store"}}) : null;
}
