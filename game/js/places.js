import { vaoOficina,oficinaFuros,montaPorta } from './oficinaPorta.js';
import { letras } from './letras.js';
import { THREE, Geo, rgb, lerp, hash, TAU } from './util.js';
import { E, roadMaterial } from './mats.js';
import { COR as C, Fac, balcony } from './houses.js';
import { PREDIOS, amarelos, coviran } from './predios.js';
import { LARGOS, largos } from './largos.js';
import { castelos } from './castelo.js';
import { bairros } from './bairros.js';
import { CANTOS, cantos } from './cantos.js';
import { SAUDE, saude } from './saude.js';
import { jardim } from './jardim.js';
import { ENSINO, ensino } from './ensino.js';
import { MISERICORDIA, misericordia } from './misericordia.js';
import { FIDALGO, fidalgo } from './fidalgo.js';
import { CACA, caca } from './caca.js';
import { BARBEARIA, barbearia } from './barbearia.js';
import { PRACALIB, liberdade } from './liberdade.js';
import { ZONAB5, zonaB5 } from './zonab5.js';
import { FABRICAS, fabricas } from './fabricas.js';
import { GARRANCHO, garrancho } from './garrancho.js';
import { JULIUS, julius } from './julius.js';
import { FARMACIA, farmacia } from './farmacia.js';
import { MOBILARIA, mobilaria } from './mobilaria.js';
import { AVENIDA, avenida } from './avenida.js';
import { IBERICA, iberica } from './iberica.js';
import { CAFETARIAJ, cafetariaJ } from './cafetariaj.js';
import { CAMELO, camelo } from './camelo.js';
import { CIDADAO, cidadao } from './cidadao.js';
import { SCASA, lar } from './lar.js';
import { CORACAO, coracao } from './coracao.js';
import { alameda } from './alameda.js';
import { estadio as montaEstadio } from './estadio.js';
import { CULTURAL, cultural } from './cultura.js';
import { PARQUE, zonaParque } from './parque.js';
import { MIRANDA, mirandacar } from './mirandacar.js';
import { SEBASTIAO, saoSebastiao } from './saosebastiao.js';
import { MUSEUS, museus } from './museus.js';
import { PORTAVILA, portaDaVila } from './portavila.js';
import { largoDoQuartel } from './quartel.js';
import { CONVENTO, convento } from './convento.js';
import { ZECA, zecaAfonso } from './zecaafonso.js';
import { CONTINENTE, continenteFora } from './continente.js';

// Edifícios e recantos próprios de Campo Maior, modelados à mão a partir do que se vê na rua.
const W = C.branco, W1 = [1, 1, 1], DK = rgb(0x24282b), STEEL = rgb(0x9aa0a2), IRON = rgb(0x1d1e1f), BRICK = rgb(0xb5563a), CREAM = rgb(0xddcfb2), LBLUE = rgb(0xc9e0e6), MUST = rgb(0xdba93a), RED = rgb(0xb8202a), TILE = rgb(0xc5623a), GLASS = rgb(0x9fb4bd), GREY = rgb(0xc6c8c6), SLATE = rgb(0x5b6b78), WOOD = rgb(0xc08a50), CONC = rgb(0xbfbbb0), LGREY = rgb(0xdcdedc);

// Edifícios eliminados do mapa junto ao estádio (removidos da geometria, colisões, mapa e vista ao longe)
export const OCULTOS = new Set([2885, 2886, 2887, 2888]);

// Como o construtor de casas trata cada edifício de referência (chave do mapa ou número do edifício).
export const SPEC = {
  ...PREDIOS, ...SAUDE, ...LARGOS, ...ENSINO, ...MISERICORDIA, ...FIDALGO, ...CACA, ...BARBEARIA, ...PRACALIB, ...ZONAB5, ...FABRICAS, ...GARRANCHO, ...JULIUS, ...MOBILARIA, ...FARMACIA, ...AVENIDA, ...IBERICA, ...CAFETARIAJ, ...CAMELO, ...CIDADAO, ...SCASA, ...CORACAO, ...CULTURAL, ...PARQUE, ...MIRANDA, ...SEBASTIAO, ...ZECA, ...MUSEUS, ...PORTAVILA, ...CONVENTO, ...CANTOS, ...CONTINENTE,
  2387: { bare:1, loja:1, h:4.2, wall:rgb(0xf1f0eb), wk:0, roof:'flat', par:.14,furos:(f,i)=>oficinaFuros(f,i,2387) },
  2121:{bare:1,loja:1,one:1,h:3.4,wall:rgb(0xe4e1d7),wk:0,roof:'flat',par:.22,furos:(f,i)=>oficinaFuros(f,i,2121)},
  571:{bare:1,loja:1,one:1,h:6.6,wall:rgb(0xe8e5da),wk:0,roof:'gable',furos:(f,i)=>oficinaFuros(f,i,571)},
  1676: { skip: 1 },
  ...Object.fromEntries([...OCULTOS].map(id => [id, { skip: 1, open: 1, nof: Array.from({ length: 16 }, (_, i) => i) }])),
  casita: { bare: 1, one: 1, open: 1, rid: 2, h: 6.15, wall: W, bh: .3, band: C.cinzaE, bk: 2, roof: 'gable', sl: .27, nof: [2], over: .3 },
  inter: { bare: 1, h: 6.4, wall: rgb(0xd0d4d3), wk: 3, roof: 'flat', par: .5, rc: GREY, rk: 10 },
  piscina: { bare: 1, h: 7.2, wall: W, wk: 0, roof: 'flat', par: .5 },
  gnr: { pub: 1, h: 3.9, floors: 1, wall: W, roof: 'flat', par: .5, win: ['winF', C.verde], step: 2.5, ww: 1.9, wh: 1.1, sill: 1.3, nodoor: 1 },
  2013: { pub: 1, h: 4.2, floors: 1, wall: W, roof: 'flat', par: .5, win: ['winF', C.verde], step: 2.7, ww: 1.8, wh: 1.1, sill: 1.3, nodoor: 1 },
  tecni: { bare: 1, h: 8.2, wall: rgb(0xb0644a), wk: 0, roof: 'low' },
  delta: { bare: 1, h: 6.3, wall: W, bh: .4, band: SLATE, roof: 'gable', rid: 1, sl: .14, open: 1, nof: [1], over: .3 },
  deltacom: { h: 6.8, wall: rgb(0x9a9fa4), wk: 0, topc: rgb(0x4a3d4c), roof: 'low' },
  cubano: { h: 7, wall: W, wk: 0, topc: rgb(0x465a50), roof: 'low' },
2154: { pub: 1, h: 6.6, floors: 2, wall: MUST, wk: 0, roof: 'flat', par: .5, win: ['winM', DK], step: 7, ww: 1.5, wh: 1.7, nodoor: 1, rc: rgb(0xb3603f), rk: 3 },
  2151: { pub: 1, h: 6.8, floors: 2, wall: MUST, wk: 0, roof: 'flat', par: .5, win: ['winM', DK], step: 9, ww: 1.4, wh: 1.8, nodoor: 1 },
hotel: { bare: 1, h: 11.8, wall: W, roof: 'flat', par: .4, nof: [] },
  comunitario: { bare: 1, h: 3.3, wall: W, wk: 0, band: C.azulF, bh: 1.05, roof: 'flat', par: 0, nof: [0] },
  bombeiros: { bare: 1, h: 4.9, wall: W, wk: 0, band: RED, bh: .65, roof: 'flat', par: .45 },
  clubesaude: { pub: 1, h: 5.4, floors: 1, wall: W, wk: 0, band: rgb(0xa4131f), bh: .8, roof: 'flat', par: .5, win: ['winM', GLASS], step: 4, ww: 3, wh: 1.6, sill: 1.8 },
  turismo: { pub: 1, h: 3.6, floors: 1, wall: rgb(0xf1e2c2), wk: 0, band: C.terra, bh: .5, roof: 'hip', step: 3, win: ['winF', C.castanho] },
  contact: { pub: 1, h: 3.8, floors: 1, wall: W, wk: 0, band: rgb(0xc4122a), bh: .5, roof: 'flat', par: .4 },
  ...Object.fromEntries(['banc_c', 'banc_n', 'banc_s', 'banc_e'].map(k => [k, { skip: 1, open: 1, nof: Array.from({ length: 64 }, (_, i) => i) }])),
  3556: { bare: 1, one: 1, nochim: 1, h: 4.1, roof: 'flat', par: .35, wall: W, wk: 0 },
  1770: { bare: 1, h: 7.5, wall: W, wk: 0, band: rgb(0xb4b8bd), bh: 1.2, roof: 'gable', rk: 5, rc: TILE },
  1769: { bare: 1, h: 7.5, wall: W, wk: 1, band: rgb(0xb4b8bd), bh: 1.2, roof: 'gable', rk: 5, rc: TILE },
  1395: { pub: 1, h: 4, floors: 1, wall: W, wk: 0, band: C.azulC, bh: .8, roof: 'gable', rk: 5, rc: TILE, win: ['winA', W], step: 3 },
  1517: { bare: 1, nochim: 1, h: 2.75, wall: W, roof: 'hip', over: .55, rc: rgb(0xd8c3b6), rk: 3 },
  1511: { bare: 1, cafe: 1, nochim: 1, h: 2.6, wall: W, wk: 13, roof: 'hip', over: .45, rc: rgb(0x3a3f43), rk: 3 },
};

// Muros que fogem ao tipo do mapa: [x0, z0, x1, z1, altura, espessura, cor, textura, remate, recorte por cima, altura do recorte, cor do recorte]
export const MUROS = [
  [-307, -312, -254, -296, .95, .22, rgb(0xaca79c), 1, rgb(0xbdb8ad), 'cob', .55, rgb(0xb9b4a9)], [260, -856, 284, -785, .3, .2, CONC, 1, rgb(0xaeaaa0), 'mesh', 1.5, STEEL],
  [60, -815, 165, -690, 1.75, .3, BRICK, 0, rgb(0xa04a30)], [290, -760, 430, -540, .55, .28, W, 0, rgb(0xe6e2d8), 'bars', 1.75, STEEL], [470, -40, 505, 34, .6, .25, W, 0, rgb(0xe6e2d8), 'bars', 1.2, rgb(0xa8222a)],
  [240, -122, 316, -80, .55, .28, rgb(0x9a978f), 0, rgb(0x8d8a83), 'bars', 1.5, rgb(0x202224)],   // pátio de gravilha da Avenida dos Combatentes
  [-360, -298, -306, -286, .5, .24, W, 0, rgb(0xe6e2d8), 'balu', .8, W], [-361, -286, -350, -281, .5, .24, W, 0, rgb(0xe6e2d8), 'balu', .8, W],   // muro da Loja Chinesa
  [-75, -765, -40, -735, .8, .3, CONC, 0, rgb(0xaeaaa0), 'mesh', 1.7, STEEL], [815, -60, 905, 60, 2.3, .4, W, 0, rgb(0xe0dcd2)], [415, 4, 480, 40, .75, .26, W, 0, rgb(0xe6e2d8), 'bars', 1.15, rgb(0x5a6064)]
];

