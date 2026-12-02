// Export the BooHood icon from the vector source (src/app/icon.svg) to every raster size
// the app and the Google OAuth consent screen need. Uses Playwright's Chromium to render.
//   node scripts/export-icons.mjs        (run from src/)
import { chromium } from "@playwright/test";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const svg = readFileSync("app/icon.svg", "utf8");
const targets = [
  [16, "../.run/icon-16.png"],
  [32, "../.run/icon-32.png"],
  [48, "../.run/icon-48.png"],
  [120, "../03-design/logo/BooHood.png"], // Google OAuth consent screen logo (120x120)
  [180, "app/apple-icon.png"], // iOS home screen
  [192, "public/icons/icon-192.png"], // Android / web app manifest
  [512, "public/icons/icon-512.png"], // splash screens, store listings
  [1024, "../03-design/logo/BooHood-1024.png"], // master raster for design use
];

mkdirSync("../.run", { recursive: true });
mkdirSync("public/icons", { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [size, out] of targets) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<html><body style="margin:0;background:transparent">${svg.replace("<svg ", `<svg width="${size}" height="${size}" `)}</body></html>`,
  );
  await page.screenshot({ path: out, omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } });
  console.log(`${size}px -> ${out}`);
}
await browser.close();

// favicon.ico for browsers and tools that request /favicon.ico directly:
// an ICO container holding the 16, 32 and 48 px PNGs.
const pngs = [16, 32, 48].map((s) => [s, readFileSync(`../.run/icon-${s}.png`)]);
const header = Buffer.alloc(6 + 16 * pngs.length);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(pngs.length, 4);
let offset = header.length;
pngs.forEach(([s, data], i) => {
  const e = 6 + 16 * i;
  header.writeUInt8(s, e);
  header.writeUInt8(s, e + 1);
  header.writeUInt16LE(1, e + 4);
  header.writeUInt16LE(32, e + 6);
  header.writeUInt32LE(data.length, e + 8);
  header.writeUInt32LE(offset, e + 12);
  offset += data.length;
});
writeFileSync("app/favicon.ico", Buffer.concat([header, ...pngs.map(([, d]) => d)]));
console.log("16/32/48px -> app/favicon.ico");
