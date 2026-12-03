"""Compose the BooHood demo video: real phone recordings + side panel + slides + narration + ducked music.
Usage (from src/): ~/.boohood-tmp/venv/bin/python scripts/video/compose.py
Output: 05-hackathon/video/BooHood-demo.mp4 (1920x1080, 30 fps, H.264 + AAC)
"""
import json
import os
import subprocess

import pypdfium2
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
OUT = os.path.join(ROOT, "05-hackathon", "video")
TMP = os.path.join(OUT, "build")
SCENES = json.load(open(os.path.join(HERE, "scenes.json")))
DUR = json.load(open(os.path.join(OUT, "voice", "durations.json")))
RAW = {s["id"]: s for s in json.load(open(os.path.join(OUT, "raw", "scenes.json")))}
DECK = os.path.join(ROOT, "05-hackathon", "presentation", "BooHood-deck.en.pdf")
LEAD = 0.35  # silence before each narration
TAIL = 0.45  # breathing room after each narration


def font(size, bold=True):
    for path, idx in (("/System/Library/Fonts/Avenir Next.ttc", 2 if bold else 0),
                      ("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 0),
                      ("/System/Library/Fonts/Helvetica.ttc", 1 if bold else 0)):
        if os.path.exists(path):
            try:
                return ImageFont.truetype(path, size, index=idx)
            except OSError:
                continue
    return ImageFont.load_default()


def sky(moon=(1640, 70)):
    w, h = 1920, 1080
    img = Image.new("RGB", (w, h), (13, 11, 26))
    glow = Image.new("RGB", (w, h), (0, 0, 0))
    d = ImageDraw.Draw(glow)
    d.ellipse((-300, -500, 1100, 500), fill=(70, 36, 110))
    d.ellipse((900, 650, 2300, 1500), fill=(90, 36, 14))
    img = Image.blend(img, glow.filter(ImageFilter.GaussianBlur(220)), 0.85)
    d = ImageDraw.Draw(img)
    import random
    rnd = random.Random(5)
    for _ in range(120):
        x, y, r = rnd.randint(0, w), rnd.randint(0, 800), rnd.choice([1, 1, 2])
        c = rnd.randint(150, 230)
        d.ellipse((x - r, y - r, x + r, y + r), fill=(c, c, c))
    d.ellipse((moon[0], moon[1], moon[0] + 160, moon[1] + 160), fill=(242, 201, 107))
    return img


def wrap(draw, text, fnt, width):
    words, lines, cur = text.split(), [], ""
    for w in words:
        test = (cur + " " + w).strip()
        if draw.textlength(test, font=fnt) <= width:
            cur = test
        else:
            lines.append(cur)
            cur = w
    lines.append(cur)
    return lines


def panel(scene, n, total):
    """Background with the left-side caption and a phone bezel where the recording goes."""
    img = sky(moon=(930, 90))
    d = ImageDraw.Draw(img)
    x = 150
    d.text((x, 250), f"BOOHOOD · LIVE DEMO · {n}/{total}", font=font(28), fill=(169, 139, 214))
    can = scene["kind"] == "can"
    chip = "You can" if can else "Not allowed"
    color = (126, 224, 195) if can else (255, 122, 122)
    cf = font(34)
    cw = d.textlength(chip, font=cf) + 110
    d.rounded_rectangle((x, 320, x + cw, 384), radius=32, outline=color, width=4)
    ix, iy = x + 30, 338
    if can:  # drawn check mark (no font glyph needed)
        d.line((ix, iy + 14, ix + 10, iy + 26, ix + 30, iy + 2), fill=color, width=6, joint="curve")
    else:  # drawn cross
        d.line((ix + 2, iy + 2, ix + 26, iy + 26), fill=color, width=6)
        d.line((ix + 26, iy + 2, ix + 2, iy + 26), fill=color, width=6)
    d.text((x + 76, 328), chip, font=cf, fill=color)
    y = 430
    for line in wrap(d, scene["title"], font(78), 900):
        d.text((x, y), line, font=font(78), fill=(255, 255, 255))
        y += 96
    for line in wrap(d, scene["line"], font(40, bold=False), 900):
        d.text((x, y + 20), line, font=font(40, bold=False), fill=(255, 215, 168))
        y += 54
    # Phone bezel (the recording is overlaid inside it).
    px, py, pw, ph = 1250, 40, 470, 1000
    d.rounded_rectangle((px - 18, py - 18, px + pw + 18, py + ph + 18), radius=70, fill=(27, 22, 48), outline=(59, 47, 94), width=4)
    path = os.path.join(TMP, f"{scene['id']}-panel.png")
    img.save(path)
    return path


def kiro_panel(scene, n, total):
    img = sky(moon=(1700, 60))
    d = ImageDraw.Draw(img)
    x = 120
    d.text((x, 200), f"BUILT WITH KIRO · {n}/{total}", font=font(28), fill=(169, 139, 214))
    color = (190, 160, 255)
    cf = font(32)
    chip = "Kiro"
    cw = d.textlength(chip, font=cf) + 60
    d.rounded_rectangle((x, 262, x + cw, 322), radius=30, outline=color, width=4)
    d.text((x + 30, 270), chip, font=cf, fill=color)
    y = 360
    for line in wrap(d, scene["title"], font(70), 560):
        d.text((x, y), line, font=font(70), fill=(255, 255, 255))
        y += 86
    for line in wrap(d, scene["line"], font(36, bold=False), 560):
        d.text((x, y + 16), line, font=font(36, bold=False), fill=(255, 215, 168))
        y += 48
    shot = Image.open(os.path.join(OUT, "kiro", scene["image"])).convert("RGB")
    w = 1120
    h = int(shot.height * w / shot.width)
    if h > 900:
        shot = shot.crop((0, 0, shot.width, int(900 * shot.width / w)))
        h = 900
    shot = shot.resize((w, h))
    wx, wy = 720, (1080 - h - 44) // 2
    d.rounded_rectangle((wx - 10, wy - 10, wx + w + 10, wy + h + 54), radius=22, fill=(27, 22, 48), outline=(59, 47, 94), width=3)
    for i, c in enumerate(((255, 95, 87), (254, 188, 46), (40, 200, 64))):
        d.ellipse((wx + 14 + i * 26, wy + 12, wx + 30 + i * 26, wy + 28), fill=c)
    img.paste(shot, (wx, wy + 44))
    path = os.path.join(TMP, f"{scene['id']}-kiro.png")
    img.save(path)
    return path


def slides():
    pdf = pypdfium2.PdfDocument(DECK)
    out = []
    for i in (0, len(pdf) - 1):
        p = os.path.join(TMP, f"slide-{i}.png")
        pdf[i].render(scale=1920 / pdf[i].get_width()).to_pil().convert("RGB").resize((1920, 1080)).save(p)
        out.append(p)
    return out


def ff(*args):
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-loglevel", "error", *args], check=True, stdin=subprocess.DEVNULL)


def probe(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path], capture_output=True, text=True, check=True)
    return float(r.stdout.strip())


