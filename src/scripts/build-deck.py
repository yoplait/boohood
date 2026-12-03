"""Build BooHood-deck.en.pptx and BooHood-deck.es.pptx (16:9, editable text, real screenshots).
Usage (from src/): ~/.boohood-tmp/venv/bin/python scripts/build-deck.py
"""
import io
import os
import sys

import qrcode
import qrcode.image.pil
from PIL import Image, ImageDraw, ImageFilter
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.util import Emu, Inches, Pt

sys.path.insert(0, os.path.dirname(__file__))
from deck_text import TEXT  # noqa: E402

ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "05-hackathon", "presentation")
IMG = os.path.join(ROOT, "img")
W, H = Inches(13.333), Inches(7.5)

INK = RGBColor(0xF4, 0xEC, 0xFF)
MUTED = RGBColor(0xCD, 0xBF, 0xE6)
ORANGE = RGBColor(0xFF, 0xAB, 0x52)
CREAM = RGBColor(0xFF, 0xD7, 0xA8)
VIOLET = RGBColor(0xA9, 0x8B, 0xD6)
CARD = RGBColor(0x1E, 0x18, 0x36)
LINE = RGBColor(0x3B, 0x2F, 0x5E)
LEVEL = [RGBColor(0xFF, 0x7A, 0x7A), RGBColor(0xFF, 0xD1, 0x66), RGBColor(0x7E, 0xE0, 0xC3)]
DISPLAY = "Creepster"  # falls back to the default font if not installed
BODY = "Lato"


def background():
    """Night sky with a purple glow, an orange glow, stars and a moon (rendered once as an image)."""
    w, h = 1920, 1080
    img = Image.new("RGB", (w, h), (13, 11, 26))
    glow = Image.new("RGB", (w, h), (0, 0, 0))
    d = ImageDraw.Draw(glow)
    d.ellipse((1100, -500, 2300, 500), fill=(70, 36, 110))
    d.ellipse((-500, 650, 500, 1400), fill=(90, 36, 14))
    glow = glow.filter(ImageFilter.GaussianBlur(220))
    img = Image.blend(img, Image.eval(glow, lambda v: v), 0.9)
    d = ImageDraw.Draw(img)
    import random
    rnd = random.Random(31)
    for _ in range(140):
        x, y, r = rnd.randint(0, w), rnd.randint(0, int(h * 0.75)), rnd.choice([1, 1, 1, 2])
        c = rnd.randint(150, 235)
        d.ellipse((x - r, y - r, x + r, y + r), fill=(c, c, c + 15 if c < 240 else 255))
    buf = io.BytesIO()
    img.save(buf, "PNG")
    buf.seek(0)
    return buf


def phone_frame(name, width_px=700):
    """Screenshot inside a rounded dark phone bezel, as a PNG stream."""
    shot = Image.open(os.path.join(IMG, name)).convert("RGB")
    ratio = shot.height / shot.width
    inner_w = width_px - 40
    shot = shot.resize((inner_w, int(inner_w * ratio)))
    fw, fh = width_px, shot.height + 40
    frame = Image.new("RGBA", (fw, fh), (0, 0, 0, 0))
    d = ImageDraw.Draw(frame)
    d.rounded_rectangle((0, 0, fw - 1, fh - 1), radius=70, fill=(27, 22, 48, 255), outline=(59, 47, 94, 255), width=4)
    mask = Image.new("L", shot.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, shot.width - 1, shot.height - 1), radius=52, fill=255)
    frame.paste(shot, (20, 20), mask)
    buf = io.BytesIO()
    frame.save(buf, "PNG")
    buf.seek(0)
    return buf, fw / fh


def text(slide, x, y, w, h, runs, size=20, color=INK, bold=False, font=BODY, align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP, spacing=1.15):
    """Add a text box. `runs` is a string or a list of paragraphs."""
    box = slide.shapes.add_textbox(x, y, w, h)
    tf = box.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = anchor
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    paras = runs if isinstance(runs, list) else [runs]
    for i, ptext in enumerate(paras):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = align
        p.line_spacing = spacing
        if i:
            p.space_before = Pt(size * 0.6)
        r = p.add_run()
        r.text = ptext
        r.font.size = Pt(size)
        r.font.bold = bold
        r.font.color.rgb = color
        r.font.name = font
    return box


def card(slide, x, y, w, h, accent=None):
    s = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, y, w, h)
    s.adjustments[0] = 0.08
    s.fill.solid()
    s.fill.fore_color.rgb = CARD
    s.line.color.rgb = LINE
    s.line.width = Pt(1.25)
    s.shadow.inherit = False
    if accent is not None:
        bar = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, x, y + Inches(0.18), Inches(0.08), h - Inches(0.36))
        bar.fill.solid()
        bar.fill.fore_color.rgb = accent
        bar.line.fill.background()
    return s


