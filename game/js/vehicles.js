import { direcaoCarro, rodaDianteira, curvaMota, dinamica, amolga, contacto, comprimento, caixaCarro, arrastoLateral } from './conducao.js';
import { TuningVisual,rebaixo } from './tuningVisual.js';
import { encaixe } from './wheelFit.js';
import { pintura } from './tuningCatalog.js';
import { Matriculas, chapaAoCalhas, naCor } from './matriculas.js';
import { THREE, Geo, rgb, clamp, lerp, damp, rnd, pick, TAU, wrap, hash } from './util.js';
import { U, ESPELHO, poeEspelho } from './mats.js';
import { C as CAIA } from './caia.js';
import { boia } from './agua.js';
import { rodas, capota, abana, cantos, levanta, esvazia, remenda } from './pneus.js';
import { constroi, roda as rodaDe, RODAS } from './carrocaria.js';
import { MARCAS } from './marcas.js';
import './supercarros.js';
import './utilitarios.js';
import './familiares.js';
import './desportivos.js';
import './jipes.js';
import './supercarros2.js';
import { MOTAS, pecas, vira } from './motas.js';

const NEGRO = [.03, .03, .033], DARK = rgb(0x1b1c1e), GLASS = rgb(0x141b20), CHR = rgb(0xb9bdc0), WHT = [1, 1, 1], P1 = { aP: 1 }, P0 = { aP: 0 }, PV = { aP: -1 }, PI = { aP: -.25 }; // -0,25 é o interior; aP: 1 leva a cor do carro, 0 é baço, -1 é vidro ou cromado
// O trator é um Renault 551 dos anos 80: capô cor de laranja, chassis escuro, guarda-lamas largos e teto sobre quatro pés
const CREME = rgb(0xe8e2d2), FERRO = rgb(0x2a2c2f);
function tratorGeo() {
  const g = new Geo({ aP: 1 }), T = (S, c, e, fr = 1, tr = 1) => { const P = S.map(([z, w, y0, y1, k = .07]) => [[-w, y0], [w, y0], [w, y1 - k], [w - k, y1], [k - w, y1], [-w, y1 - k]].map(([x, y]) => [x, y, z])), n = 6; for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < n; j++) { const a = P[i][j], b = P[i][(j + 1) % n], q = P[i + 1][(j + 1) % n], d = P[i + 1][j], N = [b[1] - a[1], a[0] - b[0], 0], l = Math.hypot(...N); g.quad(a, b, q, d, c, e, e, e, e, N.map(v => v / l)); } for (const [k, s, ok] of [[0, -1, tr], [P.length - 1, 1, fr]]) if (ok) { const m = [0, (S[k][2] + S[k][3]) / 2, S[k][0]]; for (let j = 0; j < n; j++) g.tri(m, P[k][j], P[k][(j + 1) % n], c, e, e, e, [0, 0, s]); } };
  T([[.12, .27, .80, 1.36], [.9, .265, .80, 1.33], [1.5, .255, .82, 1.26, .06], [1.62, .24, .84, 1.20, .05]], WHT, P1); T([[-1.05, .17, .50, .86, .04], [.2, .17, .50, .84, .04], [1.45, .15, .52, .82, .04], [1.7, .13, .56, .80, .04]], FERRO, P0);
  g.box(0, .86, 1.605, .42, .30, .045, [.03, .03, .033], P0); for (let i = 0; i < 7; i++) g.box(0, .885 + i * .036, 1.632, .40, .008, .01, [.28, .28, .29], P0); for (const s of [-1, 1]) { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, b = (i + 1) / 12 * TAU, F = (t, r, z) => [s * .135 + Math.cos(t) * r, 1.04 + Math.sin(t) * r, z]; g.tri(F(0, 0, 1.636), F(a, .06, 1.645), F(b, .06, 1.645), [.9, .92, .9], PV, PV, PV, [0, 0, 1]); g.quad(F(a, .06, 1.645), F(b, .06, 1.645), F(b, .072, 1.63), F(a, .072, 1.63), CHR, PV, PV, PV, PV, [0, 0, 1]); }
    for (let i = 0; i < 5; i++) g.box(s * .268, .92 + i * .05, 1.02, .008, .02, .52, FERRO, P0); g.box(s * .272, 1.22, .72, .006, .055, .62, [.05, .05, .052], P0);
    // guarda-lamas curvos por cima das rodas de trás
    const n = 9, Y = .76, R = .86; for (let i = 0; i < n; i++) { const A = k => { const a = .12 + k / n * 2.55; return [Math.cos(a) * R - .75, Y + Math.sin(a) * R]; }, [z0, y0] = A(i), [z1, y1] = A(i + 1), x0 = s * .42, x1 = s * .96, N = [0, (y0 + y1) / 2 - Y, (z0 + z1) / 2 + .75].map((v, _, q) => v / Math.hypot(...q)); g.quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1], WHT, P1, P1, P1, P1, N); g.quad([x0, y0, z0], [x0, y1, z1], [x0, .8, z1], [x0, .8, z0], WHT, P1, P1, P1, P1, [-s, 0, 0]); g.quad([x1, y0, z0], [x1, y1, z1], [x1, y1 - .06, z1], [x1, y0 - .06, z0], WHT, P1, P1, P1, P1, [s, 0, 0]); }
    g.box(s * .6, .60, .12, .42, .03, .5, FERRO, P0); g.box(s * .47, .62, .42, .05, 1.78, .05, FERRO, P0); g.box(s * .47, 1.3, -1.12, .05, 1.10, .05, FERRO, P0); g.box(s * .88, 1.28, -1.42, .1, .14, .04, [.55, .04, .03], P0); g.box(s * .88, 1.44, -1.42, .1, .05, .04, [.7, .3, .05], P0); g.box(s * .62, .36, 1.15, .7, .08, .1, FERRO, P0);
  }
  g.box(0, 2.38, -.35, 1.18, .05, 1.72, CREME, P0, 0, .96, .96); g.box(0, 2.43, -.35, 1.10, .035, 1.6, CREME, P0, 0, .9, .92); g.box(0, .98, -.66, .46, .09, .46, NEGRO, P0); g.box(0, 1.04, -.92, .46, .36, .08, NEGRO, P0, 0, .85); g.box(0, .84, -.66, .3, .14, .36, FERRO, P0); g.box(0, 1.30, .1, .34, .13, .1, FERRO, P0); g.box(0, 1.30, -.04, .035, .16, .035, FERRO, P0); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, F = k => { const t = a + k * TAU / 16; return [Math.cos(t) * .19, 1.47 + Math.sin(t) * .06, -.08 + Math.sin(t) * .18]; }, p = F(0), q = F(1); g.quad([p[0] * .92, p[1], p[2]], [q[0] * .92, q[1], q[2]], [q[0] * 1.06, q[1] + .015, q[2]], [p[0] * 1.06, p[1] + .015, p[2]], NEGRO, P0); }
  g.box(-.2, 1.30, .95, .075, .62, .075, FERRO, P0); g.box(-.2, 1.90, .95, .055, .22, .055, [.3, .3, .31], P0); g.box(.12, 1.34, 1.45, .035, .012, .035, CHR, PV); for (const [a, b] of [[[0, 1.17], [.045, 1.11]], [[.045, 1.11], [0, 1.05]], [[0, 1.05], [-.045, 1.11]], [[-.045, 1.11], [0, 1.17]]]) g.quad([a[0], a[1] + .1, 1.625], [b[0], b[1] + .1, 1.625], [b[0] * .6, (b[1] - 1.11) * .6 + 1.21, 1.638], [a[0] * .6, (a[1] - 1.11) * .6 + 1.21, 1.638], CHR, PV, PV, PV, PV, [0, 0, 1]); g.box(0, .5, -1.2, .5, .05, .3, FERRO, P0); for (const s of [-1, 1]) g.box(s * .3, .42, -1.45, .05, .06, .55, FERRO, P0); return g.build();
}
export const TYPES = {
  sardinha: { name: 'Renault Clio 1.2', prot: .34, acc: 6.4, max: 34, mass: 1, r: .8, half: 1.13, hp: 100, seat: [.34, .37, 0], m: MARCAS.sardinha, cols: [0xecebe6, 0xecebe6, 0xb6babc, 0x7d858a, 0x34404a, 0x6b2224, 0x3a5a78, 0x1f2124] },
  raposa: { name: 'Opel Astra Caravan', prot: .42, acc: 7, max: 39, mass: 1.15, r: .85, half: 1.36, hp: 110, seat: [.35, .38, .06], m: MARCAS.raposa, cols: [0x20262c, 0x9ba0a3, 0xeeede9, 0xeeede9, 0x24405e, 0x5a2424, 0x6b7074, 0x15171a] },
  falcao: { name: 'BMW M3', tr: 2, prot: .46, acc: 12, max: 56, mass: 1.2, r: .87, half: 1.42, hp: 110, seat: [.36, .32, .05], m: MARCAS.falcao, cols: [0xd9a512, 0x8f2620, 0x1d3f73, 0xc9ccce, 0x15171a] },
  guarda: { name: 'BMW da GNR', tr: 2, prot: .55, acc: 9.4, max: 46, mass: 1.25, r: .86, half: 1.42, hp: 140, cop: 1, seat: [.36, .36, .1], m: MARCAS.guarda, cols: [0xf4f4f2] },
  taxi: { name: 'Mercedes 250 D (táxi)', tr: 2, prot: .5, acc: 7.4, max: 40, mass: 1.25, r: .87, half: 1.5, hp: 125, taxi: 1, seat: [.36, .37, .1], m: MARCAS.taxi, cols: [0x121315] },
  ceifeira: { name: 'Opel Campo 4x4', tr: 3, prot: .6, acc: 7.8, max: 37, mass: 1.6, r: .88, half: 1.62, hp: 160, seat: [.38, .66, .45], m: MARCAS.ceifeira, cols: [0xa3231f, 0xe4e2da, 0x23456f, 0x24382c, 0x5b6166] },
  carrinha: { name: 'Renault Trafic', prot: .52, acc: 6.4, max: 36, mass: 1.7, r: .95, half: 1.5, hp: 150, van: 1, seat: [.42, .82, .66], m: MARCAS.carrinha, cols: [0xf2f0ea, 0xf2f0ea, 0xe6e4dd, 0x9aa4aa, 0x23406b] },
  trator: { name: 'Trator Renault 551', prot: .35, acc: 4.2, max: 14, mass: 2.6, r: .95, half: 1.0, hp: 260, trator: 1, seat: [0, .95, -.55], w: 1.0, sec: [[-1.1, .5, 1, 1.1], [1.62, .5, 1.1, 1.2]], cab: [], wh: [[0, 1.15, .42], [0, -.75, .76]], ly: 1.05, custom: tratorGeo, cols: [0xe0601c, 0xd4551a, 0xe0601c] },
  // tr: tração à frente (sem nada), atrás (2) ou às quatro (3). prot: quanto protege quem vai dentro num choque, de 0 (nada) a 1
  // motas: o desenho e as medidas estão em motas.js. Os nomes zorra e zorra125 são os das duas primeiras, que havia antes, por causa das gravações
  zorra: { name: 'Famel XF-17', prot: 0, acc: 7.5, max: 28, mass: .4, r: .42, half: .55, hp: 60, seat: [0, .845, -.29], w: .3, mota: MOTAS.famel, cols: [0xa31d1c, 0x1f4a8a, 0xd8a01c, 0x1f4a36, 0x15171a, 0xd9d4c6] },
  serie3: { name: 'BMW 320d', tr: 2, prot: .5, acc: 9, max: 46, mass: 1.25, r: .86, half: 1.42, hp: 120, seat: [.36, .36, .1], m: MARCAS.serie3, cols: [0x1b2a44, 0x9a9fa3, 0x15171a, 0xe8e8e4, 0x5c1f24] },
  bm118: { name: 'BMW 118d', tr: 2, prot: .6, acc: 19, max: 90, mass: 1.25, r: .86, half: 1.32, hp: 130, seat: [.36, .36, .0], m: MARCAS.bm118, cols: [0x64676a] },
  panda: { name: 'Fiat Panda Multijet', prot: .5, acc: 18, max: 86, mass: 1, r: .78, half: 1.05, hp: 120, seat: [.33, .48, -.06], m: MARCAS.panda, cols: [0x121315] },
  a4: { name: 'Audi A4 TDI', prot: .55, acc: 9.2, max: 47, mass: 1.3, r: .87, half: 1.46, hp: 125, seat: [.37, .36, .1], m: MARCAS.a4, cols: [0x15171a, 0x8c9196, 0x24344e, 0xe6e6e2, 0x4a4f54] },
  classea: { name: 'Mercedes Classe A', prot: .55, acc: 9.4, max: 47, mass: 1.2, r: .87, half: 1.32, hp: 120, seat: [.37, .38, .0], m: MARCAS.classea, cols: [0xe9e9e6, 0x15171a, 0x8c1d22, 0x8c9196, 0x23406b] },
  corsa: { name: 'Opel Corsa', prot: .4, acc: 7, max: 38, mass: 1, r: .85, half: 1.2, hp: 105, seat: [.36, .42, -.06], m: MARCAS.corsa, cols: [0xa31d22, 0xecebe6, 0x9ba0a3, 0x2a4a72, 0x1c1e20] },
  grilo: { name: 'Renault 4L', prot: .16, acc: 5, max: 27, mass: .75, r: .74, half: 1.12, hp: 75, seat: [.31, .46, .1], m: MARCAS.grilo, cols: [0xb8d2c4, 0xe8dcc0, 0xa9333a, 0x5f86a8, 0xd08a2a, 0xe9e7e0] },
  lebre: { name: 'Audi S3', tr: 3, prot: .46, acc: 11, max: 52, mass: 1.15, r: .86, half: 1.3, hp: 110, seat: [.36, .34, .05], m: MARCAS.lebre, cols: [0xe9e9e6, 0x15171a, 0xa31d22, 0x5f666c, 0xd8a818] },
  cegonha: { name: 'Renault Scénic', prot: .55, acc: 6.8, max: 38, mass: 1.4, r: .9, half: 1.3, hp: 130, seat: [.38, .52, .12], m: MARCAS.cegonha, cols: [0x6d7f8c, 0x8c9196, 0x2c3f55, 0x5b2730, 0xdedcd4] },
  lobo: { name: 'Mercedes Classe E', tr: 2, prot: .66, acc: 10, max: 52, mass: 1.5, r: .92, half: 1.56, hp: 145, seat: [.38, .38, .1], m: MARCAS.lobo, cols: [0x14161a, 0x2b3036, 0x9a9fa3, 0x1c2a40, 0xc9ccce] },
  javali: { name: 'BMW X5', tr: 3, prot: .82, acc: 8.4, max: 47, mass: 2, r: .92, half: 1.46, hp: 210, seat: [.4, .62, .1], m: MARCAS.javali, cols: [0x1b1d1f, 0x9a9fa3, 0x23324a, 0x5a5f63, 0xe4e4e0] },
  aguia: { name: 'Audi R8', tr: 3, prot: .5, acc: 15, max: 68, mass: 1.25, r: .92, half: 1.36, hp: 120, seat: [.38, .16, .1], m: MARCAS.aguia, cols: [0xc9ccce, 0x111214, 0xa31d22, 0x1f5fa8, 0xe8e8e6] },
  gtr: { name: 'Nissan GT-R', tr: 3, prot: .55, acc: 15.4, max: 70, mass: 1.35, r: .93, half: 1.44, hp: 130, seat: [.37, .28, .02], m: MARCAS.gtr, cols: [0x8f9498, 0xe8e8e6, 0x141517, 0xa31418, 0x2a4c8c] },
  urus: { name: 'Lamborghini Urus', tr: 3, prot: .8, acc: 14.6, max: 70, mass: 2, r: .98, half: 1.62, hp: 210, seat: [.40, .54, .06], m: MARCAS.urus, cols: [0xf0b400, 0x141517, 0xe9e9e6, 0x5c6166, 0x7fb81e] },
  mclaren: { name: 'McLaren 720S', tr: 2, prot: .5, acc: 16.6, max: 77, mass: 1.2, r: .93, half: 1.4, hp: 115, seat: [.38, .13, .06], m: MARCAS.mclaren, cols: [0xe8600a, 0x1c5fa8, 0xe9e9e6, 0x141517, 0x6c7378] },
  f40: { name: 'Ferrari F40', tr: 2, prot: .4, acc: 16, max: 75, mass: 1.05, r: .95, half: 1.34, hp: 110, seat: [.38, .05, .06], m: MARCAS.f40, cols: [0xc4100e] },
  porsche: { name: 'Porsche 911 Carrera S', tr: 2, prot: .5, acc: 15.6, max: 72, mass: 1.25, r: .9, half: 1.36, hp: 120, seat: [.37, .22, .06], m: MARCAS.porsche, cols: [0xd9dadb, 0x111214, 0xf2c51d, 0xb01c20, 0x3a5a7a, 0x5c6166] },
  ferrari: { name: 'Ferrari 488 GTB', tr: 2, prot: .5, acc: 16.4, max: 76, mass: 1.25, r: .94, half: 1.4, hp: 120, seat: [.38, .15, .06], m: MARCAS.ferrari, cols: [0xc20d12, 0xf0c000, 0x111214, 0xe8e8e6, 0x1d3f7a] },
  lambo: { name: 'Lamborghini Aventador', tr: 3, prot: .5, acc: 16.8, max: 78, mass: 1.3, r: .97, half: 1.46, hp: 120, seat: [.40, .07, .02], m: MARCAS.lambo, cols: [0xf0b400, 0xe06a12, 0x7fb81e, 0xe9e9e6, 0x141517, 0x6a1f8a] },
  bugatti: { name: 'Bugatti Chiron', tr: 3, prot: .55, acc: 17.4, max: 82, mass: 1.45, r: .97, half: 1.4, hp: 130, seat: [.39, .14, .06], m: MARCAS.bugatti, cols: [0x1f6fc4, 0xc9ccce, 0xb01c20, 0xe9e9e6, 0x2a2d31, 0xd8822a] },
  p206: { name: 'Peugeot 206', prot: .36, acc: 6.8, max: 37, mass: 1, r: .81, half: 1.16, hp: 100, seat: [.34, .37, .0], m: MARCAS.p206, cols: [0x9ba0a3, 0x23406b, 0xecebe6, 0xa31d22, 0x15171a, 0x3c5c54] },
  punto: { name: 'Fiat Punto', prot: .36, acc: 6.4, max: 35, mass: 1, r: .81, half: 1.16, hp: 100, seat: [.35, .42, .0], m: MARCAS.punto, cols: [0xb4b8bb, 0xecebe6, 0x9c1f22, 0x2a4a72, 0x1c1e20, 0xc9a227] },
  golf4: { name: 'Volkswagen Golf 4', prot: .46, acc: 8.2, max: 43, mass: 1.1, r: .85, half: 1.25, hp: 115, seat: [.36, .37, .0], m: MARCAS.golf4, cols: [0x9ba0a3, 0x15171a, 0x24344e, 0xa31d22, 0xecebe6, 0x2f4a3a] },
  saxo: { name: 'Citroën Saxo VTS', prot: .3, acc: 8.6, max: 42, mass: .92, r: .79, half: 1.13, hp: 95, seat: [.33, .30, .02], m: MARCAS.saxo, cols: [0xb01c20, 0xecebe6, 0x9ba0a3, 0x1c4a8c, 0x15171a, 0xe0b31c] },
  ibiza: { name: 'Seat Ibiza', prot: .42, acc: 7.8, max: 41, mass: 1.05, r: .83, half: 1.2, hp: 105, seat: [.35, .38, .0], m: MARCAS.ibiza, cols: [0xb01c20, 0x9ba0a3, 0x15171a, 0x23406b, 0xecebe6, 0xd8a01c] },
  fiesta: { name: 'Ford Fiesta', prot: .4, acc: 6.7, max: 36, mass: 1.03, r: .82, half: 1.18, hp: 105, seat: [.35, .41, .0], m: MARCAS.fiesta, cols: [0x23406b, 0x9ba0a3, 0xecebe6, 0x8c1d22, 0x1c1e20, 0x5a7f9c] },
  c2cv: { name: 'Citroën 2CV', prot: .14, acc: 4.5, max: 25, mass: .7, r: .74, half: 1.14, hp: 70, seat: [.29, .49, .02], m: MARCAS.c2cv, cols: [0xa9333a, 0xe8dcc0, 0x5f86a8, 0x6f8a5a, 0xd8b23a, 0x8a8f94] },
  uno: { name: 'Fiat Uno', prot: .2, acc: 6, max: 32, mass: .85, r: .76, half: 1.1, hp: 85, seat: [.32, .38, .0], m: MARCAS.uno, cols: [0xecebe6, 0xa9201f, 0x6c8ca3, 0x9ba0a3, 0x2c3f55, 0xb8a888] },
  classec: { name: 'Mercedes Classe C', tr: 2, prot: .58, acc: 9.6, max: 48, mass: 1.35, r: .88, half: 1.46, hp: 130, seat: [.37, .37, .1], m: MARCAS.classec, cols: [0x9a9fa3, 0x15171a, 0xe9e9e6, 0x2b3a55, 0x5a5f63, 0x4a2a24] },
  passat: { name: 'Volkswagen Passat', prot: .55, acc: 8.8, max: 46, mass: 1.35, r: .9, half: 1.52, hp: 130, seat: [.38, .38, .1], m: MARCAS.passat, cols: [0x15171a, 0x9ba0a3, 0x2c3f55, 0xe6e6e2, 0x5b4f45] },
  serie5: { name: 'BMW Série 5', tr: 2, prot: .62, acc: 10.2, max: 52, mass: 1.5, r: .92, half: 1.56, hp: 140, seat: [.39, .37, .1], m: MARCAS.serie5, cols: [0x15171a, 0x8c9196, 0xe9e9e6, 0x22314d, 0x5e5348] },
  a6: { name: 'Audi A6', tr: 3, prot: .62, acc: 10.7, max: 54, mass: 1.5, r: .93, half: 1.56, hp: 140, seat: [.39, .36, .1], m: MARCAS.a6, cols: [0x8f9498, 0x15171a, 0xe9e9e6, 0x23324e, 0x4b4f52] },
  golf7: { name: 'Volkswagen Golf 7 GTI', prot: .5, acc: 12.2, max: 56, mass: 1.2, r: .88, half: 1.27, hp: 120, seat: [.37, .37, .0], m: MARCAS.golf7, cols: [0xe9e9e6, 0xb01c20, 0x15171a, 0x8f9498] },
  focus: { name: 'Ford Focus ST', prot: .5, acc: 11.8, max: 55, mass: 1.25, r: .89, half: 1.3, hp: 125, seat: [.37, .41, -.04], m: MARCAS.focus, cols: [0xe07a12, 0x1c5fa8, 0xe9e9e6, 0xb01c20, 0x3a3f44] },
  octavia: { name: 'Škoda Octavia RS', prot: .55, acc: 11.8, max: 55.5, mass: 1.3, r: .9, half: 1.47, hp: 130, seat: [.38, .37, .06], m: MARCAS.octavia, cols: [0x2f9a3f, 0xe9e9e6, 0x1c5fa8, 0x15171a, 0xb01c20] },
  z350: { name: 'Nissan 350Z', tr: 1, prot: .44, acc: 12.8, max: 59, mass: 1.25, r: .91, half: 1.44, hp: 110, seat: [.36, .26, .02], m: MARCAS.z350, cols: [0xb9bdc1, 0x15171a, 0xa8551e, 0x26406e, 0x7c1a1c] },
  impreza: { name: 'Subaru Impreza WRX STI', tr: 1, prot: .52, acc: 13.4, max: 59, mass: 1.2, r: .87, half: 1.42, hp: 120, seat: [.36, .36, .06], m: MARCAS.impreza, cols: [0x1c3f94, 0x1c3f94, 0xe9e9e6, 0x15171a, 0xb9bdc1] },
  evo: { name: 'Mitsubishi Lancer Evo IX', tr: 1, prot: .52, acc: 13.8, max: 60, mass: 1.2, r: .885, half: 1.45, hp: 120, seat: [.36, .38, .06], m: MARCAS.evo, cols: [0xa31a1e, 0xe9e9e6, 0xb9bdc1, 0x2f3338, 0x20489a] },
  rx7: { name: 'Mazda RX-7', tr: 2, prot: .42, acc: 13.4, max: 61, mass: 1.05, r: .88, half: 1.4, hp: 105, seat: [.35, .18, .02], m: MARCAS.rx7, cols: [0xa01a1c, 0xd9ac18, 0xe9e9e6, 0x15171a, 0x24498c] },
  mustang: { name: 'Ford Mustang GT', tr: 2, prot: .5, acc: 13.4, max: 62, mass: 1.45, r: .96, half: 1.56, hp: 130, seat: [.38, .32, 0], m: MARCAS.mustang, cols: [0xa2181c, 0x15171a, 0x1d3f8a, 0xe9e9e6, 0xd98a14, 0x5a5f63] },
  skyline: { name: 'Nissan Skyline GT-R R34', tr: 1, prot: .5, acc: 14.4, max: 64, mass: 1.35, r: .895, half: 1.48, hp: 120, seat: [.36, .30, .02], m: MARCAS.skyline, cols: [0x1d4fa3, 0x1d4fa3, 0xb9bdc1, 0xe9e9e6, 0x3d2a5c, 0x15171a] },
  m4: { name: 'BMW M4', tr: 2, prot: .54, acc: 14.6, max: 66, mass: 1.35, r: .935, half: 1.52, hp: 130, seat: [.38, .32, .04], m: MARCAS.m4, cols: [0xb98a1a, 0x27518f, 0xe9e9e6, 0x2f3338, 0x15171a, 0xa31a1e] },
  supra: { name: 'Toyota Supra', tr: 2, prot: .48, acc: 14.2, max: 65, mass: 1.3, r: .905, half: 1.46, hp: 120, seat: [.36, .22, 0], m: MARCAS.supra, cols: [0xd9661a, 0xe9e9e6, 0x15171a, 0x9e181c, 0xb9bdc1] },
  wrangler: { name: 'Jeep Wrangler', tr: 3, prot: .7, acc: 8, max: 43, mass: 1.7, r: .92, half: 1.36, hp: 190, seat: [.34, .72, -.12], m: MARCAS.wrangler, cols: [0x4b5a36, 0x9e1c1e, 0x15171a, 0xe9e9e6, 0xd9861a, 0x5a5f63] },
  landcruiser: { name: 'Toyota Land Cruiser', tr: 3, prot: .8, acc: 7.8, max: 45, mass: 2.1, r: .93, half: 1.5, hp: 220, seat: [.40, .80, .1], m: MARCAS.landcruiser, cols: [0xe9e9e6, 0xc9ccce, 0x15171a, 0x8a8266, 0x5a5f63, 0x2b3a55] },
  x6: { name: 'BMW X6', tr: 3, prot: .8, acc: 10.6, max: 54, mass: 2.05, r: .97, half: 1.55, hp: 210, seat: [.40, .60, .04], m: MARCAS.x6, cols: [0x15171a, 0xe9e9e6, 0x5a5f63, 0x5c1a20, 0x2b3a55] },
  range: { name: 'Range Rover Sport', tr: 3, prot: .82, acc: 10.4, max: 53, mass: 2.15, r: .97, half: 1.54, hp: 215, seat: [.40, .69, .08], m: MARCAS.range, cols: [0xe9e9e6, 0x15171a, 0x5a5f63, 0x7a1c1f, 0x24344e] },
  cayenne: { name: 'Porsche Cayenne', tr: 3, prot: .8, acc: 11.4, max: 57, mass: 2.05, r: .96, half: 1.54, hp: 210, seat: [.40, .62, .04], m: MARCAS.cayenne, cols: [0x15171a, 0xe9e9e6, 0x7d8388, 0x4a2a24, 0x24344e] },
  g63: { name: 'Mercedes-AMG G63', tr: 3, prot: .86, acc: 12.6, max: 54, mass: 2.4, r: .98, half: 1.55, hp: 230, seat: [.42, .88, .28], m: MARCAS.g63, cols: [0x15171a, 0xe9e9e6, 0x4a4f54, 0x3f4a35, 0x7a1c1f] },
  f458: { name: 'Ferrari 458 Italia', tr: 2, prot: .48, acc: 15.9, max: 73, mass: 1.25, r: .935, half: 1.4, hp: 115, seat: [.38, .15, .06], m: MARCAS.f458, cols: [0xc20d12, 0xf0c000, 0xe8e8e6, 0x111214, 0x5a5f63] },
  huracan: { name: 'Lamborghini Huracán', tr: 3, prot: .48, acc: 16, max: 74, mass: 1.25, r: .93, half: 1.38, hp: 115, seat: [.38, .10, .02], m: MARCAS.huracan, cols: [0x7fb81e, 0xe06a12, 0xf0b400, 0xe9e9e6, 0x1f6fc4, 0x141517] },
  sf90: { name: 'Ferrari SF90 Stradale', tr: 3, prot: .52, acc: 17, max: 79, mass: 1.4, r: .95, half: 1.45, hp: 125, seat: [.38, .12, .04], m: MARCAS.sf90, cols: [0xc20d12, 0x5a5f63, 0xe8e8e6, 0xf0c000, 0x111214] },
  veyron: { name: 'Bugatti Veyron', tr: 3, prot: .55, acc: 17.1, max: 80, mass: 1.5, r: .96, half: 1.38, hp: 130, seat: [.38, .13, .06], m: MARCAS.veyron, cols: [0xa3141a, 0x1f4fa8, 0xc9ccce, 0xe0761a, 0xe9e9e6] },
  zorra125: { name: 'Yamaha DT 125 R', prot: 0, acc: 11, max: 41, mass: .45, r: .42, half: .62, hp: 75, seat: [0, .965, -.27], w: .3, mota: MOTAS.dt125, cols: [0xeeeeea, 0x15171a, 0x1c3f9c] },
  vespa: { name: 'Vespa PX 125', prot: 0, acc: 7.2, max: 31, mass: .45, r: .42, half: .55, hp: 70, seat: [0, .87, -.30], w: .3, mota: MOTAS.vespa, cols: [0xdfe3dc, 0x9ec4b8, 0xa31d1c, 0x24457a, 0xe8d9a8, 0x15171a] },
  pcx: { name: 'Honda PCX 125', prot: 0, acc: 8.4, max: 36, mass: .5, r: .44, half: .58, hp: 75, seat: [0, .85, -.24], w: .3, mota: MOTAS.pcx, cols: [0xeeeeea, 0x15171a, 0x8f959a, 0x8c1a1e, 0x23406b] },
  mt07: { name: 'Yamaha MT-07', prot: 0, acc: 15, max: 64, mass: .6, r: .45, half: .62, hp: 85, seat: [0, .90, -.27], w: .3, mota: MOTAS.mt07, cols: [0x23262a, 0x1f4fa8, 0x9aa0a4, 0xb01c20] },
  gs1250: { name: 'BMW R 1250 GS', prot: .04, acc: 14.2, max: 66, mass: .75, r: .5, half: .7, hp: 100, seat: [0, .965, -.28], w: .34, mota: MOTAS.gs1250, cols: [0xeeeeea, 0x1d3f7a, 0x23262a, 0x8c8f92] },
  r1: { name: 'Yamaha YZF-R1', prot: 0, acc: 17, max: 77, mass: .6, r: .45, half: .62, hp: 85, seat: [0, .925, -.31], w: .3, mota: MOTAS.r1, cols: [0x1637a0, 0x1637a0, 0x15171a, 0x8f959a] },
  panigale: { name: 'Ducati Panigale V4', prot: 0, acc: 17.4, max: 79, mass: .6, r: .45, half: .64, hp: 85, seat: [0, .925, -.31], w: .3, mota: MOTAS.panigale, cols: [0xc20d12, 0x15171a, 0xe8e8e6] },
  trotinete: { name: 'Trotinete elétrica', prot: 0, acc: 3.4, max: 9.5, mass: .2, r: .34, half: .46, hp: 40, seat: [0, .19, -.10], w: .2, mota: MOTAS.trotinete, cols: [0x2fbf71] },
  master: { name: 'Renault Master', prot: .55, acc: 5.8, max: 35, mass: 1.9, r: .99, half: 1.52, hp: 160, van: 1, seat: [.44, .90, .72], m: MARCAS.master, cols: [0xf2f0ea, 0xeeede6] },
};
// Acrescentar no fim preserva os índices de rede dos modelos antigos.
TYPES.nismo = {...TYPES.z350, name:'Nissan 350Z Nismo', m:MARCAS.nismo, acc:13.6, max:62, cols:[0xe8e8e4,0x911717,0x282828]};
TYPES.m4gts = {...TYPES.m4, name:'BMW M4 GTS', m:MARCAS.m4gts, acc:16.2, max:72, mass:1.29, cols:[0x57595b,0x141619,0xf2f1e9]};
for (const k in TYPES) { const t = TYPES[k], m = t.mota; if (m) Object.assign(t, { bike: 1, pe: m.pe, wh: m.z.map((z, i) => [0, z, m.r[i]]), luz: { f: m.luz[0], t: m.luz[1] } }); }
// São muitos modelos: cada um só se faz quando é preciso pela primeira vez. As medidas (t.w, t.cab, t.porta...) saem do desenho dele, por isso lê-las já o desenha; a malha fica para quando o carro aparece
const MEDIDAS = ['vid', 'pan', 'painel', 'luz', 'ly', 'ch', 'mz', 'dl', 'cab', 'w', 'wh', 'sec', 'porta', 'dz', 'dy'];
const tardio = (o, k, f) => Object.defineProperty(o, k, { configurable: true, enumerable: false, get: () => o[k] = f(), set: v => { Object.defineProperty(o, k, { value: v, writable: true, enumerable: true, configurable: true }); } });
for (const k in TYPES) { const t = TYPES[k]; if (!t.m) continue; let c;
  const mede = () => { if (c) return; for (const f of MEDIDAS) delete t[f]; c = constroi(t, t.m); t.porta = medePorta(t); t.dz = Math.min(t.porta.zf + .02, t.seat[2] + .95, t.cab[0][1] - .2); t.dy = Math.min(t.porta.ym - .04, t.painel(t.dz + .28) - .07); };
  for (const f of MEDIDAS) Object.defineProperty(t, f, { configurable: true, enumerable: false, get: () => { mede(); return t[f]; } });
  tardio(t, 'geo', () => { mede(); c.solto(g => interior(t, g), 1); const G = c.fecha(); c = 1; return G; }); tardio(t, 'longe', () => { mede(); return constroi(t, t.m, 0).fecha(); }); }
