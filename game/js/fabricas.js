import { vaoOficina,oficinaFuros,montaPorta } from './oficinaPorta.js';
import { w, H, BT, DT, FT, P3, sg, pole, beam, chao } from './places.js';
import { COR as C } from './houses.js';
import { rgb, lerp, hash, TAU } from './util.js';
import { letras } from './letras.js';
import { eixos, frente, volume, casco, parede, portao, janela, barras, poste, fio, CHAPA, LISO, BLOCOS } from './casco.js';

// Hutchinson e Promayor, a partir das fotografias da Rua A 2 e da Rua A 3.
// Eixos: u ao longo das duas ruas, para nordeste; v = 0 é o muro da Hutchinson na Rua A 3 e v = -88 o da Rua A 2.
let Q; const eixosA = () => Q = eixos(730.4, -1211.3, .7249, -.6889), p = (u, v) => Q.p(u, v), h = (u, v) => H(...Q.p(u, v));
const A3 = 6.4, A2 = -97.8, muroA2 = u => -88.3 - (u + 9.7) * .0085, FIM = 212;                                       // eixos das ruas e o muro de trás, que não é bem paralelo
const BRANCO = rgb(0xf4f4f1), CHAPAB = rgb(0xeef0ee), AZUL = rgb(0x4a689f), AZULV = rgb(0x3568ae), LONA = rgb(0x2453b4), LONAE = rgb(0x18397e), ALC = rgb(0x7f756a), ALCP = rgb(0x8a7c6c), CIM = rgb(0x9b9184), CUBO = rgb(0x8b8278), VERM = rgb(0xd0312f), ACO = rgb(0xa9aeb0), VIDRO = 0x2d3a44, BORDO = rgb(0xa4545e), CINZA = rgb(0x5e6971), PEDRA = rgb(0xd0aa74), TRONCO = rgb(0x6d5f4c), CREME = rgb(0xe3ddcd), MAD = [0xb98a54, 0xa97a48, 0xc79a62, 0x9b7045].map(v => rgb(v));

const FORA = { skip: 1, open: 1, nof: [0, 1, 2, 3, 4, 5, 6, 7, 8] }, NAVE = (alt, c = BRANCO, wk = CHAPA, o = {}) => ({ bare: 1, one: 1, nochim: 1, h: alt, wall: c, wk, roof: 'low', topc: null, noop: 1, ...o });
const AMAR = rgb(0xe2b128), BORR = rgb(0x1b1d20), BORRC = rgb(0x2d3136), ACOE = rgb(0x4a545d), VERDE = rgb(0x2e8555), LUZ = (c, l) => [c[0], c[1], c[2], 1 - l];
export const FABRICAS = {
  3546: FORA, 3384: FORA, 2166: FORA, 2167: FORA, 2172: FORA, 3542: NAVE(10.4), 3537: NAVE(9.6), 3533: NAVE(9.8), 3540: NAVE(6), 3541: NAVE(6), 3536: NAVE(3.4, BRANCO, LISO, { roof: 'flat' }), 3543: NAVE(3.6, BRANCO, LISO, { roof: 'flat' }), 3544: NAVE(3.6, BRANCO, LISO, { roof: 'flat' }), 3545: NAVE(5, BRANCO, LISO, { roof: 'flat' }), 3538: NAVE(3.4, BRANCO, LISO, { roof: 'flat' }), 3539: NAVE(3.4, BRANCO, LISO, { roof: 'flat' }),
  2171: NAVE(7.6, rgb(0x9b9ea0), LISO,{furos:(f,i)=>oficinaFuros(f,i,2171)}), 3548: NAVE(7.4, CREME, 1), 3549: NAVE(7, BRANCO, CHAPA), 3534: NAVE(5.4, rgb(0xe6e6e2), LISO)
};

// antes de construir: a Rua A 3 continua até à estrada de terra, as árvores e o passeio do lado da Promayor dão lugar aos lugares em espinha
export function preparaFabricas(T) {
  if(!T.shops.some(s=>s[0]==='João Cabaço'))T.shops.push(['João Cabaço','o',2171,2,104,46]);
  eixosA(); const no = T.nodes.findIndex(n => n && Math.hypot(n[0] - 8906, n[1] + 13541) < 3), r = T.roads.find(q => q[7][0] === 7613 && q[7][1] === -12318); if (no >= 0 && r) { r[0] = no; r[7] = [8906, -13541, ...r[7]]; } for (const q of T.roads) { const [u, v] = Q.uv(q[7][0] / 10, q[7][1] / 10); if (q[2] === 'residential' && q[9] === 0x958c81 && u > -45 && u < 320 && v > -100 && v < 9) q[9] = 0x7f756a; }
  const cx = R => { let x = T.x0, z = T.z0, a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let i = 0; i < R.length; i += 2) { x += R[i] / T.q; z += R[i + 1] / T.q; const [u, v] = Q.uv(x, z); a = Math.min(a, u); b = Math.max(b, u); c = Math.min(c, v); d = Math.max(d, v); } return [a, b, c, d]; };
  const tira = R => { const [a, b, c, d] = cx(R); return c > -4 && d < 13 && a > -6 && b < 44 || a > -27 && b < (c > -95 ? 178 : 168) && c > -105 && d < -91; }; T.pav = T.pav.filter(q => !tira(q[2])); T.kerb = T.kerb.filter(q => !tira(q));
  const perto = (x, z) => { const [u, v] = Q.uv(x / 10, z / 10); return u > -40 && u < 330 && v > -145 && v < 1; };
  T.trees = T.trees.filter(([x, z]) => { const [u, v] = Q.uv(x / 10, z / 10); return !(u > -40 && u < 190 && v > -106 && v < -88); });
  T.walls = T.walls.filter(q => { let n = 0, s = 0; for (let i = 1; i < q.length; i += 2) { n++; s += perto(q[i], q[i + 1]); } return !(s === n || q[1] === 6626 && q[2] === -12686); });
}
export function relevoFabricas(malha, N, x0, z0, cel) {
  eixosA();
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const [u, v] = Q.uv(x0 + i * cel, z0 + j * cel);
    if (u > 37 && u < 77 && v > -46 && v < -9.5) malha[j * (N + 1) + i] = Math.min(malha[j * (N + 1) + i], 61.9);
  }
}
export function acabaFabricas() { for (const l of w.lamps) { const [u, v] = Q.uv(l[0], l[2]); if (u < -20 || u > 230) continue; const poe = V => { [l[0], l[2]] = Q.p(u, V); l[1] = w.T0(l[0], l[2]) + (l[1] - w.T0(...Q.p(u, v)) > .3 ? .18 : 0); }; if (v > 0 && v < 13) { if (v < A3) l[3] += Math.PI; poe(A3 + 5.6); } else if (v > -105 && v < A2) { if (u < 0) { [l[0], l[2]] = Q.p(30.7, v); } const [a] = Q.uv(l[0], l[2]); [l[0], l[2]] = Q.p(a, -105.9); l[1] = w.T0(l[0], l[2]) + .18; } else if (v > A2 && v < -91) poe(muroA2(u) - 2); } }

export function fabricas() { chaoFabricas(); muroHutch(); toldos(); hutchinson(); vizinhos(); promayor(); lado3(); }

const caixa = (T, u, y, v, L, a, D, c, e) => T.at(...p(u, v)).box(p(u, v)[0], y, p(u, v)[1], L, a, D, c, e || w.pb, Q.rot);
const bloco = (u, y, v, L, a, D, c, k = LISO, o = {}) => { const [x, z] = p(u, v); w.wbox(x, y, z, L, a, D, Q.rot, c, k, o); };
const edge = (a, b, c, d, t, th = .1) => w.addEdge(...p(a, b), ...p(c, d), t, th);
const area = (P, k, c, l) => chao(P.map(q => p(...q)), k, c, l);
const rumo = (a, b) => Math.atan2(...Q.dir(a, b)), carro = (u, v, a, b, pr) => (w.vagas ||= []).push([...p(u, v), rumo(a, b), pr]);

// ---------- pisos
function chaoFabricas() {
  // Rua A 3: passeio de cimento encostado ao muro; do outro lado, berma de terra
  for (let u = -8; u < FIM; u += 11) { const b = Math.min(FIM, u + 11), P = [[u, .1], [b, .1], [b, A3 - 3.7], [u, A3 - 3.7]]; area(P, 14, CIM, .16); w.fill([P.map(q => p(...q))]); } { const a = p(-8, A3 - 3.75), b = p(FIM, A3 - 3.75); w.wallRun(...a, ...b, .13, .16, rgb(0xa59c90), 14); }
  for (let u = 42; u < FIM; u += 17) area([[u, A3 + 3.7], [Math.min(FIM, u + 17), A3 + 3.7], [Math.min(FIM, u + 17), A3 + 5.2], [u, A3 + 5.2]], 2, rgb(0x9a8a70), .05); caixa(DT, 5.5, h(5.5, 1) + .005, 1.05, 1.1, .02, .75, rgb(0x6a3f2c));
  // Rua A 2: alcatrão mais largo, lugares a direito e passeios de cubos
  for (let u = -26; u < 176; u += 12) { const b = Math.min(176, u + 12), m = muroA2(u), n = muroA2(b); area([[u, A2 + 3.65], [b, A2 + 3.65], [b, n - 2.5], [u, m - 2.5]], 5, ALC, .066); const P = [[u, m - 2.5], [b, n - 2.5], [b, n - .1], [u, m - .1]]; area(P, 1, CUBO, .16); w.fill([P.map(q => p(...q))]); w.wallRun(...p(u, m - 2.55), ...p(b, n - 2.55), .13, .16, rgb(0xa8a195), 14); }
  const passeio = (P, k = 14, c = CIM) => { area(P, k, c, .16); w.fill([P.map(q => p(...q))]); }, F = -105.6; for (let u = -5.6; u < 166; u += 12) { const b = Math.min(166, u + 12); area([[u, F], [b, F], [b, A2 - 3.65], [u, A2 - 3.65]], 5, ALCP, .066); passeio([[u, -108], [b, -108], [b, F], [u, F]]); } passeio([[-27, -108], [-5.6, -108], [-5.6, A2 - 3.7], [-27, A2 - 3.7]], 1, rgb(0x9a9183));
  w.wallRun(...p(166, F), ...p(166, A2 - 3.7), .13, .16, rgb(0xb3a58e), 14); w.wallRun(...p(166, F + .05), ...p(-5.6, F + .05), .13, .16, rgb(0xb3a58e), 14); w.wallRun(...p(-5.55, F), ...p(-5.55, A2 - 3.75), .13, .16, rgb(0xb3a58e), 14); w.wallRun(...p(-5.6, A2 - 3.7), ...p(-27, A2 - 3.7), .13, .16, rgb(0xb3a58e), 14);
  for (let u = -5.6, i = 0; u < 164; u += 2.6, i++) { area([[u - .05, F + .3], [u + .05, F + .3], [u + .05, -100.9], [u - .05, -100.9]], 4, rgb(0xd9d5ca), .08); area([[u - .5, -101], [u + .5, -101], [u + .5, -100.9], [u - .5, -100.9]], 4, rgb(0xd9d5ca), .08); if (i && !(u > 7 && u < 12) && !(u > 26 && u < 31)) carro(u - 1.3, -103.2, 0, -1, u < 60 ? .7 : .4); }
  // recinto da Hutchinson: alcatrão com as marcas brancas e amarelas da entrada
  area([[-8, -86.6], [36.4, -87.2], [36.4, -.2], [-8, -.2]], 5, ALCP, .06); area([[36.4, -8.2], [206, -8.2], [206, -.2], [36.4, -.2]], 5, ALCP, .06); for (const [a, b] of [[36.4, 90], [90, 150], [150, 206]]) area([[a, muroA2(a) + .2], [b, muroA2(b) + .2], [b, -77], [a, -77]], 5, ALCP, .06);
  for (const v of [-12.6, -14.2]) area([[-7, v], [36, v], [36, v + .12], [-7, v + .12]], 4, rgb(0xe6e2d8), .075); for (let i = 0; i < 9; i++) { const a = i / 9 * 1.5, b = (i + .8) / 9 * 1.5, R = 5, O = [8.6, -9.4], q = (t, r) => [O[0] - Math.cos(t) * r, O[1] + Math.sin(t) * r]; area([q(a, R), q(b, R), q(b, R + .25), q(a, R + .25)], 4, rgb(0xd9a93a), .075); }
  area([[-10, -117.6], [54, -117.6], [54, -108.2], [-10, -108.2]], 24, rgb(0x9a8f80), .05); area([[34.2, -141], [54, -141], [54, -117.6], [34.2, -117.6]], 24, rgb(0x9a8f80), .05); area([[-10, -141], [-6.4, -141], [-6.4, -117.6], [-10, -117.6]], 14, CIM, .05);
}

