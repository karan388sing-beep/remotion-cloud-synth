// Cloud render test using Remotion's official server-side APIs (@remotion/bundler + @remotion/renderer). CPU WebGL: gl "swangle"
// (ANGLE on SwiftShader) + chrome-headless-shell. Writes out/: synth.mp4, frames/ (PNG every 15th frame), metrics.json (+ gl info).
// usage: node render.mjs [comp=Synth] [scale=0.5] [gl=swangle] [concurrency=1]
import { bundle } from "@remotion/bundler";
import { openBrowser, selectComposition, renderMedia, renderStill, ensureBrowser } from "@remotion/renderer";
import fs from "fs"; import path from "path"; import os from "os";
const [comp = "Synth", scaleS = "0.5", gl = "swangle", concS = "1"] = process.argv.slice(2);
const scale = Number(scaleS), concurrency = Number(concS), out = path.resolve("out"); fs.mkdirSync(out + "/frames", { recursive: true });
const t = {}; const mark = (k, t0) => (t[k] = +((Date.now() - t0) / 1000).toFixed(2));
let peakRss = 0; const iv = setInterval(() => { peakRss = Math.max(peakRss, process.memoryUsage().rss); }, 250);
let t0 = Date.now(); await ensureBrowser({ chromeMode: "headless-shell" }); mark("ensure_browser_s", t0);
t0 = Date.now(); const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") }); mark("bundle_s", t0);
let glInfo = null; const onBrowserLog = (l) => { if (l.text && l.text.startsWith("GLINFO ")) glInfo = JSON.parse(l.text.slice(7)); };
const common = { chromeMode: "headless-shell", chromiumOptions: { gl }, logLevel: "info", timeoutInMilliseconds: 240000, onBrowserLog };
const browser = await openBrowser("chrome", common);
const composition = await selectComposition({ serveUrl, id: comp, puppeteerInstance: browser, ...common });
t0 = Date.now(); await renderMedia({ composition, serveUrl, codec: "h264", outputLocation: out + "/synth.mp4", scale, concurrency, puppeteerInstance: browser, ...common }); mark("render_mp4_s", t0);
t0 = Date.now(); for (let f = 0; f < composition.durationInFrames; f += 15) await renderStill({ composition, serveUrl, frame: f, output: `${out}/frames/f${String(f).padStart(3, "0")}.png`, scale, puppeteerInstance: browser, ...common }); mark("stills_s", t0);
await browser.close({ silent: true }); clearInterval(iv);
const m = { comp, frames: composition.durationInFrames, scale, gl, concurrency, ...t, sec_per_frame: +(t.render_mp4_s / composition.durationInFrames).toFixed(3), node_peak_rss_mb: Math.round(peakRss / 2 ** 20), host: { cpus: os.cpus().length, cpu: os.cpus()[0]?.model, mem_gb: +(os.totalmem() / 2 ** 30).toFixed(1), platform: process.platform, node: process.version }, glInfo };
fs.writeFileSync(out + "/metrics.json", JSON.stringify(m, null, 1)); console.log(JSON.stringify(m));
