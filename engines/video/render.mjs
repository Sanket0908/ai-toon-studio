// Video engine: videos/<id>/{script.json, <lang>/timeline.json} -> videos/<id>/<lang>/final.mp4
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const [videoId, ...langArgs] = process.argv.slice(2);
if (!videoId) {
  console.error("usage: npm run render -- <video-id> [lang...]");
  process.exit(1);
}

const videoDir = path.join(ROOT, "videos", videoId);
const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const script = readJson(path.join(videoDir, "script.json"));
const langs = langArgs.length ? langArgs : script.languages;

const serveUrl = await bundle({
  entryPoint: path.join(ROOT, "src", "index.ts"),
  publicDir: videoDir,
});

for (const lang of langs) {
  const timeline = readJson(path.join(videoDir, lang, "timeline.json"));
  const inputProps = { script, timeline };
  const composition = await selectComposition({ serveUrl, id: "Short", inputProps });
  const outputLocation = path.join(videoDir, lang, "final.mp4");
  await renderMedia({
    composition,
    serveUrl,
    codec: "h264",
    inputProps,
    outputLocation,
    onProgress: ({ progress }) => process.stdout.write(`\r[video] ${videoId} [${lang}] ${Math.round(progress * 100)}%`),
  });
  console.log(`\n[video] wrote ${path.relative(ROOT, outputLocation)}`);
}
