#!/bin/sh
# Full demo-video pipeline. Local only: synthetic seed data, local database, local server on port 3200.
set -e
SRC="$(cd "$(dirname "$0")/../.." && pwd)"
OUT="$SRC/../05-hackathon/video"
PY="$HOME/.boohood-tmp/venv/bin/python"
PORT=3200
export DOCKER_HOST="unix://$HOME/.rd/docker.sock"
cd "$SRC"

echo "== 1. Narration (Moira Enhanced)"
mkdir -p "$OUT/voice"
node -e '
const fs=require("fs"),cp=require("child_process");
const out=process.argv[1]; const scenes=JSON.parse(fs.readFileSync("scripts/video/scenes.json","utf8")); const d={};
for (const s of scenes){ const f=`${out}/voice/${s.id}.aiff`;
  cp.execFileSync("say",["-v","Moira (Enhanced)","-r","145","-o",f,s.say]);
  d[s.id]=Number(cp.execFileSync("ffprobe",["-v","error","-show_entries","format=duration","-of","csv=p=0",f]).toString());
  console.log(s.id, d[s.id].toFixed(1)+"s"); }
fs.writeFileSync(`${out}/voice/durations.json`, JSON.stringify(d,null,2));
console.log("narration total", Object.values(d).reduce((a,b)=>a+b,0).toFixed(1)+"s");
' "$OUT"

echo "== 2. Local database with fresh synthetic data"
docker compose -f docker-compose.yml up -d --wait db
set -a; . ./.env; set +a
case "$DATABASE_URL" in *localhost*|*127.0.0.1*) ;; *) echo "DATABASE_URL is not local, stopping"; exit 1;; esac
npx prisma migrate deploy >/dev/null
npm run db:seed >/dev/null 2>&1 || npx tsx prisma/seed.ts

echo "== 3. Local production build and server on :$PORT (production env file moved aside)"
lsof -ti tcp:$PORT | xargs kill -9 2>/dev/null || true
PARK="$HOME/.boohood-tmp/env.production.parked"
restore() { [ -f "$PARK" ] && mv "$PARK" .env.production; lsof -ti tcp:$PORT | xargs kill 2>/dev/null; true; }
trap restore EXIT INT TERM
if [ -f .env.production ]; then mv .env.production "$PARK"; fi
# Invitation links on screen show the public domain; the recorder only uses their path.
export APP_URL="https://boohood.app"
npx next build > "$HOME/.boohood-tmp/video-build.log" 2>&1
nohup npx next start -p $PORT > "$HOME/.boohood-tmp/video-server.log" 2>&1 &
for i in $(seq 1 60); do curl -fs "http://localhost:$PORT/api/health" >/dev/null 2>&1 && break; sleep 1; done

echo "== 4. Record scenes"
rm -rf "$OUT/raw"
BASE_URL="http://localhost:$PORT" node scripts/video/record.mjs

echo "== 5. Compose"
"$PY" scripts/video/compose.py
echo "ALL DONE"
