import { timingSafeEqual, createHash } from "node:crypto";
export function isCronAuthorized(header:string|null, secret:string|undefined):boolean {
 if(!secret||!header||header.length>1024)return false;
 const digest=(value:string)=>createHash("sha256").update(value).digest();
 return timingSafeEqual(digest(header),digest(`Bearer ${secret}`));
}