def main():
    os.makedirs(TMP, exist_ok=True)
    cover, end = slides()
    parts, starts, t = [], [], 0.0
    phone_scenes = [s for s in SCENES if s["kind"] in ("can", "cant")]
    kiro_scenes = [s for s in SCENES if s["kind"] == "kiro"]
    for s in SCENES:
        sid = s["id"]
        voice = DUR[sid]
        seg = os.path.join(TMP, f"{sid}.mp4")
        if s["kind"] == "kiro":
            dur = LEAD + voice + TAIL
            img = kiro_panel(s, kiro_scenes.index(s) + 1, len(kiro_scenes))
            ff("-loop", "1", "-i", img, "-t", f"{dur:.3f}", "-vf", "fps=30,format=yuv420p",
               "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-r", "30", seg)
        elif s["kind"] == "slide":
            dur = LEAD + voice + TAIL + (0.8 if sid == SCENES[-1]["id"] else 0)
            img = cover if sid == SCENES[0]["id"] else end
            ff("-loop", "1", "-i", img, "-t", f"{dur:.3f}", "-vf",
               "fps=30,format=yuv420p",
               "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-r", "30", seg)
        else:
            raw = RAW[sid]
            avail = probe(raw["file"]) - raw["offset"]
            dur = max(LEAD + voice + TAIL, min(avail, LEAD + voice + TAIL + 1))
            n = phone_scenes.index(s) + 1
            bg = panel(s, n, len(phone_scenes))
            ff("-loop", "1", "-i", bg, "-ss", f"{raw['offset']:.3f}", "-i", raw["file"], "-t", f"{dur:.3f}", "-filter_complex",
               "[1:v]scale=470:1000:force_original_aspect_ratio=decrease,pad=470:1000:(ow-iw)/2:(oh-ih)/2:color=0x0d0b1a,setsar=1,fps=30[ph];"
               "[0:v][ph]overlay=1250:40:shortest=0,format=yuv420p",
               "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-r", "30", seg)
        parts.append(seg)
        starts.append(t + LEAD)
        t += probe(seg)
    total = t
    lst = os.path.join(TMP, "parts.txt")
    with open(lst, "w") as f:
        for p in parts:
            f.write(f"file '{p}'\n")
    video = os.path.join(TMP, "video.mp4")
    ff("-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", video)

    music = os.path.join(TMP, "music.wav")
    subprocess.run([os.path.expanduser("~/.boohood-tmp/venv/bin/python"), os.path.join(HERE, "music.py"), f"{total + 1:.1f}", music], check=True)

    inputs, chains, labels = [], [], []
    for i, s in enumerate(SCENES):
        inputs += ["-i", os.path.join(OUT, "voice", f"{s['id']}.aiff")]
        ms = int(starts[i] * 1000)
        chains.append(f"[{i + 2}:a]aresample=44100,aformat=channel_layouts=stereo,adelay={ms}|{ms}[v{i}]")
        labels.append(f"[v{i}]")
    n = len(SCENES)
    graph = ";".join(chains) + ";" + "".join(labels) + f"amix=inputs={n}:normalize=0,volume=1.6,asplit=2[voice][key];"
    graph += f"[1:a]aresample=44100,aformat=channel_layouts=stereo,volume=0.32,afade=t=out:st={total - 2.5:.2f}:d=2.5[mus];"
    graph += "[mus][key]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=400[duck];"
    graph += "[voice][duck]amix=inputs=2:normalize=0,alimiter=limit=0.95[a]"
    final = os.path.join(OUT, "BooHood-demo.mp4")
    ff("-i", video, "-i", music, *inputs, "-filter_complex", graph, "-map", "0:v", "-map", "[a]",
       "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", f"{total:.3f}", "-movflags", "+faststart", final)
    print(f"DONE {final} {total:.1f}s")


if __name__ == "__main__":
    main()