export let w, H, BT, DT, FT, GT, LT, A, S, pb, X;
// ---------- peças de construção
export const P3 = (f, u, d, y) => [f.x(u, d), y, f.z(u, d)];
export const vol = (f, u0, u1, d0, d1, y0, y1, col, k = 0, o = {}) => w.wbox(f.x((u0 + u1) / 2, (d0 + d1) / 2), y0, f.z((u0 + u1) / 2, (d0 + d1) / 2), u1 - u0, y1 - y0, Math.abs(d1 - d0), f.rot, col, k, o);
export const solid = (f, u0, u1, d0, d1, top) => { const q = [[u0, d1], [u1, d1], [u1, d0], [u0, d0]].map(([u, d]) => [f.x(u, d), f.z(u, d)]); for (let i = 0; i < 4; i++) { const e = w.addEdge(...q[i], ...q[(i + 1) % 4], top); if (e) e.tel = w.addTeto(q, () => top, top); } };
export const sg = (f, key, c, y, L, d = .07) => { const h = L / S[key].k; f.sign(key, c - L / 2, c + L / 2, y, y + h, d); return h; };
export const bx = (x, y, z, L, h, D, rot, col, T = DT) => T.at(x, z).box(x, y, z, L, h, D, col, pb, rot);
export const pole = (x, y, z, h, r, col, T = DT, n = 6) => T.at(x, z).lathe(x, y, z, [[r, 0], [r, h]], n, col, pb);
export const beam = (T, a, b, t, col) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1, v = Math.abs(d[1] / l) > .9 ? [1, 0, 0] : [0, 1, 0], cr = (p, q) => { const r = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], m = Math.hypot(...r) || 1; return r.map(o => o / m * t); }, e = cr(d, v), g = cr(d, e), G = T.at(a[0], a[2]), M = (p, q, s) => [p[0] + q[0] * s, p[1] + q[1] * s, p[2] + q[2] * s]; for (const [o, n] of [[e, g], [g, e]]) G.quad(M(a, o, -1), M(b, o, -1), M(b, o, 1), M(a, o, 1), col, pb, pb, pb, pb, n.map(o2 => o2 / t)); };
export const line = (x, z, ...p) => { const l = LT.at(x, z); for (const q of p) l.push(...q); };
export const chao = (P, k, col, lift = .08, at) => w.drape(X, [P], lift, col, at || (p => ({ aA: [p[0] + 500, p[1] + 500, 99, 0], aK: k })));
export const disco = (x, z, r, n = 20) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * TAU) * r, z + Math.sin(i / n * TAU) * r]);
export const quadF = (f, u0, u1, d0, d1) => [[u0, d0], [u1, d0], [u1, d1], [u0, d1]].map(([u, d]) => [f.x(u, d), f.z(u, d)]);
export const row = (f, item, col, n, u0, u1, y, ww, wh, o = {}) => { for (let i = 0; i < n; i++) { const c = u0 + (u1 - u0) * (i + .5) / n; if (o.frame) f.plain(DT, c - ww / 2 - .12, c + ww / 2 + .12, y - .1, y + wh + .12, (o.d || 0) + .014, o.frame); f.cut(DT, item, c - ww / 2, c + ww / 2, y, y + wh, (o.d || 0) + .034, col, o.lit ?? (hash(c, y) < .5 ? .7 : 0)); if (o.sill) f.box(FT, c - ww / 2 - .06, c + ww / 2 + .06, y - .07, y, o.d || 0, (o.d || 0) + .1, C.pedra, 'ft'); } };
// duas águas com a cumeeira perpendicular à fachada, e a empena que a fecha
const nave = (f, u0, u1, d0, d1, y, rise, col = TILE, o = .35, k = 5) => { const g = BT.at(f.x(u0, d0), f.z(u0, d0)), m = (u0 + u1) / 2, hf = (u1 - u0) / 2 + o, D = d1 - d0, e = (a, b) => ({ aF: [a, b, 0, k], aB: [0, 0, 0, .3] }), lo = y - rise * o / (hf - o), l = Math.hypot(rise, hf), n = s => [f.dx * s * rise / l, hf / l, f.dz * s * rise / l]; g.quad(P3(f, u0 - o, d0, lo), P3(f, u0 - o, d1, lo), P3(f, m, d1, y + rise), P3(f, m, d0, y + rise), col, e(0, hf), e(D, hf), e(D, 0), e(0, 0), n(-1)); g.quad(P3(f, u1 + o, d1, lo), P3(f, u1 + o, d0, lo), P3(f, m, d0, y + rise), P3(f, m, d1, y + rise), col, e(D, hf), e(0, hf), e(0, 0), e(D, 0), n(1)); };
const emp = (f, u0, u1, y0, y1, rise, d, col, k = 0, o = {}) => { const m = (u0 + u1) / 2; f.wall(u0, m, y0, y0, y1, y1 + rise, d, col, k, o); f.wall(m, u1, y0, y0, y1 + rise, y1, d, col, k, o); };
const PT = [[.72, rgb(0x0b6b3a)], [1.08, rgb(0xc4182c)]], UE = [[1.7, rgb(0x1c3f94)]], CM = [[.85, rgb(0xf4f2ea)], [.85, rgb(0x2a7a45)]];
const flag = (x, z, h, cols, rot = .7) => { const y = w.H(x, z); pole(x, y, z, h, .045, rgb(0xd4d8d8)); if (!cols) return; const g = DT.at(x, z), c = Math.cos(rot), s = Math.sin(rot); let u = .05; for (const [L, col] of cols) { const n = 2; for (let i = 0; i < n; i++) { const a = u + L * i / n, b = u + L * (i + 1) / n, q = v => Math.sin(v * 2.6) * .12, R = (v, t) => [x + c * v - s * q(v), y + h - 1.25 + t - v * .1, z + s * v + c * q(v)]; g.quad(R(a, 0), R(b, 0), R(b, 1.15), R(a, 1.15), col, pb, pb, pb, pb, [-s, .2, c]); } u += L; } w.addEdge(x - .05, z, x + .05, z, y + h, .06); };
const torre = (x, z, y, h, s0, s1, col = STEEL, t = .06, st = 3) => { const K = [[-1, -1], [1, -1], [1, 1], [-1, 1]], at = (i, v) => { const s = lerp(s0, s1, v) / 2; return [x + K[i % 4][0] * s, y + h * v, z + K[i % 4][1] * s]; }, n = Math.max(2, Math.round(h / st)); for (let i = 0; i < 4; i++) { beam(DT, at(i, 0), at(i, 1), t, col); for (let j = 0; j < n; j++) line(x, z, at(i, j / n), at(i + 1, (j + 1) / n), at(i + 1, j / n), at(i, (j + 1) / n), at(i, (j + 1) / n), at(i + 1, (j + 1) / n)); } w.addEdge(x - s0 / 2, z, x + s0 / 2, z, y + h, s0 / 2); };
// telheiro de lona em arco sobre postes em V
const tenda = (x, z, rot, L, D, col = rgb(0xdfe2e4)) => { const y = w.H(x, z), c = Math.cos(rot), s = Math.sin(rot), g = DT.at(x, z), P = (u, h, d) => [x + u * c + d * s, y + h, z - u * s + d * c], n = 6, a = t => 2.45 + Math.sin(t * Math.PI) * 1.05; for (let i = 0; i < n; i++) { const p = i / n, q = (i + 1) / n, U = v => (v - .5) * L, nn = [-Math.cos((p + q) / 2 * Math.PI) * .7 * c, 1, Math.cos((p + q) / 2 * Math.PI) * .7 * s]; for (const [d0, d1, h0, h1] of [[-D / 2, 0, -.12, .22], [0, D / 2, .22, -.12]]) g.quad(P(U(p), a(p) + h0, d0), P(U(q), a(q) + h0, d0), P(U(q), a(q) + h1, d1), P(U(p), a(p) + h1, d1), col, pb, pb, pb, pb, nn); } for (const e of [-1, 1]) { const b = P(e * (L / 2 - .1), 0, 0); pole(b[0], y, b[2], 1.3, .09, W1); for (const d of [-1, 1]) beam(DT, P(e * (L / 2 - .1), 1.2, 0), P(e * L / 2, 2.4, d * D * .46), .045, W1); w.addEdge(b[0] - .1, b[2], b[0] + .1, b[2], y + 2.4, .1); } };
export const sebe = (x, z, L, D, h, rot) => { w.wbox(x, w.H(x, z) - .2, z, L, h + .2, D, rot, rgb(0x455f2e), 9, { v0: 0 }); const c = Math.cos(rot) * L / 2, s = Math.sin(rot) * L / 2; w.addEdge(x - c, z + s, x + c, z - s, w.H(x, z) + h, D / 2); };
export const estatua = (x, z, rot, col, y0) => { const g = BT.at(x, z), e = E(14); g.lathe(x, y0, z, [[.26, 0], [.24, .5], [.2, .95], [.27, 1.25], [.25, 1.45], [.1, 1.52], [.085, 1.6]], 8, col, e); g.lathe(x, y0 + 1.56, z, [[.05, 0], [.125, .08], [.13, .2], [.07, .3], [0, .32]], 8, col, e); for (const s of [-1, 1]) g.box(x + Math.cos(rot) * .3 * s, y0 + .72, z - Math.sin(rot) * .3 * s, .11, .72, .13, col, e, rot, .9); };

// ---------- Casita, Av. Calouste Gulbenkian 33 B
function casita() {
  const b = w.B.casita, f = b.F[2], L = f.L, m = L / 2, g = Math.max(f.gy(2), f.gy(L - 2)), ev = b.eave, bs = b.mn - 1.2, a = m - 1.25, z = m + 1.25, D = -1.9, y0 = g + .6, y1 = g + 3.12, V = C.verde, st = { band: C.cinzaE, bk: 2, H: .3, seed: b.seed }, Q = (u, d) => [f.x(u, d), f.z(u, d)], RD = rgb(0xa8402f);
  f.wall(0, a, bs, bs, ev, ev, 0, W, 0, st); f.wall(z, L, bs, bs, ev, ev, 0, W, 0, st); f.box(BT, 0, L, ev - .2, ev - .02, 0, .26, W, 'fb');
  // entrada recolhida nos dois pisos
  const bk = new Fac(w, Q(a, D), Q(z, D)), le = new Fac(w, Q(a, 0), Q(a, D)), ri = new Fac(w, Q(z, D), Q(z, 0)); for (const q of [bk, le, ri]) q.wall(0, q.L, bs, bs, ev, ev, 0, W, 0, { gy: g });
  f.box(BT, a, z, y1 - .24, y1, D, 0, W, 'fb'); f.box(DT, a, z, y1, y1 + .012, D, -.02, C.terra, 't'); f.box(BT, a, z, ev - .14, ev - .02, D, .02, W, 'fb'); for (let i = 0; i < 2; i++) f.cut(DT, 'rail2', a + i * 1.25, a + (i + 1) * 1.25, y1, y1 + 1, -.05, IRON);
  f.box(DT, a, z, g - .5, y0, D, -.1, RD, 'ft'); for (let i = 0; i < 4; i++) f.box(DT, a + .16, z - .16, g - .4, y0 - (i + 1) * .125, -.1 + i * .3, .2 + i * .3, i % 2 ? RD : rgb(0xb24a37), 'ft');
  for (const u of [a, z - .16]) { const G = f.g(BT), e = E(14), p = (d, y, v) => P3(f, u + v, d, y); G.quad(p(-.1, g - .3, 0), p(1.35, g - .3, 0), p(1.35, g + .32, 0), p(-.1, y0 + .75, 0), W, e, e, e, e, [-f.dx, 0, -f.dz]); G.quad(p(1.35, g - .3, .16), p(-.1, g - .3, .16), p(-.1, y0 + .75, .16), p(1.35, g + .32, .16), W, e, e, e, e, [f.dx, 0, f.dz]); G.quad(p(-.1, y0 + .75, 0), p(1.35, g + .32, 0), p(1.35, g + .32, .16), p(-.1, y0 + .75, .16), W, e, e, e, e, [0, 1, 0]); G.quad(p(1.35, g - .3, 0), p(1.35, g - .3, .16), p(1.35, g + .32, .16), p(1.35, g + .32, 0), W, e, e, e, e, [f.nx, 0, f.nz]); beam(FT, P3(f, u + .08, -.05, y0 + 1.1), P3(f, u + .08, 1.35, g + .72), .025, IRON); for (const [d, y] of [[1.32, g + .3], [.6, y0 + .3]]) pole(f.x(u + .08, d), y, f.z(u + .08, d), .45, .02, IRON, FT); }
  bk.cut(DT, 'door1', .3, 1.25, y0, y0 + 2.12, .03, V); bk.cut(DT, 'winS', 1.6, 2.15, y0 + 1.2, y0 + 1.8, .03, W, .8); ri.cut(DT, 'door1', .5, 1.4, y0, y0 + 2.12, .03, V); bk.cut(DT, 'door1', 1.2, 2.15, y1, y1 + 2.1, .03, V); le.cut(DT, 'door1', .5, 1.4, y1, y1 + 2.1, .03, V); FT.at(f.x(m, -.9), f.z(m, -.9)).box(f.x(m, -.9), y1 - .42, f.z(m, -.9), .2, .18, .2, [1, .95, .8, 0], pb, f.rot); f.box(FT, m - .02, m + .02, y1 - .25, y1 - .24, -.92, -.88, IRON);
  for (const [p, q] of [[Q(0, 0), Q(a, 0)], [Q(z, 0), Q(L, 0)], [Q(a, 0), Q(a, D)], [Q(a, D), Q(z, D)], [Q(z, D), Q(z, 0)]]) w.addEdge(...p, ...q, ev + 1);
  w.platform(quadF(f, a, z, D, 1.2), (x, zz) => { const u = (x - f.p[0]) * f.dx + (zz - f.p[1]) * f.dz, d = (x - f.p[0]) * f.nx + (zz - f.p[1]) * f.nz; if (u < a || u > z || d > 1.12 || d < D) return null; return d < .12 ? y0 : Math.max(H(x, zz) + .07, y0 - (d - .12) * (y0 - g)); });
  // janelas do r/c com caixilho verde, painéis e varandas de ferro no 1.º piso
  for (const s of [0, 1]) { const o = u => s ? L - u : u, pn = s ? rgb(0x74614f) : rgb(0xb9aa8e); for (const u of [2.75, 6.55]) { const c = o(u); f.cut(DT, 'winF', c - .64, c + .64, g + 1.08, g + 2.06, .034, V, hash(c, 3) < .6 ? .8 : 0); f.box(FT, c - .72, c + .72, g + 1, g + 1.08, 0, .1, W, 'ftb'); }
    const c = o(6.55), e = o(2.75); f.plain(DT, c - .7, c + .7, g + 2.22, y1 + .92, .03, pn); f.cut(DT, 'winB', c - .66, c + .66, y1 + .95, y1 + 2.05, .034, W, .7); balcony(f, e - 1.15, e + 1.15, y1, { rail: ['rail2', IRON], bd: .8 }, 2.1); f.cut(DT, 'balD', e - .62, e + .62, y1 + .06, y1 + 2.16, .034, s ? W : rgb(0x3b2a22), .75); }
  f.box(FT, a - 1.05, a - .25, y1 + 1.9, y1 + 2.45, .05, .33, C.brancoS, 'tblr'); f.cut(FT, 'ac', a - 1.05, a - .25, y1 + 1.9, y1 + 2.45, .33, W1); f.lines([0, y1 - .02, .04], [a, y1 + .05, .04], [z, y1 + .05, .04], [L, y1 - .04, .04]); f.box(FT, .1, .2, g, ev - .1, 0, .1, C.brancoS, 'flr');
  for (const i of [1, 3]) { const q = b.F[i]; for (const [u, y] of [[3, g + 1.1], [7.6, g + 1.1], [3, y1 + .95], [7.6, y1 + .95]]) if (u < q.L - .6) q.cut(DT, 'winB', u - .5, u + .5, y, y + 1.05, .034, W, .4); q.box(FT, 5, 5.8, y1 + 1.2, y1 + 1.75, .05, .33, C.brancoS, 'tblr'); q.cut(FT, 'ac', 5, 5.8, y1 + 1.2, y1 + 1.75, .33, W1); }
  // a placa Casita no andar de cima, do lado esquerdo; o número fica à entrada
  const pw = 1.3, ph = pw / S.h_casita.k, pu = 4.93 - pw / 2, py = y1 + 1.12, nw = .4, nu = z + .55; f.box(DT, pu - .05, pu + pw + .05, py - .05, py + ph + .05, 0, .035, C.azulP, 'ftblr'); f.sign('h_casita', pu, pu + pw, py, py + ph, .045); le.sign('h_casita', 1.46, 1.84, y1 + 1.45, y1 + 1.45 + .38 / S.h_casita.k, .03); f.sign('h_33b', nu - nw / 2, nu + nw / 2, y0 + 1.5, y0 + 1.5 + nw / S.h_33b.k, .03);
  { const d = 5.02, u = m + 1.62, y = w.H(f.x(u, d), f.z(u, d)) + 1.02; f.sign('h_33b', u - .15, u + .15, y, y + .3 / S.h_33b.k, d); }
  for (const [c, y] of [[pu + pw / 2, py + ph + .22], [nu, y0 + 2.1]]) { f.box(FT, c - .05, c + .05, y, y + .08, 0, .2, IRON); FT.at(f.x(c, .2), f.z(c, .2)).box(f.x(c, .2), y - .16, f.z(c, .2), .17, .2, .17, [1, .92, .7, 0], pb, f.rot); }
  chao(quadF(f, a - .2, z + .2, .2, 3.2), 6, rgb(0xc9b9a0), .1); w.extraTrees.push([f.x(L - 4.2, 1.75), 3, f.z(L - 4.2, 1.75), .86], [f.x(2.2, 1.7), 11, f.z(2.2, 1.7), .7]); solid(f, a, a + .16, -.1, 1.35, g + 1.1); solid(f, z - .16, z, -.1, 1.35, g + 1.1);
  w.casita = { x: f.x(m + .4, 6.2), z: f.z(m + .4, 6.2), dx: f.x(m, -.8), dz: f.z(m, -.8), py, h: Math.atan2(-f.nx, -f.nz), nx: f.nx, nz: f.nz, tx: f.dx, tz: f.dz };
}