// ---------- muro branco com pilares e painéis de rede azul
const pilar = (u, v, o = {}) => { const y = h(u, v), a = o.a || 2.55; bloco(u, y - .5, v, o.L || .7, a + .5, .62, BRANCO); bloco(u, y + a, v, (o.L || .7) + .14, .09, .76, rgb(0xe4e3de)); edge(u - .35, v, u + .35, v, y + a, .32); };
const bola = (u, v, c) => { const [x, z] = p(u, v), y = h(u, v) + 2.64; DT.at(x, z).lathe(x, y, z, [[.1, 0], [.07, .17], [.14, .19], [.24, .27], [.31, .38], [.34, .51], [.31, .65], [.24, .76], [.14, .83], [0, .86]], 18, c, w.pb); };
function painel(u0, u1, v0, v1, longe) {
  const a = p(u0, v0), b = p(u1, v1), y = Math.max(H(...a), H(...b)), L = Math.hypot(b[0] - a[0], b[1] - a[1]); w.wallRun(...a, ...b, .84, .24, BRANCO, 1, { rail: 1.7 }); const f = Q.fac(u0, v0, u1, v1), n = longe ? 1 : 2; if (longe) { w.railRun(...a, ...b, .86, 1.62, 'mesh', 1.62, AZUL); for (const q of [.86, 2.42]) f.box(DT, 0, L, y + q, y + q + .07, -.03, .03, AZUL, 'fbt'); return; }
  for (let i = 0; i < n; i++) { const s = L * i / n + .06, e = L * (i + 1) / n - .06; for (const [k, l, q, r] of [[s, e, .9, .97], [s, e, 2.4, 2.48], [s, s + .07, .9, 2.48], [e - .07, e, .9, 2.48]]) f.box(DT, k, l, y + q, y + r, -.03, .03, AZUL); const m = Math.max(1, Math.round((e - s) / 1.1)); for (let j = 0; j < m; j++) f.cut(DT, 'malha', s + (e - s) * j / m, s + (e - s) * (j + 1) / m, y + .95, y + 2.42, 0, AZUL); }
}
function muroHutch() {
  // Rua A 3: portão junto à esquina, corrido só até meio, pilares de seis em seis metros e passagem pedonal em frente à entrada da Hutchinson
  const P = [-5.4, 4.5, 9]; for (let u = 15.1; u < 298; u += 6.1) P.push(u); for (const [i, u] of P.entries()) {
    pilar(u, 0); if (!i || i >= P.length - 1) continue;
    if (Math.abs(u - 51.7) < .2) {
      painel(u + .35, 53.3, 0, 0, false); painel(55.9, P[i + 1] - .35, 0, 0, false);
      const y = h(54.6, 0);
      for (const q of [53.3, 55.9]) { caixa(DT, q, y, 0, .14, 2.52, .14, AZUL); edge(q - .06, 0, q + .06, 0, y + 2.5, .08); }
      // folha do portão pedonal aberta para dentro e passadeira até à receção
      { const f = Q.fac(53.32, -.08, 53.32, -1.28); f.box(DT, 0, 1.2, y + .08, y + 2.32, -.03, .03, AZUL); f.cut(DT, 'malha', .08, 1.12, y + .2, y + 2.2, 0, AZUL); edge(53.32, -.08, 53.32, -1.28, y + 2.3, .06); }
      const tp = Q.fac(53.25, .08, 55.95, .08); tp.box(DT, 0, 2.7, y + 2.36, y + 2.86, -.06, .06, BRANCO); tp.box(DT, .04, 2.66, y + 2.38, y + 2.46, .06, .075, AZULV, 'f'); letras(DT, tp, 'ENTRADA', .55, 2.15, y + 2.52, .22, .07, rgb(0x23385c), .14);
      for (let v = -7.4; v < -.4; v += .95) area([[53.55, v], [55.65, v], [55.65, v + .42], [53.55, v + .42]], 4, rgb(0xe4d47c), .075);
    } else painel(u + .35, P[i + 1] - .35, 0, 0, u > 95);
  } w.wallRun(...p(-8.6, 0), ...p(-5.7, 0), 1.9, .24, BRANCO, 1);
  bola(4.5, 0, rgb(0x86695a)); bola(21.2, 0, rgb(0x86695a)); bola(33.4, 0, rgb(0xe9e8e4)); { const y = h(4.4, -.4); caixa(DT, 4.3, y + 2.64, -.34, .22, .16, .22, rgb(0xe08a1f)); }
  { const a = -.4, b = 4.1, y = h(2, 0) + .05, f = Q.fac(a, .02, b, .02), L = f.L; f.box(DT, 0, L, y, y + .55, -.04, .04, AZUL); f.box(DT, 0, L, y + 1.62, y + 1.82, -.05, .05, AZUL); for (let i = 0; i <= 26; i++) { const s = .05 + (L - .1) * i / 26, d = .04, q = (t, yy) => P3(f, t, 0, yy); beam(DT, q(s, y + .5), q(s + d, y + 1.05), .018, AZUL); beam(DT, q(s + d, y + 1.05), q(s, y + 1.64), .018, AZUL); } edge(a, 0, b, 0, y + 1.8, .08); beam(DT, [...p(-5, .25)].flatMap((q, i) => i ? [y - .03, q] : [q]), [...p(4, .25)].flatMap((q, i) => i ? [y - .03, q] : [q]), .02, rgb(0x5a3a2a)); }
  // totem branco com o 4 vermelho
  { const y = h(6.8, .75), f = Q.fac(6.05, .82, 7.55, .82); f.box(DT, 0, 1.5, y + .16, y + 3.6, -.14, 0, rgb(0xf7f7f5)); f.box(DT, .02, 1.48, y + .2, y + .46, 0, .012, VERM, 'f'); for (const u of [.12, 1.28]) f.box(DT, u, u + .1, y - .05, y + .16, -.3, .16, rgb(0xd9d9d6)); marca(f, .16, y + 3.2, .22, .015); letras(DT, f, 'HUTCHINSON', .46, 1.38, y + 3.24, .13, .015, rgb(0x2a3a5a), .13); letras(DT, f, '4', .56, .92, y + 2.28, .56, .016, VERM, .24); for (const [a, b, q, c] of [[.12, 1.38, 3.06, 0xc9c9c9], [.12, 1.38, 2.1, 0xc9c9c9], [.16, 1.34, 1.94, 0xd0312f], [.34, 1.16, 1.82, 0xd0312f], [.36, 1.32, 1.6, 0x4a5568], [.8, 1.32, 1.5, 0x8a93a0], [.12, 1.38, 1.4, 0xc9c9c9], [.16, .7, 1.26, 0x4a5568], [.16, .5, 1.16, 0x8a93a0], [.12, 1.38, 1.06, 0xc9c9c9], [.16, .6, .94, 0x4a5568], [.16, .56, .84, 0x8a93a0]]) f.plain(DT, a, b, y + q, y + q + (c === 0xc9c9c9 ? .008 : .055), .014, rgb(c)); for (const [u, q, s] of [[.16, 1.6, -1], [1.32, 1.24, 1], [1.32, .92, 1]]) f.g(DT).tri(P3(f, u, .016, y + q - .05), P3(f, u, .016, y + q + .11), P3(f, u + .11 * s, .016, y + q + .03), VERM, w.pb, w.pb, w.pb, [f.nx, 0, f.nz]); edge(6.05, .75, 7.55, .75, y + 3.5, .12); }
  // boca de incêndio, sebe atrás da rede e plantas (livre na passagem pedonal da entrada)
  { const [x, z] = p(45.6, .75), y = H(x, z); DT.at(x, z).lathe(x, y, z, [[.14, 0], [.14, .5], [.2, .52], [.2, .66], [.08, .78], [0, .8]], 8, rgb(0xb8352c), w.pb); } for (let u = 41; u < 92; u += 2.3) if (!(u > 51.8 && u < 57.4)) w.extraTrees.push([p(u, -1.5)[0], hash(u, 1) < .5 ? 20 : 22, p(u, -1.5)[1], .8 + hash(u, 2) * .5]);
  // Rua A 2: o mesmo muro, com o portão azul de chapa
  const V = u => muroA2(u), G = [[38.5, 52], [96, 103]]; for (let u = -9; u < 296; u += 5) { if (G.some(([a, b]) => u >= a - .2 && u < b - .2)) continue; pilar(u, V(u)); const b = u + 5; if (!G.some(([a]) => u < a && b > a + .1)) painel(b - .35, u + .35, V(b), V(u), u > 105 || u < -30); if (u < 34) { const f = Q.fac(u + 1.6, V(u) + .06, u + .5, V(u) + .06), y = h(u + 1, V(u)); f.plain(DT, 0, f.L, y + .95, y + 2.42, 0, rgb(0xe2e6e8)); f.plain(DT, 0, f.L, y + .95, y + 2.42, -.02, rgb(0xe2e6e8)); } }
  for (const [a, b] of G) { const y = Math.min(h(a, V(a)), h(b, V(b))), f = Q.fac(b, V(b), a, V(a)); pilar(a - .5, V(a)); pilar(b + .2, V(b)); f.wall(0, f.L, y - .1, y - .1, y + 2.4, y + 2.4, 0, AZUL, CHAPA, { gy: y }); f.wall(0, f.L, y - .1, y - .1, y + 2.4, y + 2.4, -.05, AZUL, CHAPA, { gy: y }); edge(a, V(a), b, V(b), y + 2.4, .08); }
  for (const [a, b, c, d] of [[-8.6, 0, -9, -88.3]]) { w.wallRun(...p(a, b), ...p(c, d), .84, .24, BRANCO, 1, { rail: 1.6 }); w.railRun(...p(a, b), ...p(c, d), .86, 1.6, 'mesh', 1.6, AZUL); }
}
function marca(f, u, y, s, d) { for (const [a, b, c, e] of [[0, .9, 1, .9], [0, .9, .55, 0], [.55, 0, 1, .55], [.4, .5, 1, .55]]) beam(DT, P3(f, u + a * s, d, y + b * s), P3(f, u + c * s, d, y + e * s), s * .055, VERM); }

