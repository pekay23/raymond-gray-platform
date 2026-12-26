import { completeSLAScheduledResponse } from "../src/lib/cloudflare-sla-scheduled-response";
import { requestResource, withCloudflareRequestScope } from "../src/lib/cloudflare-request-scope";

// Disposable local Worker only. No database or external service bindings.
let latest = { calls: 0, closed: 0, outcome: "initial" };
export default {
  fetch() { return Response.json(latest); },
  async scheduled(controller: { cron: string }, _env: unknown, ctx: { waitUntil(p: Promise<unknown>): void }) {
    latest = { calls: 0, closed: 0, outcome: "started" };
    const current = latest;
    const cleanup: Promise<unknown>[] = [];
    const response = await withCloudflareRequestScope(async () => {
      current.calls++;
      requestResource("synthetic-db", () => ({}), async () => { current.closed++; });
      if (controller.cron === "oversize") {
        return new Response(new Uint8Array(65 * 1024));
      }
      if (controller.cron === "stalled") {
        return new Response(new ReadableStream({ pull() {} }));
      }
      if (controller.cron === "read-error") {
        return new Response(new ReadableStream({ pull(controller) { controller.error(new Error("synthetic stream failure")); } }));
      }
      return Response.json({ synthetic: true }, { status: controller.cron === "failure" ? 500 : 200 });
    }, p => { cleanup.push(p); ctx.waitUntil(p); });
    try {
      await completeSLAScheduledResponse(response);
      current.outcome = "success";
    } catch {
      current.outcome = "failed";
    }
    await Promise.all(cleanup);
  },
};