// ---------- Delta: sede na avenida, com passagem para carros
function delta() {
  const b = w.B.delta, f = b.F[1], L = f.L, g = f.gy(L / 2), ev = b.eave, bs = b.mn - 1.2, a = L * .27, z = L * .82, y1 = g + 3.15, D = -9, st = { band: SLATE, H: .42, seed: .4 }, Q = (u, d) => [f.x(u, d), f.z(u, d)];
  f.wall(0, a, bs, bs, y1, y1, 0, W, 0, st); f.wall(z, L, bs, bs, y1, y1, 0, W, 0, st); f.wall(0, L, y1, y1, ev, ev, 0, W, 0, { gy: y1 - 5 }); f.box(BT, 0, L, ev - .2, ev, 0, .35, W, 'fb'); const bk = new Fac(w, Q(a, D), Q(z, D)), le = new Fac(w, Q(a, 0), Q(a, D)), ri = new Fac(w, Q(z, D), Q(z, 0)); for (const q of [bk, le, ri]) q.wall(0, q.L, bs, bs, y1, y1, .01, rgb(0xd5d8d8), 0, { ...st, gy: g }); f.box(DT, a, z, y1 - .02, y1, D, 0, rgb(0xb9bcbc), 'b'); bk.cut(DT, 'gar2', .4, bk.L - .4, g, g + 2.8, .04, C.cinzaE); for (let i = 1; i < 4; i++) FT.at(f.x(L / 2, -i * 2.2), f.z(L / 2, -i * 2.2)).box(f.x(L / 2, -i * 2.2), y1 - .1, f.z(L / 2, -i * 2.2), 1.1, .06, .2, [1, 1, .9, 0], pb, f.rot);
  for (const [p, q] of [[Q(0, 0), Q(a, 0)], [Q(z, 0), Q(L, 0)], [Q(a, 0), Q(a, D)], [Q(a, D), Q(z, D)], [Q(z, D), Q(z, 0)]]) w.addEdge(...p, ...q, ev + 1); w.delta = { x: f.x(L * .12, 1.6), z: f.z(L * .12, 1.6), h: Math.atan2(f.nx, f.nz), px: f.x(L / 2, 6), pz: f.z(L / 2, 6) };
  chao(quadF(f, a - .3, z + .3, D, 2.6), 1, rgb(0x77726b), .14); f.box(DT, 0, L, y1 + .02, y1 + .14, 0, 1.15, W); for (const y of [.35, .6, .85, 1.1]) f.box(DT, 0, L, y1 + y, y1 + y + .035, 1.1, 1.14, STEEL, 'ftb'); for (let u = .05; u <= L; u += L / 6) f.box(DT, u, u + .05, y1 + .1, y1 + 1.15, 1.09, 1.15, STEEL, 'flr');
  for (const u of [L * .44, L * .74]) { f.plain(DT, u - 1, u + 1, y1 + .14, y1 + 2.4, .02, SLATE); f.cut(DT, 'balD', u - .92, u - .02, y1 + .16, y1 + 2.32, .035, LGREY, .8); f.cut(DT, 'balD', u + .02, u + .92, y1 + .16, y1 + 2.32, .035, LGREY, .8); }
  for (let i = 0; i < 15; i++) f.box(DT, .1, a - .35, y1 + .2 + i * .19, y1 + .3 + i * .19, .03, .1, SLATE, 'ftb'); { const G = f.g(DT), c = (a - .25) / 2 + .1, y = y1 + .9; G.tri(P3(f, c - .8, .14, y), P3(f, c + .8, .14, y), P3(f, c, .14, y + 1.35), rgb(0xc4122a), pb, pb, pb, [f.nx, 0, f.nz]); } sg(f, 'h_deltar', L * .59, ev - .72, 3.6); f.cut(DT, 'winF', .7, a - .7, g + 1.2, g + 2.2, .034, W, .6); f.cut(DT, 'cartaz', z + .35, L - .35, g + .75, g + 2.35, .034, W1); sg(f, 'h_delta', z + (L - z) / 2, g + 2.45, 1.5);
  for (const [i, q] of [[0, b.F[0]], [2, b.F[2]]]) row(q, 'winB', W, 5, 1, q.L - 1, y1 + .9, 1.2, 1.15);
}

// ---------- supermercados
function totem(x, z, h, key, L, col, key2) { const y = w.H(x, z), a = near(x, z), k = S[key].k, hh = L / k; bx(x, y, z, L * .32, h - hh - .2, .35, a, rgb(0xe4e6e6)); bx(x, y + h - hh - .35, z, L + .3, hh + .5, .42, a, col); for (const s of [0, Math.PI]) face(key, x + Math.sin(a + s) * .23, z + Math.cos(a + s) * .23, y + h - hh - .1, L, a + s); if (key2) for (const s of [0, Math.PI]) face(key2, x + Math.sin(a + s) * .2, z + Math.cos(a + s) * .2, y + h - hh - 1.9, L * .66, a + s); w.addEdge(x - L * .16, z, x + L * .16, z, y + h, .2); }
export function face(key, x, z, y, L, a, col = W1) { const nx = Math.sin(a), nz = Math.cos(a), r = S[key]; GT.at(x, z).face(x - nz * L / 2, z + nx * L / 2, x + nz * L / 2, z - nx * L / 2, y, y + L / r.k, nx, nz, r, col); }
function near(x, z) { let b = 0, d = 60; for (const r of w.roads) if (r.drive) for (let i = 0; i + 1 < r.pts.length; i++) { const p = r.pts[i], D = Math.hypot(p.x - x, p.z - z); if (D < d && r.w > 5) { d = D; b = Math.atan2(p.x - x, p.z - z); } } return b; }

function intermarche() {
  const b = w.B.inter, f = b.F[1], q = b.F[0], ev = b.eave, top = ev + .5; for (const [t, m] of [[f, .5], [q, .72]]) { const L = t.L, g = Math.max(t.gy(1), t.gy(L - 1)), c = L * m; t.box(DT, -.12, L + .12, ev - 1.7, top, 0, .3, rgb(0xc9ccca)); t.box(DT, -.14, L + .14, ev - 1.72, ev - 1.4, 0, .34, RED); t.box(BT, 0, L, g - .3, g + .6, 0, .12, W, 'ft'); const h = sg(t, 'h_inter', c, ev - 1.25, 7.4, .33); t.box(DT, c - 3.8, c + 3.8, ev - 1.33, ev - 1.17 + h, .28, .32, RED); }
  const L = f.L, g = Math.max(f.gy(1), f.gy(L - 1)); row(f, 'shop1', W, 5, 5, 19, g + .15, 2.65, 2.6, { lit: .9, d: .1 }); f.cut(DT, 'sdoor', 11, 12, g, g + 2.6, .16, W1, .9); f.cut(DT, 'sdoor', 12, 13, g, g + 2.6, .16, W1, .9); f.box(DT, 4.4, 19.6, g + 2.95, g + 3.12, 0, 2.4, rgb(0xb9bdbc)); for (const u of [4.8, 12, 19.2]) pole(f.x(u, 2.2), g - .2, f.z(u, 2.2), 3.2, .08, W1); w.interDoor = { x: f.x(12, 2), z: f.z(12, 2) };
  row(q, 'winM', GLASS, 4, 3, q.L - 9, g + 1.4, 2.8, 1, { d: .12 }); q.cut(DT, 'roll', q.L - 7.5, q.L - 3.5, q.gy(q.L - 5), q.gy(q.L - 5) + 3, .13, C.cinzaP); q.box(FT, q.L - 9, q.L - 8.2, g + 1.1, g + 1.8, .1, .35, RED); totem(-364, -346, 8, 'h_inter', 3.8, RED);
  { const x = -339, z = -347, y = w.H(x, z), a = near(-345, -350) || 0; for (const s of [-2.6, 2.6]) pole(x + s, y, z, 3, .1, STEEL); bx(x, y + 2.7, z, 7, 3.2, .2, 0, rgb(0x34383a)); for (const s of [1, -1]) DT.at(x, z).face(x - 3.4 * s, z + .12 * s, x + 3.4 * s, z + .12 * s, y + 2.8, y + 5.8, 0, s, A.cartaz, W1); w.addEdge(x - 3, z, x + 3, z, y + 6, .1); }
  w.vagas = w.vagas || []; for (let i = 0; i < 9; i++) w.vagas.push([-352 + i * 2.6, -352, 0, .6]); for (let i = 0; i < 7; i++) w.vagas.push([-350 + i * 2.6, -341.5, Math.PI, .5]);
}