// ---------- parque de estacionamento debaixo de lonas azuis esticadas
function toldos() {
  const F = [[9.6, 35.4, -6.4, -1, 1], [4, 34, -27.5, -17, 0], [-6, 34, -46.5, -36, 0], [-6, 34, -65.5, -55, 0], [-6, 34, -86.6, -81, -1]];
  for (const [a, b, c, d, aba] of F) { const n = Math.round((b - a) / 5), m = Math.max(1, Math.round((d - c) / 5.2)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const u0 = lerp(a, b, i / n), u1 = lerp(a, b, (i + 1) / n), v0 = lerp(c, d, j / m), v1 = lerp(c, d, (j + 1) / m), um = (u0 + u1) / 2, vm = (v0 + v1) / 2, Y = (u, v) => h(u, v) + 2.62 + hash(u, v) * .16, K = (u, v, y) => { const [x, z] = p(u, v); return [x, y, z]; }, meio = K(um, vm, (Y(u0, v0) + Y(u1, v1)) / 2 - .28), g = DT.at(...p(um, vm)), Z = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => K(u, v, Y(u, v)));
      for (let k = 0; k < 4; k++) { const q = Z[k], r = Z[(k + 1) % 4], t = .92 + .16 * hash(um + k, vm); g.tri(q, r, meio, LONA.map(v => v * t), w.pb, w.pb, w.pb, [0, 1, 0]); g.tri([q[0], q[1] - .012, q[2]], [r[0], r[1] - .012, r[2]], [meio[0], meio[1] - .012, meio[2]], LONAE, w.pb, w.pb, w.pb, [0, -1, 0]); }
      if (aba && j === (aba > 0 ? m - 1 : 0)) { const q = Z[aba > 0 ? 2 : 0], r = Z[aba > 0 ? 3 : 1], s = v => [v[0], v[1] - 1.25 - hash(v[0], 1) * .2, v[2]], n1 = [...Q.dir(0, 1)]; for (const e of [1, -1]) g.quad([r[0] + n1[0] * .01 * e, r[1], r[2] + n1[1] * .01 * e], [q[0] + n1[0] * .01 * e, q[1], q[2] + n1[1] * .01 * e], s(q), s(r), e > 0 ? LONA.map(v => v * .8) : LONAE, w.pb, w.pb, w.pb, w.pb, [n1[0] * e, 0, n1[1] * e]); } }
    for (let i = 0; i <= n; i++) for (const v of m > 1 ? [c, (c + d) / 2, d] : [c, d]) { const u = lerp(a, b, i / n), [x, z] = p(u, v), y = H(x, z); pole(x, y, z, 2.72, .045, rgb(0x6f7f92)); w.addEdge(x - .04, z, x + .04, z, y + 2.6, .06); if (i < n) { const u1 = lerp(a, b, (i + 1) / n), q = p(u1, v); beam(DT, [x, y + 2.68, z], [q[0], H(...q) + 2.68, q[1]], .022, rgb(0x6f7f92)); } }
    const N = Math.floor((b - a - .6) / 2.75); for (let i = 0; i < N; i++) for (let j = 0; j < m; j++) carro(a + 1.6 + i * 2.75, lerp(c, d, (j + .5) / m), 0, m === 1 ? (c < -70 ? -1 : 1) : j ? 1 : -1, .72); }
  // projetores altos e candeeiros
  for (const [u, v, a, k] of [[10, -14.6, 14.2, 1], [18, -51, 13.6, 1], [31, -72, 12.5, 1], [-3, -50, 9, 0], [2, -31.6, 8.6, 0], [22, -31.6, 8.6, 0]]) { const [x, z] = p(u, v), y = H(x, z); pole(x, y, z, a, k ? .13 : .075, ACO, DT, 8); w.addEdge(x - .08, z, x + .08, z, y + a, .14); if (k) for (let i = 0; i < 5; i++) { const t = i / 5 * TAU; caixa(DT, u + Math.cos(t) * .55, y + a - .2 + (i % 2) * .35, v + Math.sin(t) * .55, .42, .34, .3, rgb(0x54585c)); beam(DT, [x, y + a - .1, z], [p(u + Math.cos(t) * .5, v)[0], y + a, p(u, v + Math.sin(t) * .5)[1]], .025, ACO); } else { const q = p(u - 2.2, v); beam(DT, [x, y + a - .1, z], [q[0], y + a + .15, q[1]], .035, ACO); caixa(FT, u - 2.4, y + a + .08, v, .6, .09, .22, rgb(0xdcdcd4)); } }
  // painéis de sinalização dentro do parque
  { const [x, z] = p(16.5, -9.5), y = H(x, z); pole(x, y, z, 2.7, .04, ACO); const f = Q.fac(16.1, -9.4, 16.9, -9.4); f.box(DT, 0, .8, y + 2.7, y + 3.4, -.02, .02, rgb(0x2f76c4)); f.plain(DT, .36, .44, y + 2.8, y + 3.25, .03, BRANCO); f.g(DT).tri(P3(f, .24, .03, y + 3.1), P3(f, .56, .03, y + 3.1), P3(f, .4, .03, y + 3.32), BRANCO, w.pb, w.pb, w.pb, [f.nx, 0, f.nz]); }
}

