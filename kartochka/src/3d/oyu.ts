// Қазақ оюы: қызғалдақ + екі жағына бұралған спираль. Авторы: @adilkhaann_
type G = CanvasRenderingContext2D;
function oyuSpiral(g: G, x0: number, cy: number, s: number, d: number, col: string) {   // қызғалдақ түбінен басталып, сыртқа қарай бұралады
  const cx = x0 + d * s * .47, R0 = s * .34, N = 90; let px = 0, py = 0;
  g.strokeStyle = col; g.lineCap = 'round';
  for (let i = 0; i <= N; i++) { const t = i / N, a = Math.PI * .92 - t * Math.PI * 2 * 1.72, r = R0 * (1 - .78 * t);
    const x = cx + d * r * Math.cos(a), y = cy + s * .02 + r * Math.sin(a);
    if (i) { g.lineWidth = s * (.105 - .05 * t); g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke(); } px = x; py = y; }
  g.fillStyle = col; g.beginPath(); g.arc(px, py, s * .045, 0, 7); g.fill();
}
function tulip(g: G, cx: number, cy: number, s: number, col: string) {
  g.fillStyle = col;
  g.beginPath(); g.moveTo(cx, cy - s * .48); g.bezierCurveTo(cx + s * .12, cy - s * .3, cx + s * .1, cy - s * .1, cx, cy - s * .04); g.bezierCurveTo(cx - s * .1, cy - s * .1, cx - s * .12, cy - s * .3, cx, cy - s * .48); g.fill();
  for (const d of [-1, 1]) { g.beginPath(); g.moveTo(cx, cy - s * .02); g.bezierCurveTo(cx + d * s * .06, cy - s * .2, cx + d * s * .2, cy - s * .26, cx + d * s * .24, cy - s * .4);
    g.bezierCurveTo(cx + d * s * .24, cy - s * .2, cx + d * s * .12, cy - s * .04, cx, cy + s * .06); g.fill(); }
  g.beginPath(); g.moveTo(cx, cy + s * .48); g.bezierCurveTo(cx + s * .09, cy + s * .3, cx + s * .08, cy + s * .12, cx, cy + s * .02); g.bezierCurveTo(cx - s * .08, cy + s * .12, cx - s * .09, cy + s * .3, cx, cy + s * .48); g.fill();
}
function sprout(g: G, cx: number, cy: number, s: number, col: string) {   // екі спиральдің арасы: кішкене үш жапырақ
  g.fillStyle = col; const y = cy - s * .3;
  g.beginPath(); g.moveTo(cx, y - s * .16); g.bezierCurveTo(cx + s * .05, y - s * .06, cx + s * .04, y + s * .02, cx, y + s * .06); g.bezierCurveTo(cx - s * .04, y + s * .02, cx - s * .05, y - s * .06, cx, y - s * .16); g.fill();
  g.beginPath(); g.moveTo(cx, cy + s * .42); g.bezierCurveTo(cx + s * .05, cy + s * .3, cx + s * .04, cy + s * .2, cx, cy + s * .16); g.bezierCurveTo(cx - s * .04, cy + s * .2, cx - s * .05, cy + s * .3, cx, cy + s * .42); g.fill();
}
/** ені w жолаққа тігіссіз ою қатары (биіктігі hh) */
export function oyuRow(g: G, y: number, hh: number, w: number, col: string) {
  const U = w / Math.max(1, Math.round(w / (hh * 1.72))), cy = y + hh / 2;
  for (let x = 0; x < w + U; x += U) { oyuSpiral(g, x, cy, hh, 1, col); oyuSpiral(g, x + U, cy, hh, -1, col); sprout(g, x + U / 2, cy, hh, col); tulip(g, x, cy, hh, col); }
}
