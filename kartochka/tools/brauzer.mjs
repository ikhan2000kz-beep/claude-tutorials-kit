// Бұлтта дайын тұрған браузер. Табылса — соны қолданамыз (remotion.media-ға рұқсат керек емес), табылмаса — null: Remotion өзі жүктейді.
import fs from "node:fs";
export const browserExecutable = ["/opt/pw-browsers/chromium_headless_shell"].filter((p) => fs.existsSync(p)).map((p) => fs.realpathSync(p))[0] ?? null;