// ---------- fábrica: nave de chapa, corpo branco e o bloco do letreiro, com a receção por baixo
function hutchinson() {
  const o = { q: Q }, T = 71.8, B0 = 61.4, remate = (f, y, c = AZULV) => { f.box(BT, 0, f.L, y - .1, y + .14, 0, .1, c, 'ftb'); }, canto = (f, u, a, b) => f.box(BT, u - .09, u + .09, a, b, 0, .07, AZULV, 'flr');
  // nave
  { const y = Math.min(h(36.6, -78), h(77, -78), h(77, -18.7)), V = volume(36.6, 77, -78, -18.7, T - y, CHAPAB, { ...o, y, k: CHAPA, lados: 'LON', sobe: 1.4, rc: rgb(0xd6d9d8) }); for (const l of 'LON') { remate(V[l], T); canto(V[l], .1, base2(V[l]), T); canto(V[l], V[l].L - .1, base2(V[l]), T); }
    const f = V.O; portao(f, 45, 49, f.gy(47), 3.4, rgb(0xb9bfc2), { meio: 1 }); portao(f, 51.4, 55.4, f.gy(53), 3.4, rgb(0xb9bfc2), { meio: 1 }); f.wall(42, 58.8, f.gy(50) - .6, f.gy(50) - .6, f.gy(50) + 3.7, f.gy(50) + 3.7, .02, rgb(0xcfc8b6), 1, { gy: f.gy(50) }); f.cut(DT, 'doorV', 20, 21.1, f.gy(20.5), f.gy(20.5) + 2.2, .05, AZULV);
    { const a = 46, b = 59.6, yy = h(35, -25) + 3.9; f.box(BT, a, b, yy, yy + .22, 0, 3.4, rgb(0xe9e9e4)); for (const u of [a + .2, (a + b) / 2, b - .2]) beam(DT, P3(f, u, .05, yy + 1.6), P3(f, u, 3.2, yy + .2), .03, ACO); }
    const N = V.N; for (let i = 0; i < 5; i++) janela(N, 6 + i * 7.4, N.gy(20) + 4.2, 2.2, .7, AZULV, { vidro: VIDRO }); portao(N, 10, 14, N.gy(12), 3.8, rgb(0xb9bfc2), { meio: 1 }); }
  // corpo branco liso à frente, com a varanda-caixa saliente
  const yR = h(54, -7) + .02, SOB = yR + 3.75, t1 = 72.1, t2 = 73.9;
  { const V = volume(38, 77, -18.7, -8, t1 - B0, BRANCO, { ...o, y: B0, k: LISO, lados: 'LO', sobe: .5, eixo: 'x', rc: rgb(0xcfd1d0) }), f = V.O; for (const l of 'LO') remate(V[l], t1); canto(f, 10.6, B0, t1);
    f.box(BT, .8, 4.7, 66.4, 71.6, 0, 1.25, BRANCO); f.plain(DT, 1.25, 4.2, 66.9, 71.1, 1.26, rgb(0xb9bfc3)); f.box(BT, 1.25, 4.2, 66.9, 71.1, 1.262, 1.27, rgb(0xd9dcdc), 'f'); f.plain(DT, 2.9, 3.7, 66.9, 69.2, 1.28, rgb(VIDRO)); f.box(DT, 2.82, 2.9, 66.9, 69.2, 1.27, 1.3, AZULV); f.plain(DT, 8.1, 9.2, 69.6, 70.1, .02, rgb(0xb3b7b8)); f.box(DT, 5.9, 6, 61.8, 67, 0, .12, rgb(0xd4d6d6)); f.box(DT, 8.6, 9, 67.6, 67.9, 0, .25, rgb(0x5a5f63));
    // frente para a Rua A 3
    const s = frente('S', 38, 77, -18.7, -8, Q); parede(s, B0 - .4, t1, [[9.2, 23.9, B0 - .4, SOB]], BRANCO, LISO, { gy: B0 }); remate(s, t1); canto(s, .1, B0, t1); canto(s, 7.2, B0, t1);
    janela(s, 4.9, 67.9, 1.5, 1.7, AZULV, { moldura: AZULV, vidro: VIDRO }); for (const u of [1.6, 3, 4.4, 5.8]) janela(s, u, s.gy(3) + 1.5, .8, 1.3, AZULV, { vidro: VIDRO }); for (const u of [28.6, 31, 35]) janela(s, u, 67.4, 1, 1.7, AZULV, { moldura: AZULV, vidro: VIDRO });
    { const g = s.gy(32); portao(s, 27.4, 31.6, g, 3.5, rgb(0xb9bfc2), { meio: 1 }); portao(s, 33, 37.2, g, 3.5, rgb(0xb9bfc2), { meio: 1 }); s.box(BT, 26, 38.6, g + 4, g + 4.24, 0, 3.2, rgb(0xe4e3dd)); for (const u of [26.4, 32.3, 38.2]) beam(DT, P3(s, u, .05, g + 5.6), P3(s, u, 3, g + 4.2), .03, ACO); } }
  // bloco do letreiro: sai para fora por cima da entrada
  { const V = volume(45.4, 64, -16, -7.3, t2 - SOB, CHAPAB, { ...o, y: SOB, desde: SOB, k: LISO, lados: 'LONS', sobe: .3, eixo: 'x', rc: rgb(0xcfd1d0) }), f = V.S; for (const l of 'LONS') { remate(V[l], t2); canto(V[l], .1, SOB, t2); } canto(f, f.L - .1, SOB, t2); f.box(BT, 0, f.L, SOB - .02, SOB + .2, 0, .06, AZULV, 'fb'); f.box(BT, 0, f.L, SOB, SOB + .02, -.75, 0, BRANCO, 'b');
    for (const [u, L] of [[.7, .5], [4.1, .85], [6.4, .85], [11.3, .85], [16.3, .95]]) janela(f, u, 67.7, L, 1.75, AZULV, { moldura: AZULV, vidro: VIDRO }); marca(f, 4.5, 70.35, 1.25, .04); letras(DT, f, 'HUTCHINSON', 6.2, 12.9, 70.45, .95, .05, rgb(0x2a3a5a), .12); }
  // painéis solares e guarda no terraço
  for (const [u, v, n] of [[39.6, -13.4, 3], [42.4, -13.4, 3], [40.4, -21.5, 4]]) for (let i = 0; i < n; i++) { const [x, z] = p(u, v + i * 1.75), g = DT.at(x, z), K = (a, y, b) => { const q = p(u + a, v + i * 1.75 + b); return [q[0], y, q[1]]; }, y = t1 + .5; g.quad(K(-1, y, -.82), K(-1, y, .82), K(1, y + 1.3, .82), K(1, y + 1.3, -.82), rgb(0x1d2c4c), w.pb, w.pb, w.pb, w.pb, [...Q.dir(-.5, 0)].flatMap((q, j) => j ? [.8, q] : [q])); g.quad(K(1, y + 1.3, -.82), K(1, y + 1.3, .82), K(1, y - .5, .82), K(1, y - .5, -.82), rgb(0x8f979b), w.pb, w.pb, w.pb, w.pb, [...Q.dir(1, 0)].flatMap((q, j) => j ? [0, q] : [q])); }
  { const a = p(38.2, -18.5), b = p(38.2, -12.5); barras(a, b, t1 + .1, 1, ACO, 1.2, .03, { edge: 0, trav: [.5, .98] }); }
  // chaminé e depósitos brancos junto à Rua A 2
  const dep = (u, v, r, a, faixa) => { const [x, z] = p(u, v), y = H(x, z); BT.at(x, z).lathe(x, y + .6, z, [[r * .8, 0], [r, .25], [r, a - .9], [r * .82, a - .35], [r * .3, a - .02], [0, a]], 18, BRANCO, { aF: [0, 0, 0, 14], aB: [0, 0, 0, .5] }); for (let i = 0; i < 3; i++) { const t = i / 3 * TAU; pole(x + Math.cos(t) * r * .7, y - .2, z + Math.sin(t) * r * .7, 1, .12, ACO); } if (faixa) { DT.at(x, z).lathe(x, y + a - 2.7, z, [[r + .02, 0], [r + .02, 1.5]], 18, AZULV, w.pb); const f = Q.fac(u + .8, v - r - .04, u - .8, v - r - .04); f.g(DT).tri(P3(f, .2, .02, y + a - 2.4), P3(f, 1.4, .02, y + a - 2.4), P3(f, .8, .02, y + a - 1.5), BRANCO, w.pb, w.pb, w.pb, [f.nx, 0, f.nz]); } w.addEdge(x - r * .5, z, x + r * .5, z, y + a, r * .85); beam(DT, [...p(u - r - .1, v)].flatMap((q, i) => i ? [y, q] : [q]), [...p(u - r - .1, v)].flatMap((q, i) => i ? [y + a - 1, q] : [q]), .03, ACO); };
  dep(44, -82.6, 1.55, 14.6); dep(54, -82.8, 1.5, 12, 1); dep(58, -82.8, 1.5, 12, 1); dep(112, -83.4, 1.4, 10); dep(118, -83.4, 1.4, 11, 1); { const [x, z] = p(60, -72); pole(x, T, z, 2.6, .35, rgb(0x7d5c48), DT, 10); }
  // receção e nave industrial de produção de peças de borracha (acesso direto pela receção)
  {
    const U0 = 42, U1 = 66, V0 = -37.6, V1 = -17.85;
    // guardar alturas originais à volta antes de nivelar o piso interior unificado
    const UQ = [[41.5, -38], [66.5, -38], [66.5, -7.8], [41.5, -7.8]].map(q => p(...q));
    const Xs = UQ.map(q => q[0]), Zs = UQ.map(q => q[1]), i0 = Math.floor(Math.min(...Xs) - w.x0), j0 = Math.floor(Math.min(...Zs) - w.z0), nxA = Math.floor(Math.max(...Xs) - w.x0) - i0 + 2, nzA = Math.floor(Math.max(...Zs) - w.z0) - j0 + 2, snap = [];
    for (let i = 0; i < nxA; i++) for (let j = 0; j < nzA; j++) { const x = w.x0 + i0 + i + .5, z = w.z0 + j0 + j + .5; snap.push(w.H(x, z) - w.T0(x, z)); }

    const S = casco(47.2, 61.8, -17.6, -8.05, { ...o, y: yR, h: 3.6, pe: 3.2, telhado: 0, cor: BRANCO, dentro: rgb(0xf1f2f0), piso: rgb(0xb9bdbd), pk: 6, vaos: { S: [[1, 4.6, .5, 2.7], [6, 8.2, 0, 2.6], [9.6, 13.4, .5, 2.7]], N: [[1.2, 3.6, 0, 2.5]] } }), f = S.S, y = yR, ff = (a, b, c, d) => Q.fac(a, b, c, d);
    for (const [a, b] of [[1, 4.6], [9.6, 13.4]]) { for (let i = 0; i <= 3; i++) { const u = lerp(a, b, i / 3); f.box(DT, u - .03, u + .03, y + .5, y + 2.7, -.13, -.07, AZULV, 'flr'); f.box(DT, u - .03, u + .03, y + .5, y + 2.7, -.14, -.13, AZULV, 'f'); } for (const q of [.5, 2.66]) f.box(DT, a, b, y + q, y + q + .05, -.14, -.07, AZULV); edge(47.2 + a, -8.1, 47.2 + b, -8.1, y + 2.6, .06); } f.box(BT, 5.4, 8.8, y + 2.75, y + 2.9, 0, 1.5, AZULV);
    // balcão, letras na parede, sofás, plantas, vitrina com juntas de borracha e portal para a produção
    caixa(DT, 54.6, y, -15.2, 4.4, 1.08, .7, BRANCO); caixa(DT, 54.6, y + 1.08, -15.15, 4.6, .05, .85, rgb(0x3a4048)); caixa(DT, 54.6, y + .3, -14.84, 4.2, .35, .02, AZULV); edge(52.4, -15.2, 56.8, -15.2, y + 1.1, .4); const g = ff(48, -17.36, 61, -17.36); marca(g, 3.4, y + 2.1, .7, .02); letras(DT, g, 'HUTCHINSON', 4.4, 8.9, y + 2.15, .56, .03, rgb(0x2a3a5a), .13); for (const u of [53.6, 55.6]) { caixa(DT, u, y + 1.13, -15.25, .5, .34, .04, rgb(0x1d2024)); }
    for (const v of [-12.6, -10.8]) { caixa(DT, 48.1, y, v, .75, .42, 1.5, AZUL); caixa(DT, 47.72, y, v, .2, .85, 1.5, AZUL); w.addEdge(...p(48.1, v - .7), ...p(48.1, v + .7), y + .5, .4); } caixa(DT, 49.4, y, -11.7, .6, .38, 1.1, rgb(0xd9dbdb)); for (const [u, v] of [[47.8, -16.9], [47.8, -8.9], [61.1, -8.9]]) { const [x, z] = p(u, v); DT.at(x, z).lathe(x, y, z, [[.17, 0], [.23, .45]], 10, rgb(0xe9e8e4), w.pb); w.extraTrees.push([x, 22, z, .55]); }
    caixa(DT, 60.9, y, -13, .6, .9, 4, rgb(0xe3e5e5)); edge(60.9, -15, 60.9, -11, y + 1, .35); for (let i = 0; i < 7; i++) { const [x, z] = p(60.9, -14.6 + i * .54), r = .1 + .025 * (i % 3); DT.at(x, z).lathe(x, y + .9, z, [[r, 0], [r, .07], [r * .6, .07], [r * .6, 0]], 14, BORR, w.pb); }
    // portal industrial entre receção e nave de produção (u = 58.2..60.6, v = -17.85..-17.6)
    g.box(DT, 10.12, 12.68, y + 2.5, y + 2.95, 0, .06, AZULV, 'ftblr'); letras(DT, g, 'PRODUÇÃO', 10.35, 12.45, y + 2.6, .24, .07, LUZ(AMAR, .35), .14);
    for (const u of [10.12, 12.56]) g.box(DT, u, u + .12, y, y + 2.52, -.02, .05, AMAR, 'ftblr');
    caixa(DT, 59.4, y - .015, -17.72, 2.55, .022, .75, rgb(0x7c8286)); caixa(DT, 59.4, y + 2.48, -17.72, 2.55, .12, .72, ACOE);
    w.interiores.push({ em: (x, z) => { const [u, v] = Q.uv(x, z); return u > 58 && u < 60.8 && v > -18.1 && v < -17.3; }, y: y + 2.48 });

    // nave interior de produção
    fabricaInterior(U0, U1, V0, V1, y, o);

    // plataforma unificada de chão para receção + passagem + fábrica (evita sobreposição de bboxes rodadas)
    const emTudo = (x, z) => { const [u, v] = Q.uv(x, z); return (u > 47.15 && u < 61.85 && v > -17.68 && v < -8.0) || (u > 58.0 && u < 60.8 && v >= -18.0 && v <= -17.5) || (u > U0 - .05 && u < U1 + .05 && v > V0 - .05 && v < V1 + .05); };
    w.platform(UQ, (x, z) => emTudo(x, z) ? y : w.T0(x, z) + (snap[(Math.floor(x - w.x0) - i0) * nzA + Math.floor(z - w.z0) - j0] ?? .07));

    w.hutch = { x: p(55.5, -28)[0], z: p(55.5, -28)[1] };
    w.hutchTrabalho = {
      entrada: p(54.3, -6.5),
      portaRua: p(54.6, 1.5),
      chefe: p(55.4, -20.8),
      chefeH: rumo(.7, .9),
      pneus: p(50.6, -26.8),
      tiras: p(58.4, -29.0),
      y,
      emFabrica: (x, z) => { const [u, v] = Q.uv(x, z); return u > U0 - .2 && u < U1 + .2 && v > V0 - .2 && v < V1 + .3; },
      emRecinto: (x, z) => { const [u, v] = Q.uv(x, z); return (u > U0 - .2 && u < U1 + .2 && v > V0 - .2 && v < V1 + .3) || (u > 47 && u < 62 && v > -17.8 && v < -7.9); }
    };
  }
  for (const [u, v, a, b] of [[66.5, -3.6, 1, 0], [84, -4, 1, 0], [122, -4, 1, 0]]) carro(u, v, a, b, .7);
}

