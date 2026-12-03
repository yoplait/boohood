// Narration for every scene with the macOS voice Moira (Enhanced); writes voice/<id>.aiff and durations.json.
// Usage (from src/): node scripts/video/voice.mjs
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT = join(process.cwd(), "..", "05-hackathon", "video", "voice");
mkdirSync(OUT, { recursive: true });
const scenes = JSON.parse(readFileSync("scripts/video/scenes.json", "utf8"));
const durations = {};
for (const s of scenes) {
  const file = join(OUT, `${s.id}.aiff`);
  execFileSync("say", ["-v", "Moira (Enhanced)", "-r", "160", "-o", file, s.say]);
  durations[s.id] = Number(
    execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString(),
  );
  console.log(s.id, `${durations[s.id].toFixed(1)}s`);
}
writeFileSync(join(OUT, "durations.json"), JSON.stringify(durations, null, 2));
console.log("narration total", `${Object.values(durations).reduce((a, b) => a + b, 0).toFixed(1)}s`);
