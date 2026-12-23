// Legacy PHC verification only. No migration/rehash, no native addon in Workers.
import { argon2dAsync, argon2iAsync, argon2idAsync } from '@noble/hashes/argon2.js';
import { timingSafeEqual } from 'node:crypto';
const MAX_MEMORY_KIB=65536, MAX_ITERATIONS=4, MAX_PARALLELISM=4, MAX_COST=MAX_MEMORY_KIB*4, MAX_PASSWORD_BYTES=1024;
let inFlight=false;
function decodePhc(value:string):Uint8Array|null {
 if(!/^[A-Za-z0-9+/]+$/.test(value)||value.length%4===1||value.length>88)return null;
 try{const raw=atob(value+'='.repeat((4-value.length%4)%4));if(btoa(raw).replace(/=+$/,'')!==value)return null;return Uint8Array.from(raw,c=>c.charCodeAt(0));}catch{return null;}
}
export async function verifyCloudflareLegacyArgon2(phc:string,password:string):Promise<boolean>{
 if(typeof phc!=='string'||phc.length>280||typeof password!=='string'||password.length>MAX_PASSWORD_BYTES||inFlight)return false;
 const match=/^\$(argon2id|argon2i|argon2d)\$v=(16|19)\$((?:[mtp]=\d{1,6},){2}[mtp]=\d{1,6})\$([A-Za-z0-9+/]+)\$([A-Za-z0-9+/]+)$/.exec(phc);if(!match)return false;
 const [,alg,v,costRaw,saltRaw,hashRaw]=match;const cost=new Map(costRaw.split(",").map(pair=>pair.split("=") as [string,string]));if(cost.size!==3||!cost.has("m")||!cost.has("t")||!cost.has("p"))return false;const m=Number(cost.get("m")),t=Number(cost.get("t")),p=Number(cost.get("p")),version=Number(v);const salt=decodePhc(saltRaw),expected=decodePhc(hashRaw),input=new TextEncoder().encode(password);
 if(!salt||salt.length<8||salt.length>64||!expected||expected.length<16||expected.length>64||input.length>MAX_PASSWORD_BYTES||p<1||p>MAX_PARALLELISM||m<8*p||m>MAX_MEMORY_KIB||t<1||t>MAX_ITERATIONS||m*t>MAX_COST){input.fill(0);return false;}
 inFlight=true;let derived:Uint8Array|undefined;try{const fn=alg==='argon2id'?argon2idAsync:alg==='argon2i'?argon2iAsync:argon2dAsync;derived=await fn(input,salt,{m,t,p,version,dkLen:expected.length,maxmem:72*1024*1024,asyncTick:10});return derived.length===expected.length && timingSafeEqual(derived,expected);}catch{return false;}finally{input.fill(0);derived?.fill(0);inFlight=false;}
}