function galp() {
  const OR = rgb(0xf26a1b), x = -175.9, z = -343.9, a = -.42, y = w.H(x, z), c = Math.cos(a), s = Math.sin(a), P = (u, d) => [x + u * c + d * s, z - u * s + d * c], g = DT.at(x, z), f = new Fac(w, P(-6.2, 3.6), P(6.2, 3.6)), k = new Fac(w, P(6.2, -3.6), P(-6.2, -3.6)), e = new Fac(w, P(6.2, 3.6), P(6.2, -3.6)), q = new Fac(w, P(-6.2, -3.6), P(-6.2, 3.6)); bx(x, y + 4.35, z, 12.4, .95, 7.2, a, rgb(0xf4f4f1)); for (const t of [f, k, e, q]) { t.box(DT, 0, t.L, y + 4.42, y + 5.08, 0, .06, OR, 'ftb'); t.sign('h_galp', t.L / 2 - .75, t.L / 2 + .75, y + 4.44, y + 5.05, .08); }
  g.box(x, y + 4.32, z, 11.6, .03, 6.4, rgb(0xe8e9e6), pb, a); for (const u of [-4, 0, 4]) for (const d of [-1.6, 1.6]) { const p = P(u, d); g.box(p[0], y + 4.28, p[1], .9, .05, .5, [1, 1, .92, 0], pb, a); }
  for (const u of [-3.6, 3.6]) { const p = P(u, 0); bx(p[0], y - .1, p[1], 1.3, .28, 3.6, a, rgb(0xd9d8d2)); for (const d of [-1.45, 1.45]) { const o = P(u, d); pole(o[0], y, o[1], 4.4, .13, rgb(0xeeeeea)); } for (const d of [-.6, .6]) { const o = P(u, d); bx(o[0], y + .18, o[1], .85, 1.65, .62, a, OR); bx(o[0], y + 1.1, o[1], .88, .5, .5, a, DK); bx(o[0], y + 1.83, o[1], .9, .22, .66, a, rgb(0xf4f4f1)); } w.addEdge(...P(u, -1.8), ...P(u, 1.8), y + 2, .6); }
  totem(-173.6, -338.5, 7.5, 'h_galp', 2.3, OR, 'h_preco'); w.galp = { x: P(0, 0)[0], z: P(0, 0)[1] };
  // largo todo em cubo, laje de betão por baixo da pala e passagens a cubo branco
  chao([[-184.2, -336.4], [-179.4, -336.5], [-171.3, -335.7], [-162.4, -333.8], [-154.4, -330.3], [-150.3, -333], [-150.6, -343.2], [-155, -344.7], [-164.8, -350.3], [-165.9, -348.6], [-177, -354], [-180.2, -354], [-181.6, -347]], 1, rgb(0x8a867e), .058);
  chao([P(-7.2, -4), P(7.2, -4), P(7.2, 4), P(-7.2, 4)], 14, rgb(0xa3a19b), .07); const tinta = () => ({ aA: [0, 0, 1, 0], aK: 27 });
  for (const [ax, az, bx_, bz, n] of [[-169.6, -337.4, -156.2, -332.7, 12], [-190.6, -337.6, -183.4, -337.9, 7]]) { const L = Math.hypot(bx_ - ax, bz - az), ux = (bx_ - ax) / L, uz = (bz - az) / L; for (let i = 0; i < n; i++) { const t = (i + .5) / n * L, X = ax + ux * t, Z = az + uz * t, R = (p, q) => [X + ux * p - uz * q, Z + uz * p + ux * q]; chao([R(-.26, -1.1), R(.26, -1.1), R(.26, 1.1), R(-.26, 1.1)], 27, rgb(0xdedbd2), .078, tinta); } }
  // canteiro com arbustos, mastros e bandeiras
  chao([[-182.8, -338.2], [-172.4, -337], [-173.4, -339.7], [-182, -342]], 17, rgb(0x5f7a35), .12); for (const [X, Z, L, D, h] of [[-181.2, -339.6, 2.2, 1.7, .8], [-179, -339.4, 2.1, 1.9, 1], [-176.9, -338.8, 2.2, 1.8, .85], [-175.1, -338.4, 1.5, 1.4, .7]]) sebe(X, Z, L, D, h, .1);
  w.extraTrees.push([-178, 14, -340.2, 1], [-149.4, 4, -338.6, 1.75]); for (const X of [-181.8, -180.3]) { const Y = w.H(X, -338.6); pole(X, Y, -338.6, 6.4, .04, rgb(0xdfe3e4), FT, 5); bx(X + .34, Y + 4.1, -338.6, .6, 2.1, .03, 0, OR, FT); }
  // loja com faixa laranja e as duas oficinas
  const b = w.B[3556]; if (b) { const t = b.F[7], o = b.F[1], y1 = t.gy(6), y2 = Math.min(o.gy(.5), o.gy(10)), AZ = rgb(0x8d9fab), VI = rgb(0x4f5d67);
    for (const [p, q] of [[.9, 3.6], [3.9, 6.6], [9, 11.4]]) { t.box(DT, p - .1, q + .1, y1 + .4, y1 + .5, 0, .12, rgb(0xe6e4de), 'ft'); t.cut(DT, 'shop1', p, q, y1 + .5, y1 + 2.45, .04, C.bco, .85); } t.cut(DT, 'sdoor', 7.1, 8.5, y1 + .02, y1 + 2.4, .04, C.bco, .85);
    t.box(DT, .3, t.L - .3, y1 + 2.7, y1 + 3.35, 0, .4, OR, 'ftblr'); sg(t, 'h_galp', t.L - 2.2, y1 + 2.72, 1.45, .42);
    for (const [p, q, k] of [[.45, 5.35, 'h_sauto'], [5.95, 10.85, 'h_fds']]) { o.cut(DT, 'gar2', p, q, y2, y2 + 2.65, .04, AZ); o.plain(DT, p + .12, q - .12, y2 + 1.6, y2 + 2.1, .05, VI); for (let u = p + .6; u < q - .3; u += .62) o.plain(DT, u - .03, u + .03, y2 + 1.55, y2 + 2.15, .055, AZ); sg(o, k, (p + q) / 2, y2 + 2.82, 4.7); } }
}

// ---------- serviços públicos
function gnr() {
  const b = w.B.gnr, f = b.F[1], g = f.gy(f.L / 2), L = f.L, T = rgb(0x7a4a36); // corpo de entrada com cobertura inclinada
  { const y0 = g - 1, n = { gy: g }, d0 = -9, d1 = .1, ya = g + 6.3, yb = g + 4.7, lo = 2.2, hi = L + .6, fr = new Fac(w, [f.x(lo, d1), f.z(lo, d1)], [f.x(hi, d1), f.z(hi, d1)]), sd = new Fac(w, [f.x(hi, d1), f.z(hi, d1)], [f.x(hi, d0), f.z(hi, d0)]), bk = new Fac(w, [f.x(hi, d0), f.z(hi, d0)], [f.x(lo, d0), f.z(lo, d0)]), sl = new Fac(w, [f.x(lo, d0), f.z(lo, d0)], [f.x(lo, d1), f.z(lo, d1)]); fr.wall(0, fr.L, y0, y0, yb, ya, 0, W, 0, n); bk.wall(0, bk.L, y0, y0, ya, yb, 0, W, 0, n); sd.wall(0, sd.L, y0, y0, ya, ya, 0, W, 0, n); sl.wall(0, sl.L, y0, y0, yb, yb, 0, W, 0, n); BT.at(f.x(L / 2, 0), f.z(L / 2, 0)).quad(P3(f, lo - .1, d1 + .15, yb), P3(f, hi + .1, d1 + .15, ya), P3(f, hi + .1, d0 - .1, ya), P3(f, lo - .1, d0 - .1, yb), GREY, E(10), E(10), E(10), E(10), [0, 1, 0]);
    sd.plain(DT, .8, sd.L - .6, g, g + 5.4, .03, T); sd.cut(DT, 'sdoor', 2.6, 3.8, g + .05, g + 2.7, .06, W1, .9); sd.cut(DT, 'shop1', 4, 7, g + .3, g + 2.7, .06, W1, .8); fr.plain(DT, .5, 5.2, g + 1.9, g + 2.7, .03, DK); row(fr, 'winM', C.cinzaP, 3, .6, 5.1, g + 1.95, 1.4, .7, { d: .02 }); fr.cut(DT, 'gar2', fr.L - 3, fr.L - 1.4, g, g + 1.5, .04, C.brancoS); sd.box(BT, 0, .4, g - .5, ya, 0, 3, W); sd.box(BT, 0, sd.L, ya - .35, ya, 0, 3, W); solid(sd, 0, .4, 0, 3, ya); }
  // muro cor de tijolo com o emblema, portão e mastro
  const n = b.F[4], m = [f.x(L + 9, -.4), f.z(L + 9, -.4)], z = [f.x(L + 24, -.4), f.z(L + 24, -.4)], v = new Fac(w, m, z), y = v.gy(1); vol(v, 0, v.L, -.35, 0, y - .8, y + 2.7, BRICK, 0, { tcol: rgb(0x9a4a32) }); solid(v, 0, v.L, -.35, 0, y + 3); sg(v, 'h_gnr2', v.L * .42, y + 1.35, 1.5); sg(v, 'h_gnr', v.L * .42, y + .8, 5.2); flag(v.x(3, 1.6), v.z(3, 1.6), 8, PT, .4); const gt = new Fac(w, [f.x(L + 1.6, -5), f.z(L + 1.6, -5)], [f.x(L + 8.8, -5), f.z(L + 8.8, -5)]); gt.cut(DT, 'gate2', 0, gt.L, gt.gy(2), gt.gy(2) + 1.9, 0, DK); w.addEdge(...gt.p, ...gt.q, gt.gy(2) + 2, .08); torre(118, -776, w.H(118, -776), 24, 1.1, .5); w.gnr = { x: f.x(L + 5, 1.6), z: f.z(L + 5, 1.6) };
}


function bombeiros() {
  const b = w.B.bombeiros, f = b.F[1], q = b.F[4], L = f.L, ev = b.eave, top = ev + .45, g = Math.max(f.gy(4), f.gy(L - 4)), GR = rgb(0xa9acac); // letras cinzentas B. V. C. M. sobre os portões vermelhos
  f.box(BT, L * .3, L * .82, g + 3.35, top + .05, 0, 1.5, W, 'fblrt'); for (let i = 0; i < 4; i++) { const a = L * .34 + i * 4.3; f.cut(DT, 'gar2', a, a + 4, g, g + 3.3, .05, RED); for (const u of [a + .9, a + 2.9]) f.cut(DT, 'winS', u - .3, u + .3, g + 1.7, g + 2, .07, GLASS); } f.box(DT, L * .34 - .25, L * .34 + 17.3, g, g + 3.45, 0, .04, rgb(0x8a1820), 'f'); sg(f, 'h_bvcm', L * .56, g + 4, 7.2, 1.53); sg(f, 'h_bomb', L * .56, g + 3.5, 6.6, 1.53);
  for (const u of [L * .3 + .4, L * .82 - .4]) { const x = f.x(u, 1.2), z = f.z(u, 1.2), G = BT.at(x, z); G.lathe(x, g - .3, z, [[.42, 0], [.42, .95]], 12, RED, E(14)); G.lathe(x, g + .6, z, [[.4, 0], [.4, 2.9]], 12, W, E(14)); w.addEdge(x - .1, z, x + .1, z, g + 3, .4); } row(q, 'winF', C.castanho, 7, 1.2, q.L - 1.2, q.gy(q.L / 2) + 1.5, 1.7, 1.1, { sill: 1 }); f.cut(DT, 'winF', 1.5, 4, g + 1.7, g + 2.6, .035, C.castanho, .7); f.cut(DT, 'sdoor', 5.4, 6.5, g, g + 2.3, .04, W1, .8); f.cut(DT, 'winF', L - 5.5, L - 2.5, g + 1.8, g + 2.6, .035, C.castanho, .6);
  // quartel atrás, torre de treino com antena, sebes e palmeiras
  { const x = 507, z = 9, y = w.H(x, z); w.wbox(x, y - .5, z, 3.4, 13, 3.4, .1, W, 0, { H: .8, band: RED }); for (let i = 0; i < 4; i++) for (const a of [0, 1.571, 3.1416, 4.712]) { const r = a + .1; bx(x + Math.sin(r) * 1.7, y + 1.6 + i * 2.8, z + Math.cos(r) * 1.7, 1.2, 1.5, .08, r, DK); } torre(x, z, y + 12.5, 14, .7, .4, STEEL, .04, 2); for (const [h, r] of [[20, .3], [23, 1.4], [24.5, 2.8]]) bx(x + Math.cos(r) * .5, y + h, z + Math.sin(r) * .5, .28, 1.7, .16, r, rgb(0xe9ebeb)); w.addEdge(x - 1.7, z, x + 1.7, z, y + 13, 1.7); }
  for (let i = 0; i < 3; i++) { const u = L + 4 + i * 5, x = f.x(u, 3.3), z = f.z(u, 3.3); if (!w.push(x, z, .5).n) w.extraTrees.push([x, 4, z, .95 + i * .06]); sebe(f.x(u + 2.5, 3.5), f.z(u + 2.5, 3.5), 2.6, 1.1, .55, f.rot); } autotanque(f.x(L * .5, 3.1), f.z(L * .5, 3.1), Math.atan2(f.dx, f.dz)); w.bomb = { x: f.x(L * .2, 3), z: f.z(L * .2, 3) };
  flag(q.x(1, 2), q.z(1, 2), 7, PT, 1.2);
}
function autotanque(x, z, h) { const y = w.H(x, z), r = h - Math.PI / 2, g = DT.at(x, z), c = Math.sin(h), s = Math.cos(h), B = (l, dy, d, L, hh, D, col) => { const X2 = x + c * l + s * d, Z2 = z + s * l - c * d; g.box(X2, y + dy, Z2, L, hh, D, col, pb, r); }; B(0, .55, 0, 7.4, .3, 2.3, DK); B(-1.1, .85, 0, 5.1, 2, 2.4, RED); B(-1.1, 1.5, 0, 5.12, .28, 2.42, rgb(0xf2f2ee)); B(2.65, .85, 0, 2, 2.05, 2.35, RED); B(3.1, 1.7, 0, 1.16, .85, 2.37, rgb(0x2a3338)); B(2.5, 2.9, 0, .5, .2, 1.8, rgb(0x2f6fe0)); B(-1.1, 2.95, .5, 5, .12, .5, rgb(0xc9cccc)); for (const l of [-2.6, 2.4]) for (const d of [-1.05, 1.05]) B(l, 0, d, 1, 1, .32, rgb(0x17181a)); w.addEdge(x - c * 3.6, z - s * 3.6, x + c * 3.6, z + s * 3.6, y + 3, 1.15); }

