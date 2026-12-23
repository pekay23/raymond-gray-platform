import { cloudflareRoleGate } from "../src/lib/cloudflare-route-role-gate";
export default { async fetch(request:Request) { return await cloudflareRoleGate(request,"only-synthetic-role-gate-fixture-1234567890") ?? new Response("handler-reached"); } };
