// THE POD: 30 s. render(t) depends on t only. Tube, facade, rain and street engine adapted from the Lemo-Opuscar library's neon-tubes code (MIT).
import { clamp, lerp, seg, ss, eio, hsh, track, sub, tubeFromStrokes } from './lib.js';
import { buildStreet, BUILDINGS, FRONTS, UPPER, AC, PIPES, GAS, CLEAR, NODES, NY, WHEEL, COUNT } from './world.js';
import { makeGL } from './gl.js';
const W = innerWidth, H = innerHeight, S = W / 1920;
const DUR = 30.0; window.DUR = DUR;
const G = await (await fetch('glyphs.json')).json();
const A = await (await fetch('art.json')).json();
const F = 1.3 * W, BEAT = 0.5, CS = 1.5;      // CS: length of a dolphin in metres
const ST = buildStreet(G), SIGN = Object.fromEntries(ST.signs.map(s => [s.id, s]));

// ================================================================== timeline (120 bpm)
export const T = { wheel: 0.5, wtxt: 2.25, node: [5.5, 6.5, 7.5], count: 8.5, ready: 9.0, crack: 13.0, drain: 14.5, dead: 15.5, two: 16.5, notice: 18.0, look: 19.0, go: 20.0, hush: 23.5, land: 24.0, three: 24.5, title: 25.5, chorus: 25.0 };

// ================================================================== power
function strike(t, t0, sd = 0) {
  const d = t - t0; if (d < 0) return 0;
  const j = hsh(sd) * 0.03;
  if (d < 0.05 + j) return 1.0; if (d < 0.12 + j) return 0.0; if (d < 0.17 + j) return 0.7; if (d < 0.23 + j) return 0.08;
  return Math.min(1, 0.6 + (d - 0.23 - j) * 5);
}
const offAt = (t, t1) => { const d = t - t1; return d < 0 ? 1 : d < 0.04 ? 0.25 : d < 0.07 ? 0.7 : 0; };
const hum = (t, sd) => 1 - 0.03 * hsh(Math.floor(t * 30) * 1.7 + sd);
const mixc = (a, b, w) => [lerp(a[0], b[0], w), lerp(a[1], b[1], w), lerp(a[2], b[2], w)];
const fl = (t, sd, a = 0.28) => hsh(Math.floor(t * 24) * 3.7 + sd) > a ? 1 : 0.15;
const ON = { 'wh.rim': [0.5, 1], 'wh.rim2': [0.75, 1], 'wh.h0': [1.0, 1], 'wh.h1': [1.0, 1], 'wh.h2': [1.0, 1], 'wh.hub': [1.5, 0], 'wh.eyeC': [1.5, 0], 'wh.eyeR': [1.5, 0], 'wh.txt': [T.wtxt, 0],
  'ct.des': [T.count, 0], 'ct.d3': [T.count + 0.06, 0], 'ct.rdy': [T.ready, 0], 'ct.r3': [T.ready + 0.06, 0], 'ct.r2': [T.two, 0], 'ti.b': [T.title + 0.75, 0] };
T.node.forEach((a, i) => { ON[`n${i}.water`] = [a, 1]; ON[`n${i}.txt`] = [a + 0.12, 0]; });
for (let i = 0; i < 10; i++) ON['ti.a' + i] = [T.title + i * 0.0625, 0];
for (let i = 0; i < 7; i++) { ON['deco.' + i] = [4.5 + i * 0.5, 0]; ON['deco.' + i + 'b'] = [4.56 + i * 0.5, 0]; }
function circuit(name, t) {
  const o = ON[name]; if (!o) return { p: 0, fill: 1 };
  let p = strike(t, o[0], name.length * 3.1 + o[0]), col = null;
  if (o[1]) { const w = seg(t, o[0], o[0] + 1.1); p *= 0.35 + 0.65 * w; col = mixc([0.55, 0.3, 0.85], GAS.argon, w); }
  if (/^wh\.h\d$/.test(name)) {              // three circuits swap: the wheel turns. Rest = circuit 0; 16ths once it has noticed; 8ths in the chorus
    const k = +name.slice(-1); let n = 0;
    if (t >= T.notice + 0.5 && t < T.go + 0.5) n = Math.floor((t - T.notice - 0.5) / 0.125); else if (t >= T.chorus) n = Math.floor((t - T.chorus) / 0.25);
    p *= k === n % 3 ? 1 : 0;
  }
  if (name === 'wh.eyeC') p *= t < T.look ? 1 : 0; if (name === 'wh.eyeR') p *= t >= T.look ? 1 : 0;
  if (name === 'wh.eyeC' || name === 'wh.hub') { const d = t - T.notice; if (d >= 0 && d < 0.5) p *= (d < 0.12 || (d > 0.25 && d < 0.37)) ? 0.05 : 1; }     // two blinks
  if (name === 'ct.r3') p *= t < T.three ? offAt(t, T.two - 0.12) * (t > 15.9 ? fl(t, 3, 0.4) : 1) : strike(t, T.three, 4);
  if (name === 'ct.r2') p *= offAt(t, T.three - 0.06);
  if (name.startsWith('n1.') && t >= T.crack && t < T.crack + 0.5) p *= fl(t, 5, 0.4);
  if (/^deco/.test(name)) {
    const b = name.endsWith('b'), n = Math.floor((t - T.chorus) / BEAT);
    if (t >= T.chorus) p *= (n + (+name[5])) % 2 === (b ? 1 : 0) ? 1 : 0; else p *= b ? 0 : (t > 12 && t < T.go ? 0.4 : 0.7);
  }
  return { p: clamp(p * hum(t, name.length * 7.3)), fill: 1, col };
}

