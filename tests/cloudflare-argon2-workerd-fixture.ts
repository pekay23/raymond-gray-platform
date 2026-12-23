// Local Workerd test entry only; never deploy this test handler.
import {verifyCloudflareLegacyArgon2} from '../src/lib/cloudflare-legacy-argon2';
export default {async fetch(request:Request){if(request.method!=='POST'||new URL(request.url).hostname!=='fixture.invalid')return new Response(null,{status:404});const input=await request.json() as {phc:string,password:string};return Response.json({valid:await verifyCloudflareLegacyArgon2(input.phc,input.password)})}};