// so: 1 só a jante, para quem já perdeu a borracha
const wheelGeo2 = so => { // pneu com piso e ombro redondo, jante de raios com fundo, disco de travão e porcas
  const g = new Geo(), n = 36, P = (r, a, x) => [x, Math.sin(a) * r, Math.cos(a) * r], e = {}, B = .032, R = [[.93, .56], [.975, .50], [1, .40], [1, .0], [1, -.40], [.975, -.50], [.93, -.56]], qd = (a, b, c, d, k, N) => g.quad(a, b, c, d, k, e, e, e, e, N), J = [.60, .61, .63], J2 = [.40, .41, .43];
  for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, c = (a + b) / 2, S = Math.sin(c), C = Math.cos(c); if (so) { qd(P(.70, a, -.59), P(.70, b, -.59), P(.70, b, .59), P(.70, a, .59), i % 3 ? J2 : [.26, .26, .27], [0, S, C]); } else for (let j = 0; j < R.length - 1; j++) { const [r0, x0] = R[j], [r1, x1] = R[j + 1], m = (x0 + x1) / 2, t = j > 1 && j < 4 ? (i % 2 ? .050 : .026) : B; qd(P(r0, a, x0), P(r0, b, x0), P(r1, b, x1), P(r1, a, x1), [t, t, t * 1.04], [Math.abs(m) > .42 ? Math.sign(m) * .6 : 0, S * .8, C * .8]); }
    for (const s of [-1, 1]) { const N = [s, 0, 0], F = (r, q, x) => P(r, q, s * x); if (!so) { qd(F(.93, a, .56), F(.93, b, .56), F(.80, b, .60), F(.80, a, .60), [.040, .040, .042], N); qd(F(.80, a, .60), F(.80, b, .60), F(.69, b, .565), F(.69, a, .565), [.028, .028, .03], N); } qd(F(.70, a, .59), F(.70, b, .59), F(.655, b, .575), F(.655, a, .575), J, [s * .8, S * .4, C * .4]); qd(F(.655, a, .575), F(.655, b, .575), F(.63, b, .22), F(.63, a, .22), J2, [s * .2, -S, -C]); qd(F(.63, a, .22), F(.63, b, .22), F(.50, b, .22), F(.50, a, .22), [.03, .03, .03], N); qd(F(.50, a, .25), F(.50, b, .25), F(.2, b, .25), F(.2, a, .25), [.30, .30, .31], N); } }
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; for (const s of [-1, 1]) { const F = (r, q, x) => P(r, q, s * x), N = [s, 0, 0]; qd(F(.15, a - .30, .50), F(.15, a + .30, .50), F(.66, a + .062, .56), F(.66, a - .062, .56), J, N); for (const k of [-1, 1]) qd(F(.15, a + k * .30, .50), F(.15, a + k * .30, .34), F(.66, a + k * .062, .40), F(.66, a + k * .062, .56), J2, [0, Math.cos(a) * k, -Math.sin(a) * k]); } }
  for (let i = 0; i < 14; i++) for (const s of [-1, 1]) { const a = i / 14 * TAU, b = (i + 1) / 14 * TAU; g.tri([s * .57, 0, 0], P(.10, a, s * .565), P(.10, b, s * .565), [.5, .51, .53], e, e, e, [s, 0, 0]); qd(P(.10, a, s * .565), P(.10, b, s * .565), P(.17, b, s * .50), P(.17, a, s * .50), J, [s * .7, Math.sin(a) * .6, Math.cos(a) * .6]); } for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const a = (i + .5) / 5 * TAU; g.box(s * .52, Math.sin(a) * .135 - .016, Math.cos(a) * .135, .06, .032, .032, [.22, .22, .23]); }
  return g.build(); };
