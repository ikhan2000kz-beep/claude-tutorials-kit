// Раскадровка: әр сахнадан кадр → бір сурет.  node tools/storyboard.mjs out.jpg
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { browserExecutable } from "./brauzer.mjs";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const timing = JSON.parse(fs.readFileSync(path.join(root, "src/timing.json"), "utf8"));
const lines = timing.lines;
const order = [...new Set(lines.map((l) => l.scene))];
const words = (s) => lines.filter((l) => l.scene === s).flatMap((l) => l.words);
const end = (s) => {
  const i = order.indexOf(s);
  return i === order.length - 1 ? timing.duration - 0.4 : words(order[i + 1])[0].s - 0.6;
};
const shots = [];
for (const s of order) {
  const ws = words(s);
  if (s === "styles") shots.push([s, ws[9].s]);
  if (s === "pick") shots.push([s, ws[2].s]);
  if (s === "frames") shots.push([s, ws[4].e]);
  shots.push([s, end(s)]);
}
const out = process.argv[2] || path.join(root, "storyboard.jpg");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sb-"));
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const composition = await selectComposition({ serveUrl, browserExecutable, id: "Reel" });
const files = [];
for (const [i, [s, t]] of shots.entries()) {
  const f = path.join(tmp, `${String(i).padStart(2, "0")}.png`);
  await renderStill({ composition, serveUrl, browserExecutable, output: f, frame: Math.round(t * 30), scale: 0.5 });
  files.push(f);
  console.log(s, t.toFixed(2));
}
// grid via ffmpeg: 5 columns, numbered
const cols = 5;
const inputs = files.flatMap((f) => ["-i", f]);
const n = files.length;
const lab = files.map((_, i) => `[${i}:v]drawtext=text='${i + 1}':x=20:y=20:fontsize=44:fontcolor=white:box=1:boxcolor=0x000000AA:boxborderw=12,pad=iw+12:ih+12:6:6:color=white[v${i}]`).join(";");
const layout = files.map((_, i) => `${(i % cols) === 0 ? "0" : Array.from({ length: i % cols }, () => "w0").join("+")}_${Math.floor(i / cols) === 0 ? "0" : Array.from({ length: Math.floor(i / cols) }, () => "h0").join("+")}`).join("|");
execFileSync("ffmpeg", ["-v", "error", "-y", ...inputs, "-filter_complex", `${lab};${files.map((_, i) => `[v${i}]`).join("")}xstack=inputs=${n}:layout=${layout}:fill=white`, "-q:v", "3", out]);
console.log(out);
