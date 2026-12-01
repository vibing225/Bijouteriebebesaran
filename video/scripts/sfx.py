"""Effets sonores synthétisés (aucun fichier sous licence) — sortie : public/sfx/*.wav

whoosh   : transition entre scènes (bruit filtré, balayage stéréo)
shimmer  : scintillement de diamant (tintements aigus + écho)
chime    : cloche cristalline (partiels inharmoniques)
click    : clic d'interface
riser    : montée de l'intro
impact   : impact doux et grave pour l'apparition du logo
"""
import math
import random
import struct
import wave
from pathlib import Path

SR = 48000
OUT = Path(__file__).resolve().parent.parent / 'public' / 'sfx'
OUT.mkdir(parents=True, exist_ok=True)
random.seed(3)


def save(name, left, right=None, gain=0.9):
    right = right or left
    peak = max(max(abs(x) for x in left), max(abs(x) for x in right)) or 1
    k = gain / peak
    with wave.open(str(OUT / f'{name}.wav'), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(b''.join(struct.pack('<hh', int(l * k * 32767), int(r * k * 32767)) for l, r in zip(left, right)))
    print('✓', name, f'{len(left) / SR:.2f}s')


def fade(sig, a=0.005, r=0.02):
    n = len(sig); ai, ri = int(a * SR), int(r * SR)
    for i in range(min(ai, n)): sig[i] *= i / ai
    for i in range(min(ri, n)): sig[n - 1 - i] *= i / ri
    return sig


def reverb(sig, taps=((0.031, .5), (0.053, .38), (0.079, .3), (0.113, .22), (0.167, .15), (0.229, .1)), tail=0.6):
    out = sig + [0.0] * int(tail * SR)
    for d, g in taps:
        o = int(d * SR)
        for i, x in enumerate(sig):
            out[i + o] += x * g
    return out


# ---------- whoosh ----------
def whoosh(dur=0.75):
    n = int(dur * SR); L, R = [], []
    lp = 0.0; lp2 = 0.0
    for i in range(n):
        t = i / n
        env = math.sin(math.pi * t) ** 2.2
        cutoff = 300 + 5200 * math.sin(math.pi * t) ** 1.5      # le filtre s'ouvre puis se referme
        a = 1 - math.exp(-2 * math.pi * cutoff / SR)
        x = random.uniform(-1, 1)
        lp += a * (x - lp); lp2 += a * (lp - lp2)
        s = (lp2 - 0.35 * lp) * env
        pan = t                                                  # gauche → droite
        L.append(s * math.cos(pan * math.pi / 2)); R.append(s * math.sin(pan * math.pi / 2))
    save('whoosh', fade(L), fade(R), gain=0.7)


# ---------- shimmer ----------
def shimmer(dur=1.6):
    n = int(dur * SR); L = [0.0] * n; R = [0.0] * n
    for _ in range(26):
        start = random.uniform(0, dur * 0.65); f = random.choice([2637, 3136, 3520, 3951, 4699, 5274, 6272])
        f *= random.uniform(0.995, 1.005); amp = random.uniform(.25, .6); dec = random.uniform(10, 22)
        pan = random.random(); s0 = int(start * SR)
        for i in range(int(0.5 * SR)):
            if s0 + i >= n: break
            t = i / SR; v = amp * math.exp(-dec * t) * math.sin(2 * math.pi * f * t) * min(1, t * 400)
            L[s0 + i] += v * (1 - pan); R[s0 + i] += v * pan
    save('shimmer', fade(reverb(L), r=.3), fade(reverb(R), r=.3), gain=0.5)


# ---------- chime ----------
def chime(f=987.8, dur=2.4):
    n = int(dur * SR); s = []
    partials = [(1, 1, 2.2), (2.76, .5, 3.4), (5.40, .28, 5.0), (8.93, .14, 7.5)]
    for i in range(n):
        t = i / SR
        v = sum(a * math.exp(-d * t) * math.sin(2 * math.pi * f * m * t) for m, a, d in partials)
        s.append(v * min(1, t * 600))
    s = reverb(s, tail=.8)
    save('chime', fade(s, r=.4), [x * .92 for x in fade(s[:], r=.4)], gain=0.55)


# ---------- click ----------
def click():
    n = int(0.09 * SR); s = []
    for i in range(n):
        t = i / SR
        v = math.exp(-60 * t) * math.sin(2 * math.pi * 1900 * t) * .8 + math.exp(-220 * t) * random.uniform(-1, 1) * .35
        s.append(v)
    save('click', fade(s, a=.0005), gain=0.6)


# ---------- riser ----------
def riser(dur=2.2):
    n = int(dur * SR); L, R = [], []; lp = 0.0; ph = 0.0
    for i in range(n):
        t = i / n
        env = t ** 2.4
        cutoff = 400 + 7000 * t ** 2
        a = 1 - math.exp(-2 * math.pi * cutoff / SR)
        lp += a * (random.uniform(-1, 1) - lp)
        f = 180 + 900 * t ** 2; ph += 2 * math.pi * f / SR
        v = (lp * .7 + math.sin(ph) * .25) * env
        L.append(v); R.append(v * (0.9 + 0.1 * math.sin(t * 40)))
    save('riser', fade(L, r=.01), fade(R, r=.01), gain=0.55)


# ---------- impact ----------
def impact(dur=2.0):
    n = int(dur * SR); s = []; ph = 0.0; lp = 0.0
    for i in range(n):
        t = i / SR
        f = 48 + 60 * math.exp(-18 * t); ph += 2 * math.pi * f / SR
        a = 1 - math.exp(-2 * math.pi * 900 / SR); lp += a * (random.uniform(-1, 1) - lp)
        v = math.sin(ph) * math.exp(-2.6 * t) + lp * math.exp(-14 * t) * .5
        s.append(v * min(1, t * 900))
    s = reverb(s, tail=.5)
    save('impact', fade(s, a=.001, r=.3), gain=0.85)


for fn in (whoosh, shimmer, chime, click, riser, impact):
    fn()