// roda de trator: gomos altos em espinha e a jante creme
const rodaTrator = () => {
  const g = new Geo(), n = 28, D = [.042, .042, .045], D2 = [.03, .03, .032], C = rgb(0xd9d2c0), C2 = rgb(0xb3ac9a), e = {}, P = (r, a, x) => [x, Math.sin(a) * r, Math.cos(a) * r]; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, m = (a + b) / 2, N = [0, Math.sin(m), Math.cos(m)]; g.quad(P(.93, a, -.46), P(.93, b, -.46), P(.93, b, .46), P(.93, a, .46), D2, e, e, e, e, N);
    for (const s of [-1, 1]) { const S = [s, 0, 0]; g.quad(P(.93, a, s * .46), P(.93, b, s * .46), P(.60, b, s * .5), P(.60, a, s * .5), D, e, e, e, e, S); g.quad(P(.60, a, s * .5), P(.60, b, s * .5), P(.52, b, s * .34), P(.52, a, s * .34), C, e, e, e, e, S); g.quad(P(.52, a, s * .34), P(.52, b, s * .34), P(.16, b, s * .12), P(.16, a, s * .12), i % 7 < 1 ? C2 : C, e, e, e, e, S); g.tri([s * .2, 0, 0], P(.16, a, s * .2), P(.16, b, s * .2), C2, e, e, e, S); g.quad(P(.16, a, s * .2), P(.16, b, s * .2), P(.16, b, s * .12), P(.16, a, s * .12), C2, e, e, e, e, N); } }
  for (let i = 0; i < 18; i++) for (const s of [-1, 1]) { const a = (i + (s > 0 ? .5 : 0)) / 18 * TAU, t = .09, k = .26, Q = r => [P(r, a - t, s * .03), P(r, a + t, s * .03), P(r, a + t + k, s * .47), P(r, a - t + k, s * .47)], A = Q(.92), B = Q(1), m = a + k / 2; g.quad(...B, D, e, e, e, e, [0, Math.sin(m), Math.cos(m)]); for (let j = 0; j < 4; j++) { const q = (j + 1) % 4; g.quad(A[j], A[q], B[q], B[j], D2, e, e, e, e, j === 2 ? [s, 0, 0] : [0, (j - 1.5) * Math.cos(m), -(j - 1.5) * Math.sin(m)].map((v, _, w) => v / Math.hypot(...w))); } } return g.build(); };

