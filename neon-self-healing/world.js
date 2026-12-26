// The street, metres: x along the facade, y up from the pavement, z out from the wall.
// Left: the wheel (CONTROL PLANE). Then three node boards, the counters over NODE 2, the title on the roof.
import { tubeFromStrokes, latin, latinWidth } from './lib.js';
export const GAS = { neon: [1.0, 0.11, 0.035], argon: [0.24, 0.46, 1.0], green: [0.22, 1.0, 0.36], white: [0.92, 0.9, 1.0], pink: [1.0, 0.24, 0.62],
  purple: [0.66, 0.28, 1.0], turq: [0.12, 0.95, 0.85], gold: [1.0, 0.46, 0.045], leak: [0.72, 0.6, 1.0] };
export const CLEAR = { neon: true, argon: true };
const T = (strokes, gas, circ, opt = {}) => tubeFromStrokes(strokes, { col: GAS[gas], coat: !CLEAR[gas], circ, gas, ...opt });
const tag = (tubes, gas, circ) => { for (const t of tubes) { t.col = GAS[gas]; t.coat = !CLEAR[gas]; t.circ = circ; t.gas = gas; } return tubes; };
const arc = (cx, cy, r, a0, a1, st = 5) => { const P = []; for (let a = a0; a <= a1 + 1e-6; a += st) P.push([cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)]); return P; };
export const WHEEL = [3.5, 4.4], WR = 0.72;
export const NODES = [9.5, 13.0, 16.5], NY = 4.12;             // board centres, the height a pod leaps round
export const COUNT = { des: [12.12, 6.38], rdy: [13.88, 6.38] };
export function buildStreet(G) {
  const signs = [];
  const word = (str, cx, top, h, gas, circ, opt = {}) => { const w = latinWidth(G, str, h, opt.track); return { tubes: tag(latin(G, str, cx - w / 2, top, h, opt).tubes, gas, circ), text: str, bb: [cx - w / 2, top - h, cx + w / 2, top] }; };
  { // the wheel: rim, inner ring, eight handles in three circuits 15 degrees apart (they swap: it turns), an eye for a hub
    const [x, y] = WHEEL, tubes = [T([arc(x, y, WR, 95, 445)], 'argon', 'wh.rim', { D: 0.02, fil: 0.01 }), T([arc(x, y, WR - 0.1, 275, 625)], 'argon', 'wh.rim2', { D: 0.013, fil: 0.01 })];
    for (let c = 0; c < 3; c++) for (let k = 0; k < 8; k++) {
      const a = (90 - k * 45 - c * 15) * Math.PI / 180, q = r => [x + r * Math.cos(a), y + r * Math.sin(a)];
      tubes.push(T([[q(0.27), q(WR - 0.13)]], 'argon', 'wh.h' + c, { D: 0.014, ties: false }), T([[q(WR + 0.05), q(WR + 0.27)]], 'argon', 'wh.h' + c, { D: 0.019, ties: false }));
    }
    tubes.push(T([arc(x, y, 0.21, 0, 350)], 'white', 'wh.hub', { D: 0.015, fil: 0.01 }));
    tubes.push(T([arc(x, y, 0.07, 0, 340, 10)], 'white', 'wh.eyeC', { D: 0.016, fil: 0.005, ties: false }), T([arc(x + 0.1, y, 0.07, 0, 340, 10)], 'white', 'wh.eyeR', { D: 0.016, fil: 0.005, ties: false }));
    const w = word('CONTROL PLANE', x, 3.22, 0.16, 'white', 'wh.txt', { D: 0.012 });
    signs.push({ id: 'wheel', backer: { x0: 2.25, y0: 2.99, x1: 4.75, y1: 5.55, col: '#0a1430', trim: '#2c4068' }, tubes: [...tubes, ...w.tubes], words: [w], xf: [5.05, 3.3] });
  }
  NODES.forEach((cx, i) => {
    const wv = dy => { const P = []; for (let x = -1.2; x <= 1.2001; x += 0.05) P.push([cx + x, 3.5 + dy + 0.035 * Math.sin((x + dy * 9) * 11)]); return P; };
    const w = word('NODE ' + (i + 1), cx, 3.27, 0.17, 'white', 'n' + i + '.txt', { D: 0.012 });
    signs.push({ id: 'n' + i, backer: { x0: cx - 1.4, y0: 3.0, x1: cx + 1.4, y1: 4.95, col: ['#1a0a24', '#0a1626', '#2a0b0d'][i], trim: ['#4a2a5a', '#2c4058', '#5a2a24'][i] },
      tubes: [T([wv(0)], 'argon', 'n' + i + '.water', { D: 0.014, fil: 0.01 }), ...w.tubes], words: [w], xf: [cx + 1.62, 3.3] });
  });
  { // desired state, actual state
    const [dx, dy] = COUNT.des, [rx, ry] = COUNT.rdy, o = { D: 0.022 };
    const a = word('DESIRED', dx, 7.2, 0.2, 'white', 'ct.des', { D: 0.013 }), b = word('READY', rx, 7.2, 0.2, 'white', 'ct.rdy', { D: 0.013 });
    const d3 = word('3', dx, 6.82, 0.84, 'white', 'ct.d3', o), r3 = word('3', rx, 6.82, 0.84, 'green', 'ct.r3', o), r2 = word('2', rx, 6.82, 0.84, 'neon', 'ct.r2', o);
    signs.push({ id: 'count', backer: { x0: 11.2, y0: 5.78, x1: 14.8, y1: 7.38, col: '#101014', trim: '#4a4a52' }, tubes: [...a.tubes, ...b.tubes, ...d3.tubes, ...r2.tubes, ...r3.tubes], words: [a, b], des: d3, r3, r2, xf: [15.1, 6.1] });
  }
  { // rooftop: the title on a steel frame
    const a = word('KUBERNETES', 10.6, 9.3, 0.74, 'pink', 'ti.a', { D: 0.024 }), b = word('SELF-HEALING', 10.6, 8.32, 0.36, 'white', 'ti.b', { D: 0.017, track: 3.6 });
    a.tubes.forEach(t => { t.circ = 'ti.a' + Math.min(9, Math.floor((((t.bb[0] + t.bb[2]) / 2 - a.bb[0]) / (a.bb[2] - a.bb[0])) * 10)); });
    signs.push({ id: 'title', frame: [6.9, 7.6, 14.3, 9.5], tubes: [...a.tubes, ...b.tubes], words: [a, b] });
  }
  { // window frames, two circuits each: scenery that answers in the chorus
    const deco = [];
    [[-1.6, -0.2], [0.4, 1.6], [6.0, 7.4], [8.3, 9.7], [16.2, 17.6], [19.0, 20.4], [21.4, 22.8]].forEach(([a, b], i) => {
      const y0 = 5.55, y1 = 6.75;
      deco.push(T([[[a, y0 + 0.05], [a, y1], [b, y1], [b, y0], [a + 0.05, y0]]], i % 2 ? 'purple' : 'pink', 'deco.' + i, { fil: 0.05 }),
        T([[[a + 0.09, y0 + 0.14], [a + 0.09, y1 - 0.09], [b - 0.09, y1 - 0.09], [b - 0.09, y0 + 0.09], [a + 0.14, y0 + 0.09]]], i % 2 ? 'pink' : 'purple', 'deco.' + i + 'b', { fil: 0.04 }));
    });
    signs.push({ id: 'deco', tubes: deco });
  }
  return { signs, all: signs.flatMap(s => s.tubes) };
}
// [x0, x1, type (0 brick, 1 mosaic tile, 2 plaster), seed], tint
export const BUILDINGS = [[[-20, -2.4, 0, 2], [0.24, 0.14, 0.12]], [[-2.4, 1.95, 1, 3], [0.40, 0.45, 0.47]], [[1.95, 5.4, 0, 5], [0.23, 0.14, 0.12]], [[5.4, 7.9, 2, 4], [0.42, 0.38, 0.34]],
  [[7.9, 11.05, 1, 6], [0.42, 0.44, 0.52]], [[11.05, 14.95, 2, 9], [0.34, 0.33, 0.36]], [[14.95, 18.3, 0, 7], [0.25, 0.15, 0.13]], [[18.3, 40, 1, 8], [0.38, 0.44, 0.44]]];