// ---------- interior da fábrica Hutchinson: prensas de pneus, extrusão de tiras de borracha, paletes e empilhador
function fabricaInterior(U0, U1, V0, V1, y, o) {
  const PE = 5.6, S = casco(U0, U1, V0, V1, { ...o, y, h: 6, pe: PE, telhado: 0, cor: CHAPAB, dentro: rgb(0xe7eaec), piso: rgb(0x8c9296), pk: 10, Hd: 1.35, bandd: rgb(0x5a7086), ct: rgb(0xc9cfd3), vaos: { S: [[58.2 - U0, 60.6 - U0, 0, 2.5]] } });
  const fa = (a, b, c, d) => Q.fac(a, b, c, d), L = w.A.r.luzp, EL = { uv: [(L[0] + L[2]) / 2, (L[1] + L[3]) / 2] };
  const pneu = (u, y0, v, r = .36, esp = .22) => { const [x, z] = p(u, v); DT.at(x, z).lathe(x, y0, z, [[r * .46, 0], [r * .9, .02], [r, esp * .35], [r, esp * .65], [r * .9, esp - .02], [r * .46, esp], [r * .46, 0]], 16, BORR, w.pb); };
  const palete = (u, v, Lx = 1.35, Dz = 1.15) => { caixa(DT, u, y, v, Lx, .04, Dz, MAD[1]); for (const s of [-.42, 0, .42]) caixa(DT, u + Lx * s, y + .04, v, .1, .08, Dz, MAD[3]); caixa(DT, u, y + .12, v, Lx, .035, Dz, MAD[0]); return y + .155; };
  const barril = (u, v, c) => { const [x, z] = p(u, v); DT.at(x, z).lathe(x, y, z, [[.3, 0], [.31, .05], [.3, .3], [.32, .32], [.3, .34], [.3, .62], [.32, .64], [.3, .66], [.3, .92], [0, .92]], 14, c, w.pb); w.addEdge(x - .12, z, x + .12, z, y + 1, .32); };
  const faixa = (u, v, Lx, Dz, c, dy = .005) => caixa(DT, u, y + dy, v, Lx, .006, Dz, LUZ(c, .18), EL);

  // estrutura metálica do teto, pilares de aço, tubagens industriais e luminárias suspensas
  for (const v of [-20.5, -24.5, -28.5, -32.5, -36.2]) {
    const a = p(U0 + .28, v), b = p(U1 - .28, v);
    beam(DT, [a[0], y + PE - .35, a[1]], [b[0], y + PE - .35, b[1]], .11, ACOE);
    beam(DT, [a[0], y + PE - .08, a[1]], [b[0], y + PE - .08, b[1]], .07, ACOE);
    for (const u of [U0 + .3, U1 - .3]) caixa(DT, u, y, v, .24, PE - .2, .24, ACOE);
  }
  for (const [u, yT, c] of [[U0 + .42, 3.35, AZULV], [U0 + .42, 3.05, AMAR], [U1 - .42, 3.35, VERM]]) {
    const a = p(u, V0 + .35), b = p(u, V1 - .35); beam(DT, [a[0], y + yT, a[1]], [b[0], y + yT, b[1]], .055, c);
  }
  for (const v of [-21.5, -26.5, -32]) for (const u of [46.5, 52.5, 58.5, 63]) {
    const [x, z] = p(u, v);
    caixa(DT, u, y + PE - .48, v, 1.4, .08, .36, ACOE);
    caixa(DT, u, y + PE - .52, v, 1.24, .03, .22, [1, .98, .92, 0], EL);
    (w.luzCafe ||= []).push([x, y, z, 5.4, y - .1]);
  }

  // corredores pintados no chão (verde segurança + listas amarelas sem cruzamentos nem z-fighting)
  const VERDEC = rgb(0x4b745d);
  faixa(59.4, -20.35, 2.6, 4.3, VERDEC, .005);
  faixa(55.2, -23.6, 11.0, 2.2, VERDEC, .005);
  faixa(50.6, -25.25, 2.0, 1.1, VERDEC, .005);
  faixa(58.4, -26.35, 2.0, 3.3, VERDEC, .005);
  // listas amarelas limpas nas bordas dos corredores
  faixa(58.06, -20.35, .12, 4.3, AMAR, .009); faixa(60.74, -21.45, .12, 6.5, AMAR, .009);
  faixa(53.9, -22.46, 8.4, .12, AMAR, .009); faixa(49.66, -23.6, .12, 2.4, AMAR, .009);
  faixa(54.5, -24.74, 5.8, .12, AMAR, .009); faixa(60.05, -24.74, 1.45, .12, AMAR, .009);
  // quadrados de zona de trabalho junto às duas máquinas
  for (const [u, v, c] of [[50.6, -26.8, AZULV], [58.4, -29.0, VERDE]]) {
    faixa(u, v, 1.9, 1.9, c, .007);
    for (const s of [-.98, .98]) { faixa(u + s, v, .08, 2.04, AMAR, .01); faixa(u, v + s, 2.04, .08, AMAR, .01); }
  }

  // paredes interiores: letreiro grande ao fundo, janelas altas luminosas, quadro de segurança e portão de carga
  const FN = fa(U0 + .28, V0 + .26, U1 - .28, V0 + .26); // parede norte, vira para +v
  FN.box(DT, 6.2, 17.8, y + 3.45, y + 4.95, 0, .06, BRANCO, 'ftblr'); FN.box(DT, 6.2, 17.8, y + 3.45, y + 3.58, .06, .08, AZULV, 'f');
  marca(FN, 6.75, y + 3.9, .85, .07); letras(DT, FN, 'HUTCHINSON', 8.0, 17.2, y + 4.02, .7, .08, rgb(0x1f3963), .12);
  letras(DT, FN, 'PRODUÇÃO DE BORRACHA', 8.1, 16.9, y + 3.66, .24, .07, VERM, .12);
  for (const a of [1.1, 19.0]) FN.box(DT, a, a + 3.6, y + 3.9, y + 5.0, .01, .05, LUZ(rgb(0xd8e8f2), .55), 'f');
  const FO = fa(U0 + .26, V1 - .28, U0 + .26, V0 + .28); // parede oeste, vira para +u
  for (let i = 0; i < 4; i++) { const a = 1.4 + i * 4.4; FO.box(DT, a, a + 3.1, y + 3.8, y + 4.9, .01, .05, LUZ(rgb(0xd8e8f2), .55), 'f'); }
  const FL = fa(U1 - .26, V0 + .28, U1 - .26, V1 - .28); // parede este, vira para -u (portão de expedição)
  portao(FL, 10.5, 15.1, y, 3.8, rgb(0xb4bcc0), { meio: 1, d: .04 });
  for (const v of [-26.6, -21.6]) { const [x, z] = p(U1 - .75, v); DT.at(x, z).lathe(x, y, z, [[.08, 0], [.08, .95], [0, .98]], 8, AMAR, w.pb); }
  const FS = fa(U1 - .28, V1 - .26, U0 + .28, V1 - .26); // parede sul, vira para -v (saída + quadro EPI)
  FS.box(DT, 5.12, 7.52, y + 2.52, y + 2.92, 0, .05, VERDE, 'ftblr'); letras(DT, FS, 'SAÍDA', 5.62, 7.02, y + 2.6, .22, .06, LUZ(BRANCO, .4), .14);
  FS.box(DT, 9.2, 12.2, y + 1.35, y + 2.5, 0, .05, AZULV, 'ftblr'); FS.box(DT, 9.32, 12.08, y + 1.47, y + 2.38, .05, .06, BRANCO, 'f');
  letras(DT, FS, 'TURNO', 9.7, 11.7, y + 2.02, .24, .07, rgb(0x1f3963), .14); letras(DT, FS, 'SEGURANÇA', 9.5, 11.9, y + 1.65, .2, .07, VERM, .12);
  { const [x, z] = p(57.4, V1 - .45); DT.at(x, z).lathe(x, y + .65, z, [[.09, 0], [.09, .52], [.04, .6], [0, .62]], 10, VERM, w.pb); } // extintor

  // ---------- secretária do chefe de turno / controlo de qualidade (perto da entrada)
  {
    caixa(DT, 53.5, y, -19.8, 2.4, .88, .95, ACOE); caixa(DT, 53.5, y + .88, -19.8, 2.5, .05, 1.05, rgb(0xcfd3d6));
    caixa(DT, 53.1, y + .93, -19.7, .48, .34, .05, BORR); caixa(DT, 53.1, y + .97, -19.73, .42, .26, .01, LUZ(rgb(0x4ea8de), .5), EL);
    caixa(DT, 54.1, y + .93, -19.75, .36, .02, .26, BRANCO); // folha de turnos
    pneu(54.45, y + .93, -19.95, .14, .07);
    edge(52.2, -19.8, 54.8, -19.8, y + 1.1, .55);
  }

  // ---------- ESTAÇÃO 1: PRENSA HIDRÁULICA DE MOLDAGEM DE PNEUS (u = 46.8, v = -27.2)
  {
    const mu = 46.8, mv = -27.2;
    caixa(DT, mu, y, mv, 3.2, .72, 3.0, ACOE); caixa(DT, mu, y + .72, mv, 3.0, .12, 2.8, AMAR);
    // 4 colunas hidráulicas + cabeçote azul + molde aquecido com pneu em produção
    for (const du of [-1.2, 1.2]) for (const dv of [-1.1, 1.1]) { const [x, z] = p(mu + du, mv + dv); pole(x, y + .82, z, 2.1, .11, ACO, DT, 10); }
    caixa(DT, mu, y + 2.85, mv, 3.3, .85, 3.1, AZULV); caixa(DT, mu, y + 2.7, mv, 2.4, .18, 2.4, ACOE);
    { const [x, z] = p(mu, mv); DT.at(x, z).lathe(x, y + 3.7, z, [[.42, 0], [.42, .95], [.32, 1.0], [0, 1.0]], 14, rgb(0x36424d), w.pb); DT.at(x, z).lathe(x, y + .84, z, [[.92, 0], [.92, .32], [.75, .36], [0, .36]], 18, rgb(0x52585e), w.pb); }
    pneu(mu, y + 1.2, mv, .62, .34); // pneu no interior do molde!
    caixa(DT, mu, y + 2.05, mv, 1.65, .22, 1.65, rgb(0xd96b27)); // prato térmico superior
    // consola de comando da prensa (u = 49.2, v = -26.8)
    caixa(DT, 49.1, y, -26.8, .75, 1.15, 1.15, ACOE); caixa(DT, 49.15, y + 1.15, -26.8, .7, .22, 1.05, AZULV);
    caixa(DT, 49.51, y + 1.18, -26.8, .03, .16, .68, LUZ(rgb(0x4ade80), .65), EL);
    caixa(DT, 49.51, y + 1.42, -26.8, .06, .16, .16, LUZ(AMAR, .7), EL); // luz rotativa de operação
    const fp = fa(48.46, -25.8, 48.46, -28.6); fp.box(DT, .15, 2.65, y + 2.95, y + 3.55, 0, .06, BRANCO, 'ftblr'); letras(DT, fp, 'PNEUS', .65, 2.15, y + 3.08, .34, .07, AZULV, .14);
    edge(45.1, -27.2, 49.5, -27.2, y + 3.5, 1.55);
    // paletes com pilhas de pneus de borracha ao lado da prensa
    for (const [pu, pv, n1, n2] of [[44.2, -23.4, 5, 4], [44.2, -31.2, 4, 5]]) {
      const yp = palete(pu, pv, 1.6, 1.5);
      for (let i = 0; i < n1; i++) pneu(pu - .36, yp + i * .225, pv - .3, .36, .22);
      for (let i = 0; i < n2; i++) pneu(pu + .36, yp + i * .225, pv + .26, .36, .22);
      edge(pu - .75, pv, pu + .75, pv, y + 1.4, .75);
    }
  }

  // ---------- ESTAÇÃO 2: LINHA DE EXTRUSÃO E CORTE DE TIRAS DE BORRACHA (u = 53.2..63.4, v = -32.4)
  {
    const lv = -32.4;
    // tremonha de borracha granulada + cilindro extrusor aquecido
    caixa(DT, 53.0, y, lv, 1.5, 1.45, 1.35, AZULV);
    { const [x, z] = p(53.0, lv); DT.at(x, z).lathe(x, y + 1.45, z, [[.28, 0], [.56, .68], [.58, .74], [0, .72]], 12, ACO, w.pb); }
    caixa(DT, 54.45, y + .65, lv, 1.45, .62, .72, ACOE); caixa(DT, 54.45, y, lv, .9, .65, .8, ACOE);
    caixa(DT, 54.45, y + 1.28, lv, .8, .12, .52, rgb(0xd96b27)); // resistência térmica
    // tapete rolante comprido (u = 55.2 .. 61.8)
    caixa(DT, 58.5, y + .78, lv, 6.6, .16, 1.15, ACOE); caixa(DT, 58.5, y + .94, lv, 6.4, .04, .92, BORRC);
    for (const u of [55.5, 57.5, 59.5, 61.5]) { caixa(DT, u, y, lv - .44, .12, .8, .12, ACOE); caixa(DT, u, y, lv + .44, .12, .8, .12, ACOE); }
    // tiras de borracha contínuas e cortadas em cima do tapete!
    caixa(DT, 56.6, y + .98, lv, 2.7, .06, .28, BORR);
    for (const u of [59.3, 60.2, 61.1]) caixa(DT, u, y + .98, lv, .65, .06, .28, BORR);
    // arco da guilhotina pneumática de corte (u = 58.4)
    for (const dv of [-.62, .62]) caixa(DT, 58.4, y, lv + dv, .24, 2.35, .18, AMAR);
    caixa(DT, 58.4, y + 2.15, lv, .42, .45, 1.48, AMAR); caixa(DT, 58.4, y + 1.38, lv, .06, .55, .96, VERM);
    caixa(DT, 58.4, y + 1.98, lv, .05, .05, .96, LUZ(VERM, .75), EL); // guia laser vermelha
    const ft = fa(57.2, lv + .78, 59.6, lv + .78); ft.box(DT, 0, 2.4, y + 2.2, y + 2.68, 0, .05, AZULV, 'ftblr'); letras(DT, ft, 'TIRAS', .45, 1.95, y + 2.3, .28, .06, LUZ(BRANCO, .4), .14);
    // consola de comando virada para o operador (u = 58.4, v = -30.9)
    caixa(DT, 58.4, y, -30.9, 1.05, 1.08, .65, ACOE); caixa(DT, 58.4, y + 1.08, -30.9, .95, .22, .58, VERDE);
    caixa(DT, 58.4, y + 1.12, -30.58, .62, .14, .03, LUZ(rgb(0x38bdf8), .65), EL);
    edge(52.2, lv, 62.0, lv, y + 2.4, .85); edge(57.8, -30.9, 59.0, -30.9, y + 1.3, .38);
    // palete final com bobinas de tiras de borracha e caixas de expedição (u = 63.1, v = -32.4)
    {
      const yp = palete(63.1, lv, 1.5, 1.5);
      for (let i = 0; i < 4; i++) pneu(62.8, yp + i * .12, lv - .25, .28, .11);
      caixa(DT, 63.45, yp, lv + .25, .58, .48, .58, MAD[2]); caixa(DT, 63.45, yp + .48, lv + .25, .56, .42, .56, MAD[0]);
      edge(62.35, lv, 63.85, lv, y + 1.3, .75);
    }
  }

  // ---------- armazém de matéria-prima (barris de borracha/vulcanização, fardos e estantes industriais)
  for (const [u, v, c] of [[44.5, -36.2, AZULV], [45.3, -36.2, AZULV], [46.1, -36.2, AMAR], [44.9, -35.4, AMAR], [45.7, -35.4, VERM]]) barril(u, v, c);
  { const yp = palete(48.8, -35.8, 2.2, 1.3); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) caixa(DT, 48.25 + i * .56, yp + j * .34, -35.8, .5, .3, .95, j ? BORRC : BORR); edge(47.7, -35.8, 49.9, -35.8, y + 1.1, .68); }
  // estantes metálicas pesadas junto à parede oeste (u = 43.2) e canto nordeste (u = 64.5)
  const rack = (u, v, Dz, rotR) => {
    for (const h2 of [.12, 1.15, 2.2, 3.25]) caixa(DT, u, y + h2, v, .88, .06, Dz, AMAR);
    for (const du of [-.4, .4]) for (const dv of [-Dz / 2 + .06, 0, Dz / 2 - .06]) caixa(DT, u + du, y, v + dv, .08, 3.4, .08, AZULV);
    for (const h2 of [.18, 1.21, 2.26]) for (let k = -1; k <= 1; k++) {
      if ((k + Math.round(h2)) % 3 === 0) pneu(u, y + h2, v + k * (Dz * .3), .3, .18);
      else caixa(DT, u, y + h2, v + k * (Dz * .3), .68, .52, .72, MAD[Math.abs(k + Math.round(h2 * 3)) % 4]);
    }
    edge(u, v - Dz / 2, u, v + Dz / 2, y + 3.4, .5);
  };
  rack(43.2, -19.8, 3.2); rack(64.5, -35.4, 3.2);

  // ---------- empilhador elétrico amarelo estacionado junto ao portão de carga (u = 63.2, v = -24.2)
  {
    const fu = 63.2, fv = -24.2;
    caixa(DT, fu, y + .24, fv, 1.45, .75, 1.05, AMAR); // chassis + contrapeso
    caixa(DT, fu + .5, y + .24, fv, .5, .82, 1.06, ACOE);
    caixa(DT, fu - .05, y + 1.0, fv, .42, .14, .46, BORR); // banco
    for (const du of [-.45, .45]) for (const dv of [-.44, .44]) caixa(DT, fu + du, y + .95, fv + dv, .07, 1.15, .07, BORR); // gaiola
    caixa(DT, fu, y + 2.08, fv, 1.02, .06, .96, BORR); // tejadilho
    for (const dv of [-.34, .34]) { caixa(DT, fu - .82, y + .12, fv + dv, .14, 2.45, .12, BORR); caixa(DT, fu - 1.4, y + .12, fv + dv, 1.15, .06, .12, ACO); } // mastro e garfos
    for (const du of [-.45, .48]) for (const dv of [-.52, .52]) { const [x, z] = p(fu + du, fv + dv); DT.at(x, z).lathe(x, y, z, [[.1, 0], [.22, .02], [.22, .22], [0, .22]], 10, BORR, w.pb); }
    const yp = palete(fu - 1.48, fv, 1.05, 1.05); for (let i = 0; i < 3; i++) pneu(fu - 1.48, yp + i * .22, fv, .35, .21);
    edge(fu - 2.0, fv, fu + .78, fv, y + 2.3, .62);
  }
}
const base2 = f => Math.min(f.gy(.2), f.gy(f.L - .2)) - .4;