// ---------- porta que abre: o carro que a tem aberta é desenhado à parte, com um buraco no lugar dela e um interior
const PRETO = [.05, .05, .053], BANCO = rgb(0x5a5148), TAB = rgb(0x2b2c2e);
const face = (g, P, c, e, dir) => { const [a, b, , d] = P, u = b.map((v, i) => v - a[i]), v = d.map((q, i) => q - a[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const Q = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? [P[3], P[2], P[1], P[0]] : P; g.quad(...Q, c, e); };
function medePorta(t) { const c = t.cab[0], z0 = (t.mz ?? .55) + .02, hw = t.w / 2; return { zf: z0, zr: z0 - t.dl, yb: t.sec[1][1] + .05, ym: c[4] - .03, yt: c[5] - .07, zm: Math.min(z0, c[1] - .07), zt: Math.min(z0, c[3] - .04), X: hw, xt: y => lerp(hw * (c[6] ?? .92), hw * (c[7] ?? .76), clamp((y - c[4]) / (c[5] - c[4]), 0, 1)) }; }
function portaGeo(p, s) { // forro da porta, com origem na dobradiça, à frente. A chapa é a do próprio carro, recortada no desenho
  const g = new Geo({ aP: 1 }), X = p.X, l = p.zf - p.zr, h = p.ym - p.yb; g.box(s * (X - .075 - X), p.yb + .01, -l / 2, .07, h - .015, l - .03, TAB, P0, 0, .8, 1); g.box(s * -.115, p.yb + h * .58, -l * .52, .05, .05, l * .42, PRETO, P0); g.box(s * -.12, p.ym - .12, -l * .28, .02, .03, .12, [.5, .5, .52], PV); g.box(s * -.11, p.yb + .06, -l * .62, .04, h * .28, l * .5, PRETO, P0); return g.build();
}
// ---------- mala: a tampa é o próprio pedaço da carroçaria, recortado no desenho e rodado à parte. Capô de trás nas berlinas, porta que sobe com o vidro nos outros, taipal nas pick-ups
// zona: caixa inclinada [meia largura em baixo, em cima, y0, y1, z em baixo, z em cima, onde começa a inclinar, 1 se a asa vai com a tampa]; eixo e pega: [y, z]
export function medeMala(t) {
  if (t.mala !== undefined) return t.mala; if (!t.m) return t.mala = null; const c = t.cab[0], hw = t.w / 2, zb = t.sec[0][0], facil = a => a * a * (3 - 2 * a);
  {   // a tampa vai pelas linhas do desenho de cada modelo (tampa: [meia largura, altura do fundo])
    const m = t.m, zd = d => m.L / 2 - d, g = m.cab, cd = t.sec[1][1] + .14; t.chMala = m.tampa && m.chapa[1] - .04 > m.tampa[1];
    if (m.caixa) { const [d0, d1, yf] = m.caixa; return t.mala = { tipo: 'taipal', zona: [hw * .9, hw * .9, yf - .16, yf + .62, zb + .085, zb + .085, 9, 0], eixo: [yf - .15, zb], pega: [yf + .3, zb], ang: -1.62, curva: facil, chao: yf + .01, fundo: [zd(d1), zd(d0)], x: hw * .72 }; }
    const [ta, y0] = m.tampa, z = c[0], hd = t.painel(z - g.tb - .05, .1);
    if (z - zb > .42) return t.mala = { tipo: 'capo', zona: [ta, ta, y0, hd + .16, z - g.tb - .02, z - g.tb - .02, 9, 0], eixo: [hd, z - g.tb], pega: [y0 + .12, zb], ang: 1.18, curva: facil, chao: cd, fundo: [zb + .12, z + .2], x: Math.min(ta, hw * .62), topo: hd };
    return t.mala = { tipo: 'porta', zona: [ta, hw * g.xt.at(-1) - .035, y0, c[5] - .05, zb + .30, c[2] + .06, c[4], 0], eixo: [c[5] - .04, c[2]], pega: [y0 + .1, zb], ang: t.van ? 1.7 : 1.5, curva: facil, chao: cd, fundo: [zb + .12, t.van ? t.seat[2] - .66 : Math.max(z + .5, t.seat[2] - 1.2)], x: hw * .72, topo: t.van ? c[5] - .15 : c[4] };
  }
}
// o interior: alcatifa, paredes e a borracha à volta
function malaGeo(t) {
  const g = new Geo({ aP: 1 }), m = medeMala(t), [z0, z1] = m.fundo, y = m.chao, X = m.x, h = m.topo - y - .02, C = [.105, .1, .095], D = [.06, .06, .062], zm = (z0 + z1) / 2, l = z1 - z0; g.box(0, y - .03, zm, X * 2, .03, l, C, P0); for (const s of [-1, 1]) g.box(s * X, y, zm, .03, h, l, D, P0); g.box(0, y, z1, X * 2, h, .03, D, P0); const [xa, , y0, , zc] = m.zona; g.box(0, y0 - .02, z0 - .03, xa * 2, .03, .1, DARK, P0); for (const s of [-1, 1]) g.box(s * xa, y0, (z0 + zc) / 2, .025, Math.max(.05, Math.min(m.topo, m.zona[3]) - y0 - .04), Math.max(.06, zc - z0), DARK, P0); g.box(0, y, z0, X * 2, Math.max(.05, y0 - y), .03, D, P0); return g.build();
}
function interior(t, g) {
  const [x, y, z] = t.seat, p = t.porta, [c0, c1, , , yb, , xb] = t.cab[0], L = t.m.larg || 1, W = t.w * xb * .97 * L, dz = t.dz, dy = t.dy, P2 = t.m.bancos || BANCO; for (const s of [-1, 1]) { g.box(s * x, Math.max(y - .2, .24), z + .1, .46, .13, .5, P2, PI); for (let i = 0; i < 3; i++) g.box(s * x, Math.max(y - .08, .3) + i * .2, z - .2 - i * .045, .45, .205, .13, P2, PI, 0, i === 2 ? .85 : 1, 1); g.box(s * x, y + .53, z - .35, .25, .14, .09, P2, PI, 0, .85, .8); }
  g.box(0, dy - .24, dz + .1, W, .27, .3, TAB, PI); g.box(0, Math.max(.24, t.sec[1][1] + .03), z + .1, t.w * .84 * L, .03, 2, PRETO, PI); g.box(0, Math.max(y - .15, .24), z + .35, .14, .2, .75, TAB, PI); g.box(x, dy + .03, dz - .02, .34, .06, .16, TAB, PI, 0, .8, .6);
  const cy = dy - .02, cz = dz - .16, r = .17, a = i => { const q = i / 10 * TAU; return [x + Math.cos(q) * r, cy + Math.sin(q) * r * .92, cz + Math.sin(q) * r * .4]; }; for (let i = 0; i < 10; i++) { const A = a(i), B = a(i + 1), m = A.map((v, k) => (v + B[k]) / 2); g.box(m[0], m[1] - .013, m[2], .06, .026, .03, PRETO, PI); } g.box(x, cy - .02, cz, .3, .035, .02, PRETO, PI); g.box(x, cy - .05, cz + .07, .05, .05, .16, PRETO, PI);
  const q = t.m.dois ? -99 : z - 1.12; if (t.van || t.m.caixa) g.box(0, .4, z - .62, W, yb - .36, .04, TAB, PI); else if (q > c0 + .1) { g.box(0, y - .1, z - .85, t.w * .78 * L, .16, .5, P2, PI); for (let i = 0; i < 3; i++) g.box(0, y + .04 + i * .17, q - i * .035, t.w * .78 * L, .175, .13, P2, PI); if (q - c0 > .25) { const f = t.m.cab.semprat ? .11 : .02; g.box(0, p.ym - .07, (q + c0 + f) / 2 - .01, W * .97, .03, q - c0 - f, TAB, PI); } } else {
    { const y0 = Math.max(y - .1, .2); g.box(0, y0, Math.max(c0 + .06, z - .5), W * .97, yb - .1 - y0, .06, TAB, PI); } const k = t.m.motor; if (k) { const m = (c0 + z - .5) / 2, l = z - .5 - c0; g.box(0, yb - .34, m, t.w * .62, .08, l, PRETO, P0); g.box(0, yb - .27, m, .30, .10, l * .62, [.32, .33, .35], PV); for (const s of [-1, 1]) { g.box(s * .27, yb - .29, m, .17, .13, l * .56, k, PV); for (let i = 0; i < 4; i++) g.box(s * .27, yb - .165, m + (i - 1.5) * l * .13, .13, .012, l * .05, [.6, .61, .63], PV); } } // motor ao meio, à vista pelo vidro de trás
  } // banco de trás e chapeleira, ou a divisória
}
// vidros de um tipo de carro numa só malha; o 6 e o 7 são os das portas abertas e o 8 as lentes dos faróis
function vidrosGeo(t) {
  const P = [], N = [], Q = [], E = [], I = [], poe = (q, k) => { for (const f of q.F) { const v = P.length / 3; for (const p of f) { const d = [0, 1, 2].map(i => p[i] - q.O[i]), D = e => d[0] * e[0] + d[1] * e[1] + d[2] * e[2]; P.push(p[0], p[1], p[2]); N.push(p[3], p[4], p[5]); Q.push(D(q.e1), D(q.e2), k); E.push(...q.ab(p)); } for (let i = 1; i < f.length - 1; i++) I.push(v, v + i, v + i + 1); } };
  for (const q of t.vid) poe(q, q.k); for (const [k, d] of [[6, 2], [7, 4]]) { const q = t.vid.find(q => q.k === d); if (q) poe(q, k); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aQ', new THREE.Float32BufferAttribute(Q, 3)); g.setAttribute('aE', new THREE.Float32BufferAttribute(E, 2)); g.setIndex(I);
  const A = (n, k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array((MAX + 2) * k), k); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; }; g.userData = { v: A('iV', 2), f: [0, 1, 2, 3, 4, 5].map(i => { const a = A('f' + i, 4); a.array.fill(-99); return a; }) }; return g;
}
const VIDRO_F = `#include <common>
varying vec3 vN2,vE; varying vec3 vQ; varying vec4 vF; varying float vFu,vQb; varying vec2 vB; uniform vec3 uCeu,uHor; uniform float uNight;
float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
// vidro partido à volta de um tiro: furo, raios tortos e anéis aos bocados
float parte(vec2 p, vec2 c, float px, out float furo){
  vec2 d=p-c; float r=length(d), g=h1(floor(c.x*97.)+floor(c.y*61.)), s=(atan(d.y,d.x)/6.2832+.5)*15.+(abs(fract(r*8.+g)-.5)-.25)*.75/(1.+r*5.)+(abs(fract(r*21.+g*3.)-.5)-.25)*.3/(1.+r*8.); float i=mod(floor(s),15.), e=min(.0035+px*.7,.03), l=0., q=h1(i+g*31.);
  float D=abs(fract(s)-.5-.34*(q-.5))*r*.419; l=(1.-smoothstep(e*.4,e,D))*(1.-smoothstep(.5,1.,r/(.16+.75*h1(i*3.+g*17.))))*.95;
  for(float k=0.;k<5.;k++){ float R=.045*pow(1.72,k)*(1.+.22*(h1(i+k*7.+g*5.)-.5)+.16*(abs(fract(s)-.5)-.25)); if(h1(i*5.+k*13.+g*3.)>.12+.09*k) l=max(l,(1.-smoothstep(e*.4,e,abs(r-R)))*(1.-.1*k)); }
  furo=1.-smoothstep(.011,.015+px*.5,r); return max(l,.8*(1.-smoothstep(.022,.05,r)))+.13*exp(-r*2.2);
}`;



// Lugares: 0 volante, 1 ao lado, 2 atrás do volante, 3 atrás do outro. Só há banco de trás onde ele cabe (ver interior); na mota vai-se à pendura
export const lugares = t => t.pe ? 1 : t.bike ? 2 : t.open ? 1 : !t.van && !t.m?.dois && t.seat[2] - 1.12 > t.cab[0][0] + .1 ? 4 : 2;
export const banco = (t, n) => { const [x, y, z] = t.seat; return !n ? [x, y, z] : t.bike ? [0, y + .03, z - .37] : n === 1 ? [-x, y, z] : [n === 2 ? x : -x, y - .03, z - .74]; };
const m4 = () => new THREE.Matrix4(), MV = m4(), MW = m4(), MD = m4(), T = m4(), R = m4(), Sc = m4(), cc = new THREE.Color(), MAX = 46;
const TONS = { glock: 0x1c1d20, espingarda: 0x5a3018, carabina: 0x3d4a2c, balas: 0xb08a3a, cartuchos: 0x8c2028, balas308: 0xa87c30, penso: 0xe8e6e0, agua: 0x6fa0b8, fruta: 0xb5402c, erva: 0x55703c, cana: 0x1f6a74 };
const postura = (v, M) => { M.makeRotationY(v.h).setPosition(v.x, v.y, v.z).multiply(R.makeRotationX(v.pitch)).multiply(R.makeRotationZ(v.roll)); if (v.cp) M.multiply(R.makeTranslation(0, levanta(v.t, v.cp)[0], 0)).multiply(R.makeRotationZ(v.cp)); return M; };
// Alumínio, aço maquinado e borracha: acabamento por superfície, num único lote.
function materialJante(){
  const m=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.75,roughness:.36});
  m.onBeforeCompile=sh=>{
    sh.uniforms.uWheelSky=U.top;sh.uniforms.uWheelHor=U.hor;sh.uniforms.uWheelNight=U.night;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aWheel,aP; varying float vWheel; varying vec3 vWheelLocal;').replace('#include <color_vertex>',`vColor=color;vWheel=aWheel;vWheelLocal=position;
      #ifdef USE_INSTANCING_COLOR
      vColor.rgb*=mix(vec3(1.),instanceColor.rgb,clamp(aP,0.,1.));
      #endif`);
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vWheel; varying vec3 vWheelLocal; uniform vec3 uWheelSky,uWheelHor; uniform float uWheelNight;')
    .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      roughnessFactor=vWheel<.5?.33:vWheel<1.5?.92:vWheel<2.5?.19:vWheel<3.5?.45:.88;`)
    .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
      metalnessFactor=vWheel<.5?.82:vWheel<1.5?.015:vWheel<2.5?.95:vWheel<3.5?.76:.05;`)
    .replace('#include <color_fragment>',`#include <color_fragment>
      if(vWheel>2.5&&vWheel<3.5){float rad=length(vWheelLocal.yz),ang=atan(vWheelLocal.y,vWheelLocal.z);float groove=1.-.055*(1.-sin(rad*740.))*(1.-smoothstep(.002,.012,fwidth(rad)));float holes=smoothstep(.03,.13,abs(sin(ang*12.+rad*32.)))*smoothstep(.007,.017,abs(fract(rad*22.)-.5));diffuseColor.rgb*=groove*mix(.58,1.,holes);}`)
    .replace('#include <opaque_fragment>',`{vec3 V=normalize(vViewPosition),N=normalize(normal),R=inverseTransformDirection(reflect(-V,N),viewMatrix);
      float fr=pow(1.-clamp(dot(V,N),0.,1.),3.),hi=smoothstep(-.08,.7,R.y),line=exp(-pow(abs(R.y-.18)*9.,2.));
      vec3 env=mix(uWheelHor*.46,uWheelSky*.86,hi)+vec3(.69,.75,.81)*line*(1.-uWheelNight*.8);
      float refl=vWheel<.5?.34:vWheel<1.5?.025:vWheel<2.5?.59:vWheel<3.5?.18:.015;
      vec3 tint=mix(vec3(.18),diffuseColor.rgb,.75);outgoingLight+=env*tint*refl*(.65+1.25*fr);}
      #include <opaque_fragment>`);
  };return m;
}
// Corpo fundido da pinça e pastilhas atrás da face da jante. Coordenadas normalizadas;
// a pinça acompanha a direção/camber, mas nunca a rotação do disco.
function geoPinza(){
  const g=new Geo(),c=[.80,.81,.82],edge=[.58,.59,.60],pad=[.07,.065,.060],metal=[.26,.27,.29];
  const outline=[[-.43,-.33],[-.30,-.49],[.19,-.49],[.40,-.30],[.46,.21],[.27,.46],[-.22,.46],[-.45,.24]],N=outline.length;
  for(let i=0;i<N;i++){const A=outline[i],B=outline[(i+1)%N],a=[-.44,...A],b=[-.44,...B],d=[.44,...A],e=[.44,...B];g.quad(a,b,e,d,edge);g.tri([.44,0,0],d,e,c,{}, {}, {},[1,0,0]);g.tri([-.44,0,0],a,b,c,{}, {}, {},[-1,0,0]);}
  for(const z of [-.30,.30]){g.box(0,-.37,z,.96,.20,.16,pad,{},0,1,1,true);g.box(0,-.16,z,.92,.11,.14,metal,{},0,1,1,true);}
  g.box(.39,-.06,0,.19,.16,.58,c,{},0,.75,.8,true);
  return g.build();
}
export class Garage {
  constructor(scene, fonte=null) {
    // so: material de uma só peça, com a cor em u.uCor; vao: abre um buraco no sítio da porta
    const faz = (so, vao, ml, addon, portas) => { const u = { uDano: { value: new THREE.Vector4() }, uZa: { value: new THREE.Vector4() }, uZb: { value: new THREE.Vector4() }, uCor: { value: new THREE.Color() }, uPaint: { value: new THREE.Vector4() }, uP: { value: new THREE.Vector4() }, uQ: { value: new THREE.Vector4() } }, mat = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 112, specular: 0x747981, side: THREE.DoubleSide }); mat.u = u; if (so) mat.defines = { SO: '' }; if (vao) mat.defines.VAO = vao; if (ml) mat.defines.MALA = ml; if(addon){mat.defines=mat.defines||{};mat.defines.ADDON='';} if(portas){mat.defines=mat.defines||{};mat.defines.PORTAS='';} mat.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.uniforms.uCeu = U.top; s.uniforms.uHor = U.hor; s.uniforms.uNight = U.night; poeEspelho(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 iDano; attribute vec4 iPaint;\n#ifdef ADDON\nattribute vec3 iAddonScale; attribute vec3 iAddonRot;\n#endif\n \n#ifdef PORTAS\nattribute vec4 iDoorP,iDoorQ; attribute float iDoorMode; varying vec4 vDoorP,vDoorQ; varying float vDoorMode;\n#endif\nattribute float aP; varying float vAP; varying float vWing; varying vec3 vL; varying vec4 vPaint; uniform vec3 uCor; uniform vec4 uPaint,uDano;').replace('#include <color_vertex>', 'vColor=color; vWing=step(1.9,aP); vAP=aP-2.*vWing; vL=position; vPaint=uPaint;\n#ifdef PORTAS\nvDoorP=iDoorP;vDoorQ=iDoorQ;vDoorMode=iDoorMode;\n#endif\n#ifdef USE_INSTANCING\nvPaint=iPaint;\n#endif\n#ifdef ADDON\nvec3 qAdd=position*iAddonScale; vec3 cAdd=cos(iAddonRot),sAdd=sin(iAddonRot); qAdd.xy=mat2(cAdd.z,sAdd.z,-sAdd.z,cAdd.z)*qAdd.xy; qAdd.xz=mat2(cAdd.y,-sAdd.y,sAdd.y,cAdd.y)*qAdd.xz; qAdd.yz=mat2(cAdd.x,sAdd.x,-sAdd.x,cAdd.x)*qAdd.yz; vL=iDano.xyz+qAdd;\n#endif\n#ifdef SO\nvColor.rgb*=mix(vec3(1.),uCor,max(aP-2.*step(1.9,aP),0.));\n#endif\n#ifdef USE_INSTANCING_COLOR\nvColor.rgb*=mix(vec3(1.),instanceColor.rgb,max(aP-2.*step(1.9,aP),0.));\n#endif');
      // A chapa de cada instância dobra só na zona atingida, sem clonar malhas.
      s.vertexShader=s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifndef ADDON
        vec4 danoLocal=uDano;
        #ifdef USE_INSTANCING
          danoLocal=iDano;
        #endif
          float frente = dot(danoLocal.xy,vec2(step(0.,position.z),1.-step(0.,position.z)));
          float lado = dot(danoLocal.zw,vec2(step(0.,position.x),1.-step(0.,position.x)));
          float chapa = 1.-smoothstep(.85,1.38,position.y);
          float af = frente*smoothstep(1.,2.,abs(position.z))*chapa;
          float al = lado*smoothstep(.48,.84,abs(position.x))*(1.-smoothstep(.42,1.65,abs(position.z)))*chapa;
          float vinco = sin(position.y*26.+position.z*7.+position.x*5.);
          transformed.z -= sign(position.z)*af*(.46+.063*vinco);
          transformed.x -= sign(position.x)*al*(.25+.041*vinco);
          transformed.y += af*(.125+.072*vinco)+al*.036*vinco;
          float desgaste=max(af,al);
          vColor.rgb *= 1.-(.49+.17*vinco)*desgaste;
          if(aP>.5) vColor.rgb=mix(vColor.rgb,vec3(.19,.18,.17),smoothstep(.52,.98,desgaste)*smoothstep(.15,.83,vinco));
        #endif`);
      // reflexo simples do céu, do horizonte e da rua, sem textura
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAP; varying float vWing; varying vec3 vL; varying vec4 vPaint; uniform vec3 uCeu,uHor; uniform vec4 uP,uQ,uFx,uZa,uZb; uniform float uNight; float dentro=0.;\n#ifdef PORTAS\nvarying vec4 vDoorP,vDoorQ; varying float vDoorMode;\n#endif\n' + ESPELHO).replace('#include <color_fragment>', `#include <color_fragment>
        #ifdef PORTAS
        if(vDoorMode>.5){float W=abs(vDoorQ.w),X=vL.x*sign(vDoorQ.w),y=vL.y,zf=y<vDoorP.w?vDoorP.x:mix(vDoorQ.x,vDoorQ.y,(y-vDoorP.w)/max(.001,vDoorQ.z-vDoorP.w));bool na=(vAP>-.1||vAP<-.5)&&(X>W*.55&&X<W+.035&&y>vDoorP.z&&y<vDoorQ.z&&vL.z>vDoorP.y&&vL.z<zf||X>W*.8&&y>vDoorP.w-.12&&y<vDoorQ.z&&vL.z>vDoorP.y&&vL.z<vDoorP.x+.12&&X>W+.035);if(vDoorMode<1.5?na:!na)discard;}
        #endif
        #ifdef VAO
        { float W=abs(uQ.w), X=vL.x*sign(uQ.w), y=vL.y, zf=y<uP.w?uP.x:mix(uQ.x,uQ.y,(y-uP.w)/(uQ.z-uP.w)); bool na=vAP>-.1||vAP<-.5; na=na&&(X>W*.55&&X<W+.035&&y>uP.z&&y<uQ.z&&vL.z>uP.y&&vL.z<zf||X>W*.8&&y>uP.w-.12&&y<uQ.z&&vL.z>uP.y&&vL.z<uP.x+.12&&X>W+.035);
          if(VAO==1?na:!na) discard; }
        #endif
        #ifdef MALA
        { float q=clamp((vL.y-uZb.z)/max(.01,uZa.w-uZb.z),0.,1.), X=abs(vL.x), z=vL.z; bool na=X<mix(uZa.x,uZa.y,q)&&vL.y>uZa.z&&vL.y<uZa.w&&z<mix(uZb.x,uZb.y,q); if(uZb.w>.5&&vL.y>uZa.w-.005&&z<uZb.x-.35) na=true;
          if(MALA==1?na:!na) discard; }
        #endif
        if(vWing>.5 && vPaint.w>=32.) discard;
        if(vAP>.5 && mod(vPaint.w,32.)>4.5 && mod(vPaint.w,32.)<5.5) diffuseColor.rgb=mix(diffuseColor.rgb,vPaint.rgb,smoothstep(.35,1.5,vL.y));
        // Grafismos próprios, calculados nas coordenadas da carroçaria.
        float art=mod(vPaint.w,32.);
        if(vAP>.5 && art>5.5){
          float z=vL.z,y=vL.y,x=abs(vL.x),side=smoothstep(.57,.72,x);
          float a=y+.13*z, band=step(.43,a)*step(a,.59)*side;
          float edge=step(.63,a)*step(a,.665)*side;
          float twin=step(.08,x)*step(x,.19);
          float slash=step(.05,fract(.46*z+.86*y))*step(fract(.46*z+.86*y),.27)*side;
          vec3 base=diffuseColor.rgb, ink=vec3(.85,.87,.9);float mask=band;
          if(art<6.5){base=vec3(.61,.65,.70);ink=vec3(.018,.105,.63); mask=max(band*step(-1.85,z),twin*step(.70,z));mask=max(mask,slash*step(-1.25,z)*step(z,-.35));base=mix(base,vec3(.025,.045,.12),edge);}
          else if(art<7.5){base=vec3(.065,.04,.125);ink=vec3(.62,.10,.95);mask=max(slash,edge);}
          else if(art<8.5){base=vec3(.78,.20,.035);ink=vec3(.07,.08,.105);mask=max(slash,step(x,.19));}
          else if(art<9.5){base=vec3(.67,.70,.73);ink=vec3(.06,.12,.19);mask=max(edge,step(x,.12));}
          else if(art<10.5){base=vec3(.7,.12,.035);ink=vec3(.98,.62,.06);mask=max(band,slash);}
          else if(art<11.5){base=vec3(.035,.045,.06);ink=vec3(.65,.12,.17);mask=max(edge,step(x,.055));}
          else if(art<12.5){base=vec3(.67,.025,.035);ink=vec3(.88,.9,.91);mask=max(slash,step(x,.09));}
          else if(art<13.5){base=vec3(.14,.16,.19);ink=vec3(.78,.025,.035);mask=max(band,edge);}
          else if(art<14.5){base=vec3(.025,.085,.42);ink=vec3(.98,.63,.03);mask=max(slash,edge);}
          else if(art<15.5){base=vec3(.78,.80,.83);ink=vec3(.04,.19,.54);mask=max(slash,step(x,.12));base=mix(base,vec3(.72,.04,.05),step(.12,x)*step(x,.17));}
          else if(art<16.5){mask=max(twin,edge);ink=vec3(.85,.86,.88);}
          else{ink=mix(vec3(.08,.11,.14),vPaint.rgb,.35);mask=max(edge,band*.85);}
          diffuseColor.rgb=mix(base,ink,mask);
        }
        if(!gl_FrontFacing&&dot(vNormal,vViewPosition)<0.&&vAP>-.1){ dentro=1.; diffuseColor.rgb=vec3(.05,.05,.053); }`).replace('#include <opaque_fragment>', `{ vec3 V=normalize(vViewPosition), Nn=normalize(normal), Rr=reflect(-V,Nn); float up=dot(Rr,viewMatrix[1].xyz), fr=pow(1.-clamp(dot(V,Nn),0.,1.),4.);
        vec3 env=mix(uHor*.95,mix(uCeu,vec3(dot(uCeu,vec3(.33))),.55),smoothstep(.12,.7,up)); env=mix(vec3(.13,.12,.11)*(1.-uNight*.8),env,smoothstep(-.02,.1,up+.025*sin(atan(Rr.x,Rr.z)*7.)));
        // Reflexo rasante da cintura da carroçaria e do vidro.
        float verniz=smoothstep(.86,1.,1.-abs(up-.19));
        if(vAP>.5) env=mix(vec3(dot(env,vec3(.3,.5,.2))),env,.15); float g=vAP<-.5?.05+.13*smoothstep(-.1,.9,up)+.6*fr:vAP>.5?.058+.46*fr:.02*fr; if(vAP<-.5) outgoingLight-=reflectedLight.directSpecular*.85; outgoingLight=mix(outgoingLight,env,g*(1.-dentro)*(1.-uFx.y)); if(uFx.y>0.&&vAP>-.1||uFx.y>0.&&vAP<-.5){ vec3 rw=inverseTransformDirection(Rr,viewMatrix); float q=vAP<-.5?.12+.75*fr:vAP>.5?.06+.51*fr:.03*fr; vec3 es=espelho(rw,.8); if(vAP>.5) es=mix(vec3(dot(es,vec3(.3,.5,.2))),es,.15); outgoingLight=mix(outgoingLight*(vAP>.5?1.06:1.),es,q*(1.-dentro)*uFx.y); }
        if(vAP>.5 && dentro<.5){ float modo=mod(vPaint.w,32.); if(modo>.5&&modo<1.5) outgoingLight=max(vec3(0.),outgoingLight-reflectedLight.directSpecular*.8); else if(modo>1.5&&modo<2.5) outgoingLight+=vec3(.11)*fr+reflectedLight.directSpecular*.28; else if(modo>2.5&&modo<3.5) outgoingLight=mix(outgoingLight,outgoingLight*vec3(.75,1.04,1.25)+vec3(.025,.01,.04),fr*.75); else if(modo>3.5&&modo<4.5) outgoingLight=mix(outgoingLight,env,.57+.25*fr); }
        if(vAP>.5||vAP<-.5) outgoingLight+=vec3(.93,.97,1.)*verniz*verniz*(.028+.07*fr)*(1.-dentro)*(1.-uNight*.9); }
        #include <opaque_fragment>`); }; return mat; }, mat = faz(), matCar=faz(0,0,0,0,true);
    // dois carros podem ter a porta aberta ao mesmo tempo
    const peca = (so, vao, ml) => { const m = new THREE.Mesh(new THREE.BufferGeometry(), faz(so, vao, ml)); m.visible = m.matrixAutoUpdate = false; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; }; const forroMat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}); this.ab=[0,1].map(()=>{const t=new THREE.Mesh(new THREE.BufferGeometry(),forroMat);t.visible=t.matrixAutoUpdate=false;t.frustumCulled=false;scene.add(t);return {t};}); this.geo = {}; this.am = [0, 1].map(() => ({ c: peca(1, 0, 1), p: peca(1, 0, 2), f: peca(1) }));
    const depthCar=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});
    depthCar.onBeforeCompile=sh=>{
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 iDoorP,iDoorQ; attribute float iDoorMode,aP; varying vec4 vDoorP,vDoorQ; varying float vDoorMode,vAP; varying vec3 vL;').replace('#include <begin_vertex>','#include <begin_vertex>\nvDoorP=iDoorP;vDoorQ=iDoorQ;vDoorMode=iDoorMode;vL=position;vAP=aP-2.*step(1.9,aP);');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vDoorP,vDoorQ; varying float vDoorMode,vAP; varying vec3 vL;').replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
      if(vDoorMode>.5){float W=abs(vDoorQ.w),X=vL.x*sign(vDoorQ.w),y=vL.y,zf=y<vDoorP.w?vDoorP.x:mix(vDoorQ.x,vDoorQ.y,(y-vDoorP.w)/max(.001,vDoorQ.z-vDoorP.w));bool na=(vAP>-.1||vAP<-.5)&&(X>W*.55&&X<W+.035&&y>vDoorP.z&&y<vDoorQ.z&&vL.z>vDoorP.y&&vL.z<zf||X>W*.8&&y>vDoorP.w-.12&&y<vDoorQ.z&&vL.z>vDoorP.y&&vL.z<vDoorP.x+.12&&X>W+.035);if(vDoorMode<1.5?na:!na)discard;}`);
    };
    this.cx = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), new THREE.MeshLambertMaterial(), 160); this.cx.setColorAt(0, cc); this.cx.count = 0; this.cx.frustumCulled = false; this.cx.castShadow = this.cx.receiveShadow = true; scene.add(this.cx);
    this.tuningVisual=new TuningVisual(scene,faz(0,0,0,true)); this.ma = new Matriculas(scene); this.mb = new Matriculas(scene, 40, 1); this.lo = {}; this.m = {}; this.falta = new Set(Object.keys(TYPES));
    const junta = (g, l) => { if(fonte&&!l)g=g.clone();const m = new THREE.InstancedMesh(g, l ? mv : matCar, MAX + 2); if (l) m.renderOrder = 6; else { for(const [k,d] of [['iDano',4],['iPaint',4],['iDoorP',4],['iDoorQ',4],['iDoorMode',1]])g.setAttribute(k,new THREE.InstancedBufferAttribute(new Float32Array((MAX+2)*d),d).setUsage(THREE.DynamicDrawUsage)); m.customDepthMaterial=depthCar; m.setColorAt(0, cc); m.castShadow = m.receiveShadow = true; } m.count = 0; m.frustumCulled = false; scene.add(m); return m; }; this.v = {};
    for (const k in TYPES) { const t = TYPES[k]; tardio(this.m, k, () => { this.falta.delete(k); return junta(t.custom ? t.custom() : t.mota ? new THREE.BufferGeometry() : t.geo); }); if (t.m) { tardio(this.lo, k, () => junta(t.longe)); tardio(this.v, k, () => junta(vidrosGeo(t), 1)); } }
    // vidros: transparentes, com o céu refletido e as marcas dos tiros. fumado = 1 dá vidros pretos
    const mv = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide }); mv.onBeforeCompile = s => { s.uniforms.uCeu = U.top; s.uniforms.uHor = U.hor; s.uniforms.uNight = U.night; poeEspelho(s);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aQ; attribute vec2 iV,aE; varying float vQb; varying vec2 vB; attribute vec4 f0,f1,f2,f3,f4,f5; varying vec3 vN2,vE,vQ; varying vec4 vF; varying float vFu;').replace('#include <project_vertex>', `#include <project_vertex>
        vQ=aQ; vB=aE; vFu=aQ.z>7.5?0.:mod(iV.y,2.); { float mk=floor(iV.y*.5+.01), kk=aQ.z>6.5?4.:aQ.z>5.5?2.:aQ.z; vQb=step(.5,mod(floor(mk/exp2(kk)+.001),2.)); } vE=-mvPosition.xyz; vN2=normalMatrix*mat3(instanceMatrix)*normal; float k=aQ.z; vF=k<.5?f0:k<1.5?f1:(k<2.5||k>5.5&&k<6.5)?f2:k<3.5?f3:(k<4.5||k>6.5&&k<7.5)?f4:k>7.5?vec4(-99.):f5;
        float pa=iV.x>0.?2.:4.; if(k>7.5?(abs(iV.x)>1.5&&iV.x<2.5||iV.x>3.5):abs(iV.x)<.5?k>5.5:iV.x>3.5?k!=1.:iV.x>2.5?(k>5.5||k==1.):abs(iV.x)<1.5?(k>5.5||k==pa):k!=(iV.x>0.?6.:7.)) gl_Position=vec4(2.,2.,2.,1.);`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', VIDRO_F + '\nuniform vec4 uFx;' + ESPELHO).replace('#include <opaque_fragment>', `if(vQb>.5){ float A=atan(vB.y-.5,vB.x-.5)*6.5, D=.02+.13*h1(floor(A)+vQ.z*3.)*(1.-abs(fract(A)-.5)*1.7); if(min(min(vB.x,1.-vB.x),min(vB.y,1.-vB.y)*.8)>D) discard; }   // só ficam uns bicos agarrados à borracha
        { vec3 V=normalize(vE), n=normalize(vN2); if(dot(n,V)<0.) n=-n; vec3 Rr=reflect(-V,n); float up=dot(Rr,viewMatrix[1].xyz), fr=pow(1.-clamp(dot(V,n),0.,1.),4.), re=.05+.12*smoothstep(-.1,.9,up)+.5*fr, b=mix(.13,.95,vFu); re*=1.-.6*vFu;
        vec3 env=mix(vec3(.13,.12,.11)*(1.-uNight*.8),mix(uHor*.95,mix(uCeu,vec3(dot(uCeu,vec3(.33))),.55),smoothstep(.12,.7,up)),smoothstep(-.02,.1,up)); if(uFx.y>0.){ env=mix(env,espelho(inverseTransformDirection(Rr,viewMatrix),.8),uFx.y); re=mix(re,.16+.66*fr,uFx.y*(1.-.6*vFu)); } float a=re+(1.-re)*b; outgoingLight=(env*re+mix(vec3(.10,.14,.15),vec3(.008),vFu)*(1.-re)*b)/a;
        float px=length(fwidth(vQ.xy)), l=0., F=0., f; if(vF.x>-50.){ l=parte(vQ.xy,vF.xy,px,f); F=f; } if(vF.z>-50.){ l=max(l,parte(vQ.xy,vF.zw,px,f)); F=max(F,f); } l=clamp(l,0.,1.);
        outgoingLight=mix(outgoingLight,vec3(.80,.87,.90)*(1.-.75*uNight),l); a=max(a,l*.92); outgoingLight*=1.-F; a=max(a,F*.9); diffuseColor.a=a; }
        #include <opaque_fragment>`); };
    this.w = new THREE.InstancedMesh(rodaTrator(), new THREE.MeshLambertMaterial({ vertexColors: true }), 400); this.w.frustumCulled = false; this.w.castShadow = true; scene.add(this.w); this.pinza=new THREE.InstancedMesh(fonte?.pinza.geometry||geoPinza(),new THREE.MeshStandardMaterial({vertexColors:true,metalness:.46,roughness:.43}),160);this.pinza.count=0;this.pinza.setColorAt(0,cc);this.pinza.frustumCulled=false;scene.add(this.pinza);const ligaJante=materialJante();this.rd = {}; for (const k in RODAS) this.rd[k] = [1, 0].map((f,i) => { const m = new THREE.InstancedMesh(fonte?.rd[k]?.[i]?.geometry||rodaDe(RODAS[k], f), ligaJante, 200); m.count = 0; m.frustumCulled = false; m.castShadow = m.receiveShadow = true; scene.add(m); return m; }); this.j = new THREE.InstancedMesh(wheelGeo2(1), this.w.material, 60); this.j.count = 0; this.j.frustumCulled = false; this.j.castShadow = true; scene.add(this.j);
    // cada mota: [corpo, frente, roda da frente, roda de trás], ao perto e ao longe. Feitas só quando a primeira aparece
    this.motas = []; this.mt = {}; this.fazMota = (k,j=0) => this.mt[k+':'+j] = [0, 1].map(l => pecas(TYPES[k].mota, l,j).map((ge,parte) => { ge.setAttribute('iDano',new THREE.InstancedBufferAttribute(new Float32Array(MAX*4),4)); ge.setAttribute('iPaint',new THREE.InstancedBufferAttribute(new Float32Array(MAX*4),4)); const m = new THREE.InstancedMesh(ge, parte>=2?ligaJante:mat, MAX); m.setColorAt(0, cc); m.count = 0; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); this.motas.push(m); return m; }));
  }
  corpo(q,v,M,modo=0){
    const i=q.count;if(i>=q.instanceMatrix.count)return;
    const g=q.geometry, p=v.chapa,dano=g.getAttribute('iDano'),paint=g.getAttribute('iPaint'),mp=g.getAttribute('iDoorMode');
    dano.setXYZW(i,(p?.[0]||0)/100,(p?.[1]||0)/100,(p?.[2]||0)/100,(p?.[3]||0)/100);
    const cp=new THREE.Color(v.cor2||0);paint.setXYZW(i,cp.r,cp.g,cp.b,pintura(v));mp.setX(i,modo);
    if(modo){const d=v.t.porta,sign=v.porta.s;g.getAttribute('iDoorP').setXYZW(i,d.zf,d.zr,d.yb,d.ym);g.getAttribute('iDoorQ').setXYZW(i,d.zm,d.zt,d.yt,sign*d.X);g.getAttribute('iDoorP').needsUpdate=g.getAttribute('iDoorQ').needsUpdate=true;}
    if(!i)dano.needsUpdate=paint.needsUpdate=mp.needsUpdate=true;
    q.setMatrixAt(i,M);q.setColorAt(i,cc.copy(v.col).multiplyScalar(v.hp<=0?v.sucata||.15:.65+.35*Math.min(1,v.hp/v.t.hp)));q.count++;
  }
  aberto(a,v){
    const p=v.t.porta,s=v.porta.s,k=v.type,e=v.porta.a,q=e*e*(3-2*e)*1.12,G=this.geo;
    G[k]||={1:portaGeo(p,1),'-1':portaGeo(p,-1)};a.t.geometry=G[k][s];
    // Carro e porta são instâncias do MESMO lote; nunca se troca para duas malhas não-instanciadas.
    this.corpo(this.m[k],v,MV,1);
    a.t.matrix.copy(MV).multiply(T.makeTranslation(s*p.X,0,p.zf)).multiply(R.makeRotationY(-s*q));a.t.visible=true;a.t.matrixWorldNeedsUpdate=true;
    const porta=(this._portaM||=new THREE.Matrix4()).copy(a.t.matrix).multiply(T.makeTranslation(-s*p.X,0,-p.zf));
    this.corpo(this.m[k],v,porta,2);this.vidro(v,porta,2*s);
  }
  // a mala aberta: o carro sem a tampa, a tampa rodada e o interior. Só dois de cada vez
  malaAberta(a, v) {
    const t = v.t, m = medeMala(t), k = v.type, c = cc.copy(v.col).multiplyScalar(v.hp <= 0 ? v.sucata || .15 : 1), G = this.geo, z = m.zona; a.c.geometry = a.p.geometry = this.m[k].geometry; const e = m.ang * m.curva(v.mala.a); a.c.matrix.copy(MV); a.p.matrix.copy(MV).multiply(T.makeTranslation(0, m.eixo[0], m.eixo[1])).multiply(R.makeRotationX(e)).multiply(T.makeTranslation(0, -m.eixo[0], -m.eixo[1])); if (t.chMala) this.ma.poe(v, a.p.matrix, 1); const L = [a.c, a.p]; if (m.tipo !== 'taipal') { a.f.geometry = G['m' + k] ||= malaGeo(t); a.f.matrix.copy(MV); L.push(a.f); }
    for (const q of L) { q.visible = true; q.matrixWorldNeedsUpdate = true; const u = q.material.u; u.uCor.value.copy(c);u.uDano.set(...[0,1,2,3].map(i=>(v.chapa?.[i]||0)/100)); const p=new THREE.Color(v.cor2||0);u.uPaint.value.set(p.r,p.g,p.b,pintura(v)); u.uZa.value.set(z[0], z[1], z[2], z[3]); u.uZb.value.set(z[4], z[5], z[6], z[7]); } if (m.tipo === 'porta') { this.vidro(v, MV, 3); this.vidro(v, a.p.matrix, 4); } else this.vidro(v, MV, 0);
  }
  // as coisas lá dentro, uma caixa por lugar ocupado; na caixa das pick-ups veem-se sempre
  // faz já os modelos que vão aparecer de certeza, para não prender a imagem a meio do jogo
  // faz um dos modelos que faltam e devolve quantos ainda ficam. Chama-se no menu e no ecrã de entrada: feito a meio do jogo, prendia a imagem
  adianta() { for (const k in TYPES) if (TYPES[k].mota && !this.mt[k + ':0']) { this.fazMota(k); return this.falta.size + 1; } const [k] = this.falta; if (k) { try { this.aquece([k]); } catch (e) { console.warn(k, e); } this.falta.delete(k); } return this.falta.size; }
  aquece(L) { for (const k of new Set(L)) { this.m[k]; if (TYPES[k].m) { this.lo[k]; this.v[k]; } } }
  coisas(v) {
    const m = medeMala(v.t); if (!m || !v.ml) return; const n = v.ml.length, C = Math.min(4, Math.max(2, Math.ceil(n / 3))), F = Math.ceil(n / C), [z0, z1] = m.fundo, l = Math.min(z1 - z0 - .1, 1.1), w = m.x * 1.8; v.ml.forEach((q, i) => { if (!q || this.cx.count >= 60) return; const h = hash(i * 7 + q[0].length, i), x = ((i % C + .5) / C - .5) * w, z = z0 + .1 + ((i / C | 0) + .5) / F * l, comp = ['espingarda', 'carabina', 'cana'].includes(q[0]); MW.copy(MV).multiply(T.makeTranslation(comp ? 0 : x, m.chao, z)).multiply(R.makeRotationY((h - .5) * .5)).multiply(Sc.makeScale(comp ? w * .85 : w / C * .7, comp ? .07 : .1 + h * .1, comp ? .13 : l / F * .72)); this.cx.setMatrixAt(this.cx.count, MW); this.cx.setColorAt(this.cx.count++, cc.set(TONS[q[0]] || [0x8a6a42, 0x5f6b52, 0x7a4038, 0x4a5a6a][i % 4])); });
  }
  // capô levantado dos carros de sucata: o buraco do motor, o que resta dele e a chapa, presa ao pé do para-brisas
  capo(v) {
    const t = v.t, m = t.m, N = this.cx; if (!t.painel || N.count > 156) return; const z1 = m.L / 2 - m.cab.a0[0] + .04, z0 = m.L / 2 - .3, y1 = t.painel(z1, 0), y0 = t.painel(z0, 0), l = z0 - z1, w = m.W * .74, a = Math.atan2(y1 - y0, l), k = v.sucata || .15;
    const põe = (x, y, z, ang, W, H, L, c) => { MW.copy(MV).multiply(T.makeTranslation(0, y1, z1)).multiply(R.makeRotationX(ang)).multiply(T.makeTranslation(x, y, z + L / 2)).multiply(Sc.makeScale(W, H, L)); N.setMatrixAt(N.count, MW); N.setColorAt(N.count++, c); };
    põe(0, -.07, 0, a, w, .08, l, cc.setRGB(.012, .012, .013)); põe(-.08, 0, l * .3, a, w * .42, .045, l * .42, cc.setRGB(.09, .085, .08)); põe(w * .32, 0, l * .15, a, w * .2, .05, l * .28, cc.setRGB(.05, .045, .04)); põe(0, .02, 0, -v.capo, w, .022, l, cc.copy(v.col).multiplyScalar(k * .85));
  }
  // modo: 0 carro fechado, ±1 com a porta desse lado aberta (sem esse vidro), ±2 só o vidro da porta
  vidro(v, M, modo) {
    const m = this.v[v.type], i = m.count; if (i >= MAX + 2) return; m.count++; m.setMatrixAt(i, M); const { v: iv, f } = m.geometry.userData; iv.setXY(i, modo, (v.fumado ? 1 : 0) + 2 * (v.vq || 0)); iv.needsUpdate = true;
    if (!v.vp && !(m.sujo ||= [])[i]) return; m.sujo ||= []; m.sujo[i] = !!v.vp; f.forEach((a, k) => { const q = v.vp?.[k]; a.setXYZW(i, ...(q?.[0] || [-99, -99]), ...(q?.[1] || [-99, -99])); a.needsUpdate = true; });
  }
  // posição do veículo (e da frente da mota) neste instante; as pessoas sentadas usam-na antes de o veículo ser desenhado
  poe(v) {
    const M = postura(v, v.mat); if(v.t.m && !v.cp)M.multiply(R.makeTranslation(0,-rebaixo(v),0));
    if (v.t.bike) { if(v.wheelie&&!v.cd){const [,z,rad]=v.t.wh[1];M.multiply(T.makeTranslation(0,rad,z)).multiply(R.makeRotationX(-.40*v.wheelie)).multiply(T.makeTranslation(0,-rad,-z));} if (v.cd) M.multiply(R.makeTranslation(0, .16 * Math.abs(v.cd), 0)).multiply(R.makeRotationZ(1.3 * v.cd)); else if (v.desc > .01) M.multiply(R.makeRotationZ(-.13 * v.desc)); vira((v.dir ||= new THREE.Matrix4()).copy(M), -v.st * .55 / (1 + v.speed * .3) + .32 * (v.desc || 0), v.t.mota); } return M;
  }
  draw(list) {
    this.tuningVisual.begin();this.pinza.count=0; for (const k in this.rd) for (const m of this.rd[k]) m.count = 0;
    for (const k in this.v) this.v[k].count = 0; for (const L of [this.m, this.lo]) for (const k in L) L[k].count = 0; for (const m of this.motas) m.count = 0; this.ma.m.count = this.mb.m.count = 0; let n = 0, ab = 0, nj = 0; for (const a of this.ab) a.t.visible = false; let am = 0; for (const a of this.am) a.c.visible = a.p.visible = a.f.visible = false; this.cx.count = 0;
    let novas = 0; for (const v of list) { if (this.falta.has(v.type) && novas++ > 1) continue; const m = this.m[v.type], t = v.t; if (m.count >= MAX) continue; if (t.bike) { if (v.driver) v.caida = 0; v.cd = damp(v.cd || 0, v.caida || 0, 7, 1 / 60); if (Math.abs(v.cd) < .01) v.cd = 0; } if (t.bike) v.desc = damp(v.desc || 0, !v.driver && v.speed < .4 && v.hp > 0 ? 1 : 0, 6, 1 / 60); MV.copy(this.poe(v)); this.tuningVisual.draw(v,MV); const ml = v.mala?.a > 0 && !v.porta && am < 2 && medeMala(t); if (t.ch && !t.bike && (!this.olho || (v.x - this.olho.x) ** 2 + (v.z - this.olho.z) ** 2 < 2500)) { this.ma.poe(v, MV, 0); if (!ml || !t.chMala) this.ma.poe(v, MV, 1); } if (v.capo && v.dead) this.capo(v); if (v.ml && (ml || t.mala?.tipo === 'taipal')) this.coisas(v); if (ml) this.malaAberta(this.am[am++], v); else if (t.porta) this.vidro(v, MV, v.porta && ab < 2 ? v.porta.s : 0); if (ml) ; else if (v.porta && ab < 2) this.aberto(this.ab[ab++], v); else { const q = t.bike ? null : this.lo[v.type] && this.olho && (v.x - this.olho.x) ** 2 + (v.z - this.olho.z) ** 2 > 700 ? this.lo[v.type] : m; if (q && q.count >= MAX) continue; if(q)this.corpo(q,v,MV); }
      if (t.bike) { const lo = this.olho && (v.x - this.olho.x) ** 2 + (v.z - this.olho.z) ** 2 > 484 ? 1 : 0, L = (this.mt[v.type+':'+(v.jante||0)] || this.fazMota(v.type,v.jante||0))[lo], ch = t.mota.chapa && !lo, c = cc.copy(v.col).multiplyScalar(v.hp <= 0 ? v.sucata || .15 : 1), D = MD.copy(v.dir); if (L[0].count >= MAX) continue; const põe = (m, M) => { m.setMatrixAt(m.count, M); m.setColorAt(m.count, c); const p=new THREE.Color(v.cor2||0), a=m.geometry.getAttribute('iPaint');a.setXYZW(m.count,p.r,p.g,p.b,pintura(v));a.needsUpdate=true;m.count++; }; põe(L[0], MV); põe(L[1], D); if (ch) { t.ch ||= [t.mota.chapa]; this.mb.poe(v, MV, 0); } t.wh.forEach(([, z, r], i) => põe(L[2 + i], MW.copy(i ? MV : D).multiply(T.makeTranslation(0, r, z)).multiply(R.makeRotationX(v.spin / r)))); continue; }
      const lo = this.olho && (v.x - this.olho.x) ** 2 + (v.z - this.olho.z) ** 2 > 700; for (let i = 0; i < t.wh.length; i++) { const [, z, r] = t.wh[i]; for (const s of [-1, 1]) { if (n >= 400 || nj > 58) break; if (t.m) { const vz = v.fu >> i * 2 + (s > 0 ? 1 : 0) & 1 ? 1 - v.pr[i * 2 + (s > 0 ? 1 : 0)] : 0, ang=!i?rodaDianteira(v,s):0,fit=encaixe(v,i,ang); MW.copy(MV).multiply(T.makeTranslation(s*fit.x,fit.y,z)); if (!i) MW.multiply(R.makeRotationY(ang)); MW.multiply(R.makeRotationZ(s*fit.angle)); if(!lo&&!(v.ja>>i*2+(s>0?1:0)&1)&&this.pinza.count<160){const key=[t.m.roda,'estrela','gti','f40','multi','dez','sti','preta','skyline','luxo','bronze','navalha','disco','moeda','neon','bugatti'][v.jante||0]||t.m.roda;if(!RODAS[key]?.calota){const pin=(this.pinMat||=new THREE.Matrix4()).copy(MW).multiply(T.makeTranslation(s*fit.half*.18,fit.radius*.21,-fit.radius*.46)).multiply(R.makeRotationX(-.36)).multiply(Sc.makeScale(fit.half*.34,fit.radius*.29,fit.radius*.24));this.pinza.setMatrixAt(this.pinza.count,pin);this.pinza.setColorAt(this.pinza.count++,cc.set(v.t.max>50?0x934135:0x777a7b));}} if(s<0)MW.multiply(R.makeRotationY(Math.PI)); MW.multiply(R.makeRotationX(s*v.spin/fit.radius)).multiply(Sc.makeScale(fit.half*(1+.2*vz),fit.radius,fit.radius)); if (v.ja >> i * 2 + (s > 0 ? 1 : 0) & 1) { MW.multiply(Sc.makeScale(1.7, 1, 1)); this.j.setMatrixAt(nj++, MW); } else { const m = this.rd[[t.m.roda,'estrela','gti','f40','multi','dez','sti','preta','skyline','luxo','bronze','navalha','disco','moeda','neon','bugatti'][v.jante||0]||t.m.roda][lo ? 1 : 0]; if (m.count < 200) m.setMatrixAt(m.count++, MW); } continue; } const wd = t.trator ? (i ? .42 : .24) : .22; MW.copy(MV).multiply(T.makeTranslation(s * (t.trator ? .72 : t.w / 2 - .09), r, z)); if (!i) MW.multiply(R.makeRotationY(rodaDianteira(v,s))); const k = i * 2 + (s > 0 ? 1 : 0), vz = v.fu >> k & 1 ? 1 - v.pr[k] : 0; MW.multiply(R.makeRotationX(v.spin / r)).multiply(Sc.makeScale(wd * (1 + .2 * vz), r, r)); if (v.ja >> k & 1) this.j.setMatrixAt(nj++, MW); else this.w.setMatrixAt(n++, MW); } } }
    this.tuningVisual.end();this.pinza.visible=this.pinza.count>0;if(this.pinza.count)this.pinza.instanceMatrix.needsUpdate=this.pinza.instanceColor.needsUpdate=true; this.ma.acaba(); this.mb.acaba(); for (const k in this.v) this.v[k].instanceMatrix.needsUpdate = true; for (const L of [this.m, this.lo]) for (const k in L) if (L[k].count) L[k].instanceMatrix.needsUpdate = L[k].instanceColor.needsUpdate = true; for (const m of this.motas) { m.visible = m.count > 0; if (m.count) m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; } for (const L of [this.m, this.lo, this.v]) for (const k in L) L[k].visible = L[k].count > 0; this.cx.visible = this.cx.count > 0; if (this.cx.count) this.cx.instanceMatrix.needsUpdate = this.cx.instanceColor.needsUpdate = true; this.w.count = n; this.w.visible = n > 0; this.w.instanceMatrix.needsUpdate = true; for (const k in this.rd) for (const m of this.rd[k]) { m.visible = m.count > 0; if (m.count) m.instanceMatrix.needsUpdate = true; } this.j.count = nj; this.j.visible = nj > 0; this.j.instanceMatrix.needsUpdate = true;
  }
}