export const FRONTS = [[-7.5, 0, -2.7, 2.4, 'shutter', null], [-2.0, 0.32, 0.4, 2.4, 'win', [0.16, 0.22, 0.24]], [0.6, 0, 1.6, 2.4, 'door', [0.16, 0.22, 0.24]], [2.3, 0, 4.9, 2.4, 'shutter', null],
  [5.7, 0.35, 7.6, 2.4, 'win', [0.36, 0.22, 0.1]], [8.2, 0, 9.2, 2.35, 'door', [0.2, 0.06, 0.24]], [9.4, 0.35, 10.8, 2.35, 'win', [0.14, 0.05, 0.18]], [11.4, 0.35, 13.4, 2.4, 'win', [0.05, 0.17, 0.2]], [13.6, 0, 14.6, 2.4, 'door', [0.05, 0.15, 0.18]],
  [15.3, 0, 18.0, 2.4, 'shutter', null], [18.7, 0.35, 21.4, 2.4, 'win', [0.33, 0.2, 0.09]], [21.6, 0, 22.6, 2.4, 'door', [0.33, 0.2, 0.09]]];
export const UPPER = [[-1.6, -0.2, 1], [0.4, 1.6, 0], [6.0, 7.4, 0], [8.3, 9.7, 1], [16.2, 17.6, 0], [19.0, 20.4, 1], [21.4, 22.8, 0], [-5, -3.6, 1], [24, 25.4, 1]].map(([a, b, l], i) => [a, 5.55, b, 6.75, l ? [0.3, 0.2, 0.1] : null, i]);
export const AC = [[2.05, 5.95], [5.6, 4.6], [7.75, 5.1], [15.4, 5.35], [18.6, 5.2], [10.5, 5.55]];
export const PIPES = [-2.4, 1.97, 5.42, 7.9, 11.05, 14.95, 18.32];
