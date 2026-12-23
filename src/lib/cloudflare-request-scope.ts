import { AsyncLocalStorage } from "node:async_hooks";

type Resource = { value: unknown; close: () => Promise<unknown> };
type Scope = { resources: Map<string, Resource>; pending: Set<Promise<unknown>> };
// OpenNext may bundle the app and the outer Worker independently. Share only the
// AsyncLocalStorage handle across those module copies, never request resources.
const key=Symbol.for("raymond-gray.platform.request-scope.v1");
const runtime=globalThis as typeof globalThis & { [key]?: AsyncLocalStorage<Scope> };
const storage=runtime[key] ??= new AsyncLocalStorage<Scope>();

export function isCloudflareRuntime(): boolean {
  return process.env.RG_RUNTIME === "cloudflare" || typeof (globalThis as {WebSocketPair?: unknown}).WebSocketPair !== "undefined";
}

export function requestResource<T>(key: string, factory: () => T, close: (value: T) => Promise<unknown>): T {
  const scope=storage.getStore();
  if(!scope) throw new Error("Cloudflare request resource requested outside its request scope");
  const existing=scope.resources.get(key);
  if(existing)return existing.value as T;
  const value=factory();scope.resources.set(key,{value,close:()=>close(value)});return value;
}

export function registerRequestTask(task: Promise<unknown>): void {
  const scope=storage.getStore();
  if(!scope) throw new Error("Cloudflare deferred task requested outside its request scope");
  const guarded=task.catch(()=>undefined);scope.pending.add(guarded);
  void guarded.finally(()=>scope.pending.delete(guarded));
}

async function settle(scope: Scope): Promise<void> {
  return storage.run(scope,async()=>{
    while(scope.pending.size)await Promise.allSettled([...scope.pending]);
    await Promise.allSettled([...scope.resources.values()].map(resource=>resource.close()));
    scope.resources.clear();
  });
}

// Wrap the ultimate Worker fetch handler rather than an individual route; preserve DB
// access while SSR streams, wait for deferred writes, then close only this request's pool.
export async function withCloudflareRequestScope(handler:()=>Promise<Response>,waitUntil:(promise:Promise<unknown>)=>void):Promise<Response> {
  const scope:Scope={resources:new Map(),pending:new Set()};
  let result:Response;
  try {result=await storage.run(scope,handler);} catch(error){await settle(scope);throw error;}
  if(!result.body){waitUntil(settle(scope));return result;}
  const reader=result.body.getReader();
  let complete!:()=>void;const done=new Promise<void>(resolve=>{complete=resolve;});
  waitUntil(done.then(()=>settle(scope)));
  const stream=new ReadableStream<Uint8Array>({
    pull(controller){return storage.run(scope,async()=>{try{const next=await reader.read();if(next.done){controller.close();complete();}else controller.enqueue(next.value);}catch(error){controller.error(error);complete();}});},
    cancel(reason){return storage.run(scope,async()=>{try{await reader.cancel(reason);}finally{complete();}});},
  });
  return new Response(stream,{status:result.status,statusText:result.statusText,headers:result.headers});
}