// Tiro contra um carro. Devolve a distância t a que a bala para na chapa (ou Infinity) e os vidros que atravessa: { k, u, w, t }
export function tiroNoCarro(v, o, d) {
  const t = v.t, M = postura(v, MW).elements, w = [o.x - M[12], o.y - M[13], o.z - M[14]], g = (a, i) => a[0] * M[i] + a[1] * M[i + 1] + a[2] * M[i + 2], O = [g(w, 0), g(w, 4), g(w, 8)], q = [d.x, d.y, d.z], D = [g(q, 0), g(q, 4), g(q, 8)], c = t.pan && t.cab[0];
  const caixa = A => { let a = 0, b = Infinity; for (let i = 0; i < 3; i++) { if (Math.abs(D[i]) < 1e-6) { if (O[i] < A[i][0] || O[i] > A[i][1]) return Infinity; continue; } const p = (A[i][0] - O[i]) / D[i], r = (A[i][1] - O[i]) / D[i]; a = Math.max(a, Math.min(p, r)); b = Math.min(b, Math.max(p, r)); } return a <= b ? a : Infinity; };
  // pneus: cilindros deitados; ao meio é jante, que não fura
  const pneu = lim => { let m = Infinity, n = -1; t.wh.forEach(([, z, r], i) => { for (const s of t.bike ? [0] : [-1, 1]) { const X = s * (t.w / 2 - .09), L = t.bike ? .06 : .12; let a = 0, b = Infinity; if (Math.abs(D[0]) > 1e-6) { const p = (X - L - O[0]) / D[0], q = (X + L - O[0]) / D[0]; a = Math.max(a, Math.min(p, q)); b = Math.min(b, Math.max(p, q)); } else if (Math.abs(O[0] - X) > L) continue;
    const A = D[1] * D[1] + D[2] * D[2], B = (O[1] - r) * D[1] + (O[2] - z) * D[2], C = (O[1] - r) ** 2 + (O[2] - z) ** 2 - r * r, e = B * B - A * C; if (A < 1e-9 || e < 0) continue; a = Math.max(a, (-B - Math.sqrt(e)) / A); b = Math.min(b, (-B + Math.sqrt(e)) / A); if (a > b || a >= m) continue; if (Math.hypot(O[1] + D[1] * a - r, O[2] + D[2] * a - z) < r * .66) continue; m = a; n = i * 2 + (s > 0 ? 1 : 0); } }); return m < lim + .03 ? { t: m, pneu: n } : null; };
  if (!c) { const b = caixa([[-t.w / 2, t.w / 2], [.12, t.trator ? 1.4 : 1], [-t.half - .3, t.half + .3]]), p = pneu(b + .4); return { t: b, vid: [], ...(p && !t.trator ? p : null) }; }
  let para = caixa([[-t.w / 2, t.w / 2], [.12, c[4]], [t.sec[0][0], t.sec.at(-1)[0]]]); const baixo = O[1] + D[1] * para < .3, furo = pneu(para + (baixo ? 9 : 0)); if (furo) para = furo.t; const vid = [], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  { const k = (c[5] - O[1]) / D[1], x = O[0] + D[0] * k, z = O[2] + D[2] * k; if (k > 0 && Math.abs(x) < t.w / 2 * (c[7] ?? .76) && z > c[2] && z < c[3]) para = Math.min(para, k); }
  for (const p of t.pan) { const n = dot(p.N, D); if (Math.abs(n) < 1e-5) continue; const k = dot(p.N, p.a.map((x, i) => x - O[i])) / n; if (k <= 0) continue; const P = D.map((x, i) => O[i] + x * k), y = (P[1] - p.a[1]) / (p.d[1] - p.a[1]); if (y < 0 || y > 1) continue; const A = p.a.map((x, i) => lerp(x, p.d[i], y)), B = p.b.map((x, i) => lerp(x, p.c[i], y) - A[i]), s = dot(P.map((x, i) => x - A[i]), B) / dot(B, B); if (s < 0 || s > 1) continue;
    const f = y > p.t0 && y < p.t1 && p.V.find(q => s > q[1] && s < q[2]); if (!f) { para = Math.min(para, k); continue; } const e = P.map((x, i) => x - p.O[i]); vid.push({ k: f[0], u: dot(e, p.e1), w: dot(e, p.e2), t: k }); }
  return { t: para, pneu: furo && para === furo.t ? furo.pneu : undefined, vid: vid.filter(q => q.t < para && !(v.vq >> q.k & 1)) };
}
// marca um tiro num vidro; cada vidro guarda os dois últimos
// ao quinto tiro desfaz-se todo
export function parteVidro(v, k, u, w) { if (v.vq >> k & 1) return; if (((v.vn ||= {})[k] = (v.vn[k] || 0) + 1) > 4) return quebra(v, k); const q = (v.vp ||= {})[k] ||= []; q.push([u, w]); if (q.length > 2) q.shift(); }
export function quebra(v, k) { v.vq = (v.vq || 0) | 1 << k; if (v.vp) { delete v.vp[k]; if (!Object.keys(v.vp).length) v.vp = null; } }
export const arranja = v => { v.chapa = null; v.hp = v.t.hp; v.burn = v.warn = 0; v.vp = v.vn = null; v.vq = 0; remenda(v); };
// um vidro ao acaso, para quando a Guarda dispara contra o carro
export function parteUm(v) { if (!v.t.vid) return false; const q = pick(v.t.vid), a = rnd(.2, .8), b = rnd(.2, .8), e = q.P[0].map((x, i) => lerp(lerp(x, q.P[1][i], a), lerp(q.P[3][i], q.P[2][i], a), b) - q.O[i]), D = n => e[0] * n[0] + e[1] * n[1] + e[2] * n[2]; parteVidro(v, q.k, D(q.e1), D(q.e2)); return true; }

