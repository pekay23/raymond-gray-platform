/* eslint-disable @typescript-eslint/no-explicit-any -- isolated synthetic fixture mocks use partial runtime adapters; production code remains typed. */
import {test,expect,mock} from 'bun:test';import {readFile} from 'node:fs/promises';import {createRequire} from 'node:module';import {PrismaPg as Adapter} from '@prisma/adapter-pg';
if(!process.env.RG_FIXTURE_AUTH_PACKAGE||!process.env.RG_FIXTURE_SCHEMA_SQL)throw Error('Explicit local fixtures required');
const require=createRequire(process.env.RG_FIXTURE_AUTH_PACKAGE),{PGlite}=require('@electric-sql/pglite'),{PGLiteSocketServer}=require('@electric-sql/pglite-socket'),port=55465,fixtureDb='postgresql://fixture:fixture@127.0.0.1:'+port+'/fixture';
mock.module('@prisma/adapter-pg',()=>({PrismaPg:class extends Adapter{constructor(config:any){if(config.connectionString!==fixtureDb)throw Error('Only local fixture DB allowed');super({...config,ssl:false,max:1})}}}));
mock.module('@/lib/env',()=>({}));let pushes=0;mock.module('@/lib/push',()=>({sendPushToUser:async()=>{pushes++}}));
test('real synthetic SLA route fails closed and creates exactly intended local notifications, no repeated notification',async()=>{
const db=await PGlite.create(),sock=new PGLiteSocketServer({db,host:'127.0.0.1',port});let prisma:any;try{
 await db.exec(await readFile(process.env.RG_FIXTURE_SCHEMA_SQL!,'utf8'));await sock.start();process.env.DATABASE_URL=fixtureDb;delete process.env.SECONDARY_DATABASE_URL;delete process.env.RG_RUNTIME;delete process.env.RG_PLATFORM_DB_MODE;
 prisma=(await import('../src/lib/prisma')).prisma;const {GET}=await import('../archive/legacy-platform/app/api/cron/sla-monitor/route');
 const req=(s?:string)=>new Request('https://fixture.invalid/api/cron/sla-monitor',{headers:s?{authorization:'Bearer '+s}:{}});
 await prisma.user.createMany({data:[{id:'tech',role:'TECHNICIAN',status:'APPROVED'},{id:'admin',role:'ADMIN',status:'APPROVED'}]});
 await prisma.task.createMany({data:[{id:'breached',ref:'RG-FIXTURE-001',title:'Synthetic overdue',priority:'URGENT',status:'OPEN',assigneeId:'tech',createdAt:new Date(Date.now()-3*3600000)},{id:'ontrack',ref:'RG-FIXTURE-002',title:'Synthetic new task',priority:'LOW',status:'OPEN',createdAt:new Date()}]});
 delete process.env.CRON_SECRET;expect((await GET(req('synthetic-cron'))).status).toBe(401);process.env.CRON_SECRET='synthetic-cron';expect((await GET(req())).status).toBe(401);expect((await GET(req('wrong'))).status).toBe(401);expect(await prisma.notification.count()).toBe(0);
 const good=await GET(req('synthetic-cron'));expect(good.status).toBe(200);expect(await good.json()).toEqual({success:true,processed:2,tasksUpdated:1,notificationsCreated:2});expect(await prisma.notification.count()).toBe(2);expect(pushes).toBe(2);expect((await prisma.task.findUnique({where:{id:'breached'}})).slaStatus).toBe('BREACHED');expect((await prisma.task.findUnique({where:{id:'ontrack'}})).slaStatus).toBe('ON_TRACK');
 const again=await GET(req('synthetic-cron'));expect(await again.json()).toEqual({success:true,processed:2,tasksUpdated:0,notificationsCreated:0});expect(await prisma.notification.count()).toBe(2);
}finally{if(prisma)await prisma.$disconnect();await sock.stop().catch(()=>{});await db.close();delete process.env.DATABASE_URL;delete process.env.CRON_SECRET}
},{timeout:60000});
