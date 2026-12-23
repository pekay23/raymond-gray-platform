/** OpenNext emits this module after Next.js and pre-build TypeScript checks. */
declare module "*/.open-next/worker.js" {
  const handler: {
    fetch(request: Request, env: Record<string, unknown>, context: { waitUntil(promise: Promise<unknown>): void }): Promise<Response>;
  };
  export default handler;
}