// uma cor do modelo, já com a matrícula; r: sorteio, para um lugar de estacionamento dar o mesmo carro a toda a gente
export const corDe = (type, r = Math.random) => { const t = TYPES[type], c = t.cols[r() * t.cols.length | 0]; return t.m || t.mota && !t.pe ? naCor(c, chapaAoCalhas(type, t.m || t.mota, r)) : c; };
export class Vehicle {
  constructor(type, x, z, h, w, color) { const t = this.t = TYPES[type]; color ??= corDe(type); Object.assign(this, { type, x, z, h, w, y: w.H(x, z, -99), vx: 0, vz: 0, vy: 0, v: 0, lat: 0, st: 0, spin: 0, pitch: 0, roll: 0, hp: t.hp, thr: 0, steer: 0, hand: 0, driver: null, ai: null, col: new THREE.Color(color), mat: new THREE.Matrix4(), hitT: 0, burn: 0, crash: 0, air: 0, skid: 0, idle: 0 }); this.pousa(); }
  // Chão debaixo dos eixos. O relevo é contínuo; os lancis e os patamares são degraus, por isso vão à parte (lf, lb, lr), para cada eixo os subir com calma.
  solo() {
    const w = this.w, { x, z } = this, a = this.t.half, S = Math.sin(this.h), C = Math.cos(this.h), tf = w.T0(x + S * a, z + C * a), tb = w.T0(x - S * a, z - C * a), tr = w.T0(x - C * .7, z + S * .7), tl = w.T0(x + C * .7, z - S * .7);
    return { tf, tb, r: Math.atan2(tl - tr, 1.4), lf: w.H(x + S * a, z + C * a, this.y) - tf, lb: w.H(x - S * a, z - C * a, this.y) - tb, lr: this.t.bike ? 0 : clamp(Math.atan2(w.H(x + C * .7, z - S * .7, this.y) - tl - w.H(x - C * .7, z + S * .7, this.y) + tr, 1.5), -.12, .12) };
  }
  // Suspensão: aproxima cada eixo do chão que tem por baixo. Sem dt, o carro fica logo assente: ao aparecer, ou quando é mudado de sítio.
  molas(dt) {
    const g = this.solo(), eixo = (de, para) => dt === undefined || Math.abs(para - de) > .6 ? para : damp(de, para, 15, dt); this.lf = eixo(this.lf, g.lf); this.lb = eixo(this.lb, g.lb); this.lr = dt === undefined ? g.lr : damp(this.lr, g.lr, 7, dt);
    this.mexe = Math.abs(this.lf - g.lf) + Math.abs(this.lb - g.lb) + Math.abs(this.lr - g.lr) > .006; g.y = (g.tf + g.tb + this.lf + this.lb) / 2 + .02; g.p = -Math.atan2(g.tf + this.lf - g.tb - this.lb, this.t.half * 2); g.r = this.t.bike ? 0 : g.r + this.lr; if (this.fu) { const c = cantos(this); g.y += c.y; g.p += c.p; g.r += c.r; } return g;
  }
  pousa(dt) { const g = this.molas(dt); this.y = g.y; this.pitch = g.p; this.roll = g.r; this.vy = this.air = 0; }
  get speed() { return Math.hypot(this.vx, this.vz); }
  step(dt, solid = true) {
    const t = this.t, w = this.w, on = this.hp > 0 && !this.afogado; let fx = Math.sin(this.h), fz = Math.cos(this.h), v = this.vx * fx + this.vz * fz, u = this.vx * -fz + this.vz * fx; this.crash=0;this.crashTipo='parede'; if (this.air) this.skid=0; this.ax = this.vx; this.az = this.vz;   // ax, az: como ia antes de bater
    const mota=t.bike && !t.pe && !this.ai; const d = !t.bike && !t.trator && !this.ai ? dinamica(this) : null;
    const steerMax = t.bike ? .5 : .6 * (d?.direcao ?? 1); if (this.sb > .1 && this.ai) { this.thr = 0; this.steer = (this.sbk & 1 ? -1 : 1) * (this.sbk > 1 ? -1 : 1) * .9; } /* quem vai no trânsito apanha um susto e mexe o volante ao contrário do que devia */ this.st = damp(this.st, clamp(this.steer, -1, 1), mota ? 6.5 : d ? 15 : 9, dt);
    if (this.fu) esvazia(this, dt); const carro = !t.bike && !t.trator; if (this.cp || this.fu && carro && !this.air) { [v, u] = this.cp ? capota(this, dt) : rodas(this, dt, on && !this.morto ? this.thr : 0); fx = Math.sin(this.h); fz = Math.cos(this.h); if (this.bate) { this.crash = this.bate; this.bate = 0; } }
    else if (!this.air) {
      const th = on ? this.thr : 0; if (th * v < -.5) v += Math.sign(th) * 17 * (d?.travagem ?? 1) * dt; else if (th) v += th * t.acc * (d?.motor ?? (mota?1+.12*(this.tune||0):1)) * (th < 0 ? .7 : 1) * Math.max(0, 1 - Math.abs(v) / (th < 0 ? 9 : t.max * (d?.ponta ?? (mota?1+.055*(this.tune||0):1)) * (this.rough ? .62 : 1))) * dt;
      const slope = w.T0(this.x + fx, this.z + fz) - w.T0(this.x - fx, this.z - fz); v -= slope * 2.6 * dt * (Math.abs(v) > .3 || th ? 1 : 0);
      if (this.hand) v -= Math.sign(v) * Math.min(Math.abs(v), (d?.tipo==='Drift'?3.8:d?.tipo==='Aderência'?11:8)*dt); v -= v * (.12 + (this.rough ? .25 : 0)) * dt; if (!th) v -= Math.sign(v) * Math.min(Math.abs(v), (this.driver ? 1.6 : 5) * dt);
      const ang = this.st * steerMax / (1 + Math.abs(v) * .045); let yaw = v / (t.half * 2 * .95) * Math.tan(ang); const lim = (this.hand ? 17 : 12.5) / Math.max(4, Math.abs(v)); yaw = clamp(yaw, -lim, lim); if (mota) yaw=curvaMota(this,v,dt); else if(d) yaw=direcaoCarro(this,v,dt,d); else if (this.hand && Math.abs(v) > 5) yaw *= 1.35; if (this.fu) { yaw += abana(this, dt); v -= Math.sign(v) * Math.min(Math.abs(v), .9 * dt); }
      this.yaw = yaw; const nh = this.h + yaw * dt * -1; const wx = fx * v - fz * u, wz = fz * v + fx * u; this.h = nh; fx = Math.sin(nh); fz = Math.cos(nh); v = wx * fx + wz * fz; u = wx * -fz + wz * fx; const u0 = u; u *= Math.exp(-(mota ? (this.hand ? 2.45 : this.rough ? 5.2 : 14.5) : d?arrastoLateral(this,v,dt,d):this.hand ? 1.5 : this.rough ? 4 : 7.5) * dt); if(d||mota) {
        const perda=Math.min(Math.abs(v),Math.abs(u0-u)*(d?.tipo==='Drift'?.012:this.hand?.19:.035));
        v-=Math.sign(v)*perda;
      } else v += Math.sign(v) * Math.abs(u0 - u) * .22; if(d?.tipo==='Drift'&&Math.abs(v)<.8&&Math.abs(u)<.35&&!th)u=0; this.skid = Math.abs(u);
    }
    this.v = v; this.lat = u; this.vx = fx * v - fz * u; this.vz = fz * v + fx * u;
    const B=caixaCarro(this), D = Math.hypot(this.vx, this.vz) * dt, n = Math.max(1, Math.ceil(D / (this.ai ? .7 : .42)));
    // paredes: quem conduz bate e pára; os carros do trânsito afastam-se aos poucos, para não darem puxões nas esquinas apertadas
    for (let k = 0; k < n; k++) { this.x += this.vx * dt / n; this.z += this.vz * dt / n; if (solid) for (const s of t.m ? EIXOS : t.half > .8 ? [1, -1, 0] : [1, -1]) { const raio=t.m?B.W:t.r, raioZ=t.m?(s>=0?B.frente:B.tras)-raio:t.half, ox=fx*s*raioZ+(t.m?fz*B.cx:0),oz=fz*s*raioZ-(t.m?fx*B.cx:0), h = w.push(this.x + ox, this.z + oz, raio, this.y + .3); if (h.n) { const ex = h.px - ox - this.x, ez = h.pz - oz - this.z, m = this.ai?.kind === 'traffic' ? clamp(1.5 * dt / (Math.hypot(ex, ez) || 1), .3, 1) : 1; this.x += ex * m; this.z += ez * m; const vn = this.vx * h.x + this.vz * h.z; if (vn < 0) { this.vx -= h.x * vn * 1.25; this.vz -= h.z * vn * 1.25; this.vx *= 1 - .6 * dt; this.vz *= 1 - .6 * dt; if (-vn > this.crash) { amolga(this, -h.x, -h.z, -vn);const tang=Math.abs(this.vx*h.z-this.vz*h.x);this.crashTipo=tang>-vn*1.35?'raspao':'parede'; } this.crash = Math.max(this.crash, -vn); if (s) { const c = (fx * h.z - fz * h.x) * s; this.h += clamp(-vn, 0, 8) * .012 * -Math.sign(c); } } } } }
    CAIA.limita(this, 25, w);
    const g = this.molas(dt); this.vy -= 13 * dt; let y = this.y + this.vy * dt;
    // As rodas acompanham o chão. Só levanta quem passa uma lomba muito depressa, ou quando o chão acaba.
    const bo = boia(this, dt, w, g.y); if (bo) { this.vy = 0; this.air = 0; this.y = damp(this.y, bo.y, this.y > bo.y + .3 ? 6 : 3, dt); this.pitch = damp(this.pitch, bo.y > g.y + .05 ? bo.nariz : g.p, 2, dt); this.roll = damp(this.roll, bo.y > g.y + .05 ? Math.sin(this.agua * 1.1) * .035 : g.r, 2, dt); return; }
    if (!this.air && y > g.y && y - g.y < .4 && (this.ai || this.vy < 2.4)) y = g.y;
    if (y <= g.y) { if (this.air > .35 && -this.vy*.5>this.crash){this.crash=-this.vy*.5;this.crashTipo='chao';} y = g.y; this.vy = clamp((g.tf - g.tb) / (t.half * 2) * v, -6, 6); this.air = 0; } else this.air += dt; this.y = y;
    if (!this.air) { this.pitch = damp(this.pitch, g.p - clamp(this.thr * .02, -.03, .03), 14, dt); this.roll = damp(this.roll, mota ? (this.inclinacao || 0) : t.bike ? clamp((this.yaw || 0) * v * .07, -.6, .6) : g.r - clamp((this.yaw || 0) * v * .006, -.07, .07) * (this.fu ? 1.6 : 1), mota?5:12, dt); }
    this.spin += v * dt; if (!this.ensaio && this.crash > 4) this.hp -= (this.crash - 3) * 1.8 * (t.trator ? .4 : 1) * (this.tough === undefined ? 1 : Math.min(1, this.tough));
  }
}
const EIXOS = [1, -1, 0, .5, -.5];
export function bump(a, b) {
  if(a.ensaio||b.ensaio) return 0;
  const hit = contacto(a,b);
  if (!hit) return 0;
  let imp = 0;
  { const {nx,nz,o,i,j} = hit; const ma = a.t.mass, mb = b.t.mass, k = mb / (ma + mb); a.x -= nx * o * k; a.z -= nz * o * k; b.x += nx * o * (1 - k); b.z += nz * o * (1 - k);
    const vn = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz; if (vn > 0) {const tang=Math.abs((a.vx-b.vx)*nz-(a.vz-b.vz)*nx);a.crashTipo=b.crashTipo=tang>vn*1.25?'raspao':'carro'; amolga(a,nx,nz,vn); amolga(b,-nx,-nz,vn); const J = vn * 1.3; a.vx -= nx * J * k; a.vz -= nz * J * k; b.vx += nx * J * (1 - k); b.vz += nz * J * (1 - k); a.h += (i * (Math.sin(a.h) * nz - Math.cos(a.h) * nx)) * vn * .006 * k; b.h -= (j * (Math.sin(b.h) * nz - Math.cos(b.h) * nx)) * vn * .006 * (1 - k); imp = Math.max(imp, vn); } }
  return imp;
}