// ================================================================== cameras: [t, lx, ly, ln K, eye height]
const L = Math.log;
const SHOTS = [
  { t0: 0, t1: 12, keys: [[0, 3.47, -4.0, L(272.6), 0.16], [1.95, 3.5, -4.0, L(272), 0.16], [3.0, 3.55, 4.1, L(300), 1.6], [3.8, 3.6, 4.27, L(330), 1.6], [4.9, 3.75, 4.27, L(338), 1.6],
    [5.6, 8.9, 4.0, L(300), 1.6], [6.6, 12.6, 4.0, L(300), 1.6], [7.7, 15.6, 4.0, L(290), 1.6], [9.0, 13.0, 5.0, L(172), 1.6], [12, 13.0, 5.05, L(180), 1.6]] },
  { t0: 12, t1: 16, keys: [[12, 13.0, 4.05, L(400), 1.6], [13, 13.0, 4.08, L(425), 1.6], [16, 13.0, 4.1, L(505), 1.6]] },
  { t0: 16, t1: 18, keys: [[16, 13.0, 6.52, L(440), 3.0], [18, 13.0, 6.52, L(452), 3.0]] },
  { t0: 18, t1: 20, keys: [[18, 3.5, 4.3, L(340), 1.6], [20, 3.52, 4.22, L(395), 1.6]] },
  { t0: 20, t1: 31, keys: [[20, 4.5, 4.1, L(262), 1.2], [20.5, 5.2, 3.75, L(258), 1.0], [21.0, 6.5, 1.75, L(255), 0.55], [21.3, 7.3, 0.9, L(255), 0.42], [22.3, 10.1, 0.9, L(255), 0.42], [23.4, 12.7, 3.6, L(262), 1.4], [24.0, 13.0, 4.92, L(226), 1.6],
    [25.0, 13.0, 4.97, L(230), 1.6], [26.6, 10.4, 4.3, L(98), 1.2], [30, 10.4, 4.35, L(94), 1.2]] },
].map(s => ({ ...s, f: track(s.keys) }));
function cam(t) {
  let si = SHOTS.findIndex(s => t >= s.t0 && t < s.t1); if (si < 0) si = SHOTS.length - 1;
  let [lx, ly, lk, E] = SHOTS[si].f(t);
  const K = Math.exp(lk) * S;
  return { mode: 0, shot: si, lx, ly, K, E, D: F / K };
}

