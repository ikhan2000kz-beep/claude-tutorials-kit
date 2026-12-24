// Жарнама раскадровкасы: node tools/jarnama.mjs [Uy] <out.jpg> [t1 t2 ...]   (уақыт берілмесе — әр фотодан бір кадр)
import { bundle } from "@remotion/bundler";
import { renderStill, getCompositions, openBrowser } from "@remotion/renderer";
import { browserExecutable } from "./brauzer.mjs";
import { execFileSync } from "node:child_process";
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), a = process.argv.slice(2), id = a[0] === "Uy" ? a.shift() : "Jarnama", [out, ...ts] = a, chromiumOptions = { gl: "swangle" }, timeoutInMilliseconds = 120000;
const serveUrl = await bundle({ entryPoint: path.join(root, "src/jarnama/index.tsx") });
const puppeteerInstance = await openBrowser("chrome", { browserExecutable, chromiumOptions });
const composition = (await getCompositions(serveUrl, { browserExecutable, puppeteerInstance, chromiumOptions, timeoutInMilliseconds })).find((c) => c.id === id), D = composition.durationInFrames / 30;
const cuts = composition.props.cuts, times = ts.length ? ts.map(Number) : cuts.map((c, i) => c + ((cuts[i + 1] ?? D) - c) * 0.74), n = times.length, cols = Math.min(4, n);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "jr-")), files = times.map((_, i) => path.join(tmp, `${i}.png`)), q = [...times.keys()];
await Promise.all([0, 1, 2].map(async () => { while (q.length) { const i = q.shift(); await renderStill({ composition, serveUrl, browserExecutable, puppeteerInstance, chromiumOptions, timeoutInMilliseconds, output: files[i], frame: Math.min(composition.durationInFrames - 1, Math.round(times[i] * 30)), scale: 0.45, inputProps: composition.props }); } }));
await puppeteerInstance.close({ silent: true });
const f = files.map((_, i) => `[${i}:v]drawtext=text='${i + 1}':x=16:y=16:fontsize=34:fontcolor=white:box=1:boxcolor=0x000000AA:boxborderw=9,pad=iw+14:ih+14:7:7:color=white[v${i}]`).join(";");
const lay = files.map((_, i) => `${(i % cols) * 500}_${Math.floor(i / cols) * 878}`).join("|");
execFileSync("ffmpeg", ["-v", "error", "-y", ...files.flatMap((x) => ["-i", x]), "-filter_complex", n > 1 ? `${f};${files.map((_, i) => `[v${i}]`).join("")}xstack=inputs=${n}:layout=${lay}:fill=white` : f.replace("[v0]", ""), "-frames:v", "1", "-q:v", "3", out]);
console.log(out, `${D.toFixed(1)} сек`);