// Condução automática por perseguição de pontos. route: lista de {x,z}
// pode já apontar ao ponto seguinte do caminho? só se não houver uma esquina de casa ou a ponta de um muro pelo meio
const passa = (v, p, q) => { const dx = p.x - v.x, dz = p.z - v.z; if (dx * dx + dz * dz < 5 || dx * Math.sin(v.h) + dz * Math.cos(v.h) < 0) return true; const X = q.x - v.x, Z = q.z - v.z, l = Math.hypot(X, Z) || 1, m = v.t.r * .8 / l; return [1, -1].every(s => v.w.ray(v.x - Z * m * s, v.z + X * m * s, q.x - Z * m * s, q.z + X * m * s, v.y + .6, v.y + .6) >= 1); };
export function drive(v, dt, route, o = {}) {
  const sp = v.speed, look = 3.5 + sp * .55; while (route.length > 1 && Math.hypot(route[0].x - v.x, route[0].z - v.z) < look && (o.race || passa(v, route[0], route[1]))) route.shift(); if (!route.length) { v.thr = 0; v.hand = 1; return; }
  const p = route[0], a = wrap(Math.atan2(p.x - v.x, p.z - v.z) - v.h); let max = o.max || 11; max *= clamp(1.35 - Math.abs(a), .3, 1);
  // trava antes das curvas: raio de cada curva à frente e distância que falta
  for (let i = 0, D = Math.hypot(p.x - v.x, p.z - v.z); i < route.length - 4 && D < 5 + sp * sp / 11; i++) { const A = route[i], B = route[i + 2], C = route[i + 4], l1 = Math.hypot(B.x - A.x, B.z - A.z), l2 = Math.hypot(C.x - B.x, C.z - B.z), t = Math.abs(wrap(Math.atan2(C.x - B.x, C.z - B.z) - Math.atan2(B.x - A.x, B.z - A.z))); if (t > .12) max = Math.min(max, Math.sqrt((o.race ? 6.5 : 4) * Math.max(3, (l1 + l2) / 2) / t + 2 * 5.5 * Math.max(0, D - 2))); D += Math.hypot(route[i + 1].x - A.x, route[i + 1].z - A.z); }
  if (o.slow !== undefined) max = Math.min(max, o.slow);
  if (v.rev > 0) { v.rev -= dt; v.thr = -.8; v.steer = -(v.rs || 1); v.hand = 0; return; }
  if (Math.abs(a) > 2.1 && sp < 6) { v.thr = -.6; v.steer = Math.sign(a); v.hand = 0; return; }
  v.steer = clamp(-a * 1.9, -1, 1); const e = max - v.v; v.thr = e > 0 ? clamp(e * .5, .12, 1) : e < -1.5 ? -clamp(-e * .25, 0, 1) : 0; if (max < .3 && sp < 1.2) { v.thr = 0; v.hand = 1; } else v.hand = 0;
  if (sp < .7 && max > 2) { v.idle += dt; if (v.idle > 1.6) { v.idle = 0; v.rev = 1.1; v.rs = Math.sign(a) || 1; } } else v.idle = 0;
}
