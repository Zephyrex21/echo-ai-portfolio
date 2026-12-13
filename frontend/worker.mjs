import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const files = readdirSync("dist", { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && f.name !== "sw.js")
  .map((f) => "/" + [f.parentPath.slice(5), f.name].filter(Boolean).join("/"))
  .sort();
const hash = createHash("sha256");
for (const file of [...files.map((p) => "dist" + p), "worker.mjs"])
  hash.update(readFileSync(file));
const key = "echo-shell-" + hash.digest("hex").slice(0, 14);
writeFileSync(
  "dist/sw.js",
  `
const files=${JSON.stringify(files)}, key="${key}"
self.addEventListener("install",event=>event.waitUntil(caches.open(key).then(c=>c.addAll(files))))
self.addEventListener("activate",event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith("echo-shell-")&&k!==key)await caches.delete(k)
 await clients.claim()
})()))
self.addEventListener("fetch",event=>{
 const url=new URL(event.request.url)
 if(url.origin!==location.origin||event.request.method!=="GET")return
 const path=url.pathname==="/"?"/index.html":url.pathname
 if(!files.includes(path))return
 event.respondWith(caches.open(key).then(async cache=>await cache.match(path)||fetch(event.request)))
})
`,
);
