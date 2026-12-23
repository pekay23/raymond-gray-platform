#!/usr/bin/env node
/**
 * Build the same historical IFM source into a separate, static-only Pages artifact.
 * Never copy platform middleware, API routes, env files, customer uploads or auth code.
 */
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const project = await fs.mkdtemp(path.join(os.tmpdir(), "rg-ifm-static-"));
const output = path.join(root, "dist", "ifm-static");
const main = "https://www.raymond-gray.org";
const site = "https://ifm.raymond-gray.org";
const archiveSrc = path.join(root, "src", "components", "ifm-archive");
const archiveRoute = path.join(root, "src", "app", "(ifm-archive)", "ifm-archive");
const pkg = JSON.parse(await fs.readFile(path.join(root, "package.json"), "utf8"));
const assetNames = new Set();

async function write(rel, data) {
  const target = path.join(project, rel);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, data);
}
function marketingLinks(source, filename) {
  // These links belong to the application host, not the static IFM site.
  if (filename === "TopNav.tsx" || filename === "OverlayMenu.tsx") {
    source = source.replace(/<Link\s+href="\/signin"[\s\S]*?<\/Link>/g, "");
  }
  if (filename === "Footer.tsx") {
    source = source.replace(/\{\s*title: "Portals",\s*links: \[[\s\S]*?\]\s*,?\s*\},/g, "");
  }
  source = source.replace(/(href\s*[:=]\s*)(["'])(\/[^"'\n]*)\2/g, (_, start, quote, link) => {
    const target = link === "/ifm-archive" ? "/" :
      link === "/ifm-archive/services" ? "/services/" : main + link;
    return start + quote + target + quote;
  });
  for (const match of source.matchAll(/["'](\/images\/[^"'\n]+)["']/g)) {
    const relative = match[1].slice(1);
    if (relative.includes("..") || !/\.(?:webp|png|jpe?g|svg)$/i.test(relative)) {
      throw new Error("Unexpected IFM asset path: " + relative);
    }
    assetNames.add(relative);
  }
  return source;
}
async function copyComponents(from, to) {
  for (const item of await fs.readdir(from, { withFileTypes: true })) {
    const nextFrom=path.join(from,item.name), nextTo=path.join(to,item.name);
    if (item.isDirectory()) await copyComponents(nextFrom,nextTo);
    else if (/\.(?:tsx?|css)$/.test(item.name)) {
      let content=await fs.readFile(nextFrom,"utf8");
      if (/\.tsx?$/.test(item.name)) content=marketingLinks(content,item.name);
      await write(nextTo,content);
    }
  }
}
try {
  await fs.symlink(path.join(root, "node_modules"), path.join(project, "node_modules"), "dir");
  const dependencies={};
  for (const name of ["next","react","react-dom","framer-motion","clsx","tailwind-merge","tailwindcss","@tailwindcss/postcss","tw-animate-css","shadcn","typescript","@types/node","@types/react","@types/react-dom"]) {
    const value = pkg.dependencies?.[name] ?? pkg.devDependencies?.[name];
    if (value) dependencies[name] = value;
  }
  await write("package.json", JSON.stringify({name:"raymond-gray-ifm-static",private:true,dependencies}));
  await write("next.config.mjs", 'export default {output:"export",trailingSlash:true,images:{unoptimized:true},poweredByHeader:false};\n');
  await write("tsconfig.json", JSON.stringify({
    compilerOptions:{target:"ES2017",lib:["dom","dom.iterable","esnext"],allowJs:true,skipLibCheck:true,strict:true,noEmit:true,module:"esnext",moduleResolution:"bundler",jsx:"react-jsx",resolveJsonModule:true,isolatedModules:true,esModuleInterop:true,incremental:false,plugins:[{name:"next"}],paths:{"@/*":["./src/*"]}},
    include:["next-env.d.ts","src/**/*.ts","src/**/*.tsx",".next/types/**/*.ts"],exclude:["node_modules"]
  }));
  await write("postcss.config.mjs", await fs.readFile(path.join(root,"postcss.config.mjs")));
  await copyComponents(archiveSrc,"src/components/ifm-archive");
  await write("src/lib/utils.ts",await fs.readFile(path.join(root,"src/lib/utils.ts")));
  await write("src/app/page.tsx",marketingLinks(await fs.readFile(path.join(archiveRoute,"page.tsx"),"utf8"),"page.tsx"));
  let catalogue=marketingLinks(await fs.readFile(path.join(archiveRoute,"services","page.tsx"),"utf8"),"page.tsx");
  catalogue=catalogue.replace('title: "IFM archive service catalogue",','title: "Facility management service catalogue",')
    .replace('robots: { index: false, follow: true },','alternates: { canonical: "/services/" },');
  await write("src/app/services/page.tsx",catalogue);
  await write("src/app/globals.css",await fs.readFile(path.join(root,"src/app/globals.css")));
  const fonts = ["Gotham-Light.woff2","Gotham-Book.woff2","Gotham-BookItalic.woff2","Gotham-Medium.woff2","Gotham-Bold.woff2","Gotham-Black.woff2"];
  for (const file of fonts) await write("src/app/fonts/"+file,await fs.readFile(path.join(root,"src/app/fonts",file)));
  await write("src/app/layout.tsx",`import type {Metadata} from "next";
import localFont from "next/font/local";
import { TopNav, Footer } from "@/components/ifm-archive";
import "./globals.css";
import "@/components/ifm-archive/legacy-public.css";
const gotham=localFont({src:[{path:"./fonts/Gotham-Light.woff2",weight:"300"},{path:"./fonts/Gotham-Book.woff2",weight:"400"},{path:"./fonts/Gotham-BookItalic.woff2",weight:"400",style:"italic"},{path:"./fonts/Gotham-Medium.woff2",weight:"500"},{path:"./fonts/Gotham-Bold.woff2",weight:"700"},{path:"./fonts/Gotham-Black.woff2",weight:"800"}],variable:"--font-body",display:"swap"});
export const metadata:Metadata={metadataBase:new URL("${site}"),title:{default:"Raymond Gray | Integrated Facility Management",template:"%s | Raymond Gray IFM"},description:"Integrated facility management, technical, workplace and hospitality support in Ghana.",alternates:{canonical:"/"}};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en" className={gotham.variable}><body className="rg-ifm-static"><a href="#main-content" className="sr-only focus:not-sr-only">Skip to main content</a><div className="rg-ifm-archive"><div className="relative min-h-screen bg-rg-bg rg-public overflow-x-hidden"><TopNav/><div id="main-content">{children}</div><Footer/></div></div></body></html>}
`);
  await fs.appendFile(path.join(project,"src/app/globals.css"),'\n.rg-ifm-static{--font-display:var(--font-body);--font-public-mono:ui-monospace,monospace} @media(min-width:1024px){.rg-ifm-static .rg-foot-grid{grid-template-columns:1.4fr 1fr 1fr}}\n');
  for (const relative of assetNames) {
    const existing=path.join(root,"public",relative);
    await write("public/"+relative,await fs.readFile(existing));
  }
  // No platform env values are supplied to the static-only build.
  const env={PATH:process.env.PATH,HOME:process.env.HOME,CI:process.env.CI||"1",NEXT_TELEMETRY_DISABLED:"1"};
  const build=spawnSync(process.execPath,[path.join(root,"node_modules","next","dist","bin","next"),"build","--webpack"],{cwd:project,env,stdio:"inherit"});
  if (build.status!==0) throw new Error("IFM static build failed");
  const exported=path.join(project,"out");
  await fs.access(path.join(exported,"index.html"));
  await fs.access(path.join(exported,"services","index.html"));
  for(const privatePath of ["api","signin","portal","admin","client","technician","staff","functions"]) {
    try { await fs.access(path.join(exported,privatePath)); throw new Error("Unexpected non-marketing route: "+privatePath); }
    catch(error) { if(error.code!=="ENOENT") throw error; }
  }
  await fs.writeFile(path.join(exported,"_headers"),`/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'
`);
  await fs.rm(output,{force:true,recursive:true});
  await fs.mkdir(path.dirname(output),{recursive:true});
  await fs.cp(exported,output,{recursive:true});
  console.log("Static IFM export ready: "+path.relative(root,output)+" ("+assetNames.size+" approved public image assets)");
} finally {
  await fs.rm(project,{force:true,recursive:true});
}
