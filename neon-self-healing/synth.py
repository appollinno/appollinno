"""Synth voices, adapted from the Lemo-Opuscar library's neon-tubes code (MIT)."""
import numpy as np
from core.audio.sfx import SR, lp, hp, bp, noise, norm, t_, env_exp
rng = np.random.default_rng(29)
def mtof(m): return 440.0 * 2 ** ((m - 69) / 12)
def adsr(d, a=0.005, dc=0.1, s=0.7, r=0.1):
    n = int(d * SR); nr = int(r * SR); e = np.ones(n + nr)
    na = max(1, int(a * SR)); nd = max(1, int(dc * SR))
    e[:na] = np.linspace(0, 1, na); e[na:na + nd] = np.linspace(1, s, len(e[na:na + nd])); e[na + nd:n] = s
    e[n:] = s * np.exp(-np.arange(nr) / (r * SR / 5)) if nr else 0
    return e
def fit(e, n): return np.pad(e, (0, max(0, n - len(e))))[:n]
def saw(f, n, ph=0.0): return 2 * ((np.arange(n) * f / SR + ph) % 1) - 1
def kick(v=1.0):
    d = 0.42; tt = t_(d); f = 62 + 95 * np.exp(-tt / 0.035)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, 0.16) + hp(noise(d), 2000) * env_exp(d, 0.003) * 0.4
    return np.tanh(x * 1.6) * v
def clap(v=1.0):
    d = 0.35; x = np.zeros(int(d * SR)); nz = bp(noise(d), 900, 3200)
    for k, o in enumerate([0, 0.011, 0.022]): s = int(o * SR); x[s:] += nz[s:] * env_exp(d - o, 0.006)[:len(x) - s] * (0.8 if k < 2 else 1)
    return norm(x + nz * env_exp(d, 0.09) * 0.45) * v
def snare(v=1.0):
    d = 0.25; tt = t_(d); x = bp(noise(d), 1500, 7000) * env_exp(d, 0.06) + np.sin(2 * np.pi * 190 * tt) * env_exp(d, 0.04) * 0.6
    return norm(x) * v
def hat(v=1.0, open_=False):
    d = 0.35 if open_ else 0.06; return hp(noise(d), 7000) * env_exp(d, 0.11 if open_ else 0.014) * v
def cymbal(v=1.0):
    d = 2.5; return hp(noise(d), 4500) * env_exp(d, 0.7) * v
def bass_note(m, d, v=1.0, cut=500):
    f = mtof(m); n = int((d + 0.05) * SR)
    x = saw(f, n) * 0.6 + np.sign(np.sin(2 * np.pi * f * np.arange(n) / SR)) * 0.2; tt = np.arange(n) / SR
    return (lp(x, cut, 2) * 0.7 + lp(x, cut * 3, 2) * 0.3 * np.exp(-tt / 0.05)) * fit(adsr(d, 0.004, 0.08, 0.8, 0.05), n) * v
def epiano(m, d, v=1.0):
    f = mtof(m); n = int((d + 0.6) * SR); tt = np.arange(n) / SR
    idx = 1.6 * np.exp(-tt / 0.25) + 0.3
    x = np.sin(2 * np.pi * f * tt + idx * np.sin(2 * np.pi * f * tt)) * np.exp(-tt / 1.4) + 0.18 * np.sin(2 * np.pi * f * 14 * tt) * np.exp(-tt / 0.03)
    rel = np.ones(n); k = int(d * SR); rel[k:] = np.exp(-np.arange(n - k) / (0.12 * SR))
    return x * rel * v
def pad(ms, d, v=1.0, cut=1800, a=0.6):
    n = int((d + 1.0) * SR); out = np.zeros(n)
    for m in ms:
        f = mtof(m)
        for det in (-0.12, 0.0, 0.11): out += saw(f * 2 ** (det / 12), n, rng.random())
    return lp(lp(out, cut, 2), cut * 1.4, 2) * fit(adsr(d, a, 0.3, 0.85, 1.0), n) * v / len(ms)
def lead(m, d, v=1.0, glide_from=None):
    n = int((d + 0.25) * SR); tt = np.arange(n) / SR
    f = mtof(m) * (1 + 0.006 * np.sin(2 * np.pi * 5.5 * tt) * np.minimum(1, tt / 0.3))
    if glide_from is not None: f = f * (1 + (mtof(glide_from) / mtof(m) - 1) * np.exp(-tt / 0.04))
    ph = np.cumsum(f) / SR; x = (np.where((ph % 1) < 0.42, 1.0, -1.0) * 0.5 + (2 * (ph % 1) - 1) * 0.5)
    return lp(x, 3200, 2) * fit(adsr(d, 0.01, 0.15, 0.7, 0.15), n) * v
def pluck(m, v=1.0, d=0.5):
    f = mtof(m); n = int((d + 0.3) * SR); tt = np.arange(n) / SR; x = saw(f, n) + saw(f * 1.005, n, 0.3)
    return (lp(x, 1200, 2) * 0.5 + hp(x, 1200) * np.exp(-tt / 0.06) * 0.6) * np.exp(-tt / 0.28) * v
def bell(m, v=1.0, d=1.5):
    f = mtof(m); tt = t_(d)
    return sum(a * np.sin(2 * np.pi * f * r * tt + rng.random() * 6) * np.exp(-tt / tau) for r, a, tau in [(1, 1, 0.9), (2.76, 0.45, 0.35), (5.4, 0.25, 0.15), (8.93, 0.12, 0.07)]) * v
def stereo_delay(x, t_l=0.375, t_r=0.5, fb=0.35, mix=0.35):
    out = np.stack([x, x], 1).astype(np.float64)
    for ch, dt in ((0, t_l), (1, t_r)):
        k = int(dt * SR); y = out[:, ch].copy()
        for i in range(1, 5):
            if k * i >= len(y): break
            y[k * i:] += x[:len(y) - k * i] * mix * fb ** (i - 1)
        out[:, ch] = y
    return out