function comunitario() {
  const b = w.B.comunitario, f = b.F[0], L = f.L, AZ = C.azulF, g = Math.max(f.gy(1), f.gy(L - 1)), lo = Math.min(f.gy(1), f.gy(L - 1)), bs = b.mn - 1.2, ev = b.eave, st = { band: AZ, H: 1.05, seed: .3 }, n = L / 2; // duas naves de empena recortada, com faixa e molduras azuis
  for (const k of [0, 1]) { const u0 = k * n, u1 = u0 + n, m = (u0 + u1) / 2, r = 2.7; emp(f, u0, u1, bs, ev, r, 0, W, 0, st); emp(f, u0, u1, ev + r * .0, ev, r, -b.half * 1.95, W, 0, st); nave(f, u0, u1, -b.half * 1.95, -.2, ev - .15, r, TILE, .02); f.box(BT, m - 1.45, m + 1.45, ev, ev + r + .75, -.3, .06, W); for (const s of [-1, 1]) f.box(DT, m + s * 1.45 - .1, m + s * 1.45 + .1, g - .2, ev + r + .75, 0, .1, AZ, 'flr'); f.box(DT, m - 1.65, m + 1.65, ev + r + .7, ev + r + .92, -.35, .16, AZ);
    { const G = f.g(DT), y = ev + r - .75, Q = (t, a) => P3(f, m + Math.cos(t) * a, .09, y + Math.sin(t) * a * 1.2); for (let i = 0; i < 12; i++) { const t0 = i / 12 * TAU, t1 = (i + 1) / 12 * TAU; G.tri(P3(f, m, .09, y), Q(t0, .5), Q(t1, .5), AZ, pb, pb, pb, [f.nx, 0, f.nz]); G.tri(P3(f, m, .1, y), Q(t0, .34), Q(t1, .34), DK, pb, pb, pb, [f.nx, 0, f.nz]); } }
    f.cut(DT, k ? 'door2' : 'sdoor', m - .95, m + .95, g, g + 2.7, .05, k ? C.castanho : W1, k ? 0 : .8); f.box(DT, m - 1.1, m + 1.1, g + 2.75, g + 2.9, 0, .5, AZ);
    for (const s of [-1, 1]) { const c = m + s * n * .33, w2 = 1.25; f.plain(DT, c - w2 / 2 - .14, c + w2 / 2 + .14, g + .5, g + 3.35, .02, AZ); { const G = f.g(DT); G.tri(P3(f, c - w2 / 2 - .14, .02, g + 3.35), P3(f, c + w2 / 2 + .14, .02, g + 3.35), P3(f, c, .02, g + 3.75), AZ, pb, pb, pb, [f.nx, 0, f.nz]); } f.cut(DT, 'winF', c - w2 / 2, c + w2 / 2, g + .65, g + 2.1, .045, W, .6); f.cut(DT, 'winF', c - w2 / 2, c + w2 / 2, g + 2.25, g + 3.2, .045, W, .6); } }
  f.cut(DT, 'winF', .5, 1.4, g + 1.4, g + 2.5, .045, W, .6); for (const k of [0, 1]) sg(f, 'h_cc', n * (k + .5), g + 3.25, 2.5, .09); w.railRun(f.x(1.5, 1.3), f.z(1.5, 1.3), f.x(n * .5 - 1.6, 1.3), f.z(n * .5 - 1.6, 1.3), 0, .9, 'rail2', 1.2, rgb(0x7a2320), DT); w.railRun(f.x(n * .5 + 1.6, 1.3), f.z(n * .5 + 1.6, 1.3), f.x(n * 1.5 - 1.6, 1.3), f.z(n * 1.5 - 1.6, 1.3), 0, .9, 'rail2', 1.2, rgb(0x7a2320), DT);
  { const x = f.x(n * .5 + 2.4, 2), z = f.z(n * .5 + 2.4, 2), y = w.H(x, z), pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14 * TAU, X2 = 16 * Math.sin(t) ** 3, Y2 = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t); pts.push([x + f.dx * X2 * .05, y + 1.05 + Y2 * .055, z + f.dz * X2 * .05]); } for (let i = 0; i < 14; i++) beam(FT, pts[i], pts[i + 1], .045, RED); }
  for (const q of [b.F[1], b.F[3]]) row(q, 'winF', W, 5, 1, q.L - 1, g + 1.3, 1.2, 1.2, { frame: AZ });
}

// Casario comprido do início da avenida: armazém caiado e edifício com plataforma de tijoleira
function inicioAvenida() {
  for (const id of [1769, 1770]) { const b = w.B[id]; if (!b) continue; b.F.forEach((f, i) => { if (b.fl[i] !== '2' || f.L < 6) return; const L = f.L, g = Math.max(f.gy(1), f.gy(L - 1)), ev = b.eave, n = Math.max(2, Math.round(L / 3.7)), y1 = g + 4.1; f.box(BT, 0, L, y1 - .15, y1 + .02, 0, .1, C.brancoS); f.box(BT, 0, L, ev - .45, ev - .28, 0, .14, C.brancoS); f.box(BT, 0, L, ev - .1, ev + .5, -.15, .22, W); const di = n >> 1; for (let k = 0; k < n; k++) { const c = L * (k + .5) / n; for (const [y, h] of [[g + 1.55, 1.75], [y1 + .85, 1.65]]) { if (k === di && y < y1) { f.plain(DT, c - .85, c + .85, g + .8, g + 3.6, .02, C.pedra); f.cut(DT, 'door2', c - .62, c + .62, g + .8, g + 3.35, .04, C.castanho); f.box(DT, c - .035, c + .035, g + 3.65, g + 4.35, .02, .08, C.castanho, 'ftblr'); f.box(DT, c - .2, c + .2, g + 4.05, g + 4.12, .02, .08, C.castanho, 'ftblr'); continue; } f.plain(DT, c - .68, c + .68, y - .1, y + h + .14, .02, C.brancoS); f.cut(DT, hash(c, y) < .6 ? 'winC' : 'winA', c - .5, c + .5, y, y + h, .04, C.creme, 0); f.box(FT, c - .72, c + .72, y + h + .1, y + h + .22, 0, .12, C.brancoS, 'ftb'); f.box(FT, c - .66, c + .66, y - .16, y - .06, 0, .14, C.pedra, 'ft'); } }
      if (L > 14) { const c = L * (di + .5) / n, a = Math.max(.6, c - 6.5), z = Math.min(L - .6, c + 6.5), D = 1.25; if (!w.onPav(f.x(c, 1.1), f.z(c, 1.1))) return; f.box(BT, a, z, g - .6, g + .74, 0, D, rgb(0xc6cace), 'flr'); f.box(DT, a, z, g + .74, g + .8, 0, D + .04, rgb(0xb5533a)); for (let s = 0; s < 4; s++) f.box(DT, a - .3 * (s + 1), a - .3 * s, g - .6, g + .8 - .2 * (s + 1), .05, D, s % 2 ? rgb(0xb5533a) : rgb(0xc2654a)); w.railRun(f.x(a, D), f.z(a, D), f.x(z, D), f.z(z, D), .8, .9, 'rail2', 1.3, IRON, DT, g); solid(f, a - 1.2, z, 0, D, g + 1.6); f.box(FT, c + 2.6, c + 2.72, g + 3.4, g + 3.9, 0, .5, IRON); f.box(FT, c + 2.52, c + 2.8, g + 3, g + 3.42, .3, .58, [1, .93, .75, 0]); } }); }
}

function escolas() {
  { const b = w.B.escola, f = b.F[9], g = f.gy(f.L / 2); f.box(BT, f.L * .25, f.L * .75, g + 3.1, g + 3.4, 0, 2.6, W); for (const u of [.27, .5, .73]) pole(f.x(f.L * u, 2.4), g - .3, f.z(f.L * u, 2.4), 3.5, .1, W1); row(f, 'sdoor', W, 3, f.L * .44, f.L * .56, g, 1.5, 2.5, { lit: .8 }); sg(f, 'h_esc', f.L / 2, g + 3.42, 11, 2.62); chao(quadF(f, -2, f.L + 6, .2, 15), 6, rgb(0xb0644e), .06); const x = f.x(f.L + 3, 9), z = f.z(f.L + 3, 9); flag(x, z, 9, PT, .3); flag(x + 2, z + 1.4, 9, UE, .3); const t = [f.x(2, 21), f.z(2, 21)]; if (!w.push(...t, 2).n) w.wbox(t[0], w.H(...t) - .4, t[1], 5, 3, 3.4, f.rot, rgb(0xa68c6c), 8, { tcol: rgb(0x8a8178), top: 14 }); for (const [u, d] of [[4, 11], [13, 16], [23, 11], [31, 17], [40, 12]]) { const X2 = f.x(u, d), Z2 = f.z(u, d); if (!w.push(X2, Z2, .8).n) w.extraTrees.push([X2, 8, Z2, 1]); } w.escola = { x: f.x(f.L / 2, 17), z: f.z(f.L / 2, 17) }; }
  { const b = w.B[2154], f = b.F[8], q = [f.x(f.L / 2, 7), f.z(f.L / 2, 7)], g = w.H(...q), v = new Fac(w, [f.x(2, 7), f.z(2, 7)], [f.x(f.L - 4, 7), f.z(f.L - 4, 7)]); vol(v, 0, v.L, -.4, 0, g - 1, g + 3.4, W, 0); v.box(DT, .8, v.L - 6.5, g, g + 2.3, 0, .05, DK, 'f'); v.cut(DT, 'gate1', v.L * .22, v.L * .22 + 3.4, g, g + 2.3, .08, STEEL); sg(v, 'h_cesc', v.L - 3.4, g + 1.3, 5.4); solid(v, 0, v.L, -.4, 0, g + 3.4); for (let i = 0; i < 3; i++) flag(v.x(v.L + 1.4 + i * 1.6, .4), v.z(v.L + 1.4 + i * 1.6, .4), 8.5, [PT, UE, CM][i], .5); w.cescolar = { x: v.x(v.L * .3, 3), z: v.z(v.L * .3, 3) }; for (const i of [2, 5]) { const t = b.F[i]; if (t) t.box(BT, 0, t.L, b.eave + .42, b.eave + .56, 0, .12, C.cinzaP); } }
}

// ---------- Nabeiro na zona industrial
function industria() {
  { const b = w.B.tecni, G = rgb(0x9aa2a6), ev = b.eave; b.F.forEach((f, i) => { if (f.L < 5 || b.fl[i] === '0') return; const g = Math.max(f.gy(.5), f.gy(f.L - .5)); f.wall(0, f.L, g + 3.7, g + 3.7, ev + .2, ev + .2, .07, G, 2, { gy: g }); row(f, 'winM', GLASS, Math.floor(f.L / 7), 2, f.L - 2, g + 2.2, 2.4, .9); }); const f = b.F[7], q = b.F[0], u0 = 6, g = f.gy(12); f.box(BT, u0, u0 + 15, g - .8, ev + .5, 0, 1.6, W); f.wall(u0, u0 + 15, g - .8, g - .8, ev + .5, ev + .5, 1.63, CREAM, 7, { gy: g }); sg(f, 'h_nab', u0 + 4.6, ev - 1.6, 6.6, 1.68); f.box(DT, u0 + 8.8, u0 + 14.4, ev - 2, ev + .1, 1.6, 1.74, SLATE); sg(f, 'h_tec', u0 + 11.8, ev - 1.7, 4.6, 1.77); f.g(DT).tri(P3(f, u0 + 9.1, 1.8, ev - 1.5), P3(f, u0 + 9.9, 1.8, ev - 1.5), P3(f, u0 + 9.5, 1.8, ev - .8), rgb(0xd21f2b), pb, pb, pb, [f.nx, 0, f.nz]); row(f, 'shop1', W, 4, u0 + 1, u0 + 14, g + .2, 2.9, 2.6, { d: 1.62, lit: .8 }); f.cut(DT, 'sdoor', u0 + 7, u0 + 8.4, g, g + 2.6, 1.7, W1, .9); solid(f, u0, u0 + 15, 0, 1.6, ev); for (let i = 0; i < 5; i++) q.cut(DT, 'roll', 5 + i * 7, 9 + i * 7, q.gy(7 + i * 7), q.gy(7 + i * 7) + 4, .09, C.cinzaP); w.tecni = { x: f.x(u0 + 7.7, 4), z: f.z(u0 + 7.7, 4) }; }
  { const b = w.B.cubano, y = b.eave - 1.35; for (const [i, L] of [[0, 13], [3, 15], [1, 15]]) { const f = b.F[i]; if (f && f.L > 10) sg(f, 'h_cub', f.L / 2, y, L, .12); } }
  { const b = w.B.deltacom, f = b.F[7], g = f.gy(f.L / 2); if (f) { sg(f, 'h_dep', f.L * .3, g + 3.1, 6, .09); f.cut(DT, 'sdoor', f.L * .3 - .8, f.L * .3 + .8, g, g + 2.6, .05, W1, .8); w.deltacom = { x: f.x(f.L * .3, 3), z: f.z(f.L * .3, 3) }; } for (const i of [6]) sg(b.F[i], 'h_delta', b.F[i].L / 2, b.eave - 1.6, 5, .12); }
  { const b = w.B.contact, f = b.F[1], q = b.F[3]; for (const t of [f, q]) if (t.L > 5) sg(t, 'h_cct', t.L / 2, b.eave - .75, 5.4); }
}

