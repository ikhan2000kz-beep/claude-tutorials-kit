// Стильді скилл етіп сақтау: node tools/oz-saqta.mjs <menin-stilim> "Менің стилім"
// Кейін қайта қосу:          node tools/oz-saqta.mjs <menin-stilim>
import fs from "node:fs"; import path from "node:path";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), [id, name] = process.argv.slice(2);
if (!/^[a-z0-9-]+$/.test(id ?? "")) { console.error("Аты латынша кіші әріппен болсын, мысалы: menin-stilim"); process.exit(1); }
const dir = path.join(root, "../.claude/skills", id), live = path.join(root, "src/oz/stil.ts"), kept = path.join(dir, "stil.ts");
if (!name) { if (!fs.existsSync(kept)) { console.error(`«${id}» деген сақталған стиль жоқ`); process.exit(1); } fs.copyFileSync(kept, live); console.log("Қосылды:", id); process.exit(); }
fs.mkdirSync(dir, { recursive: true });
const s = fs.readFileSync(live, "utf8").replace(/name: "[^"]*"/, `name: ${JSON.stringify(name)}`); fs.writeFileSync(live, s); fs.writeFileSync(kept, s);
if (fs.existsSync(path.join(root, "out/ulgi.jpg"))) fs.copyFileSync(path.join(root, "out/ulgi.jpg"), path.join(dir, "ulgi.jpg"));
fs.writeFileSync(path.join(dir, "SKILL.md"), `---
name: ${id}
description: Иесінің жеке видео стилі — «${name}». Пайдаланушы «менің стиліммен», «өз стиліммен», «${name.toLowerCase()}» десе, осыны қолдан.
---

# ${name}
Стильдің бәрі осы папкадағы \`stil.ts\` ішінде, көрінісі \`ulgi.jpg\` суретінде. Түсі, қаріпі, белгісі, ауысуы **өзгермейді**, тек мазмұны жаңарады.

1. Тақырыбы, дауысы (бар/жоқ) белгісіз болса — бір хабарламада сұра. Нақты сан мен атауды ойдан қоспа.
2. \`cd kartochka && node tools/oz-saqta.mjs ${id}\` — стильді қосады.
3. \`src/oz/film.ts\` — жаңа мазмұн. Ережесі мен командалары: \`.claude/skills/oz-stil/SKILL.md\`, «Видео жасау» бөлімі.
4. Алдымен раскадровка, «ок» келген соң ғана рендер.

Пайдаланушы стильдің өзін өзгерткісі келсе: \`src/oz/stil.ts\` түзет, үлгі сурет көрсет, «ок» болса \`node tools/oz-saqta.mjs ${id} "${name}"\` қайта сақтайды.
`);
console.log("Сақталды:", path.relative(path.join(root, ".."), dir));
