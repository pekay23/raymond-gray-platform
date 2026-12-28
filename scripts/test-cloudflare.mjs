// Cloudflare fixtures use Bun's mocking API and must run in separate processes.
// The two cross-repository contract tests require explicit local synthetic
// fixture packages/schema and are exposed as a separate integration gate.
import { spawnSync } from "node:child_process";
const integration=process.argv.includes("--integration");
const fixtures=integration?[
  "tests/cloudflare-cron-fixture.test.ts",
  "tests/cloudflare-parent-api-fixture.test.ts",
]:[
  "tests/cloudflare-argon2-fixture.test.ts",
  "tests/cloudflare-legacy-mfa-fixture.test.ts",
  "tests/cloudflare-proxy-authjs-fixture.test.ts",
  "src/lib/cloudflare-request-scope.test.ts",
  "tests/cloudflare-sla-scheduled-response-fixture.test.ts",
];
if(integration)for(const name of ["RG_FIXTURE_AUTH_PACKAGE","RG_FIXTURE_SCHEMA_SQL","RG_FIXTURE_VEHICLE_REPO","RG_FIXTURE_REMOTE_REPO"]){
  if(!process.env[name])throw Error("Explicit synthetic integration fixture path required: "+name);
}
for(const file of fixtures){
  const result=spawnSync("bun",["test",file],{stdio:"inherit"});
  if(result.status!==0)process.exit(result.status||1);
}
if(!integration)console.log("Cross-repository synthetic cron/parent API integration: run bun run test:cloudflare:integration with explicit isolated fixture paths.");