// ================================================================== the pod
const cache = new Map();
function dolphin(pose, x, y, rot, gas) {
  const key = [pose, x.toFixed(3), y.toFixed(3), rot.toFixed(3), gas].join('|'); if (cache.has(key)) return cache.get(key);
  const co = Math.cos(rot), si = Math.sin(rot), P = A[pose];
  const mk = (q, g, D, ties) => tubeFromStrokes([q.map(([u, v]) => [x + (u * co - v * si) * CS, y + (u * si + v * co) * CS])], { col: GAS[g], coat: !CLEAR[g], gas: g, D, z: 0.06, fil: 0.004, ties });
  const r = [mk(P.outline, gas, 0.019, true), mk(P.belly, gas, 0.012, false), mk(P.mouth, gas, 0.01, false), mk(P.eye, 'pink', 0.012, false)];
  if (cache.size > 300) cache.clear(); cache.set(key, r); return r;
}
const deg = Math.PI / 180;
// the leap in place, four tubes on the 8ths: [pose, dx, dy, angle]
const LEAP = [['up', -0.42, 0.05, 48], ['arch', -0.05, 0.42, 6], ['dive', 0.4, 0.12, -44], ['glide', 0, -0.08, 0]];
const SLOW = [['glide', 0, 0.02, 4], ['up', -0.12, 0.12, 22], ['arch', 0, 0.26, 4], ['dive', 0.14, 0.1, -20]];
function podPose(i, t) {
  if (i === 1 && t >= T.crack - 0.5 && t < T.crack) return ['arch', 0, 0.26, 4];
  if (i === 1 && t >= T.crack && t < T.land) return ['arch', 0, 0.26, 4];
  if (t < T.count) return SLOW[Math.floor((t - T.node[i]) / BEAT + 1e-6) & 3];
  if (t < 12 || t >= T.chorus) { const n = Math.floor((t - (t < 12 ? T.count : T.chorus)) / 0.25 + 1e-6); return LEAP[(n + (t >= 27 ? i : 0)) & 3]; }
  if (i === 1 && t >= T.land) return ['arch', 0, 0.26, 4];
  return SLOW[Math.floor(t / BEAT + 1e-6) & 3];
}
// the crack: near the dorsal fin, two halves that go dark from the break toward their electrodes
const DEAD = dolphin('arch', NODES[1], NY + 0.26, 4 * deg, 'turq');
const HALVES = (() => {
  const O = DEAD[0]; let bi = 0, best = -1e9; O.pts.forEach(([x, y], i) => { const v = y; if (v > best) { best = v; bi = i; } });
  const sc = O.cum[bi] + 0.16, gap = 0.04, mk = P => tubeFromStrokes([P], { col: GAS.turq, coat: true, D: 0.019, fil: 0.004, z: 0.06, caps: [true, false] });
  const i = O.cum.findIndex(v => v >= sc);
  return { at: O.pts[i], a: mk(sub(O.pts, O.cum, 0, sc - gap)), b: mk(sub(O.pts, O.cum, sc + gap, O.len).reverse()) };
})();
const CRACK = HALVES.at;
const SHARDS = [0, 1, 2, 3, 4, 5].map(i => ({ a: hsh(i * 3.1) * 6.28, v: [(hsh(i * 5.7) - 0.4) * 1.5, 0.5 + hsh(i * 2.3) * 1.2], len: 0.02 + hsh(i * 9.1) * 0.03, spin: (hsh(i * 4.4) - 0.5) * 18 }));
function deadState(t) {
  const k = Math.floor((t - T.drain) / 0.25), fill = t < T.drain ? 1 : [0.75, 0.5, 0.28, 0.1][k] ?? 0;
  return { p: fill > 0 ? fl(t, 3, 0.32) * lerp(0.95, 0.6, seg(t, T.crack, T.dead)) * hum(t, 9) : 0, col: mixc(GAS.turq, GAS.leak, seg(t, T.crack + 0.1, T.crack + 0.9)), fill };
}
// the replacement: three leaps from the wheel to NODE 2, one tube per 8th
const FLY = (() => {
  const K = [], hop = (t0, n, x0, y0, x1, y1, ap) => { for (let k = 0; k < n; k++) { const u = k / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u) + ap * 4 * u * (1 - u), dx = x1 - x0, dy = y1 - y0 + ap * 4 * (1 - 2 * u);
    const an = clamp(Math.atan2(dy, dx) / deg, -62, 62); K.push({ t: t0 + k * 0.25, x, y, rot: an * deg, pose: an > 26 ? 'up' : an < -26 ? 'dive' : u < 0.02 ? 'glide' : 'arch', wet: k === 0 && y < 1.2 }); } };
  hop(20.0, 5, 3.9, 4.6, 7.0, 0.75, 0.75); hop(21.25, 4, 7.0, 0.75, 9.9, 0.75, 0.95); hop(22.25, 5, 9.9, 0.75, 12.75, 3.9, 0.9);
  return K;
})();
const flyAt = t => { if (t < T.go || t >= T.hush) return null; let i = 0; while (i + 1 < FLY.length && FLY[i + 1].t <= t) i++; return i; };
// ================================================================== layers
const mkc = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const TOP = 2 * H, CHT = H + TOP;         // layers reach two screen heights above the frame: a low camera mirrors signs far above it
const EW = W >> 1, EH = CHT >> 1;
const C = { prof: mkc(W, CHT), tcol: mkc(W, CHT), ovl: mkc(W, CHT), add: mkc(W, CHT), emit: mkc(EW, EH), rain: mkc(W, H) };
const X = Object.fromEntries(Object.entries(C).map(([k, c]) => [k, c.getContext('2d')]));
const rgb = (c, m = 1) => `rgb(${Math.round(clamp(c[0] * m) * 255)},${Math.round(clamp(c[1] * m) * 255)},${Math.round(clamp(c[2] * m) * 255)})`;
function tfStreet(c, z) {
  const d = c.D - z; if (d < 0.15) return null;
  const Kz = F / d;
  return { m: [Kz, 0, 0, -Kz, W / 2 - c.lx * Kz, TOP + H / 2 + c.K * (c.ly - c.E) + Kz * c.E], K: Kz };
}
function setT(ctx, tf) { const m = tf.m; ctx.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]); }
function wtext(ctx, str, x, y, size, font) { ctx.save(); ctx.translate(x, y); ctx.scale(size / 100, -size / 100); ctx.font = font.replace('#', '100px'); ctx.fillText(str, 0, 0); ctx.restore(); }
function setE(tf) { const m = tf.m; X.emit.setTransform(m[0] / 2, m[1] / 2, m[2] / 2, m[3] / 2, m[4] / 2, m[5] / 2); }
function proj(tf, x, y) { const m = tf.m; return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5] - TOP]; }   // -> screen px

