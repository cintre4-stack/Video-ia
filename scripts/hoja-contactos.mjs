// Hoja de contactos para revisar un video antes de renderizarlo completo.
//   node scripts/hoja-contactos.mjs <composición> <salida.png> <n | cuadro,cuadro,...>
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { bundle } from "@remotion/bundler";
import {
  openBrowser,
  renderStill,
  selectComposition,
} from "@remotion/renderer";

const [id, out, spec = "30"] = process.argv.slice(2);
const browserExecutable = process.env.CHROMIUM ?? "/opt/pw-browsers/chromium";
const chromiumOptions = { gl: "swangle" };
const serveUrl = await bundle({ entryPoint: "src/index.ts" });
const puppeteerInstance = await openBrowser("chrome", {
  browserExecutable,
  chromiumOptions,
});
const composition = await selectComposition({
  serveUrl,
  id,
  puppeteerInstance,
});
const frames = spec.includes(",")
  ? spec.split(",").map(Number)
  : Array.from({ length: +spec }, (_, i) =>
      Math.floor(((i + 0.5) / +spec) * composition.durationInFrames),
    );
console.log(composition.durationInFrames, "cuadros; reviso", frames.join(","));
const dir = mkdtempSync(join(tmpdir(), "hoja-"));
const queue = frames.entries();
await Promise.all(
  Array.from({ length: 3 }, async () => {
    for (const [i, frame] of queue) {
      const output = join(dir, `${String(i).padStart(3, "0")}.png`);
      await renderStill({
        composition,
        serveUrl,
        frame,
        output,
        scale: 1 / 3,
        puppeteerInstance,
        chromiumOptions,
      });
    }
  }),
);
await puppeteerInstance.close({ silent: true });
const cols = Math.min(6, frames.length);
execFileSync("ffmpeg", [
  "-v",
  "error",
  "-y",
  "-i",
  join(dir, "%03d.png"),
  "-vf",
  `tile=${cols}x${Math.ceil(frames.length / cols)}`,
  "-frames:v",
  "1",
  out,
]);
