// Native cron has no HTTP client to consume the response stream. Drain it so
// the outer request-scope wrapper can finish deferred work and close its pool.
const maxBytes = 64 * 1024;
const drainTimeoutMs = 5000;
const cancelTimeoutMs = 1000;

export async function completeSLAScheduledResponse(response: Response): Promise<void> {
  const body = response.body;
  let phase: "complete" | "too-large" | "timeout" | "read-error" = "complete";
  if (body) {
    const reader = body.getReader();
    let bytes = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const deadline = new Promise<"timeout">(resolve => {
      timer = setTimeout(() => resolve("timeout"), drainTimeoutMs);
    });
    let done = false;
    try {
      while (!done) {
        const chunk = await Promise.race([reader.read(), deadline]);
        if (chunk === "timeout") { phase = "timeout"; break; }
        if (chunk.done) { done = true; break; }
        bytes += chunk.value.byteLength;
        if (bytes > maxBytes) { phase = "too-large"; break; }
      }
    } catch {
      phase = "read-error";
    } finally {
      clearTimeout(timer);
      if (!done) {
        // Cancellation is best-effort and bounded even for a broken upstream
        // stream. The wrapper's cancel path settles resources in its finally.
        let cancelTimer: ReturnType<typeof setTimeout> | undefined;
        try {
          await Promise.race([
            reader.cancel().catch(() => undefined),
            new Promise<void>(resolve => { cancelTimer = setTimeout(resolve, cancelTimeoutMs); }),
          ]);
        } finally {
          clearTimeout(cancelTimer);
        }
      }
      reader.releaseLock();
    }
  }
  // No response body, headers, task fields, DB errors or secrets are logged.
  const status = response.ok ? "2xx" : "non-2xx";
  if (phase !== "complete") {
    console.error("[SLA schedule] response cleanup failed", { phase, status });
    throw new Error("SLA scheduled response cleanup failed");
  }
  if (!response.ok) {
    console.error("[SLA schedule] route returned failure", { phase, status });
    throw new Error("SLA scheduled handler failed");
  }
  console.info("[SLA schedule] response consumed", { phase, status });
}