// ---------------------------------------------------------------- tube drawing
const MAT = { clear: 0, coat: 85, paint: 170, metal: 255 };
function bands(ctx, path, D, K, mat, vmax = 1) {
  const N = clamp(Math.round(D * K / 2.2), 2, 28);
  for (let i = 0; i < N; i++) {
    const f = 1 - i / N, r = 1 - (i + 0.5) / N, h = Math.sqrt(Math.max(0, 1 - r * r)) * vmax;
    ctx.strokeStyle = `rgb(${Math.round((0.1 + 0.9 * h) * 255)},${mat},0)`;
    ctx.lineWidth = Math.max(D * f, (i ? 0.6 : 1.3) / K); ctx.stroke(path);
  }
}
function dome(ctx, x, y, R, K, mat) {
  const N = clamp(Math.round(R * 2 * K / 2.2), 2, 24);
  for (let i = 0; i < N; i++) {
    const f = 1 - i / N, r = 1 - (i + 0.5) / N, h = Math.sqrt(Math.max(0, 1 - r * r));
    ctx.fillStyle = `rgb(${Math.round((0.1 + 0.9 * h) * 255)},${mat},0)`;
    ctx.beginPath(); ctx.arc(x, y, Math.max(R * f, 0.7 / K), 0, 6.2832); ctx.fill();
  }
}
// pass 0: painted ranges (behind), pass 1: lit strokes, ties, electrode caps. st.fill lights the tube from its start; st.from from its end
function drawTube(Tb, tf, st, pass, opt = {}) {
  const K = tf.K, D = Tb.D, P = X.prof, Cc = X.tcol, E = X.emit;
  const p = st.p, col = st.col || Tb.col, lit0 = st.from ? Tb.len * (1 - st.fill) : 0, lit1 = st.from ? Tb.len : Tb.len * st.fill;
  setT(P, tf); setT(Cc, tf); setE(tf);
  P.lineCap = Cc.lineCap = E.lineCap = 'round'; P.lineJoin = Cc.lineJoin = E.lineJoin = 'round';
  for (const g of Tb.paths) {
    if (g.paint !== (pass === 0)) continue;
    const mat = g.paint ? MAT.paint : Tb.coat ? MAT.coat : MAT.clear;
    bands(P, g.path, D, K, mat);
    Cc.setLineDash([]); Cc.strokeStyle = '#000'; Cc.lineWidth = D + 1 / K; Cc.stroke(g.path);
    if (g.paint) continue;
    const a = Math.max(g.a, lit0), b = Math.min(g.b, lit1);
    if (b <= a || p < 0.003) continue;
    const dash = (a > g.a || b < g.b) ? [0, a - g.a, b - a, 1e4] : [];
    Cc.setLineDash(dash); Cc.strokeStyle = rgb(col, p); Cc.lineWidth = D + 0.5 / K; Cc.stroke(g.path);
    E.setLineDash(dash); E.globalAlpha = p;
    E.strokeStyle = rgb(col, 0.55); E.lineWidth = Math.max(D * 1.9, 2.4 / K); E.stroke(g.path);
    E.strokeStyle = rgb(col); E.lineWidth = Math.max(D * 0.8, 1.2 / K); E.stroke(g.path);
    E.globalAlpha = 1;
  }
  Cc.setLineDash([]); E.setLineDash([]);
  if (pass === 1) {
    if (Tb.ties && !opt.noTies) {
      P.strokeStyle = `rgb(150,255,0)`; P.lineWidth = Math.max(D * 0.11, 0.7 / K); P.lineCap = 'butt';
      P.beginPath();
      for (const [x, y, tx, ty] of Tb.tiesAt) { P.moveTo(x - ty * D * 0.62, y + tx * D * 0.62); P.lineTo(x + ty * D * 0.62, y - tx * D * 0.62); }
      P.stroke(); P.lineCap = 'round';
    }
    if (Tb.ends) [Tb.pts[0], Tb.pts[Tb.pts.length - 1]].forEach((q, i) => {
      if (!Tb.caps[i]) return;
      const cr = D * (D < 0.013 ? 0.62 : 0.78); dome(P, q[0], q[1], cr, K, MAT.paint);
      Cc.fillStyle = '#000'; Cc.beginPath(); Cc.arc(q[0], q[1], cr * 1.02, 0, 6.2832); Cc.fill();
    });
  }
}

function drawOccluder(c, z, fn) {
  const tf = tfStreet(c, z); if (!tf) return null;
  setT(X.prof, tf); setT(X.tcol, tf); setE(tf);
  fn(tf);
  return tf;
}
function cables(c) {
  for (const [z, ys] of [[4.6, [6.55, 6.85]], [7.5, [7.4]]]) {
    drawOccluder(c, z, tf => {
      const x0 = c.lx - W / 2 / tf.K - 1, x1 = c.lx + W / 2 / tf.K + 1;
      for (const y of ys) {
        X.prof.strokeStyle = `rgb(${Math.round(0.55 * 255)},${MAT.paint},0)`; X.prof.lineWidth = Math.max(0.014, 1.2 / tf.K);
        X.prof.beginPath();
        for (let x = Math.floor(x0); x <= x1; x += 0.25) { const u = ((x % 9) + 9) % 9 / 9; const yy = y - 0.35 * 4 * u * (1 - u); x === Math.floor(x0) ? X.prof.moveTo(x, yy) : X.prof.lineTo(x, yy); }
        X.prof.stroke();
      }
    });
  }
}
// a white-blue spark with a few streaks (electrode at the first frame; the crack)
function spark(c, [ex, ey], age, life, R = 0.02, n = 14) {
  const tf = tfStreet(c, 0.05); if (!tf || age < 0 || age > life) return;
  const a = 1 - age / life;
  setT(X.add, tf); X.add.globalCompositeOperation = 'lighter';
  const g = X.add.createRadialGradient(ex, ey, 0, ex, ey, R); g.addColorStop(0, `rgba(235,245,255,${a})`); g.addColorStop(0.4, `rgba(170,190,255,${0.5 * a})`); g.addColorStop(1, 'rgba(100,120,255,0)');
  X.add.fillStyle = g; X.add.beginPath(); X.add.arc(ex, ey, R, 0, 6.3); X.add.fill();
  X.add.strokeStyle = `rgba(255,240,210,${a})`; X.add.lineWidth = Math.max(0.0012, 1 / tf.K); X.add.lineCap = 'round';
  for (let i = 0; i < n; i++) { const an = hsh(i * 3.1 + ex) * 6.28, v = (0.3 + hsh(i * 7.7) * 0.5) * R / 0.02, dt = age + 0.02, x = ex + Math.cos(an) * v * dt, y = ey + Math.sin(an) * v * dt - 4.9 * dt * dt; X.add.beginPath(); X.add.moveTo(x, y); X.add.lineTo(x - Math.cos(an) * 0.4 * R, y - Math.sin(an) * 0.4 * R); X.add.stroke(); }
  setE(tf); X.emit.fillStyle = `rgba(200,220,255,${a})`; X.emit.beginPath(); X.emit.arc(ex, ey, R * 0.6, 0, 6.3); X.emit.fill();
  X.add.globalCompositeOperation = 'source-over';
}