function hotel() {
  const b = w.B.hotel, ev = b.eave, SB = rgb(0xd6d1c6); b.F.forEach((f, i) => { if (f.L < 5 || b.fl[i] === '0') return; const L = f.L, g = Math.max(f.gy(.5), f.gy(L - .5)), st = b.fl[i] === '2'; f.wall(0, L, g - 1.4, g - 1.4, g + 3.2, g + 3.2, .05, SB, 7, { gy: g }); const n = Math.max(1, Math.round(L / 4.4)); for (let k = 0; k < 3; k++) { const y = g + 3.25 + k * 2.85; if (st || f.L > 20) { f.box(BT, .1, L - .1, y - .15, y + .95, .9, 1.05, W); f.box(BT, .1, L - .1, y - .2, y, 0, 1.05, W, 'fbtlr'); for (let j = 0; j <= n; j++) { const c = Math.min(L - .3, Math.max(.1, L * j / n)); f.box(BT, c - .02, c + .2, y, y + 2.65, 0, 1.03, W, 'flr'); } } for (let j = 0; j < n; j++) { const c = L * (j + .5) / n; f.cut(DT, 'balD', c - 1.05, c - .05, y + .05, y + 2.1, .04, C.cinzaP, hash(c, k) < .4 ? .8 : 0); f.cut(DT, 'balD', c + .05, c + 1.05, y + .05, y + 2.1, .04, C.cinzaP, hash(c, k) < .4 ? .8 : 0); } } });
  const f = b.F[3], g = Math.max(f.gy(2), f.gy(f.L - 2)), L = f.L; f.cut(DT, 'gar2', L * .38, L * .38 + 3.4, f.gy(L * .4), f.gy(L * .4) + 2.6, .1, DK); f.cut(DT, 'shop1', L * .7, L * .7 + 4.2, g + .5, g + 2.5, .1, W1, .8); f.cut(DT, 'sdoor', L * .58, L * .58 + 1.2, g, g + 2.4, .1, W1, .9); f.box(DT, L * .14, L * .14 + 1, g + .9, g + 2.2, .05, .1, C.cinzaE); sg(f, 'h_hotel', L * .5, ev + .45, 9, .1); f.box(DT, L * .5 - 4.4, L * .5 + 4.4, ev + .35, ev + .45, 0, .1, STEEL); for (let i = 0; i < 3; i++) beamFlag(f, 1.6 + i * .9, g + 3.4, [PT, UE, CM][i]); w.hotel = { x: f.x(L * .6, 2.2), z: f.z(L * .6, 2.2) };
  { const q = b.F[9]; sg(q, 'h_hotel', q.L / 2, ev - .2, 8, 1.1); } torre(244, -66, ev, 13, .8, .4, STEEL, .04, 2); for (const [h, r] of [[7, 0], [9, 2], [10.5, 4]]) bx(244 + Math.cos(r) * .6, ev + h, -66 + Math.sin(r) * .6, .3, 1.8, .18, r, rgb(0xeceeee));
  // parque com telheiros a norte da avenida
  w.vagas = w.vagas || []; for (const [cx, cz] of [[262, -118], [280, -112], [268, -132], [286, -126]]) { const a = -.36; tenda(cx, cz, a, 7.6, 5.2); tenda(cx + Math.cos(a) * 7.7, cz - Math.sin(a) * 7.7, a, 7.6, 5.2); for (let k = -2; k < 4; k++) w.vagas.push([cx + Math.cos(a) * (k * 2.55), cz - Math.sin(a) * (k * 2.55), Math.PI + a, .7]); }
}
function beamFlag(f, u, y, cols) { const a = P3(f, u, 1.05, y), b = P3(f, u, 3, y + 2.1); beam(FT, a, b, .025, W1); const g = DT.at(a[0], a[2]); let v = 0; for (const [L, col] of cols) { const p = t => [lerp(b[0], a[0], t), lerp(b[1], a[1], t), lerp(b[2], a[2], t)], q0 = p(v / 3.4), q1 = p((v + L) / 3.4); g.quad(q0, q1, [q1[0], q1[1] - 1, q1[2]], [q0[0], q0[1] - 1, q0[2]], col, pb, pb, pb, pb, [f.dx, 0, f.dz]); v += L; } }

function outros() {
  { const b = w.B.turismo, f = b.F[1]; sg(f, 'h_tur', f.L / 2, b.eave - .75, 4.4); } { const b = w.B.clubesaude; for (const i of [0, 1]) sg(b.F[i], 'h_clube', b.F[i].L / 2, b.eave - .9, 6.5); w.clube = { x: b.F[1].x(b.F[1].L / 2, 2), z: b.F[1].z(b.F[1].L / 2, 2) }; }
  const big = (b, key, y, L, k = 0) => { if (!b) return; const s = b.F.map((f, i) => [f, i]).filter(([, i]) => b.fl[i] === '2').sort((p, q) => q[0].L - p[0].L)[k]; if (s) sg(s[0], key, s[0].L / 2, y(b, s[0]), Math.min(L, s[0].L - .6)); };
}
function near2(x, z) { let d = 99; for (const r of w.roads) if (r.drive && r.cls !== 'service') for (const p of r.pts) d = Math.min(d, Math.hypot(p.x - x, p.z - z)); return d; }

// ---------- Estádio Capitão César Correia, campos e piscinas
const baliza = (x, z, a, L = 7.32, h = 2.44, D = 1.9, r = .06) => { const y = w.H(x, z), c = Math.cos(a), s = Math.sin(a), P = (u, t, d) => [x + u * c + d * s, y + t, z - u * s + d * c], m = A.mesh, N = (p, q, r2, t, n, k) => DT.at(x, z).quad(p, q, r2, t, [.95, .96, .97], { uv: [m[0], m[1]] }, { uv: [m[2], m[1]] }, { uv: [m[2], m[3]] }, { uv: [m[0], m[3]] }, n); for (const u of [-L / 2, L / 2]) { const p = P(u, 0, 0); pole(p[0], y, p[2], h, r, W1); beam(DT, P(u, h, 0), P(u, h * .92, -D * .5), .025, STEEL); beam(DT, P(u, h * .92, -D * .5), P(u, 0, -D), .025, STEEL); w.addEdge(p[0] - .05, p[2], p[0] + .05, p[2], y + h, .07); } bx(x, y + h - r, z, L + r * 2, r * 2, r * 2, a, W1); const n = Math.round(L / 1.6); for (let i = 0; i < n; i++) { const a0 = -L / 2 + L * i / n, a1 = -L / 2 + L * (i + 1) / n; N(P(a0, 0, -D), P(a1, 0, -D), P(a1, h * .92, -D * .5), P(a0, h * .92, -D * .5), [s, .3, c]); } for (const u of [-L / 2, L / 2]) N(P(u, 0, 0), P(u, 0, -D), P(u, h * .92, -D * .5), P(u, h, 0), [c, 0, -s]); w.addEdge(...[P(-L / 2, 0, -D), P(L / 2, 0, -D)].flatMap(p => [p[0], p[2]]), y + h * .8, .05); };
const cesto = (x, z, a) => { const y = w.H(x, z), c = Math.sin(a), s = Math.cos(a); pole(x, y, z, 3.3, .09, STEEL); beam(DT, [x, y + 3.2, z], [x + c * 1.1, y + 3.3, z + s * 1.1], .05, STEEL); bx(x + c * 1.15, y + 2.85, z + s * 1.15, 1.8, 1.05, .05, a, W1); bx(x + c * 1.18, y + 3.05, z + s * 1.18, .6, .45, .05, a, rgb(0xc4372c)); DT.at(x, z).lathe(x + c * 1.45, y + 3.02, z + s * 1.45, [[.24, 0], [.24, .04]], 10, rgb(0xd9662a), pb); w.addEdge(x - .1, z, x + .1, z, y + 3, .1); };
function estadio() { montaEstadio(baliza, cesto); }

function piscinas() {
  zonaParque();
  const m = w.swim.filter(s => Math.hypot(s.P[0][0] - 857, s.P[0][1] - 18) < 45), AZ = rgb(0x4aa3d6); w.piscina = { x: 846, z: 26 }; for (const s of m) { const P = s.P, n = P.length, cx = P.reduce((a, p) => a + p[0], 0) / n, cz = P.reduce((a, p) => a + p[1], 0) / n; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, r = -Math.atan2(b[1] - a[1], b[0] - a[0]), ox = mx - cx, oz = mz - cz, l = Math.hypot(ox, oz); bx(mx + ox / l * .2, s.y - .22, mz + oz / l * .2, L + .5, .3, .5, r, rgb(0xf2eee4)); bx(mx - ox / l * .06, s.y - .12, mz - oz / l * .06, L, .16, .06, r, AZ); if (L > 15) for (const t of [.12, .88]) { const x = lerp(a[0], b[0], t), z = lerp(a[1], b[1], t); for (const k of [-.25, .25]) pole(x + (b[0] - a[0]) / L * k + ox / l * .25, s.y, z + (b[1] - a[1]) / L * k + oz / l * .25, .85, .025, W1, FT); } } }
  // piscinas de quintal: bordo de pedra até ao chão
  for (const s of w.swim) { if (m.includes(s)) continue; const P = s.P, n = P.length, cx = P.reduce((a, p) => a + p[0], 0) / n, cz = P.reduce((a, p) => a + p[1], 0) / n; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, l = Math.hypot(mx - cx, mz - cz) || 1; bx(mx + (mx - cx) / l * .16, s.lo - .2, mz + (mz - cz) / l * .16, L + .4, s.y - s.lo + .25, .42, -Math.atan2(b[1] - a[1], b[0] - a[0]), rgb(0xe6dfd0)); } }
  if (m[0]) { const P = m[0].P, a = P[0], b = P[1], c = P[3], ux = b[0] - a[0], uz = b[1] - a[1], g = DT.at(a[0], a[1]); for (let i = 1; i < 5; i++) { const t = i / 5, p = [a[0] + ux * t, a[1] + uz * t], q = [c[0] + (P[2][0] - c[0]) * t, c[1] + (P[2][1] - c[1]) * t]; bx((p[0] + q[0]) / 2, m[0].y + .01, (p[1] + q[1]) / 2, Math.hypot(q[0] - p[0], q[1] - p[1]), .07, .09, -Math.atan2(q[1] - p[1], q[0] - p[0]), i % 2 ? rgb(0xd2352f) : W1); } }
  const D = w.B[530], deck = w.T.areas.filter(a => a[0] === 18).map(a => w.dec(a[1])).filter(P => P.some(p => Math.hypot(p[0] - 855, p[1] - 18) < 45)), seg = (x, z, P) => { let d = 99; P.forEach((p, j) => { const q = P[(j + 1) % P.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, t = Math.max(0, Math.min(1, ((x - p[0]) * (q[0] - p[0]) + (z - p[1]) * (q[1] - p[1])) / L / L)); d = Math.min(d, Math.hypot(x - p[0] - (q[0] - p[0]) * t, z - p[1] - (q[1] - p[1]) * t)); }); return d; };
  { let n = 0; for (let z = -14; z < 52 && n < 44; z += 2.5) for (let x = 832; x < 884 && n < 44; x += 1.25) { if (!deck.some(P => w.inPoly(x, z, P) && seg(x, z, P) > .7) || m.some(s => w.inPoly(x, z, s.P) || seg(x, z, s.P) < 1.9) || seg(x, z, D.P) < 4.5 || w.inPoly(x, z, D.P) || w.push(x, z, .9).n || hash(x, z) < .3) continue; const y = w.H(x, z), h = .35 + (hash(z, 7) - .5) * .5; n++; bx(x, y + .28, z, 1.9, .07, .62, h, n % 3 ? W1 : AZ, FT); bx(x - Math.cos(h) * .8, y + .32, z + Math.sin(h) * .8, .12, .5, .62, h, n % 3 ? W1 : AZ, FT); for (const s of [-.8, .8]) bx(x + Math.cos(h) * s, y, z - Math.sin(h) * s, .05, .28, .56, h, STEEL, FT); if (n % 5 === 0) w.parasol(x + .2, z + 1, h, n % 10 ? rgb(0x2f7fc0) : rgb(0xf3efe4), false); } }
  // Piscina coberta: volume branco com vidro corrido em baixo
  { const b = w.B.piscina, ev = b.eave; for (const i of [4, 7, 8, 11]) { const f = b.F[i]; if (!f || f.L < 15) continue; const g = Math.max(f.gy(1), f.gy(f.L - 1)), n = Math.floor((f.L - 2) / 3); f.plain(DT, .8, f.L - .8, g + .35, g + 2.75, .02, SLATE); row(f, 'winM', rgb(0xa9cbd8), n, 1, f.L - 1, g + .45, (f.L - 2) / n - .12, 2.2, { lit: hash(i) < .6 ? .8 : .3, d: .02 }); } const f = b.F[7], g = f.gy(f.L / 2); sg(f, 'h_pcob', f.L / 2, ev - 1.5, 9); vol(f, 8, f.L - 6, -24, -4, ev - .5, ev + 2.6, W, 0, { top: 10, tcol: GREY }); f.cut(DT, 'sdoor', 3, 4.2, g, g + 2.5, .07, W1, .9); f.box(DT, 1.8, 5.4, g + 2.8, g + 2.95, 0, 1.8, SLATE); w.pcob = { x: f.x(3.6, 3), z: f.z(3.6, 3) }; }
}