// ---------- restantes naves brancas da fábrica e as da Rua A 2
function vizinhos() {
  for (const id of [3542, 3537, 3533, 3540, 3541, 3536, 3534]) { const b = w.B[id]; if (!b) continue; for (const f of b.F) { if (f.L < 3) continue; const [, nv] = [f.nx * .7249 + f.nz * -.6889, f.nx * .6889 + f.nz * .7249], t = b.eave; f.box(BT, 0, f.L, t - .1, t + .14, 0, .1, id === 3534 ? rgb(0xc9c9c4) : AZULV, 'ftb'); const g = Math.max(f.gy(.5), f.gy(f.L - .5)); if (id === 3534 || id === 3536) { for (let u = 3; u < f.L - 2; u += 5) janela(f, u, g + 1.5, 1.4, .8, rgb(0xd9dbda)); continue; } if (nv > .8 && f.L > 20) { f.wall(0, f.L, g - 1, g - 1, t - .1, t - .1, .03, BRANCO, LISO, { gy: g }); for (let u = 4, i = 0; u < f.L - 3; u += 3.6, i++) { if (i % 6 === 5) { portao(f, u - 1.4, u + 1.8, g, 3.6, rgb(0xb9bfc2), { meio: 1, d: .06 }); continue; } janela({ __proto__: f, x: (a, d = 0) => f.x(a, d + .04), z: (a, d = 0) => f.z(a, d + .04) }, u, g + 5.4, 1.5, 1.2, AZULV, { vidro: VIDRO }); if (i % 2) janela({ __proto__: f, x: (a, d = 0) => f.x(a, d + .04), z: (a, d = 0) => f.z(a, d + .04) }, u, g + 1.3, 1.3, 1.2, AZULV, { vidro: VIDRO }); } } else if (nv < -.8 && f.L > 20) { for (let u = 5; u < f.L - 4; u += 8) janela(f, u, g + 4.6, 2.2, .8, AZULV, { vidro: VIDRO }); portao(f, f.L * .4, f.L * .4 + 4, g, 3.8, rgb(0xb9bfc2), { meio: 1 }); } } }
  // silo de betão que se vê ao longe, do outro lado da Rua A 3
  { const o = { q: Q, k: LISO }, y = h(146, 55), V = volume(139.5, 153, 47, 63, 14, rgb(0xb7b8b4), { ...o, y, sobe: 2.4, eixo: 'x', rc: rgb(0xa9acaa) }); for (const f of [V.N, V.O]) for (let i = 0; i < 4; i++) for (const q of [8.4, 11]) f.plain(DT, 1.8 + i * 3, 3 + i * 3, y + q, y + q + 1.5, .02, rgb(0x4a5358)); }
  // Pneus Auto Muacho: nave cream, painel branco e molduras vermelhas, junto de João Cabaço.
  { const y=Math.max(h(55,-117),h(75,-117)),V=volume(54.4,75.2,-142,-117.2,7.6,CREME,{q:Q,y,k:1,lados:'LON',sobe:.6,eixo:'z',rc:rgb(0xa6a7a5)}),f=frente('S',54.4,75.2,-142,-117.2,Q),red=rgb(0xa54233),white=rgb(0xf1f1ed),dark=rgb(0x191c1e),a=4.5,b=9.8;
    parede(f,y-.8,y+5.0,[[a,b,y-.2,y+4.0]],CREME,LISO,{gy:y});
    f.wall(0,f.L,y+5,y+5,y+7.7,y+7.7,.04,white,CHAPA,{gy:y+5});
    f.box(BT,0,f.L,y+4.92,y+5.07,0,.1,red);
    for(const [p,q] of [[a-.14,a],[b,b+.14]])f.box(BT,p,q,y,y+4.15,0,.12,red);
    f.box(BT,a-.14,b+.14,y+4,y+4.15,0,.12,red);
    f.plain(DT,a,b,y,y+4,-.17,dark);
    f.box(DT,a-.18,b+.18,y+4.27,y+4.83,0,.13,rgb(0xf1e8cd));
    letras(DT,f,'PNEUS AUTO MUACHO',a+.04,b-.04,y+4.43,.30,.15,red,.11);
    janela(f,14.4,y+2.6,1.3,1.5,red,{grade:rgb(0xa9aaa6),vidro:VIDRO});
  }
  const face = (id, fn) => { const b = w.B[id]; if (!b) return; const f = b.F.reduce((s, q) => { const k = q.nx * .6889 + q.nz * .7249; return k > .9 && q.L > (s?.L || 0) ? q : s; }, null); if (f) fn(f, Math.max(f.gy(.5), f.gy(f.L - .5)), b.eave); };
  face(2171,(f,y,t)=>{
    const L=f.L,g=vaoOficina(f,2171),{a,b,u}=g,br=rgb(0xe5e4de),white=rgb(0xf0f1ee),grey=rgb(0x92989c),dark=rgb(0x191c1e),green=rgb(0x2d9c66);
    f.wall(0,a,y-.25,y-.25,y+4.7,y+4.7,.025,br,LISO,{gy:y});f.wall(b,L,y-.25,y-.25,y+4.7,y+4.7,.025,br,LISO,{gy:y});f.wall(a,b,g.y+g.h,g.y+g.h,y+4.7,y+4.7,.025,br,LISO,{gy:y});
    f.wall(0,L,y+4.7,y+4.7,t,t,.045,white,CHAPA,{gy:y+4.7});
    f.box(BT,0,L,y+4.62,y+4.78,.045,.11,grey);
    for(const [p,q] of [[a-.15,a],[b,b+.15]])f.plain(DT,p,q,y,g.y+g.h+.14,.095,grey);
    janela(f,L*.2,y+2.05,1.8,1.35,grey,{grade:grey,vidro:VIDRO});
    f.box(DT,L*.38,L*.90,y+5.0,y+5.85,.04,.14,white);
    f.plain(DT,L*.38,L*.65,y+5.05,y+5.8,.16,green);
    letras(DT,f,'AUTO SERVICE',L*.39,L*.64,y+5.30,.32,.18,white,.12);
    letras(DT,f,'JOÃO CABAÇO',L*.66,L*.89,y+5.30,.31,.18,rgb(0x333735),.12);
    const i=w.T.shops.findIndex(s=>s[0]==='João Cabaço');if(i>=0)w.shopAt.push({i,text:'João Cabaço',type:'o',f,u,a,b,x:f.x(u,1.1),z:f.z(u,1.1),h:Math.atan2(-f.nx,-f.nz),y:g.y,garagem:montaPorta(w,{...g,f},0xc5c8c8)});
  });
  face(3548, (f, y, t) => { portao(f, 4, 8.4, y, 4.2, rgb(0xb0453f)); f.wall(0, f.L, t - 1.3, t - 1.3, t + .3, t + .3, .06, rgb(0xb0453f), CHAPA, { gy: t - 1.3 }); for (const u of [13, 18, 23]) janela(f, u, y + 1.6, 1.8, 1.1, rgb(0xe9ebe8)); }); face(3549, (f, y, t) => { portao(f, 7, 11.4, y, 4.2, rgb(0x3f5f94)); f.box(BT, 0, f.L, t - .4, t + .2, 0, .08, rgb(0x3f5f94), 'ftb'); });
}

