// 3D раскадровка: node tools/3d.mjs <KiizUi|…> <out.jpg> [t1 t2 ...]   (уақыт берілмесе — 10 негізгі кадр)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import { browserExecutable } from "./brauzer.mjs";
import { execFileSync } from "node:child_process";
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), [id, out, ...ts] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.join(root, "src/3d/index.tsx") }), chromiumOptions = { gl: "swangle" }, timeoutInMilliseconds = 120000;
const puppeteerInstance = await openBrowser("chrome", { browserExecutable, chromiumOptions });
const composition = await selectComposition({ serveUrl, browserExecutable, id, puppeteerInstance, chromiumOptions, timeoutInMilliseconds }), D = composition.durationInFrames / 30;
const times = ts.length ? ts.map(Number) : [...Array(10)].map((_, i) => (i < 1 ? 1 : (D * (i + 0.45)) / 10)), n = times.length, cols = Math.min(5, n);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "3d-")), files = times.map((_, i) => path.join(tmp, `${i}.png`)), q = [...times.keys()];
await Promise.all([0, 1, 2].map(async () => { while (q.length) { const i = q.shift(); await renderStill({ composition, serveUrl, browserExecutable, puppeteerInstance, chromiumOptions, timeoutInMilliseconds, output: files[i], frame: Math.min(composition.durationInFrames - 1, Math.round(times[i] * 30)), scale: 0.4 }); } }));
await puppeteerInstance.close({ silent: true });
const f = files.map((_, i) => `[${i}:v]drawtext=text='${i + 1}':x=14:y=14:fontsize=34:fontcolor=white:box=1:boxcolor=0x000000AA:boxborderw=9,pad=iw+12:ih+12:6:6:color=white[v${i}]`).join(";");
const lay = files.map((_, i) => `${(i % cols) * 444}_${Math.floor(i / cols) * 780}`).join("|");
execFileSync("ffmpeg", ["-v", "error", "-y", ...files.flatMap((x) => ["-i", x]), "-filter_complex", n > 1 ? `${f};${files.map((_, i) => `[v${i}]`).join("")}xstack=inputs=${n}:layout=${lay}:fill=white` : f.replace("[v0]", ""), "-frames:v", "1", "-q:v", "3", out]);
console.log(out);