// ---------- Fonte Nova, fontes, torres e depósitos
function recantos() {
  const roda = (x, z, r) => { const g = w.H(x, z); chao(disco(x, z, r, 24), 17, rgb(0x6f8f42), .22); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, b = (i + 1) / 24 * TAU, P = (t, R) => [x + Math.cos(t) * R, z + Math.sin(t) * R], p = P(a, r), q = P(b, r); w.wallRun(...p, ...q, .3, .22, rgb(0xb9b5ab), 14); } }; roda(-366.4, -306.9, 13.2);
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; w.extraTrees.push([-366.4 + Math.cos(a) * 7, i % 2 ? 11 : 0, -306.9 + Math.sin(a) * 7, i % 2 ? .8 : .95]); }
  // Fonte das Negras
  { const x = 485, z = 227, a = near(x, z), y = w.H(x, z), s = Math.sin(a), c = Math.cos(a), f = new Fac(w, [x - c * 3.6, z + s * 3.6], [x + c * 3.6, z - s * 3.6]); vol(f, 0, 7.2, -.7, 0, y - .6, y + 2.5, W, 1, { H: .7, band: C.ocre }); emp(f, 1.6, 5.6, y + 2.5, y + 2.6, 1.1, 0, W, 0); emp(f, 1.6, 5.6, y + 2.5, y + 2.6, 1.1, -.7, W, 0); f.box(BT, -.15, 7.35, y + 2.45, y + 2.62, -.8, .12, C.ocre); for (const u of [.1, 6.7]) f.box(DT, u, u + .4, y, y + 2.45, 0, .04, C.ocre, 'f'); vol(f, 1, 6.2, .1, 1.5, y - .3, y + .62, C.pedra, 14, { notop: true }); f.box(BT, 1.15, 6.05, y + .48, y + .5, .25, 1.35, rgb(0x5b8f98), 't'); for (const u of [2.4, 4.8]) { f.box(DT, u - .3, u + .3, y + .9, y + 1.5, .01, .06, C.pedra); f.box(DT, u - .03, u + .03, y + 1.1, y + 1.16, .05, .32, rgb(0x8a6a3c)); } solid(f, 0, 7.2, -.7, 1.5, y + 3); chao(quadF(f, -1.5, 8.7, 1.4, 5), 3, rgb(0xd6cdb8), .1); w.negras = { x: f.x(3.6, 3), z: f.z(3.6, 3) }; }
  { const x = 89, z = -807, y = w.H(x, z); torre(x, z, y, 38, 3.2, .8, STEEL, .09, 3); for (const [h, r] of [[33, .5], [35, 2.6], [30, 4.2]]) { const X2 = x + Math.cos(r) * .9, Z2 = z + Math.sin(r) * .9; DT.at(x, z).lathe(X2, y + h, Z2, [[.05, 0], [.55, .1], [.55, .3], [0, .4]], 10, rgb(0xe9ebeb), pb); } bx(x + 3.4, y, z + 1, 2.4, 2.5, 2.2, 0, rgb(0xd9dcd8)); }
}


// ---------- centro histórico
function centro() {
  const WL = rgb(0xfcfaf4), CR = rgb(0xd8cbb0), GR = rgb(0xa89a82), DKB = rgb(0x2b2621), GL = rgb(0x22303a), WD = rgb(0x4c2c18), e14 = E(14);
  const frame = (ax, az, bx2, bz) => { const f = new Fac(w, [ax, az], [bx2, bz]); f.m = f.L / 2; f.y = w.T0(f.mx, f.mz) + .1; f.P = (u, d) => [f.x(f.m + u, d), f.z(f.m + u, d)]; f.b = (u, h, d, L, hh, D, col, k = 14, tx = 1, tz = tx) => { const [x, z] = f.P(u, d); if (k < 2 && tx === 1 && tz === 1) w.wbox(x, f.y + h, z, L, hh, D, f.rot, col, k, { seed: .4, v0: h }); else BT.at(x, z).box(x, f.y + h, z, L, hh, D, col, E(k), f.rot, tx, tz); }; f.s = (u0, u1, d0, d1, top) => solid(f, f.m + u0, f.m + u1, d0, d1, f.y + top); return f; };
  const arch = (f, u, h, d, wd, ht, col) => { f.b(u, h, d, wd, ht - wd / 2, .25, col); const g = BT.at(...f.P(u, d)), y = f.y + h + ht - wd / 2, Q = (t, r) => { const [x, z] = f.P(u + Math.cos(t) * r, d + .13); return [x, y + Math.sin(t) * r, z]; }; for (let i = 0; i < 10; i++) g.tri(Q(0, 0), Q(i / 10 * Math.PI, wd / 2), Q((i + 1) / 10 * Math.PI, wd / 2), col, e14, e14, e14, [f.nx, 0, f.nz]); };
  const pinn = (x, y, z, s, col) => { const g = BT.at(x, z); g.box(x, y, z, s, s * .9, s, col, e14); g.lathe(x, y + s * .9, z, [[s * .42, 0], [s * .5, s * .5], [.02, s * 2.4]], 6, col, e14); };
  // Igreja Matriz de Nossa Senhora da Expectação
  { const f = frame(-55.3, 7.9, -35, 18.6), g = f.g(BT); f.b(0, -3, -24.5, 17.4, 16, 39, WL, 0); nave(f, f.m - 8.7, f.m + 8.7, -44, -5, f.y + 13, 3.6, TILE, .5); for (const d of [-44, -5]) emp(f, f.m - 8.7, f.m + 8.7, f.y + 12.9, f.y + 13, 3.6, d, WL); for (const s of [-1, 1]) for (let d = -40; d < -8; d += 7.6) { f.b(s * 8.8, -2, d, .5, 14.6, 1, GR); f.b(s * 8.75, 8.4, d + 3.8, .2, 2.2, 1.3, GL); }
    f.b(10.5, -3, -29, 6, 9.6, 12, WL, 0); f.b(10.5, 6.6, -29, 6.4, .5, 12.4, TILE, 5); f.b(0, -3, -3.4, 11.4, 20.6, 4.4, WL, 0); f.b(0, 0, -1.1, 9, 5.3, .3, DKB); for (let i = 0; i < 12; i++) { const a = i / 12, b = (i + 1) / 12, q = t => 1.5 * Math.sin(t * Math.PI), P = (t, h) => { const [x, z] = f.P(lerp(-4.5, 4.5, t), -.93); return [x, f.y + 5.3 + h, z]; }; g.quad(P(a, 0), P(b, 0), P(b, q(b)), P(a, q(a)), DKB, e14, e14, e14, e14, [f.nx, 0, f.nz]); f.b(lerp(-4.7, 4.7, (a + b) / 2), 5.35 + q((a + b) / 2), -1, .95, .45, .5, GR); }
    f.b(0, 0, -.85, 2.6, 3.9, .2, WD); f.cut(DT, 'door2', f.m - 1.3, f.m + 1.3, f.y, f.y + 3.9, -.72, C.castanho); f.b(0, 3.9, -.85, 3.2, .3, .3, GR); f.b(0, 4.2, -.85, 2.8, .8, .25, GR, 14, .05, 1); for (const u of [-3.2, 0, 3.2]) { f.b(u, 9, -1.1, 1.9, 2.9, .2, GR); f.b(u, 9.25, -1, 1.3, 2.3, .15, GL); f.b(u, 11.9, -1.05, 2.1, .6, .3, GR, 14, .1, 1); }
    f.b(0, 13.4, -1.1, 1.3, 1.3, .2, GR); f.b(0, 13.6, -1, .85, .85, .15, GL); f.b(0, 8, -1.1, 11.4, .35, .35, GR); f.b(0, 17, -1.4, 11.6, .5, 1, GR); for (let u = -5; u <= 5; u += .62) f.b(u, 17.5, -1.3, .2, 1.1, .2, CR); f.b(0, 18.6, -1.3, 11, .25, .4, GR); for (const u of [-2.8, 2.8]) { const [x, z] = f.P(u, -1.3); pinn(x, f.y + 18.8, z, .5, GR); } f.b(0, 18.8, -1.3, 1.2, 1, .5, WL); f.b(0, 19.8, -1.3, .14, 2, .14, IRON); f.b(0, 21, -1.3, 1, .14, .14, IRON);
    for (const s of [-1, 1]) { const u = s * 8.5; f.b(u, -3, -2.9, 5.8, 21, 5.8, WL, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) f.b(u + a * 2.6, -3, -2.9 + b * 2.6, .85, 21, .85, GR); for (const h of [8, 17.4, 24.4]) f.b(u, h, -2.9, 6.8, .55, 6.8, GR); f.b(u, 18, -2.9, 5.2, 6.4, 5.2, WL, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) f.b(u + a * 2.3, 18, -2.9 + b * 2.3, .8, 6.4, .8, GR); const [tx, tz] = f.P(u, -2.9); arch(f, u, 18.9, -.33, 1.7, 4.4, DKB); arch(f, u, 18.9, -5.72, 1.7, 4.4, DKB); f.b(u + 2.55, 19, -2.9, .2, 3.8, 1.6, DKB); f.b(u - 2.55, 19, -2.9, .2, 3.8, 1.6, DKB); f.b(u, 12.6, .02, 1.5, 1.5, .1, rgb(0xe9e4d4)); f.b(u, 13.3, .08, .1, .55, .05, IRON); f.b(u, 4, .02, 1, 1.9, .1, GL);
      g.lathe(tx, f.y + 24.9, tz, [[2.5, 0], [2.6, .5], [2.35, 1.5], [1.7, 2.5], [.7, 3.2], [.35, 3.4], [.3, 4], [.02, 4.6]], 14, WL, e14); g.box(tx, f.y + 29.3, tz, .1, 1.5, .1, IRON, e14); g.box(tx, f.y + 30.1, tz, .7, .1, .1, IRON, e14, f.rot); for (const a of [-1, 1]) for (const b of [-1, 1]) { const [x, z] = f.P(u + a * 2.75, -2.9 + b * 2.75); pinn(x, f.y + 24.9, z, .75, GR); } }
    for (let i = 0; i < 3; i++) vol(f, f.m - 6 - i * .5, f.m + 6 + i * .5, -1.15, 1 + i * .45, f.y - 1.2, f.y + .45 - i * .15, CR, 7, { tcol: rgb(0xcfc4ae) }); w.platform(quadF(f, f.m - 7, f.m + 7, -1.1, 1.9), (x, z) => { const u = (x - f.p[0]) * f.dx + (z - f.p[1]) * f.dz - f.m, d = (x - f.p[0]) * f.nx + (z - f.p[1]) * f.nz; if (Math.abs(u) > 6.9 || d > 1.95) return null; return f.y + (d < 1 ? .45 : d < 1.45 ? .3 : .15); }); f.s(-11.5, 11.5, -44, .1, 24); w.matriz = f; }
  // Paços do Concelho
  { const f = frame(22, 40.1, 36.1, 5.6), L = f.L, D = 15, YL = rgb(0xdcb66a), g = f.g(BT); f.b(0, -3, -D / 2, L, 11.8, D, WL, 0); f.b(0, 8.7, -D / 2, L + .7, .4, D + .7, CR);
    { const P = (u, d, h) => { const [x, z] = f.P(u, d); return [x, f.y + h, z]; }, a = L / 2 + .5, b = D + .5, e = (u, v) => ({ aF: [u, v, 0, 5], aB: [0, 0, 0, .6] }), T = rgb(0xb06a4a), R = a - 7, t = 12, N = (d, u) => [f.nx * d + f.dx * u, 1.4, f.nz * d + f.dz * u].map(v => v / 1.7); g.quad(P(-a, .5, 9), P(a, .5, 9), P(R, -D / 2, t), P(-R, -D / 2, t), T, e(-a, 8), e(a, 8), e(R, 0), e(-R, 0), N(.8, 0)); g.quad(P(a, -b, 9), P(-a, -b, 9), P(-R, -D / 2, t), P(R, -D / 2, t), T, e(a, 8), e(-a, 8), e(-R, 0), e(R, 0), N(-.8, 0)); g.tri(P(a, .5, 9), P(a, -b, 9), P(R, -D / 2, t), T, e(0, 8), e(15, 8), e(7, 0), N(0, .8)); g.tri(P(-a, -b, 9), P(-a, .5, 9), P(-R, -D / 2, t), T, e(0, 8), e(15, 8), e(7, 0), N(0, -.8)); }
    f.wall(0, L, f.y - 1, f.y - 1, f.y + 1, f.y + 1, .06, C.marm, 0, { H: 3, band: C.marm, bk: 1, gy: f.y }); for (const s of [-1, 1]) f.b(s * (L / 2 - .4), 0, .06, .8, 8.8, .25, CR); for (let i = -5; i <= 5; i++) { if (!i) continue; const u = i * 3.3, c = f.m + u; f.b(u, 4.9, .06, 1.7, 3, .18, CR); f.cut(DT, 'balA', c - .57, c + .57, f.y + 5, f.y + 7.6, .19, i % 2 ? W1 : C.verdeM, .6); f.b(u, 7.9, .1, 1.9, .3, .35, CR); f.b(u, 4.75, .45, 2.1, .14, .9, CR); f.cut(DT, 'rail', c - 1.05, c, f.y + 4.89, f.y + 5.85, .86, IRON); f.cut(DT, 'rail', c, c + 1.05, f.y + 4.89, f.y + 5.85, .86, IRON); if (Math.abs(i) > 1) { f.b(u, 1.1, .06, 1.5, 2.1, .16, CR); f.cut(DT, 'winA', c - .5, c + .5, f.y + 1.3, f.y + 3, .18, W1, .5); f.cut(FT, 'gril', c - .54, c + .54, f.y + 1.27, f.y + 3.03, .26, IRON); } }
    arch(f, 0, 0, .1, 4.6, 4.5, CR); arch(f, 0, 0, .2, 3.8, 4, DKB); f.b(0, 4.9, .1, 2, 3, .2, CR); f.cut(DT, 'balA', f.m - .7, f.m + .7, f.y + 5, f.y + 7.6, .25, W1, .8); f.b(0, 8.8, -.2, 7, 1.3, .6, WL); f.b(0, 10.1, -.2, 7, 1.5, .6, WL, 14, .35, 1); f.b(0, 11.6, -.2, 2.6, .3, .8, CR); f.b(0, 9.3, .16, 1.3, 1.6, .12, YL); f.b(0, 9.5, .22, .8, 1.1, .1, rgb(0x2d6a45)); f.b(0, 11, -5, 2.6, 3, 2.6, WL, 0); f.b(0, 14, -5, 3, .3, 3, CR); f.b(0, 12, -3.72, 1, 1.6, .1, DKB); { const [x, z] = f.P(0, -5); g.lathe(x, f.y + 14.3, z, [[1.2, 0], [1, .8], [.3, 1.4], [.02, 2.4]], 10, WL, e14); } sg(f, 'h_cam', f.m, f.y + 8.15, 4.6, .3); for (const [i, c] of [[-1.6, PT], [-2.5, UE], [1.6, CM]]) beamFlag(f, f.m + i, f.y + 5.1, c); f.s(-L / 2, L / 2, -D, .1, 12); w.camara = f; }
  // Praça da República: calçada com desenho escuro, bancos, candeeiros de ferro, pelourinho e floreiras
  { const O = [[45.3, 17.7], [42.2, 27.9], [41.6, 29], [40.7, 29.7], [38.3, 38.5], [90.8, 53.5], [97.2, 31.5]], a = [38.3, 38.5], b = [90.8, 53.5], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, vx = uz, vz = -ux, M = 21.5, Q = (u, v) => [a[0] + ux * u + vx * v, a[1] + uz * u + vz * v]; w.fill([O]); w.praRot = -Math.atan2(uz, ux); chao(O, 13, rgb(0xded6c4), .187, p => { const dx = p[0] - a[0], dz = p[1] - a[1]; return { aA: [dx * ux + dz * uz + 100.8, dx * vx + dz * vz + 100.6, 99, 0], aK: 13 }; });
    const face0 = (x, z, s) => Math.atan2(vx * s, vz * s); for (let i = 0; i < 7; i++) for (const s of [0, 1]) { const u = 6 + i * 7.1; if (u > 50) continue; const p = Q(u + 3.4, s ? M - 5.4 : 4.6); if (!w.push(p[0], p[1], .5).n) w.bench(p[0], p[1], face0(p[0], p[1], s ? -1 : 1)); } for (let i = 0; i < 5; i++) for (const s of [0, 1]) { const p = Q(5.5 + i * 10.6, s ? M - 2.2 : 2), y = w.H(...p); w.lamps.push([p[0], y, p[1], 0, 1]); } for (const [u, v] of [[14, 2.1], [36, 2.1], [14, M - 2.4], [36, M - 2.4]]) { const p = Q(u, v), y = w.H(...p); w.wbox(p[0], y - .05, p[1], 1.7, .6, .7, w.praRot, rgb(0x5a4632), 13); sebe(...p, 1.55, .55, .85, w.praRot); }
    const P = Q(45.5, M / 2), y = w.H(...P), g = BT.at(...P), MB = rgb(0xd9d3c6), an = w.praRot; let h = y; for (const [s, t] of [[4.6, .28], [3.7, .3], [2.8, .3], [1.9, .32]]) { g.box(P[0], h, P[1], s, t, s, MB, e14, an); h += t; } g.box(P[0], y + 1.2, P[1], 1, .7, 1, MB, e14, an); g.lathe(P[0], y + 1.9, P[1], [[.42, 0], [.3, .25], [.3, 3.6], [.42, 3.8], [.5, 4.1], [.32, 4.3], [.55, 4.8], [.5, 5.5], [.22, 5.8]], 12, MB, e14); for (let i = 0; i < 4; i++) { const t = an + i * Math.PI / 2; g.box(P[0] + Math.cos(t) * .7, y + 5.9, P[1] - Math.sin(t) * .7, .9, .1, .1, IRON, e14, t); } g.lathe(P[0], y + 7.6, P[1], [[.32, 0], [.22, .7], [.26, 1.1], [.1, 1.35], [.17, 1.5], [.02, 1.8]], 8, MB, e14); g.box(P[0], y + 8.5, P[1], 1.1, .08, .08, IRON, e14, an); for (const [q, r] of [[-1.9, -1.9], [1.9, -1.9], [1.9, 1.9], [-1.9, 1.9]].map((v, i, k) => [v, k[(i + 1) % 4]])) w.addEdge(P[0] + q[0], P[1] + q[1], P[0] + r[0], P[1] + r[1], y + 6); w.praca = { x: 68, z: 34.5 }; w.pelourinho = { x: P[0], z: P[1] }; }
  w.castelo = { x: -236, z: 214 };
}

