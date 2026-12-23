import { test } from 'node:test';
import assert from 'node:assert/strict';
import { requestResource, registerRequestTask, withCloudflareRequestScope } from './cloudflare-request-scope';

const decoder=new TextEncoder();
test('request-local resources survive streaming and isolate concurrent requests; deferred writes settle before close',async()=>{
 const lifecycle:string[]=[];const cleanup:Promise<unknown>[]=[];
 const deferred=Promise.withResolvers<void>();
 const a=await withCloudflareRequestScope(async()=>{
  const r=requestResource('db',()=>({id:'a'}),async value=>{lifecycle.push('close-'+value.id);});
  registerRequestTask(deferred.promise.then(()=>{lifecycle.push('dualwrite-a');}));
  return new Response(new ReadableStream({pull(controller){assert.equal(requestResource('db',()=>({id:'wrong'}),async()=>{}),r);controller.enqueue(decoder.encode(r.id));controller.close();}}));
 },p=>cleanup.push(p));
 const b=await withCloudflareRequestScope(async()=>{
  const r=requestResource('db',()=>({id:'b'}),async value=>{lifecycle.push('close-'+value.id);});
  return new Response(new ReadableStream({pull(controller){assert.equal(requestResource('db',()=>({id:'wrong'}),async()=>{}),r);controller.enqueue(decoder.encode(r.id));controller.close();}}));
 },p=>cleanup.push(p));
 assert.equal(await b.text(),'b');await cleanup[1];assert.deepEqual(lifecycle,['close-b']);
 assert.equal(await a.text(),'a');assert.deepEqual(lifecycle,['close-b']);deferred.resolve();await cleanup[0];assert.deepEqual(lifecycle,['close-b','dualwrite-a','close-a']);
 assert.throws(()=>requestResource('db',()=>({}),async()=>{}));
});

test('scope closes resources on errors and body cancellation',async()=>{
 let closed=0;const cleanup:Promise<unknown>[]=[];
 await assert.rejects(withCloudflareRequestScope(async()=>{requestResource('db',()=>1,async()=>{closed++;});throw Error('synthetic');},p=>cleanup.push(p)),/synthetic/);assert.equal(closed,1);
 const result=await withCloudflareRequestScope(async()=>{requestResource('db',()=>2,async()=>{closed++;});return new Response(new ReadableStream({pull(){}}));},p=>cleanup.push(p));
 await result.body!.cancel();await cleanup[0];assert.equal(closed,2);
});
