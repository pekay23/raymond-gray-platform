// Temporary private production migration proof. Never reads business rows, never mutates.
// Worker explicitly denies this route in live mode; route independently fails closed.
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
export const dynamic="force-dynamic";
export async function GET(req:Request){
 const h=req.headers.get("x-rg-preflight-token"),t=process.env.PREFLIGHT_TOKEN;
 if(process.env.RG_PROD_RELEASE_STATE!=="private-preflight"||process.env.RG_PLATFORM_DB_MODE!=="hyperdrive"||process.env.RG_PLATFORM_FIXTURE_SCHEMA||process.env.DATABASE_URL||!h||!t||h.length>256)return new Response(null,{status:404});
 const enc=new TextEncoder();const [a,b]=await Promise.all([crypto.subtle.digest("SHA-256",enc.encode(h)),crypto.subtle.digest("SHA-256",enc.encode(t))]);let mismatch=0;for(let i=0;i<32;i++)mismatch|=new Uint8Array(a)[i]^new Uint8Array(b)[i];if(mismatch)return new Response(null,{status:404});
 try{
  const scope=await prisma.$transaction(async tx=>{
   await tx.$executeRawUnsafe("SET TRANSACTION READ ONLY");
   const results=await tx.$queryRawUnsafe<Array<{role:string;db:string;schema:string;tables:number;connected:number}>>("SELECT current_user AS role,current_database() AS db,current_schema() AS schema,(SELECT count(*)::int FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relkind='r') AS tables,1::int AS connected");
   return results[0];
  });
  if(scope.role!=="postgres"||scope.db!=="postgres"||scope.schema!=="public"||scope.tables!==38||scope.connected!==1)return new Response(null,{status:503});
  return NextResponse.json({ok:true,scope},{headers:{"cache-control":"no-store"}});
 }catch{return new Response(null,{status:503});}
}
