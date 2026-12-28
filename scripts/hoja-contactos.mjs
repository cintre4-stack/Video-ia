// Hojas de contactos para revisar videos antes de renderizarlos completos.
//   node scripts/hoja-contactos.mjs <n | cuadro,cuadro,...> <composición> [<composición> ...]
// Escribe out/hoja-<composición>.png. Usa un solo navegador para no saturar la máquina.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { bundle } from "@remotion/bundler";
import {
  openBrowser,
  renderStill,
  selectComposition,
} from "@remotion/renderer";

const [spec, ...ids] = process.argv.slice(2);
const browserExecutable = process.env.CHROMIUM ?? "/opt/pw-browsers/chromium";
const chromiumOptions = { gl: "swangle" };
const serveUrl = await bundle({ entryPoint: "src/index.ts" });
const puppeteerInstance = await openBrowser("chrome", {
  browserExecutable,
  chromiumOptions,
});
mkdirSync("out", { recursive: true });

for (const id of ids) {
  const composition = await selectComposition({
    serveUrl,
    id,
    puppeteerInstance,
  });
  const total = composition.durationInFrames;
  const frames = spec.includes(",")
    ? spec.split(",").map(Number)
    : Array.from({ length: +spec }, (_, i) =>
        Math.floor(((i + 0.5) / +spec) * total),
      );
  console.log(id, total, "cuadros; reviso", frames.join(","));
  const dir = mkdtempSync(join(tmpdir(), "hoja-"));
  const queue = frames.entries();
  await Promise.all(
    Array.from({ length: 1 }, async () => {
      for (const [i, frame] of queue) {
        const output = join(dir, `${String(i).padStart(3, "0")}.png`);
        await renderStill({
          composition,
          serveUrl,
          frame,
          output,
          scale: 0.25,
          puppeteerInstance,
          chromiumOptions,
        });
      }
    }),
  );
  const cols = Math.min(8, frames.length);
  const tile = `tile=${cols}x${Math.ceil(frames.length / cols)}`;
  execFileSync("ffmpeg", [
    "-v",
    "error",
    "-y",
    "-i",
    join(dir, "%03d.png"),
    "-vf",
    tile,
    "-frames:v",
    "1",
    `out/hoja-${id}.png`,
  ]);
}
await puppeteerInstance.close({ silent: true });