const NR = 2400;
const RAIN = Array.from({ length: NR }, (_, i) => [lerp(-8, 28, hsh(i * 1.13)), lerp(0.05, 14, Math.pow(hsh(i * 2.71 + 5), 0.9)), hsh(i * 3.97 + 1) * 6, 6.5 + hsh(i * 5.3) * 2.0]);
function drawRain(c, t) {
  const R = X.rain; R.setTransform(1, 0, 0, 1, 0, 0); R.clearRect(0, 0, W, H);
  const amt = rainAmt(t); if (amt <= 0) return;
  const c0 = H / 2 + c.K * (c.ly - c.E);
  R.lineCap = 'round';
  const buckets = [[], [], []], n = Math.floor(NR * amt);
  for (let i = 0; i < n; i++) {
    const [x, z, y0, v] = RAIN[i];
    const dist = c.D - z; if (dist < 0.15) continue;
    const y = 5.8 - ((y0 + v * t) % 6);
    if (y < -0.05) continue;
    const kd = F / dist;
    const sx = W / 2 + (x - c.lx) * kd; if (sx < -20 || sx > W + 20) continue;
    const sy = c0 - (y - c.E) * kd, len = v * 0.018 * kd;
    if (sy < -len || sy - len > H) continue;
    const wpx = 0.0025 * kd, b = wpx < 1.6 ? 0 : wpx < 5 ? 1 : 2;
    buckets[b].push(sx, sy - len, sx, sy);
  }
  const al = [0.42, 0.22, 0.1];
  buckets.forEach((B, bi) => {
    if (!B.length) return;
    R.strokeStyle = `rgba(255,255,255,${al[bi]})`; R.lineWidth = bi === 0 ? Math.max(S, 0.6) : bi === 1 ? 3 * S + 1 : 7 * S + 2;
    R.beginPath(); for (let i = 0; i < B.length; i += 4) { R.moveTo(B[i], B[i + 1]); R.lineTo(B[i + 2], B[i + 3]); } R.stroke();
  });
}

function clearLayers() {
  for (const k of ['prof', 'tcol', 'add']) { const x = X[k]; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = '#000'; x.fillRect(0, 0, W, CHT); }
  X.ovl.setTransform(1, 0, 0, 1, 0, 0); X.ovl.clearRect(0, 0, W, CHT);
  X.emit.setTransform(1, 0, 0, 1, 0, 0); X.emit.globalCompositeOperation = 'source-over'; X.emit.fillStyle = '#000'; X.emit.fillRect(0, 0, EW, EH); X.emit.globalCompositeOperation = 'lighter';
}
function mirrorFloor(c, x, y) {
  const sy = H / 2 + c.K * c.ly + c.K * y, c0 = H / 2 + c.K * (c.ly - c.E), tf = c.E / ((sy - c0) / F);
  const sx = W / 2 + (x - c.lx) * c.K;
  return [c.lx + (sx - W / 2) / F * tf, c.D - tf];
}
function motion(c, cp) {
  if (c.shot !== cp.shot) return { mT: [0, 0], mS: 0, mR: 0 };
  return { mT: [(c.lx - cp.lx) * cp.K, -(c.ly - cp.ly) * cp.K], mS: 1 - cp.K / c.K, mR: 0 };
}

