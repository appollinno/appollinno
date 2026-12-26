"""Score and foley from events.json -> mix.wav. A minor to C major, 120 bpm; everything is synthesised. Run with LIB set."""
import os, sys, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.environ['LIB'], HERE]
from core.audio.sfx import click, thump, whoosh
from synth import *
E = json.load(open(HERE + '/events.json')); DUR = E['dur']; EV = E['ev']; N = int(DUR * SR); M = N + 3 * SR
TT = {}; [TT.setdefault(e['type'], e['t']) for e in EV]
mus, fx, amb = (np.zeros((M, 2)) for _ in range(3))
def put(b, x, at, g=1., pan=0.):
    s = int(round(at * SR)); e = min(M, s + len(x))
    if e <= s: return
    if x.ndim == 1: a = (pan * .8 + 1) * np.pi / 4; x = np.stack([x * np.cos(a), x * np.sin(a)], 1) * 1.414
    b[s:e] += x[:e - s] * g
tt = np.arange(M) / SR
# ---- ambience: rain (two decorrelated bands), transformer hum whose level follows how many signs are lit
rain = np.stack([bp(noise(M / SR), 700, 7500)[:M] for _ in range(2)], 1); rain /= np.sqrt((rain ** 2).mean())
amb += rain * (.022 * np.interp(tt, [0, 2.4, 3.4, 13, 13.6, 18, 25, 28, 30], [.55, .55, 1, 1, .7, .7, 1, .6, .6]))[:, None]
h = sum(a * np.sin(2 * np.pi * 100 * k * tt + k) for k, a in [(1, 1), (2, .8), (3, .35), (4, .3), (6, .22), (8, .12), (12, .08)])
amb += (h * np.interp(tt, [0, .5, .55, 4, 8, 13, 13.4, 16, 18, 20, 23.4, 23.5, 24, 25, 30], [0, 0, .008, .012, .014, .012, .018, .03, .026, .014, .014, .035, .014, .012, .02]))[:, None]
for i in range(10): put(amb, bell(88 + (i * 5) % 9, .02, .25), .3 + i * 1.7 + .37 * (i % 3), 1, (-1) ** i * .6)          # drips
# ---- neon foley
def zap(v=1., d=.32):
    n = int(d * SR); q = np.arange(n) / SR; env = np.where(q < .05, 1, np.where(q < .12, 0, np.where(q < .17, .7, np.where(q < .23, .08, .5 * np.exp(-(q - .23) / .04)))))
    return (hp(noise(d), 2500)[:n] * .35 + np.sign(np.sin(2 * np.pi * 100 * q)) * .16 + np.sin(2 * np.pi * 400 * q) * .12) * env * v
def relay(v=1.): return (bp(noise(.05), 1200, 5200) * env_exp(.05, .006) + np.sin(2 * np.pi * 310 * t_(.05)) * env_exp(.05, .009) * .5) * v
def splash(v=1.): return (bp(noise(.7), 500, 6000) * env_exp(.7, .13) + lp(noise(.7), 500, 2) * env_exp(.7, .07) * 2) * v
PENT = [57, 60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84]; seen = set(); k = 0
for e in EV:
    t, ty, pan = e['t'], e['type'], e.get('pan') or 0
    if ty == 'strike':
        c = e['circ'].split('.')[0]; put(fx, zap(.05 if c == 'deco' else .16), t, 1, pan)
        if c not in ('deco', 'ti', 'ct') and round(t, 1) not in seen and t < 8.4: seen.add(round(t, 1)); put(mus, stereo_delay(pluck(PENT[k % 12] + 12, .16, .8)), t, 1, pan); k += 1
    if ty == 'pod': put(fx, zap(.22), t, 1, pan); put(mus, stereo_delay(bell([69, 72, 76][e['i']], .16)), t)
    if ty == 'hop': put(fx, relay(.3), t, 1, pan)
    if ty == 'splash': put(fx, splash(.42), t, 1, pan); put(fx, lp(noise(.2), 160, 2) * env_exp(.2, .05) * 1.2, t, 1, pan)