// ---------- Promayor: nave cinzento-escura com remates bordô, vedação de tábuas sobre muro de pedra
function promayor() {
  const u0 = -6.3, u1 = 34.2, v0 = -141.6, v1 = -117.5, y = Math.max(h(u0, v1 + 1), h(14, v1 + 1), h(u1, v1 + 1)) + .02, X = 8.1, V = [[8.9, 14.1, 0, 5], [15.6, 20.8, 1, 3.4], [21.4, 27.4, 1, 3.4], [28.3, 33.2, 0, 5.1]];
  const S = casco(u0, u1, v0, v1, { q: Q, y, h: 7, pe: 6.5, cor: rgb(0xc9c8c0), cores: { S: CINZA }, ks: { S: LISO }, k: CHAPA, sobe: 1, bal: -.05, eixo: 'x', dentro: rgb(0xa09e95), ct: rgb(0x8b8980), kd: LISO, piso: rgb(0x8c867d), rc: rgb(0x9da3a5), vaos: { S: V } }), f = S.S, t = y + X; f.wall(0, f.L, y + 6.9, y + 6.9, t, t, 0, CINZA, LISO, { gy: y }); { const b = Q.fac(u1, v1 - .1, u0, v1 - .1); b.wall(0, b.L, y + 7, y + 7, t, t, 0, rgb(0x6d7478), CHAPA, { gy: y }); }
  for (let u = 2; u < f.L; u += 2) if (!V.some(([a, b]) => u > a - .1 && u < b + .1)) f.plain(DT, u - .012, u + .012, y - .4, t - .1, .008, rgb(0x343b40)); else { const q = V.find(([a, b]) => u > a - .1 && u < b + .1); f.plain(DT, u - .012, u + .012, y + q[3] + .2, t - .1, .008, rgb(0x343b40)); }
  f.box(BT, -.1, f.L + .1, t - .02, t + .2, -.16, .12, BORDO); for (const u of [-.1, f.L - .16]) f.box(BT, u, u + .26, y - .6, t, -.02, .12, BORDO); f.box(BT, 0, f.L, y - .6, y + .12, 0, .04, rgb(0x3a4146), 'ft'); for (const [a, b, p0, q] of V) { for (const [k, l, m, n] of [[a - .18, a, p0, q + .18], [b, b + .18, p0, q + .18], [a, b, q, q + .18]]) f.box(BT, k, l, y + m, y + n, -.02, .08, BORDO); if (p0) f.box(BT, a - .18, b + .18, y + p0 - .18, y + p0, 0, .08, BORDO); }
  { const m = 5.67; for (const [a, b, c, d] of [[0, 2.13, 0, .16], [0, 2.13, .84, 1], [0, .16, 0, 1], [1.97, 2.13, 0, 1]]) f.box(BT, m + a, m + b, y + 5.1 + c, y + 5.1 + d, 0, .08, BORDO); f.plain(DT, m + .16, m + 1.97, y + 5.26, y + 5.94, .03, rgb(0x8b9498)); f.box(BT, 35.4, 36.8, y + 5, y + 5.7, 0, .05, BORDO); f.plain(DT, 35.5, 36.7, y + 5.1, y + 5.6, .06, rgb(0x8b9498)); }
  for (const [a, b] of [[15.6, 20.8], [21.4, 27.4]]) { const n = Math.round((b - a) / 1.3); for (let i = 0; i <= n; i++) { const u = lerp(a, b, i / n); f.box(DT, u - .035, u + .035, y + 1, y + 3.4, -.14, -.07, rgb(0xe6e8e8)); } for (const q of [1, 2.2, 3.34]) f.box(DT, a, b, y + q, y + q + .06, -.14, -.07, rgb(0xe6e8e8)); w.addEdge(f.x(a, -.1), f.z(a, -.1), f.x(b, -.1), f.z(b, -.1), y + 3.3, .06); }
  // portão de correr da segunda porta, meio aberto, e projetor na esquina
  portao(f, 30.8, 33.2, y, 5.1, CINZA, { d: -.12 }); w.addEdge(f.x(30.8, -.12), f.z(30.8, -.12), f.x(33.2, -.12), f.z(33.2, -.12), y + 5, .06); f.box(DT, .8, 1.5, y + 3.6, y + 3.75, .1, .35, rgb(0xe6e8e8));
  // telhado de madeira do símbolo e o nome
  { const a = 14.75 - 6.3, L = 2.8, b = y + 5.55, k = 2.35, B = rgb(0xf0f1f0), tr = (p0, q0, p1, q1, e = .075) => beam(DT, P3(f, a + p0 * L, .05, b + q0 * k), P3(f, a + p1 * L, .05, b + q1 * k), e, B); tr(-.02, .05, 1.02, .05); for (let i = 0; i < 5; i++) tr(.1 + i * .085, 1, .68 + i * .08, .05, .05); tr(-.02, .03, .56, .8); for (const q of [[.08, .12, .08, .72], [.3, .12, .3, .72], [.5, .12, .5, .62], [.08, .72, .4, .72], [.08, .42, .5, .42]]) tr(...q, .03); letras(DT, f, 'PROMAYOR', 11.7, 18.9, y + 5.95, 1.15, .06, B, .17); }
  // por dentro (inventado): carpintaria, com madeira empilhada, bancadas e uma estrutura de telhado a meio
  { const pilha = (u, v, L, D, n, m = 5) => { for (let j = 0; j < n; j++) { for (let i = 0; i < m; i++) caixa(DT, u, y + .12 + j * .24, v - D / 2 + (i + .5) * D / m, L * (.96 + .04 * hash(i, j)), .2, D / m - .03, MAD[(i * 3 + j) % 4]); } for (const s of [-.35, .35]) caixa(DT, u + L * s, y, v, .1, .12, D, rgb(0x6a4c30)); edge(u - L / 2, v, u + L / 2, v, y + .12 + n * .24, D / 2); };
    pilha(8, -139.4, 6, 1.6, 6); pilha(16, -139.4, 7, 1.6, 4); pilha(25, -139.6, 6.4, 1.4, 7); pilha(-4.4, -128, 1.4, 6, 3, 2); caixa(DT, 9, y + .8, -132, 5, .1, 1.3, MAD[2]); for (const u of [7, 11]) caixa(DT, u, y, -132, .16, .8, 1.1, rgb(0x6a4c30)); edge(6.5, -132, 11.5, -132, y + .9, .65); caixa(DT, 9.6, y + .9, -132, .5, .35, .4, rgb(0x3d6b4a));
    // serra de fita e aspirador de serradura
    caixa(DT, 16.6, y, -130.4, .8, 1.9, .7, rgb(0x3d6b4a)); caixa(DT, 17.5, y + .85, -130.4, 1.4, .06, 1, ACO); caixa(DT, 17.9, y, -130.4, .4, .85, .4, rgb(0x3d6b4a)); edge(16.2, -130.4, 18.2, -130.4, y + 1.9, .5); { const [x, z] = p(20.6, -138.6); DT.at(x, z).lathe(x, y + .5, z, [[.45, 0], [.55, .2], [.55, 1.6], [.4, 2.2], [0, 2.3]], 12, rgb(0xd9d6cc), w.pb); w.addEdge(x - .2, z, x + .2, z, y + 2, .5); }
    for (let i = 0; i < 3; i++) { const v = -126.5 - i * 2.4, q = (u, yy) => { const [x, z] = p(u, v); return [x, y + yy, z]; }; for (const s of [-1, 1]) { beam(DT, q(25 + s * 3.4, .1), q(25, 3), .09, MAD[1]); beam(DT, q(25 + s * 3.2, .1), q(25 + s * 3.2, .11), .09, MAD[1]); } beam(DT, q(21.4, .12), q(28.6, .12), .1, MAD[0]); beam(DT, q(25, .1), q(25, 3), .08, MAD[0]); edge(21.6, v, 28.4, v, y + 1.6, .12); } { const a = p(25, -126.3), b = p(25, -131.5); beam(DT, [a[0], y + 3.02, a[1]], [b[0], y + 3.02, b[1]], .08, MAD[2]); }
    for (let i = 0; i < 9; i++) { const u = 31 + (i % 3) * .9; caixa(DT, u, y, -139.6 - (i / 3 | 0) * .1, .7, 2.6, .05, MAD[i % 4]); } edge(30.5, -139.6, 33.4, -139.6, y + 2.6, .25);
    for (let u = -2; u < 34; u += 8) { const a = p(u, v0 + .3), b = p(u, v1 - .3); beam(DT, [a[0], y + 6.2, a[1]], [b[0], y + 6.2, b[1]], .12, CINZA); for (const v of [v0 + .35, v1 - .35]) caixa(DT, u, y, v, .22, 6.2, .22, CINZA); } w.promayor = { x: p(5.2, -121)[0], z: p(5.2, -121)[1] }; }
  // telheiro encostado, com material por baixo
  { const a = -10.2, b = -6.42, z0 = -139, z1 = -117.3, tt = y + 4.55; bloco((a + b) / 2, tt, (z0 + z1) / 2, b - a, .22, z1 - z0, rgb(0xa9a89a), CHAPA); caixa(DT, (a + b) / 2, tt - .06, z1 - .02, b - a + .06, .32, .1, BORDO); caixa(DT, (a + b) / 2, tt - .04, (z0 + z1) / 2, b - a - .1, .03, z1 - z0 - .1, rgb(0x54585a)); bloco(a - .05, y - .5, (z0 + z1) / 2 - 2, .08, 5, z1 - z0 - 4, rgb(0x6b6a66), CHAPA); bloco((a + b) / 2, y - .5, -124.5, b - a, 5, .1, rgb(0x3d3d3b), CHAPA); for (const v of [z1 - .2, -128, z0 + .2]) { caixa(DT, a + .1, y - .3, v, .14, 4.9, .14, BORDO); edge(a, v, a + .2, v, y + 4, .1); } for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) caixa(DT, -8.4, y + .1 + j * .42, -121 - i * 4.6, 2.4, .36, 4.2, [rgb(0xd7d9da), MAD[i], rgb(0xc4c7c9), MAD[(i + j) % 4]][(i + j) % 4]); edge(-8.4, -119, -8.4, -137, y + 1.8, 1.2); }
  vedacao(y);
}
function vedacao(y0) {
  const V = -108, tabuas = (a, b, n, o = {}) => { const f = Q.fac(a, V + (o.d || 0), b, V + (o.d || 0)), L = f.L, m = Math.max(1, Math.round(L / 3.6)), g = u => H(f.x(u, 0), f.z(u, 0)); if (!o.sem) w.wallRun(...f.p, ...f.q, .85, .42, PEDRA, 8, { cap: rgb(0xb7a583), rail: 1.7 }); else w.addEdge(...f.p, ...f.q, Math.max(g(0), g(L)) + 2.5, .08); for (let i = 0; i < m; i++) { const s = L * i / m, e = L * (i + 1) / m, y = (g(s) + g(e)) / 2, c = o.sem ? .16 : 1; for (let k = 0; k < n; k++) { const q = (2.55 - c) / n; f.box(DT, s, e, y + c + k * q, y + c + k * q + q * .78, -.03, .03, BORDO.map(v => v * (.94 + .1 * hash(i + a, k)))); } } for (let i = 0; i <= m; i++) { const s = Math.min(L - .1, Math.max(.1, L * i / m)), y = g(s); f.box(DT, s - .1, s + .1, y + (o.sem ? .08 : .3), y + 2.62, -.07, .07, BORDO); } };
  const pil = u => { const y = h(u + .8, V + .5), f = Q.fac(u, V + .16, u + 1.6, V + .16); bloco(u + .8, y - .4, V, 1.6, 3.02, .3, rgb(0xb9b4b2)); edge(u, V, u + 1.6, V, y + 2.6, .16); const R = (a, b, c, d, e = .03) => beam(DT, P3(f, a, .015, y + b), P3(f, c, .015, y + d), e, rgb(0x5f5a60)); for (let i = 0; i < 7; i++) { const t = -1 + i / 3; R(1, .75, 1 + t * .52, 1.2 + (1 - t * t) * .35); R(1 + t * .52, 1.2 + (1 - t * t) * .35, 1 + t * .75, 1.75 + (1 - t * t) * .6, .022); } f.plain(DT, .18, .46, y + 1.5, y + 1.95, .02, rgb(0xf1f1ee)); f.plain(DT, .16, .46, y + .7, y + 1.1, .02, rgb(0xe6e6e2)); f.plain(DT, .1, .34, y + 2.25, y + 2.5, .02, rgb(0xe4d23a)); f.plain(DT, .95, 1.3, y + .6, y + .85, .02, rgb(0xf1f1ee)); };
  tabuas(-10.1, .8, 3); pil(.8); tabuas(2.4, 7, 4, { sem: 1 }); tabuas(10.3, 19.1, 3); pil(19.1); tabuas(20.7, 26, 4, { sem: 1, d: -.22 }); tabuas(29.6, 54, 3); w.wallRun(...p(-10.1, V), ...p(-10.3, -141.6), 2, .22, CREME, 1); w.wallRun(...p(54.1, V), ...p(54.1, -117.3), 2.4, .22, rgb(0xdcd3bd), BLOCOS);
  w.wallRun(...p(56, V), ...p(63, V), 1.2, .24, rgb(0xdcd3bd), 1, { cap: rgb(0xb0453f) }); w.wallRun(...p(68, V), ...p(76, V), 1.2, .24, rgb(0xdcd3bd), 1, { cap: rgb(0xb0453f) });
  // cesto de papéis, madeira no pátio
  { const [x, z] = p(-4.6, V + .55), y = H(x, z), g = DT.at(x, z); g.lathe(x, y + .12, z, [[.12, 0], [.13, .3], [.24, .5]], 10, rgb(0x9b5a48), w.pb); g.lathe(x, y + .62, z, [[.25, 0], [.25, .42], [.22, .44]], 10, rgb(0xeceae4), w.pb); w.addEdge(x - .1, z, x + .1, z, y + 1, .24); }
  for (const [u, v, L, n, r] of [[-6.4, -110.6, 4.4, 5, 0], [-2.2, -111.4, 3.6, 3, 1], [14.6, -110.4, 5, 3, 0], [24, -111, 0, 0, 0], [40, -112, 6, 5, 0], [46.4, -114, 5, 7, 1], [39, -122, 6, 6, 0], [46, -128, 6, 4, 1]]) { if (!n) continue; const y = h(u, v); for (let j = 0; j < n; j++) for (let i = 0; i < 3; i++) caixa(DT, u, y + .1 + j * .22, v - .5 + i * .42, L, .19, .38, r && j > n - 3 ? rgb(0xe6e6e2) : MAD[(i + j) % 4]); edge(u - L / 2, v, u + L / 2, v, y + n * .22, .7); }
  // plátanos podados, sem folha
  const plat = (u, v, s, k) => { const [x, z] = p(u, v), y = H(x, z), q = (a, r, a2) => [x + Math.cos(a2) * r * s, y + a * s, z + Math.sin(a2) * r * s], tr = (a, b, t) => beam(DT, a, b, t * s, TRONCO.map(c => c * (.9 + .2 * hash(t, k)))); BT.at(x, z).lathe(x, y - .1, z, [[.17 * s, 0], [.14 * s, .6], [.15 * s, 1.7 * s], [.2 * s, 2.1 * s], [.1 * s, 2.35 * s]], 8, TRONCO, { aF: [0, 0, 0, 14], aB: [0, 0, 0, .5] }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + hash(i, k) * .7, m = q(2.75 + hash(k, i) * .3, .75, a), e = q(3.35 + hash(i, k + 1) * .5, 1.35 + hash(i, k + 2) * .35, a + .25); tr(q(1.95, .08, a), m, .075); tr(m, e, .055); tr(e, q(4 + hash(i, k) * .4, 1.6, a + .5), .028); tr(e, q(3.9, 1.9, a - .05), .028); tr(m, q(3.7 + hash(i, 5) * .3, .7, a - .4), .03); } w.addEdge(x - .08, z, x + .08, z, y + 3, .16); area([[u - .55, v - .55], [u + .55, v - .55], [u + .55, v + .55], [u - .55, v + .55]], 24, rgb(0x8f877a), .19); };
  [-3, 1.9, 18.4, 29.4, 40.4, 51.4, 62.4, 73.4, 84.4, 95.4, 106.4, 117.4, 128.4, 139.4, 150.4, 161.4].forEach((u, i) => plat(u, -106.35, .92 + hash(i, 3) * .2, i));
}

