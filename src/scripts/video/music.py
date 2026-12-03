"""Original, friendly Halloween background music (no samples, no copyright): pizzicato minor arpeggios,
a soft bass, a little celesta tune and an occasional playful ghost "ooo".
Usage: python music.py <seconds> <out.wav>
"""
import array
import math
import random
import sys
import wave

SR = 22050
BPM = 112
EIGHTH = 60 / BPM / 2


def note(n):
    """MIDI note number to Hz."""
    return 440.0 * 2 ** ((n - 69) / 12)


def add(buf, start, samples):
    i0 = int(start * SR)
    for i, v in enumerate(samples):
        j = i0 + i
        if j >= len(buf):
            break
        buf[j] += v


def pluck(freq, dur=0.45, amp=0.22):
    out = []
    for i in range(int(dur * SR)):
        t = i / SR
        env = math.exp(-t * 9) * min(1, t * 400)
        out.append(amp * env * (math.sin(2 * math.pi * freq * t) + 0.35 * math.sin(4 * math.pi * freq * t)))
    return out


def bass(freq, dur=0.5, amp=0.25):
    out = []
    for i in range(int(dur * SR)):
        t = i / SR
        env = math.exp(-t * 4) * min(1, t * 200)
        out.append(amp * env * math.sin(2 * math.pi * freq * t))
    return out


def bell(freq, dur=1.4, amp=0.10):
    out = []
    for i in range(int(dur * SR)):
        t = i / SR
        env = math.exp(-t * 3.2) * min(1, t * 600)
        s = math.sin(2 * math.pi * freq * t) + 0.5 * math.sin(2 * math.pi * freq * 2.76 * t) * math.exp(-t * 6)
        out.append(amp * env * s)
    return out


def ghost(dur=1.8, amp=0.07):
    """A cartoon ghost 'ooo': a sine that glides down with vibrato."""
    out = []
    phase = 0.0
    for i in range(int(dur * SR)):
        t = i / SR
        f = 620 - 260 * (t / dur) + 9 * math.sin(2 * math.pi * 6 * t)
        phase += 2 * math.pi * f / SR
        env = math.sin(math.pi * t / dur) ** 2
        out.append(amp * env * math.sin(phase))
    return out


# A minor, D minor, E, A minor — two bars each, eight eighths per bar.
CHORDS = [(57, 60, 64), (57, 60, 64), (62, 65, 69), (62, 65, 69), (64, 68, 71), (64, 68, 71), (57, 60, 64), (57, 60, 64)]
PATTERN = [0, 2, 1, 2, 0, 2, 1, 2]  # chord tone index per eighth
TUNE = [76, None, 74, None, 72, None, 71, 72, None, None, 69, None, None, None, None, None]


def render(seconds, path):
    buf = array.array("f", [0.0] * int((seconds + 2) * SR))
    rnd = random.Random(7)
    bar_len = EIGHTH * 8
    t = 0.0
    bar = 0
    while t < seconds:
        chord = CHORDS[bar % len(CHORDS)]
        for k, idx in enumerate(PATTERN):
            n = chord[idx] + (12 if k in (2, 6) else 0)
            add(buf, t + k * EIGHTH, pluck(note(n), amp=0.16 + 0.04 * (k == 0)))
        add(buf, t, bass(note(chord[0] - 24)))
        add(buf, t + 4 * EIGHTH, bass(note(chord[0] - 24), amp=0.18))
        if bar % 8 in (4, 5):
            for k, n in enumerate(TUNE[(bar % 2) * 8:(bar % 2) * 8 + 8]):
                if n:
                    add(buf, t + k * EIGHTH, bell(note(n)))
        if bar % 16 == 11:
            add(buf, t + rnd.uniform(0, bar_len / 2), ghost())
        t += bar_len
        bar += 1
    peak = max(abs(v) for v in buf) or 1
    total = len(buf)
    fade = int(2.5 * SR)
    pcm = array.array("h")
    for i, v in enumerate(buf):
        g = 1.0
        if i < fade:
            g = i / fade
        elif i > total - fade:
            g = (total - i) / fade
        pcm.append(int(max(-1, min(1, v / peak * 0.8 * g)) * 32767))
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


if __name__ == "__main__":
    render(float(sys.argv[1]), sys.argv[2])
    print("music", sys.argv[2])