function lusitania(){
 const b=w.B[2387],f=b?.F[1];if(!f)return;
 const L=f.L,blue=rgb(0x254d82),red=rgb(0x903d3b),g=vaoOficina(f,2387),{a,u,y,h}=g,c=g.b,top=b.eave-.13;
 for(const [x0,x1,y0,y1] of [[0,a,y,y+.26],[c,L,y,y+.26],[0,L,top-.12,top],[.05,.17,y,top],[L-.17,L-.05,y,top],[L*.12,L*.30,y+1.05,y+2.35],[a-.13,a,y,y+h+.13],[c,c+.13,y,y+h+.13],[a,c,y+h,y+h+.13]])f.plain(DT,x0,x1,y0,y1,.045,blue);
 f.plain(DT,L*.12+.10,L*.30-.10,y+1.17,y+2.23,.061,red);
 for(let i=1;i<12;i++){const x=L*.12+.10+(L*.18-.20)*i/12;f.plain(DT,x,x+.018,y+1.17,y+2.23,.075,rgb(0xb1706a));}
 f.box(DT,L*.34,L*.57,y+2.63,y+3.39,.035,.09,rgb(0xdedfdc));
 letras(DT,f,'LUSITÂNIA',L*.35,L*.56,y+3.02,.16,.10,blue,.11);
 letras(DT,f,'CAR',L*.40,L*.51,y+2.79,.15,.10,red,.11);
 const q=w.shopAt.find(s=>s.i===102);
 const p={i:102,text:'Lusitânia Car',type:'o',f,u,a,b:c,x:f.x(u,1.1),z:f.z(u,1.1),h:Math.atan2(-f.nx,-f.nz),y,garagem:montaPorta(w,{...g,f},0x9b9f9e)};
 if(q)Object.assign(q,p);else w.shopAt.push(p);
}
function oficinasFrentes(){
 for(const [id,face,i,nome,cor] of [[2121,0,101,'Casa de Pneus',0x6c7679],[571,1,103,'Adriano Pires',0x8a8b86]]){
  const f=w.B[id]?.F[face];if(!f)continue;const g=vaoOficina(f,id),{a,b,u,y,h}=g;
  f.box(DT,a-.12,a,y,y+h+.12,0,.10,rgb(0x5c6366));
  f.box(DT,b,b+.12,y,y+h+.12,0,.10,rgb(0x5c6366));
  const top=Math.max(y+h+.16,Math.min(w.B[id].eave-.45,y+h+.28)),sw=Math.min(f.L-.4,4.2);
  f.box(DT,u-sw/2,u+sw/2,top,top+.45,0,.12,rgb(0xf5f2e7));
  letras(DT,f,nome.toUpperCase(),u-sw*.45,u+sw*.45,top+.105,.25,.14,rgb(0x3e4547),.12);
  let q=w.shopAt.find(s=>s.i===i);if(!q){q={i,text:nome,type:'o',f};w.shopAt.push(q);}
  Object.assign(q,{u,a,b,x:f.x(u,1.1),z:f.z(u,1.1),y,h:Math.atan2(-f.nx,-f.nz),garagem:montaPorta(w,{...g,f},cor)});
 }
}
export function places(world) {
  w = world; ({ BT, DT, FT, GT, LT, pb } = w); H = w.T0; A = w.A.r; S = w.S.r; X = new Geo({ aA: 4, aK: 1 }); w.extraTrees = []; w.vagas = []; w.ocultos = OCULTOS;
  for (const f of [() => fidalgo(w), () => caca(w), () => barbearia(w), () => continenteFora(w), casita, amarelos, coviran, delta, intermarche, galp, gnr, cultural, bombeiros, comunitario, inicioAvenida, escolas, ensino, misericordia, industria, hotel, outros, estadio, piscinas, recantos, jardim, liberdade, zonaB5, fabricas, lusitania, oficinasFrentes, garrancho, julius, mobilaria, farmacia, avenida, iberica, cafetariaJ, camelo, cidadao, lar, coracao, mirandacar, saoSebastiao, zecaAfonso, alameda, centro, largos, castelos, bairros, cantos, saude, museus, portaDaVila, largoDoQuartel, convento]) f();
  // cubo escuro no passeio em frente aos portões e a algumas portas, onde o passeio é de calçada ou de pedra irregular
  for (const [f, a, b, g] of w.soleiras) { const m = (a + b) / 2, k = w.pisoEm(f.x(m, .5), f.z(m, .5)), x = f.x(m), z = f.z(m); if (k !== 3 && k !== 25 || hash(x, z) > (g ? .8 : .28)) continue; let D = .5; while (D < 2.8 && w.pisoEm(f.x(m, D + .2), f.z(m, D + .2)) === k) D += .2; const o = g ? .18 : 0, d = g ? D - .12 : .62; if (d < .3) continue; chao([[a - o, .02], [b + o, .02], [b + o, d], [a - o, d]].map(([u, v]) => [f.x(u, v), f.z(u, v)]), 23, rgb(0x7c7a72), .188); }
  // relva artificial nas esplanadas cobertas e lajeta em frente aos cafés que ficam recuados do passeio
  for (const s of w.shopAt) { const e = s.cafe?.e; if (e?.relva) chao(quadF(s.f, ...e.coberta), 9, rgb(0x5f9a45), .205); if (e?.piso) { const [k, c, u0, u1, D] = e.piso; chao(quadF(s.f, u0, u1, .02, D), k, rgb(c), .078); } }
  // sítios que dão para conhecer: nome, ponto e raio
  const fr = (k, i, d = 3) => { const f = w.B[k].F[i]; return { x: f.x(f.L / 2, d), z: f.z(f.L / 2, d) }; };
  w.marcos = [['Casita', w.casita, 7], ['Delta Cafés', w.delta], ['Continente', w.contDoor, 22], ['Intermarché', w.interDoor, 18], ['Bombas da Galp', w.galp, 12], ['Posto da GNR', w.gnr], ['Centro Cultural', w.cultDoor, 20], ['Quartel dos Bombeiros', w.bomb], ['Centro Comunitário', fr('comunitario', 0)], ['Escola Secundária', w.escola, 20], ['Centro Escolar', w.cescolar, 18], ['Coração Delta', w.coracao, 20], ['TecniDelta', w.tecni, 20], ['Cafés Cubano', fr('cubano', 0, 5), 20], ['Hotel Campo Maior', w.hotel], ['Estádio Capitão César Correia', w.estadio, 60], ['Campo sintético', w.sintetico, 45], ['Piscinas Municipais', w.piscina, 30], ['Piscina Coberta', w.pcob, 18], ['Jardim Municipal', w.coreto, 18], ['Monumento a Rui Nabeiro', w.rui, 9], ['Praça da República', w.praca, 24], ['Câmara Municipal', { x: w.camara.P(0, 4)[0], z: w.camara.P(0, 4)[1] }, 12], ['Igreja Matriz', { x: w.matriz.P(0, 4)[0], z: w.matriz.P(0, 4)[1] }, 12], ['Castelo', w.castelo, 45], ['Museu Aberto', w.museuAb], ['Lagar Museu', w.lagarMus], ['Posto de Turismo', fr('turismo', 0, 5), 18], ['Loja do Cidadão', w.lojaCid], ['Fonte das Negras', w.negras], ['Pavilhão Rui Nabeiro', fr(1761, 3, 5), 18], ['Coviran', w.coviran, 12], ['Campo da Feira', w.feira, 40], ['Hutchinson', w.hutch, 24], ['Centro Interpretativo da Fortificação', w.fortMus, 10], ['Casa-Museu Santa Beatriz da Silva', w.beatrizMus, 6], ['Museu de Arte Sacra', w.sacraMus, 8], ['Capela dos Ossos', w.ossosMus, 7], ['Centro de Saúde', w.saude.fora, 26]].map(([n, o, r = 14]) => ({ n, x: o.x, z: o.z, r }));
  const m = new THREE.Mesh(X.build(), roadMaterial(-3)); m.receiveShadow = true; m.renderOrder = 1; w.group.add(m);
}