// ---------- lado de lá da Rua A 3: postes de madeira, cabos e vedação velha
function lado3() {
  area([[-8, A3 + 3.8], [214, A3 + 3.8], [214, 16.6], [-8, 16.6]], 2, rgb(0x857757), .04); for (let i = 0; i < 9; i++) { const u = 14 + i * 21; area([[u, 11.6 + (i % 3)], [u + 9, 11.2], [u + 15, 12.4], [u + 11, 15.6], [u + 2, 15.2]], 17, rgb(0x6f7f45), .06); } const L = [50, 78, 106, 134, 162, 190].map((u, i) => poste(...p(u, 14.6 + i * .3), 8.8, { c: 0x5f5244, rot: Q.rot })); for (let i = 0; i + 1 < L.length; i++) for (const d of [-.3, 0, .3]) fio(L[i], L[i + 1], 8, .5, d); { const [x, z] = p(22, 15); fio([x, H(x, z) + 9, z], L[0], 8, .5); poste(x, z, 9.2, { betao: 1, r: .2, cruz: 0 }); }
  for (let u = 26; u < 190; u += 3) { const [x, z] = p(u, 16.4); pole(x, H(x, z) - .2, z, 1.35, .05, rgb(0x8d8474)); } w.railRun(...p(26, 16.4), ...p(190, 16.4), 0, 1.05, 'mesh', 1.6, rgb(0x9a9a92)); w.addEdge(...p(26, 16.4), ...p(190, 16.4), 66, .05); { const [x, z] = p(41, 12.6); caixa(DT, 41, H(x, z), 12.6, .9, 1, .5, rgb(0xd9d8d2)); }
  for (let i = 0; i < 26; i++) { const u = 24 + i * 6.3 + hash(i, 1) * 3, v = 12.2 + hash(i, 2) * 3.4; w.extraTrees.push([p(u, v)[0], 20, p(u, v)[1], .45 + hash(i, 3) * .4]); }
}