c = TT['crack']
put(fx, sum(bell(m, .13, 1.4) for m in (91, 97, 102.4, 107)), c); put(fx, hp(noise(1.6), 5000) * env_exp(1.6, .25) * .13, c); put(fx, click(), c, .5)
for i in range(6): put(fx, bell(98 + i * 2.3, .05, .3), c + .35 + i * .06 + .03 * (i % 2), 1, (i - 3) * .15)              # chips landing
q = t_(2.5); r = np.random.default_rng(5); gate = np.repeat(r.random(61) > .4, SR // 24)[:len(q)]
put(fx, hp(noise(2.5), 1800)[:len(q)] * gate[:len(q)] * .07 * np.linspace(1, .4, len(q)), c + .1)                       # crackle
f = 200 * 2 ** (-np.clip(q - 1.4, 0, 9) * 1.3); put(fx, np.tanh(np.sin(2 * np.pi * np.cumsum(f) / SR) * 2) * .035 * np.interp(q, [0, .1, 1.4, 2.45, 2.5], [0, 1, 1, .5, 0]), c)
for i in range(4): put(fx, relay(.35), TT['drain'] + i * .25)
put(fx, relay(.9), TT['two']); put(fx, zap(.3), TT['two']); put(mus, bass_note(40, 1.2, .5, 300), TT['two']); put(mus, bell(64, .16), TT['two'])
for d in (0, .25): put(fx, relay(.6), 18 + d); put(fx, bell(81, .06, .3), 18.12 + d)
for i in range(16): put(fx, relay(.2 + .012 * i), 18.5 + i * .125, 1, -.2 + .4 * (i % 2))
put(fx, zap(.4), TT['go']); put(fx, whoosh(.5), TT['go'], .25); put(fx, whoosh(.5), 2.2, .22); put(fx, whoosh(.45), 5.0, .14); put(fx, whoosh(.8), 24.9, .2)
put(fx, zap(.55), TT['land']); put(fx, relay(.8), TT['three']); put(fx, zap(.25), TT['three'])
for i in range(16): put(fx, relay(.12), 8 + .5 + i * .25 if i < 14 else 12, 1); put(fx, relay(.1), 25 + i * .25)
for i in range(4): put(fx, splash(.1), 9.25 + i, 1); put(fx, splash(.08), 25.75 + i, 1)
# ---- score
CH = {'Am': (33, [57, 60, 64, 71]), 'F': (29, [57, 60, 64, 65]), 'G': (31, [55, 59, 62, 69]), 'Em': (28, [55, 59, 64, 66]), 'C': (36, [55, 60, 64, 71]), 'Dm': (38, [57, 60, 62, 65])}
def groove(t0, t1, ch, lvl=1., full=True, hats=True):
    root, up = CH[ch]; n = int(round((t1 - t0) / .125))
    for i in range(n):
        t = t0 + i * .125; b = i % 16
        if i % 4 == 0 and full: put(mus, kick(.42 * lvl), t)
        if full and b in (4, 12): put(mus, clap(.2 * lvl), t)
        if hats: put(mus, hat(.05 * lvl if i % 2 else .08 * lvl, full and i % 4 == 2), t, 1, .25)
        if b in (0, 3, 6, 8, 11, 14): put(mus, bass_note(root + (12 if b in (6, 14) else 0), .16, .34 * lvl, 620), t)
    if full:
        for o in (.75, 1.75):
            if t0 + o < t1: [put(mus, epiano(m + 12, .22, .055 * lvl), t0 + o, 1, (j - 1.5) * .3) for j, m in enumerate(up)]
def padc(t0, d, ch, v, cut): [put(mus, pad(CH[ch][1], d, v, cut, .15 if t0 > 20 else .5), t0 + i * .009, .7, p) for i, p in ((0, -.7), (1, .7))]
padc(.5, 3.4, 'Am', .16, 700); padc(4, 2, 'Am', .16, 1100); padc(6, 2, 'F', .16, 1200)
groove(4, 6, 'Am', .6, False); groove(6, 8, 'F', .7, False)
for t0, ch in ((8, 'Am'), (10, 'F')): groove(t0, t0 + 2, ch); padc(t0, 2, ch, .2, 1900)
groove(12, 13, 'G'); padc(12, .85, 'G', .2, 1900)
HOOK = [(0, 76, .4), (.5, 79, .2), (.75, 81, .7), (1.5, 79, .2), (1.75, 76, .2), (2, 77, .4), (2.5, 76, .2), (2.75, 72, .8), (3.75, 74, .2), (4, 74, .4), (4.5, 71, .4)]
for o, m, d in HOOK: put(mus, stereo_delay(lead(m, d, .085)), 8 + o)
for i in range(16): put(mus, stereo_delay(pluck([52, 59, 64, 67][i % 4] + 12 * (i // 8), .07 + .006 * i, .3)), 18 + i * .125 if i < 16 else 0, 1, .3 * (-1) ** i)   # it notices
for i in range(28):                                                                                                        # the crossing: an arp that climbs with every leap
    t = 20 + i * .125; up = CH['F' if i < 16 else 'G'][1]; put(mus, stereo_delay(pluck(up[i % 4] + 12 * (1 + i // 14), .14, .3)), t, 1, .35 * (-1) ** i)
    if i % 4 == 0: put(mus, kick(.26 + .005 * i), t)
    if i >= 20: put(mus, snare(.03 + .012 * (i - 20)), t)
    if i % 2 == 0: put(mus, bass_note(29 if i < 16 else 31, .2, .3, 500), t)
padc(20, 2, 'F', .16, 1300); padc(22, 1.4, 'G', .2, 2000)
put(mus, cymbal(.11), 24); [put(mus, stereo_delay(bell(m, .11, 2)), 24 + i * .03) for i, m in enumerate((72, 76, 79, 84))]
for t0, ch, d in ((24, 'C', 2), (26, 'F', 2), (28, 'G', 1)): groove(t0, t0 + d, ch, 1.08); padc(t0, d, ch, .24, 2800)
for o, m, d in [(.5, 79, .2), (.75, 84, .7), (1.5, 83, .2), (1.75, 79, .2), (2, 81, .4), (2.5, 79, .2), (2.75, 77, .7), (3.5, 76, .4), (4, 74, .4), (4.5, 79, .45)]: put(mus, stereo_delay(lead(m, d, .1)), 24 + o)
for i in range(10): put(fx, zap(.09, .12), 25.5 + i * .0625, 1, -.6 + .12 * i); put(mus, pluck([72, 74, 76, 79, 81][i % 5] + 12 * (i // 5), .07, .2), 25.5 + i * .0625)
put(mus, cymbal(.12), 26); put(mus, cymbal(.12), 29); put(mus, kick(.5), 29); put(mus, bass_note(24 + 12, .9, .4, 500), 29); padc(29, .7, 'C', .28, 2600)
[put(mus, stereo_delay(bell(m, .1, 2)), 29 + i * .04) for i, m in enumerate((72, 76, 79, 84, 88))]
# ---- silences and mix
def cut(b, a, z): g = np.interp(tt, [a - .001, a + .03, z - .004, z], [1, 0, 0, 1]); b *= g[:, None]
cut(mus, 13.02, 16.45); cut(mus, 23.5, 24.0)
env = np.sqrt(lp((fx ** 2).mean(1), 8, 1).clip(0)); mus *= (1 / (1 + 2.2 * env / .12))[:, None].clip(.4, 1)
mus = np.stack([hp(mus[:, c], 38) for c in (0, 1)], 1); x = (mus + fx * .9 + amb)[:N]
x *= np.interp(np.arange(N) / SR, [0, .05, DUR - .5, DUR], [0, 1, 1, 0])[:, None]
x = np.tanh(x * 1.5) / 1.5; x *= .7 / np.abs(x).max(); sf.write(HERE + '/mix.wav', x, SR, subtype='PCM_24')
for a, b in ((0, 4), (4, 8), (8, 13), (13, 16), (16, 18), (18, 20), (20, 23.5), (23.5, 24), (24, 30)): s = x[int(a * SR):int(b * SR)]; print(f'{a:5}-{b:<5} rms {20 * np.log10(np.sqrt((s ** 2).mean()) + 1e-9):6.1f} dB  peak {np.abs(s).max():.2f}')
sp = np.abs(np.fft.rfft(x[int(24 * SR):int(29 * SR)].mean(1))) ** 2; fr = np.fft.rfftfreq(int(29 * SR) - int(24 * SR), 1 / SR); print('bands dB', [(lo, round(10 * np.log10(sp[(fr >= lo) & (fr < hi)].sum() / sp.sum()), 1)) for lo, hi in ((20, 120), (120, 500), (500, 2000), (2000, 8000), (8000, 20000))])
