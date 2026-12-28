export class BodyTooLarge extends Error {}

export async function readBoundedBytes(request: Request, limit: number): Promise<Uint8Array> {
  if (Number(request.headers.get("content-length") || 0) > limit) throw new BodyTooLarge();
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Missing request body");
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      void reader.cancel().catch(() => undefined);
      throw new BodyTooLarge();
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  return bytes;
}

export async function readBoundedJson(request: Request, limit: number): Promise<unknown> {
  return JSON.parse(new TextDecoder().decode(await readBoundedBytes(request, limit)));
}
