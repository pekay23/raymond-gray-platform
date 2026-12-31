import { describe, expect, it } from "vitest";
import { safeImageRequest, safePath } from "./stage-marketing-policy";
const image = (src: string) => {
  const url = new URL("http://127.0.0.1:3793/_next/image");
  url.searchParams.set("url",src);url.searchParams.set("w","640");url.searchParams.set("q","75");
  return url;
};
describe("protected stage asset policy (pure, no network)",()=>{
  it("permits only known local marketing image optimizer paths",()=>{
    expect(safeImageRequest(image("/images/heros/automotive.webp"))).toBe(true);
    for(const input of ["https://example.invalid/image.webp","//example.invalid/image.webp","/images/unknown-private.png","/images/heros/../automotive.webp","/images/heros%2fautomotive.webp","/images/heros/automotive.webp?secret=1","/images/heros/automotive.webp\\"])expect(safeImageRequest(image(input))).toBe(false);
  });
  it("denies ambiguous path encodings and unexpected image query parameters",()=>{
    for(const input of ["/api%2fcontact","/images/../secret","/images//secret","/images/%5csecret","/images/%00secret","/images/%zz"])expect(safePath(input)).toBe(null);
    const extra=image("/images/heros/automotive.webp");extra.searchParams.append("url","/images/private.png");expect(safeImageRequest(extra)).toBe(false);
    const width=image("/images/heros/automotive.webp");width.searchParams.set("w","999999");expect(safeImageRequest(width)).toBe(false);
  });
});