def phone(slide, name, x, y, height):
    buf, ar = phone_frame(name)
    width = Emu(int(height * ar))
    slide.shapes.add_picture(buf, x, y, width, height)
    return width


def title(slide, t, y=Inches(0.55)):
    text(slide, Inches(0.9), y, Inches(11.5), Inches(0.9), t, size=38, bold=True)


def new_slide(prs, bg):
    s = prs.slides.add_slide(prs.slide_layouts[6])
    bg.seek(0)
    s.shapes.add_picture(bg, 0, 0, W, H)
    return s


def build(lang):
    t = TEXT[lang]
    L = lang
    prs = Presentation()
    prs.slide_width, prs.slide_height = W, H
    bg = background()

    # 1. Cover
    s = new_slide(prs, bg)
    k, sub, line = t["cover"]
    text(s, Inches(0.9), Inches(1.9), Inches(7.2), Inches(0.4), k.upper(), size=16, bold=True, color=VIOLET)
    text(s, Inches(0.9), Inches(2.35), Inches(7.4), Inches(1.6), "BooHood", size=96, color=ORANGE, font=DISPLAY)
    text(s, Inches(0.9), Inches(3.95), Inches(7.2), Inches(0.7), sub, size=32, bold=True, color=CREAM)
    text(s, Inches(0.9), Inches(4.85), Inches(6.8), Inches(1.2), line, size=22, color=MUTED)
    phone(s, f"{L}-landing.png", Inches(9.1), Inches(0.6), Inches(6.3))

    # 2. Problem
    s = new_slide(prs, bg)
    head, paras, note = t["problem"]
    text(s, Inches(0.9), Inches(1.2), Inches(10.5), Inches(1.0), head, size=42, bold=True)
    text(s, Inches(0.9), Inches(2.6), Inches(9.0), Inches(3.0), paras, size=24, color=MUTED, spacing=1.2)
    text(s, Inches(0.9), Inches(5.9), Inches(9.0), Inches(0.7), note, size=28, bold=True, color=ORANGE)
    moon = s.shapes.add_shape(MSO_SHAPE.OVAL, Inches(10.4), Inches(1.0), Inches(2.0), Inches(2.0))
    moon.fill.solid()
    moon.fill.fore_color.rgb = RGBColor(0xF2, 0xC9, 0x6B)
    moon.line.fill.background()

    # 3 and 4. Three phones with captions
    for key, colored in (("flow", False), ("shield", True)):
        s = new_slide(prs, bg)
        data = t[key]
        title(s, data[0])
        col_w = Inches(3.75)
        for i, (shot, h3, p) in enumerate(data[1]):
            cx = Inches(0.9) + i * (col_w + Inches(0.4))
            ph_h = Inches(3.75)
            ph_w = phone(s, f"{L}-{shot}.png", cx + (col_w - Emu(int(ph_h * 0.52))) // 2, Inches(1.45), ph_h)
            label = f"{i + 1}. {h3}" if not colored else h3
            text(s, cx, Inches(5.35), col_w, Inches(0.5), label, size=21, bold=True, align=PP_ALIGN.CENTER,
                 color=LEVEL[i] if colored else CREAM)
            text(s, cx, Inches(5.85), col_w, Inches(0.9), p, size=15, color=MUTED, align=PP_ALIGN.CENTER)
        if len(data) > 2:
            text(s, Inches(0.9), Inches(6.85), Inches(11.5), Inches(0.4), data[2], size=15, color=CREAM, align=PP_ALIGN.CENTER)

    # 5. Limits
    s = new_slide(prs, bg)
    head, can_t, can, cant_t, cant = t["limits"]
    title(s, head)
    for i, (h3, items, color, mark) in enumerate(((can_t, can, LEVEL[2], "✓"), (cant_t, cant, LEVEL[0], "✕"))):
        x = Inches(0.9) + i * Inches(5.95)
        card(s, x, Inches(1.7), Inches(5.6), Inches(4.9))
        text(s, x + Inches(0.5), Inches(2.0), Inches(4.8), Inches(0.6), h3, size=26, bold=True, color=color)
        text(s, x + Inches(0.5), Inches(2.85), Inches(4.8), Inches(3.6), [f"{mark}  {it}" for it in items], size=20, spacing=1.2)

    # 6. Languages
    s = new_slide(prs, bg)
    head, body, en, es = t["lang"]
    text(s, Inches(0.9), Inches(1.6), Inches(5.6), Inches(1.0), head, size=38, bold=True)
    text(s, Inches(0.9), Inches(2.75), Inches(5.4), Inches(3.0), body, size=21, color=MUTED, spacing=1.25)
    for i, (shot, cap) in enumerate((("en-shield-conflict.png", en), ("es-shield-conflict.png", es))):
        x = Inches(6.9) + i * Inches(3.1)
        phone(s, shot, x, Inches(0.8), Inches(5.4))
        text(s, x, Inches(6.35), Inches(2.85), Inches(0.5), cap, size=18, bold=True, color=CREAM, align=PP_ALIGN.CENTER)

    # 7. Themes
    s = new_slide(prs, bg)
    head, body, tiers = t["themes"]
    text(s, Inches(0.9), Inches(1.5), Inches(7.0), Inches(1.0), head, size=38, bold=True)
    text(s, Inches(0.9), Inches(2.65), Inches(6.6), Inches(2.6), body, size=21, color=MUTED, spacing=1.25)
    text(s, Inches(0.9), Inches(5.4), Inches(6.6), Inches(1.0), tiers, size=17, color=CREAM)
    phone(s, f"{L}-theme-picker.png", Inches(9.0), Inches(0.6), Inches(6.3))

    # 8. Privacy (2 x 3 cards)
    s = new_slide(prs, bg)
    title(s, t["privacy"][0])
    for i, (h3, p) in enumerate(t["privacy"][1]):
        col, row = i % 2, i // 2
        x, y = Inches(0.9) + col * Inches(5.95), Inches(1.65) + row * Inches(1.75)
        card(s, x, y, Inches(5.6), Inches(1.5), accent=ORANGE)
        text(s, x + Inches(0.35), y + Inches(0.2), Inches(5.0), Inches(0.45), h3, size=19, bold=True, color=CREAM)
        text(s, x + Inches(0.35), y + Inches(0.65), Inches(5.0), Inches(0.8), p, size=14, color=MUTED)

    # 9. Kiro
    s = new_slide(prs, bg)
    head, items, stats = t["kiro"]
    title(s, head)
    for i, (h3, p) in enumerate(items):
        y = Inches(1.6) + i * Inches(1.07)
        card(s, Inches(0.9), y, Inches(7.4), Inches(0.92), accent=ORANGE)
        text(s, Inches(1.25), y + Inches(0.12), Inches(1.9), Inches(0.7), h3, size=16, bold=True, color=CREAM, anchor=MSO_ANCHOR.MIDDLE)
        text(s, Inches(3.2), y + Inches(0.1), Inches(4.9), Inches(0.75), p, size=13, color=MUTED, anchor=MSO_ANCHOR.MIDDLE)
    for i, (n, label) in enumerate(stats):
        col, row = i % 2, i // 2
        x, y = Inches(8.75) + col * Inches(2.0), Inches(1.6) + row * Inches(2.6)
        card(s, x, y, Inches(1.8), Inches(2.35))
        text(s, x, y + Inches(0.3), Inches(1.8), Inches(1.0), n, size=48, color=ORANGE, font=DISPLAY, align=PP_ALIGN.CENTER)
        text(s, x + Inches(0.1), y + Inches(1.45), Inches(1.6), Inches(0.8), label, size=13, color=INK, align=PP_ALIGN.CENTER)

    # 10. End with QR
    s = new_slide(prs, bg)
    head, sub, repo, thanks = t["end"]
    text(s, Inches(0.9), Inches(1.3), Inches(7.0), Inches(1.0), head, size=42, bold=True)
    text(s, Inches(0.9), Inches(2.5), Inches(7.0), Inches(0.5), sub, size=22, color=MUTED)
    text(s, Inches(0.9), Inches(3.05), Inches(7.4), Inches(0.8), "boohood.app", size=36, bold=True, color=ORANGE)
    text(s, Inches(0.9), Inches(4.2), Inches(7.0), Inches(0.9), [repo, "github.com/yoplait/boohood"], size=17, color=MUTED)
    text(s, Inches(0.9), Inches(5.6), Inches(7.0), Inches(0.6), thanks, size=24, bold=True, color=CREAM)
    qr = qrcode.QRCode(border=2, box_size=20)
    qr.add_data("https://boohood.app")
    qimg = qr.make_image(fill_color=(59, 36, 18), back_color=(248, 221, 170))
    qbuf = io.BytesIO()
    qimg.save(qbuf, "PNG")
    qbuf.seek(0)
    s.shapes.add_picture(qbuf, Inches(8.9), Inches(1.5), Inches(3.6), Inches(3.6))

    out = os.path.join(ROOT, f"BooHood-deck.{lang}.pptx")
    prs.save(out)
    print(out)


if __name__ == "__main__":
    for lang in ("en", "es"):
        build(lang)
    print("DONE")