// ================================================================== facade
function rect(ctx, x0, y0, x1, y1) { ctx.fillRect(x0, y0, x1 - x0, y1 - y0); }
function drawFacade(c, t) {
  const tf = tfStreet(c, 0); if (!tf) return;
  const O = X.ovl, Ad = X.add; setT(O, tf); setT(Ad, tf); setE(tf);
  const vx0 = c.lx - W / 2 / tf.K - 1, vx1 = c.lx + W / 2 / tf.K + 1, vis = (a, b) => b > vx0 && a < vx1;
  const on = t < 1 ? 0 : 0.5;
  for (const [x0, y0, x1, y1, kind, lc] of FRONTS) {
    if (!vis(x0, x1)) continue;
    O.fillStyle = '#26262a'; rect(O, x0 - 0.06, y0 - 0.02, x1 + 0.06, y1 + 0.06);
    if (kind === 'shutter') {
      O.fillStyle = '#5a5a5c'; rect(O, x0, 0, x1, y1);
      for (let y = 0.04; y < y1; y += 0.075) { O.fillStyle = 'rgba(20,20,22,0.55)'; rect(O, x0, y, x1, y + 0.012); O.fillStyle = 'rgba(160,160,165,0.25)'; rect(O, x0, y + 0.014, x1, y + 0.022); }
      O.fillStyle = 'rgba(40,30,25,0.35)'; for (let k = 0; k < 6; k++) { const xx = x0 + (x1 - x0) * hsh(k + x0); rect(O, xx, 0, xx + 0.03, 0.4 + hsh(k * 3 + x0) * 1.2); }
      continue;
    }
    O.fillStyle = '#3a3a3e'; rect(O, x0 - 0.1, 2.42, x1 + 0.1, 2.68); O.fillStyle = '#2a2a2e'; rect(O, x0 - 0.1, 2.42, x1 + 0.1, 2.45);
    O.fillStyle = '#050608'; rect(O, x0, y0, x1, y1); O.fillStyle = '#2c2c30';
    if (kind === 'win') { const n = Math.max(1, Math.round((x1 - x0) / 1.3)); for (let k = 1; k < n; k++) { const xx = x0 + (x1 - x0) * k / n; rect(O, xx - 0.03, y0, xx + 0.03, y1); } rect(O, x0, y0 + (y1 - y0) * 0.78, x1, y0 + (y1 - y0) * 0.78 + 0.04); }
    else rect(O, x0 + 0.04, 1.0, x1 - 0.04, 1.06);
    if (on > 0) {
      const gr = Ad.createLinearGradient(0, y1, 0, y0); gr.addColorStop(0, rgb(lc, 0.42 * on)); gr.addColorStop(0.25, rgb(lc, 0.2 * on)); gr.addColorStop(1, rgb(lc, 0.05 * on));
      Ad.fillStyle = gr; rect(Ad, x0 + 0.02, y0 + 0.02, x1 - 0.02, y1 - 0.02);
      for (let xx = x0 + 0.35; xx < x1 - 0.2; xx += 0.9) { const lg = Ad.createRadialGradient(xx, y1 - 0.12, 0, xx, y1 - 0.12, 0.5); lg.addColorStop(0, rgb(lc, 1.6 * on)); lg.addColorStop(0.15, rgb(lc, 0.5 * on)); lg.addColorStop(1, rgb(lc, 0)); Ad.fillStyle = lg; rect(Ad, Math.max(x0, xx - 0.5), y1 - 0.62, Math.min(x1, xx + 0.5), y1 - 0.02); }
      if (kind === 'win') { Ad.fillStyle = '#000'; for (let k = 0; k < 6; k++) { const xx = x0 + 0.15 + (x1 - x0 - 0.5) * k / 5; rect(Ad, xx, y0, xx + 0.1 + 0.16 * hsh(k + x0), y0 + 0.35 + 0.5 * hsh(k * 2.2 + x0)); } }
      X.emit.globalCompositeOperation = 'lighter'; X.emit.fillStyle = rgb(lc, 0.25 * on); rect(X.emit, x0, y0, x1, y1);
    }
  }
  for (const [x0, y0, x1, y1, lit] of UPPER) {
    if (!vis(x0, x1)) continue;
    O.fillStyle = '#323034'; rect(O, x0 - 0.08, y0 - 0.1, x1 + 0.08, y1 + 0.06); O.fillStyle = '#07080b'; rect(O, x0, y0, x1, y1);
    O.fillStyle = '#2a2a2e'; rect(O, (x0 + x1) / 2 - 0.025, y0, (x0 + x1) / 2 + 0.025, y1); rect(O, x0, y0 + 0.62, x1, y0 + 0.66);
    if (lit) { const gr = Ad.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, rgb(lit, 0.14)); gr.addColorStop(1, rgb(lit, 0.26)); Ad.fillStyle = gr; rect(Ad, x0 + 0.03, y0 + 0.03, x1 - 0.03, y1 - 0.03); Ad.fillStyle = '#000'; rect(Ad, x0 + 0.03, y0 + 0.03, x0 + 0.42, y1 - 0.03); }
  }
  for (const [x, y] of AC) {
    if (!vis(x - 1, x + 1)) continue;
    O.fillStyle = '#8a8a86'; rect(O, x - 0.3, y - 0.21, x + 0.3, y + 0.21); O.fillStyle = '#5a5a58'; O.beginPath(); O.arc(x + 0.08, y, 0.15, 0, 6.3); O.fill();
  }
  for (const x of PIPES) if (vis(x, x)) { O.fillStyle = '#3a3836'; rect(O, x - 0.05, 0, x + 0.05, 7.4); O.fillStyle = '#2a2826'; for (let y = 0.6; y < 7.4; y += 1.2) rect(O, x - 0.07, y, x + 0.07, y + 0.05); }
  for (const sg of ST.signs) {
    const b = sg.backer;
    if (b && vis(b.x0, b.x1)) {
      O.fillStyle = b.trim; rect(O, b.x0 - 0.035, b.y0 - 0.035, b.x1 + 0.035, b.y1 + 0.035); O.fillStyle = b.col; rect(O, b.x0, b.y0, b.x1, b.y1);
      O.fillStyle = 'rgba(0,0,0,0.25)'; for (let k = 0; k < 5; k++) { const xx = b.x0 + (b.x1 - b.x0) * hsh(k * 2.1 + b.x0); rect(O, xx, b.y0, xx + 0.012, b.y0 + (b.y1 - b.y0) * (0.3 + 0.5 * hsh(k + b.y0))); }
      O.fillStyle = 'rgba(200,200,200,0.35)'; for (const rx of [b.x0 + 0.05, b.x1 - 0.05]) for (const ry of [b.y0 + 0.05, b.y1 - 0.05]) { O.beginPath(); O.arc(rx, ry, 0.012, 0, 6.3); O.fill(); }
    }
    if (sg.frame) {                      // rooftop steel: posts, three rails, diagonal braces
      const [x0, y0, x1, y1] = sg.frame; O.strokeStyle = '#3c3e44'; O.lineWidth = 0.05; O.beginPath();
      const n = 6; for (let k = 0; k <= n; k++) { const x = lerp(x0, x1, k / n); O.moveTo(x, 7.4); O.lineTo(x, y1); if (k < n) { O.moveTo(x, 7.4); O.lineTo(lerp(x0, x1, (k + 1) / n), 7.95); } }
      for (const y of [7.95, 8.45, y1]) { O.moveTo(x0, y); O.lineTo(x1, y); } O.stroke();
    }
    if (sg.xf) { const [x, y] = sg.xf; if (vis(x, x)) { O.fillStyle = '#4c4e50'; rect(O, x - 0.12, y - 0.18, x + 0.12, y + 0.18); O.fillStyle = '#2c2e30'; rect(O, x - 0.12, y + 0.14, x + 0.12, y + 0.18); } }
  }
}
// ================================================================== draw
const cvs = document.getElementById('c'); cvs.width = W; cvs.height = H;
const gl = makeGL(cvs, W, H, TOP);
const bldU = new Float32Array(32), bldC = new Float32Array(24);
BUILDINGS.forEach(([b, c], i) => { bldU.set(b, i * 4); bldC.set(c, i * 3); });
const rainAmt = t => t < T.chorus ? 1 : 1 - 0.55 * seg(t, T.chorus, 28);
function drawTubes(list, tf, st, o) { for (const pass of [0, 1]) for (const tb of list) drawTube(tb, tf, typeof st === 'function' ? st(tb) : st, pass, o); }
function crown(c, x, y, age, gas) {                  // a splash: small white tubes, two switched frames
  if (age < 0 || age >= 0.25) return; const tf = tfStreet(c, 0.06), fr = age < 0.125 ? 0 : 1; if (!tf) return;
  for (let i = 0; i < 7; i++) { const an = Math.PI * (0.1 + 0.8 * i / 6), r0 = 0.16 + fr * 0.14, r1 = r0 + 0.17 - fr * 0.05;
    drawTubes([tubeFromStrokes([[[x + Math.cos(an) * r0 * 1.5, y + Math.sin(an) * r0], [x + Math.cos(an) * r1 * 1.5, y + Math.sin(an) * r1]]], { D: 0.013, z: 0.06, ties: false, ends: false, col: GAS[gas], coat: true })], tf, { p: fr ? 0.6 : 1, fill: 1 }); }
}
function drawStreet(c, t) {
  drawFacade(c, t);
  X.emit.globalCompositeOperation = 'lighter';
  const tf = tfStreet(c, 0.05), pw = new Map(); for (const tb of ST.all) if (!pw.has(tb.circ)) pw.set(tb.circ, circuit(tb.circ, t));
  const vx0 = c.lx - W / 2 / tf.K - 0.5, vx1 = c.lx + W / 2 / tf.K + 0.5, vy1 = c.ly + (TOP + H) / tf.K + 1;
  const swap = tb => (tb.circ === 'ct.r2' && (t < T.two || t >= T.three)) || (tb.circ === 'ct.r3' && t >= T.two && t < T.three) || (tb.circ === 'wh.eyeR' && t < T.look) || (tb.circ === 'wh.eyeC' && t >= T.look);   // the switched numeral not in use is lifted out: one digit reads
  const list = ST.all.filter(tb => tb.bb[2] > vx0 && tb.bb[0] < vx1 && tb.bb[1] < vy1 && !swap(tb));
  drawTubes(list, tf, tb => pw.get(tb.circ));
  const tz = tfStreet(c, 0.06);
  for (let i = 0; i < 3; i++) {
    if (NODES[i] < vx0 - 2 || NODES[i] > vx1 + 2) continue;
    if (i === 1 && t >= T.crack && t < T.land) {
      if (t >= T.go) continue;
      const s = deadState(t); drawTubes([HALVES.a, HALVES.b], tz, s); drawTubes(DEAD.slice(1), tz, { ...s, p: s.fill > 0.4 ? s.p * 0.8 : 0, fill: 1 }); continue;
    }
    const [pose, dx, dy, an] = podPose(i, t), gold = i === 1 && t >= T.land, t0 = gold ? T.land : T.node[i];
    const p = strike(t, t0, i * 5 + 2) * hum(t, i * 3.3);
    drawTubes(dolphin(pose, NODES[i] + dx, NY + dy, an * deg, gold ? 'gold' : 'turq'), tz, { p, fill: 1 });
  }
  const fi = flyAt(t);
  if (fi !== null) {
    const k = FLY[fi];
    drawTubes(dolphin(k.pose, k.x, k.y, k.rot, 'gold'), tz, { p: fi === 0 ? strike(t, T.go, 3) : hum(t, 6), fill: 1 });
  }
  FLY.forEach(k => { if (k.wet) crown(c, k.x, 0.1, t - k.t, 'white'); });
  if (t >= T.count && t < 12 || t >= T.chorus) for (let i = 0; i < 3; i++) { const t0 = t < 12 ? T.count : T.chorus, off = t >= 27 ? i : 0, n = Math.floor((t - t0) / 0.25 + 1e-6); if (((n + off) & 3) === 3) crown(c, NODES[i] + 0.62, 3.52, t - t0 - n * 0.25, 'white'); }
  spark(c, CRACK, t - T.crack, 0.32, 0.07, 22);
  if (t >= T.crack && t < T.crack + 0.9) for (const s of SHARDS) {
    const a = t - T.crack, x = CRACK[0] + s.v[0] * a * 0.5, y = CRACK[1] + s.v[1] * a * 0.6 - 4.9 * a * a, an = s.a + s.spin * a;
    drawTubes([tubeFromStrokes([[[x - Math.cos(an) * s.len, y - Math.sin(an) * s.len], [x + Math.cos(an) * s.len, y + Math.sin(an) * s.len]]], { D: 0.012, z: 0.06, ties: false, ends: false, col: GAS.white })], tz, { p: 0, fill: 1 });
  }
  cables(c);
}
const PUD = mirrorFloor(cam(1.8), WHEEL[0], WHEEL[1]), DROP0 = mirrorFloor(cam(1.7), WHEEL[0] - 0.35, WHEEL[1] - 0.3);
function uniformsFor(c, t) {
  const u = { mode: 0, K: c.K, t, F, gain: 2.5, envC: [0.1, 0.11, 0.14], bld: bldU, bldC, exposure: 1.05, lift: [0, 0, 0], vig: 0.5, bloomGain: 1, lightGain: 1.45, tubeD: 0.015, amb: [0.017, 0.019, 0.034],
    drop: [DROP0[0], DROP0[1], 1.7, 2.0], dropS: 0.07, floorAmb: [0.01, 0.012, 0.019], pud1: [9.5, 0.9, 6.5, 0.9], pud2: [0, -99, 1, 1], wet: 1, rain: rainAmt(t), calm: 0 };
  u.A = [1 / c.K, 0, 0, -1 / c.K]; u.B = [c.lx - W / 2 / c.K, c.ly + (TOP + H / 2) / c.K]; u.lx = c.lx; u.ly = c.ly; u.E = c.E;
  if (c.E < 0.7) u.wet += 0.38;
  if (t < 3) { u.pud2 = [PUD[0], PUD[1], 0.2, 0.16]; u.rain = 0.7; u.wet = 0.7; u.floorAmb = [0.04, 0.044, 0.066]; u.lightGain = 2.6; u.bloomGain = 1.8; u.exposure = 1.25; }
  if (t >= T.crack && t < T.crack + 0.12) { u.exposure = 1.3; u.bloomGain = 1.7; }
  if (t >= 25) { const f = ss(seg(t, 25, 26.6)); u.lightGain = 1.45 + 1.5 * f; u.bloomGain = 1 + 0.35 * f; u.amb = [0.017 + 0.014 * f, 0.019 + 0.015 * f, 0.034 + 0.024 * f]; u.exposure = 1.05 + 0.2 * f; u.floorAmb = [0.02, 0.023, 0.036]; }
  if (t >= T.dead && t < T.notice) { u.amb = [0.024, 0.027, 0.045]; }
  return u;
}
const NODRAW = location.search.includes('textonly');      // readcheck needs only TEXTS
function render(t) {
  if (NODRAW) return;
  t = clamp(t, 0, DUR);
  const c = cam(t), cp = cam(Math.max(0, t - 0.5 / 30));
  clearLayers(); drawStreet(c, t); drawRain(c, t);
  const u = uniformsFor(c, t); Object.assign(u, motion(c, cp)); gl.frame(C, u);
}
window.render = render;
window.TEXTS = t => {
  const c = cam(t), tf = tfStreet(c, 0.05), out = [];
  const push = (id, w) => { const a = proj(tf, w.bb[0], w.bb[3]), b = proj(tf, w.bb[2], w.bb[1]); if (b[0] > 0 && a[0] < W && b[1] > 0 && a[1] < H) out.push({ id, text: w.text, x0: a[0], y0: a[1], x1: b[0], y1: b[1] }); };
  if (t >= T.wtxt + 0.3 && t < 5) push('cp', SIGN.wheel.words[0]);
  if (t >= T.ready + 0.4 && t < 12 || t >= 16 && t < 18) { push('des', SIGN.count.words[0]); push('rdy', SIGN.count.words[1]); }
  if (t >= 26.4) { push('t1', SIGN.title.words[0]); push('t2', SIGN.title.words[1]); }
  return out;
};
window.EV = (() => {
  const ev = [], pan = (t, x) => clamp(proj(tfStreet(cam(t), 0.05), x, 0)[0] / W * 2 - 1, -1, 1), seen = new Set();
  for (const tb of ST.all) { const o = ON[tb.circ]; if (!o || seen.has(tb.circ) || /wh\.h[12]|eyeR/.test(tb.circ)) continue; seen.add(tb.circ); ev.push({ t: o[0], type: 'strike', circ: tb.circ, gas: tb.gas, pan: pan(o[0], (tb.bb[0] + tb.bb[2]) / 2) }); }
  T.node.forEach((a, i) => ev.push({ t: a, type: 'pod', i, pan: pan(a, NODES[i]) }));
  FLY.forEach((k, i) => ev.push({ t: k.t, type: k.wet ? 'splash' : 'hop', i, pan: pan(k.t, k.x) }));
  for (const k of ['crack', 'drain', 'dead', 'two', 'notice', 'look', 'go', 'hush', 'land', 'three', 'title', 'chorus']) ev.push({ t: T[k], type: k });
  return ev.sort((a, b) => a.t - b.t);
})();
render(0); window.READY = true;
