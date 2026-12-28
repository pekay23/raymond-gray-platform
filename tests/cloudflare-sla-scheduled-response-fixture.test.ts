import { test, expect } from "bun:test";
import { completeSLAScheduledResponse } from "../src/lib/cloudflare-sla-scheduled-response";
import { requestResource, withCloudflareRequestScope } from "../src/lib/cloudflare-request-scope";

test("success and non-2xx responses both complete the request scope exactly once", async () => {
  for (const status of [200, 500, 204]) {
    const tasks: Promise<unknown>[] = [];
    let closed = 0;
    let calls = 0;
    const response = await withCloudflareRequestScope(async () => {
      calls++;
      requestResource("synthetic", () => ({}), async () => { closed++; });
      return status === 204 ? new Response(null, { status }) : Response.json({ synthetic: true }, { status });
    }, p => tasks.push(p));
    if (status === 500) await expect(completeSLAScheduledResponse(response)).rejects.toThrow("SLA scheduled handler failed");
    else await completeSLAScheduledResponse(response);
    await Promise.all(tasks);
    expect(calls).toBe(1);
    expect(closed).toBe(1);
  }
});
test("oversized and errored bodies fail without reading contents or retrying route", async () => {
  for (const stream of [new Response(new Uint8Array(65 * 1024)), new Response(new ReadableStream({ pull(c) { c.error(Error("synthetic")); } }))]) {
    const tasks: Promise<unknown>[] = [];
    let closed = 0;
    const response = await withCloudflareRequestScope(async () => {
      requestResource("synthetic", () => ({}), async () => { closed++; });
      return stream;
    }, p => tasks.push(p));
    await expect(completeSLAScheduledResponse(response)).rejects.toThrow("SLA scheduled response cleanup failed");
    await Promise.all(tasks);
    expect(closed).toBe(1);
  }
});
