import { build } from "esbuild"; import { createRequire } from "node:module"; import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
await build({ entryPoints: ["scene.js"], bundle: true, outfile: "bundle.js", format: "iife", logLevel: "error" });
const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
p.on("console", (m) => { if (m.type() === "error") console.log(m.text().slice(0, 900)); }); p.on("pageerror", (e) => console.log("ERR", e.message));
await p.setContent("<body></body>"); await p.addScriptTag({ path: "bundle.js" }); await p.waitForFunction("window.done", null, { timeout: 300000 });
fs.writeFileSync("../stills/dont_swim_straight_back.png", Buffer.from((await p.evaluate("window.png")).split(",")[1], "base64")); console.log(await p.evaluate("window.stats")); await b.close();
