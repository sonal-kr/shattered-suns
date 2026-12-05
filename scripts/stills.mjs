// Renders a handful of preview stills (half resolution) in CI for a quick visual check.
// Usage: node scripts/stills.mjs "250 750 1100 ..."
import path from "node:path";
import { mkdirSync } from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const frames = (process.argv[2] ?? "").split(/[\s,]+/).filter(Boolean).map(Number);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id: "Film" });
mkdirSync("out/stills", { recursive: true });
for (const frame of frames) {
  const output = `out/stills/f-${String(frame).padStart(5, "0")}.jpg`;
  await renderStill({ composition, serveUrl, output, frame, imageFormat: "jpeg", jpegQuality: 85, scale: 0.5 });
  console.log("rendered", output);
}
