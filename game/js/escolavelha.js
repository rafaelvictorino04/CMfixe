// Antiga Escola Primária, na Avenida dos Combatentes da Grande Guerra, n.º 44 (edifício 2777).
// Fachada remodelada a partir das fotografias: cal branca, rodapé verde esmeralda, janelas em arco pleno
// agrupadas em trios (com faixas horizontais verdes no r/c e cor de tijolo no 1.º andar), portal central com
// escada de tijoleira, gelosia geométrica triangular com brasão em relevo, mastro da bandeira, cornija
// denticulada com beiral de telha e muro frontal de recortes triangulares com pilares curvos e portão verde.
// O interior em dois pisos (salas de aula, direção, biblioteca, artes/música, cantina e WC) está em escolavelha_dentro.js.
import { rgb, lerp, clamp, hash, TAU } from './util.js';
import { w, H, BT, DT, FT, pb, beam, pole, chao } from './places.js';
import { COR as C, Fac } from './houses.js';
import { E } from './mats.js';
import { pano } from './fachada.js';
import { vidro } from './cafes.js';
import { LISO } from './casco.js';
import { fac } from './entrar.js';

export const CASA_ESCOLA_VELHA = 2777;

// Cores fiéis às fotografias da fachada (outubro de 2024)
const CAL = rgb(0xf8f7f2);          // cal branca limpa
const CAL_S = rgb(0xeeede6);        // sombra suave da cal / cornija
const VERDE = rgb(0x289652);        // rodapé e faixas verdes do r/c
const VERDE_E = rgb(0x1f7640);      // detalhe mais escuro do verde
const TIJOLO = rgb(0xcc6854);       // faixas horizontais cor de tijolo/salmão do 1.º andar
const BARRO = rgb(0xc46046);        // tijoleira dos degraus da entrada
const BARRO_E = rgb(0xa54d37);      // espelho mais escuro dos degraus
const PEDRA = rgb(0xe5dfd1);        // peitoris, soleiras e remates
const TELHA = rgb(0xc6643c);        // telha portuguesa
const FERRO = rgb(0x2a2f32);        // cata-vento, chaminé e ferragens
const CAIX = rgb(0xfaf9f5);         // caixilhos brancos das janelas
const ESTORE = rgb(0xdad7cc);       // venezianas claras no interior alto das janelas
const FUNDO_G = rgb(0x2b3135);      // fundo escuro por trás da gelosia
const RELVA = rgb(0x6d9344);        // relvado do jardim da frente
const CAMINHO = rgb(0xc78971);      // pavimento de tijoleira/calçada do acesso central
const REDE = rgb(0x7a887d);         // rede metálica discreta atrás do muro

// Geometria partilhada entre o exterior e o interior (referencial de F[1]: u esquerda->direita, d para a rua)
export const ESCOLA_CFG = {
  X0: .72, X1: 23.68,               // paredes interiores poente e nascente (sempre dentro do polígono)
  Z0: -.24, ZF: -11.60,             // face interior da fachada da frente e parede de fundo
  ZM: -7.55,                        // divisória entre salas da frente e salas de trás
  XL: 9.35, XR: 14.87,              // corredor/átrio central (largura 5,52 m, simétrico em M = 12,11)
  M: 12.11,                         // eixo central da fachada (L = 24,22 m)
  T: .24,                           // espessura das paredes exteriores
  H_RC: 3.45,                       // pé-direito do rés do chão
  LAJE: .15,                        // espessura da laje do 1.º andar
  Y1: 3.60,                         // cota relativa do 1.º andar (H_RC + LAJE)
  H_P1: 3.38,                       // pé-direito do 1.º andar
  Y2: 6.98,                         // cota relativa do teto do 1.º andar
  PORTA: [11.31, 12.91],            // vão da porta principal (1,60 m)
  H_PORTA: 2.38,                    // altura da porta principal
  TRIO_E: [2.55, 5.01, 7.47],       // centros das 3 janelas em arco da ala poente
  TRIO_D: [16.75, 19.21, 21.67],    // centros das 3 janelas em arco da ala nascente
  WW: 1.66, WH: 1.88,               // largura e altura das janelas dos trios (arco de raio 0,83 m)
  WC_W: 1.32, WC_H: 1.56,           // janela central em arco do 1.º andar (raio 0,66 m)
  SILL_RC: .88,                     // peitoril das janelas do r/c (acima de Y0)
  SILL_P1: .90,                     // peitoril das janelas dos trios no 1.º andar (acima de Y1)
  SILL_C1: .92,                     // peitoril da janela central do 1.º andar (acima de Y1)
  MURO_A: [345.5, -63.9],           // ponta poente do muro da frente
  MURO_B: [369.8, -54.6],           // ponta nascente do muro da frente
  GATE_A: 11.98, GATE_B: 13.60,     // vão do portão no muro da frente (alinhado com u = 12,11)
};

export const ESCOLA_VELHA = {
  [CASA_ESCOLA_VELHA]: {
    bare: 1, one: 1, open: 1, nochim: 1,
    nof: [0, 1, 2, 3, 4, 5],
    h: 7.85, wall: CAL, wk: LISO,
    roof: 'gable', rid: 1, sl: .30, over: .38,
    rc: TELHA, rk: 5
  }
};

// Remove o muro antigo de blocos furados e o portão preto da frente da escola, mantendo os muros das traseiras
export function preparaEscolaVelha(T) {
  const frente = (cod, z) => (cod === 55567 || cod === 55574) && z > -750;
  T.gw = T.gw.filter(q => !frente(q[0], q[2]));
  T.gates = T.gates.filter(q => !frente(q[0], q[3]));
}

// Porta de serviço para o quintal das traseiras, na parede F[5], alinhada com o eixo do átrio (u medido ao longo de F[5])
export function portaTras(B) {
  const f = B.F[1], t = B.F[5], { M } = ESCOLA_CFG;
  const X = f.x(M, -12.4), Z = f.z(M, -12.4);
  const uc = (X - t.p[0]) * t.dx + (Z - t.p[1]) * t.dz;
  return { t, uc, a: uc - .55, c: uc + .55, h: 2.22 };
}

// ---------- utilitários de geometria para vãos em arco pleno e gelosia triangular 3D

// Constrói uma parede com vãos retangulares ou em arco pleno:
// cada vão: { a, b, y0, y1, arco?: bool, int?: bool }
function paredeComArcos(f, yBot, yTop, vaos, colExt, colInt, T = .24, opts = {}) {
  const g = f.g(BT), e14 = E(14), P = (u, y, d) => [f.x(u, d), y, f.z(u, d)];
  const buracos = vaos.map(v => ({ a: v.a, b: v.b, y0: v.y0, y1: v.y1 }));
  const pintaExt = (p, q, m0, m1, t0, t1) => f.wall(p, q, m0, m1, t0, t1, 0, colExt, LISO, { gy: opts.gy ?? yBot, H: opts.H || 0, band: opts.band });
  pano(0, f.L, yBot, yTop, yTop, buracos, pintaExt);

  const N = 12, corOmb = colExt.map(v => v * .95);
  for (const v of vaos) {
    const { a, b, y0, y1 } = v;
    const r = v.arco ? (b - a) / 2 : 0;
    const yc = v.arco ? y1 - r : y1;
    const cm = (a + b) / 2;

    // Ombreiras verticais até ao arranque do arco (ou até ao topo se retangular)
    if (yc > y0 + .01) {
      g.quad(P(a, y0, 0), P(a, y0, -T), P(a, yc, -T), P(a, yc, 0), corOmb, e14, e14, e14, e14, [f.dx, 0, f.dz]);
      g.quad(P(b, y0, -T), P(b, y0, 0), P(b, yc, 0), P(b, yc, -T), corOmb, e14, e14, e14, e14, [-f.dx, 0, -f.dz]);
    }
    // Peitoril / soleira inferior do vão
    if (!v.porta) {
      g.quad(P(a, y0, 0), P(b, y0, 0), P(b, y0, -T), P(a, y0, -T), corOmb, e14, e14, e14, e14, [0, 1, 0]);
    }

    if (v.arco) {
      // Tímpanos superiores (fora e dentro) + intradorso curvo do arco
      for (let i = 0; i < N; i++) {
        const t0 = Math.PI * (1 - i / N), t1 = Math.PI * (1 - (i + 1) / N), tm = (t0 + t1) / 2;
        const u0 = cm + Math.cos(t0) * r, ya0 = yc + Math.sin(t0) * r;
        const u1 = cm + Math.cos(t1) * r, ya1 = yc + Math.sin(t1) * r;
        // Face exterior do tímpano
        g.quad(P(u0, ya0, 0), P(u1, ya1, 0), P(u1, y1 + .003, 0), P(u0, y1 + .003, 0), colExt, e14, e14, e14, e14, [f.nx, 0, f.nz]);
        // Face interior do tímpano (fecha a parede por dentro em volta do arco)
        if (colInt) {
          g.quad(P(u1, ya1, -T), P(u0, ya0, -T), P(u0, y1 + .003, -T), P(u1, y1 + .003, -T), colInt, e14, e14, e14, e14, [-f.nx, 0, -f.nz]);
        }
        // Intradorso curvo do arco
        const nx = -Math.cos(tm) * f.dx, ny = -Math.sin(tm), nz = -Math.cos(tm) * f.dz;
        g.quad(P(u0, ya0, 0), P(u0, ya0, -T), P(u1, ya1, -T), P(u1, ya1, 0), corOmb, e14, e14, e14, e14, [nx, ny, nz]);
      }
    } else {
      // Lintel horizontal para vãos retangulares (porta principal)
      g.quad(P(a, y1, 0), P(b, y1, 0), P(b, y1, -T), P(a, y1, -T), corOmb, e14, e14, e14, e14, [0, -1, 0]);
    }
  }
}

// Caixilho branco em arco pleno com vidro transparente (int: true) ou fundo escuro em arco, quadrícula e veneziana alta
function janelaArco(f, a, b, y0, y1, cols, rows, int, d = -.11) {
  const g = f.g(DT), r = (b - a) / 2, yc = y1 - r, cm = (a + b) / 2, W = b - a;
  const e = .044, fin = .024, P = (u, y, dd) => [f.x(u, dd), y, f.z(u, dd)];
  const segs = 12;

  // Vidro real transparente (para salas visitáveis) ou vidro sobre fundo interior suave recortado no arco
  if (int) {
    vidro(f, a + .02, b - .02, y0 + .02, y1 - .02, d - .012);
  } else {
    const fg = rgb(0x3a474f), dF = d < 0 ? d - .04 : d - .015;
    f.plain(DT, a + .02, b - .02, y0 + .02, yc, dF, fg);
    for (let i = 0; i < segs; i++) {
      const t0 = Math.PI * (1 - i / segs), t1 = Math.PI * (1 - (i + 1) / segs);
      g.tri(P(cm, yc, dF), P(cm + Math.cos(t0) * (r - .02), yc + Math.sin(t0) * (r - .02), dF), P(cm + Math.cos(t1) * (r - .02), yc + Math.sin(t1) * (r - .02), dF), fg, pb, pb, pb, [f.nx, 0, f.nz]);
    }
    if (d < 0) vidro(f, a + .02, b - .02, y0 + .02, y1 - .02, d - .01);
  }

  // Veneziana clara subtil no topo do arco (típica das salas de aula na fotografia)
  if (cols >= 4) {
    const nLat = 4;
    for (let i = 0; i < nLat; i++) {
      const y = lerp(yc + r * .12, y1 - r * .22, i / (nLat - 1));
      const dx = Math.sqrt(Math.max(0, r * r - (y - yc) * (y - yc))) - .04;
      if (dx > .08) f.box(FT, cm - dx, cm + dx, y - .012, y + .012, d - .038, d - .022, ESTORE, 'f');
    }
  }

  // Aro exterior retangular na parte inferior + peitoril interior
  f.box(DT, a, b, y0, y0 + e, d - .028, d + .028, CAIX, 'ftb');
  f.box(DT, a, a + e, y0, yc, d - .028, d + .028, CAIX, 'flr');
  f.box(DT, b - e, b, y0, yc, d - .028, d + .028, CAIX, 'flr');

  // Aro curvo no topo do arco
  for (let i = 0; i < segs; i++) {
    const t0 = Math.PI * (1 - i / segs), t1 = Math.PI * (1 - (i + 1) / segs);
    const u0o = cm + Math.cos(t0) * r, y0o = yc + Math.sin(t0) * r;
    const u1o = cm + Math.cos(t1) * r, y1o = yc + Math.sin(t1) * r;
    const ri = r - e;
    const u0i = cm + Math.cos(t0) * ri, y0i = yc + Math.sin(t0) * ri;
    const u1i = cm + Math.cos(t1) * ri, y1i = yc + Math.sin(t1) * ri;
    g.quad(P(u0i, y0i, d + .028), P(u1i, y1i, d + .028), P(u1o, y1o, d + .028), P(u0o, y0o, d + .028), CAIX, pb, pb, pb, pb, [f.nx, 0, f.nz]);
    g.quad(P(u1i, y1i, d - .028), P(u0i, y0i, d - .028), P(u0o, y0o, d - .028), P(u1o, y1o, d - .028), CAIX, pb, pb, pb, pb, [-f.nx, 0, -f.nz]);
    const tm = (t0 + t1) / 2;
    g.quad(P(u0i, y0i, d + .028), P(u0i, y0i, d - .028), P(u1i, y1i, d - .028), P(u1i, y1i, d + .028), CAIX, pb, pb, pb, pb, [-Math.cos(tm) * f.dx, -Math.sin(tm), -Math.cos(tm) * f.dz]);
  }

  // Montantes verticais cortados à altura exata da curva do arco
  for (let i = 1; i < cols; i++) {
    const u = a + W * i / cols;
    const dx = u - cm;
    const yTop = yc + Math.sqrt(Math.max(0, r * r - dx * dx)) - .015;
    const gross = (cols === 4 && i === 2) || cols === 2 ? .028 : fin * .65;
    f.box(DT, u - gross, u + gross, y0 + e * .5, yTop, d - .02, d + .024, CAIX, 'ftblr');
  }

  // Travessas horizontais cortadas à largura exata do arco
  const yTravs = rows === 3
    ? [lerp(y0, yc, .46), yc, lerp(yc, y1, .48)]
    : [yc - .04];
  for (const yt of yTravs) {
    let uL = a + e * .5, uR = b - e * .5;
    if (yt > yc) {
      const dx = Math.sqrt(Math.max(0, r * r - (yt - yc) * (yt - yc))) - .015;
      uL = cm - dx; uR = cm + dx;
    }
    const gross = Math.abs(yt - yc) < .08 ? .022 : fin * .6;
    if (uR - uL > .1) f.box(DT, uL, uR, yt - gross, yt + gross, d - .02, d + .024, CAIX, 'ftblr');
  }
}

// Faixas horizontais listadas (verdes no r/c, cor de tijolo no 1.º andar) nos panos entre e ao lado das janelas
function faixasListadas(f, spans, y0, y1, nListas, corLista, sal = .024, sill = true) {
  const passo = (y1 - y0) / (nListas * 2 - 1);
  // Peitoril corrido em pedra/reboco por baixo do conjunto
  if (sill) {
    const uMin = spans[0][0] - .05, uMax = spans[spans.length - 1][1] + .05;
    f.box(BT, uMin, uMax, y0 - .11, y0 - .005, 0, .095, PEDRA, 'ftblr');
  }
  for (const [ua, ub] of spans) {
    if (ub - ua < .05) continue;
    for (let i = 0; i < nListas; i++) {
      const ya = y0 + i * 2 * passo;
      const yb = ya + passo * 1.12;
      f.box(DT, ua, ub, ya, Math.min(yb, y1 + .02), 0, sal, corLista, 'ftblr');
    }
  }
}

// Barra inclinada 3D no plano da parede (para as gelosias triangulares e o muro recortado)
function barraInclinada(g, f, u0, y0, u1, y1, d0, d1, meioEsp, col, e) {
  const du = u1 - u0, dy = y1 - y0, L = Math.hypot(du, dy) || 1;
  const pu = -dy / L * meioEsp, py = du / L * meioEsp;
  const P = (u, y, d) => [f.x(u, d), y, f.z(u, d)];
  const a0 = [u0 - pu, y0 - py], a1 = [u0 + pu, y0 + py];
  const b0 = [u1 - pu, y1 - py], b1 = [u1 + pu, y1 + py];
  // Frente (+n) e verso (-n)
  g.quad(P(a0[0], a0[1], d1), P(b0[0], b0[1], d1), P(b1[0], b1[1], d1), P(a1[0], a1[1], d1), col, e, e, e, e, [f.nx, 0, f.nz]);
  g.quad(P(b0[0], b0[1], d0), P(a0[0], a0[1], d0), P(a1[0], a1[1], d0), P(b1[0], b1[1], d0), col, e, e, e, e, [-f.nx, 0, -f.nz]);
  // Flancos inclinados
  const nL = [f.dx * (-dy / L), du / L, f.dz * (-dy / L)];
  const nR = [-nL[0], -nL[1], -nL[2]];
  g.quad(P(a1[0], a1[1], d1), P(b1[0], b1[1], d1), P(b1[0], b1[1], d0), P(a1[0], a1[1], d0), col.map(v => v * .9), e, e, e, e, nL);
  g.quad(P(a0[0], a0[1], d0), P(b0[0], b0[1], d0), P(b0[0], b0[1], d1), P(a0[0], a0[1], d1), col.map(v => v * .84), e, e, e, e, nR);
}

// Faixa de gelosia de triângulos alternados (\/ \/ \/) em 3D real
function faixaTriangulos(T, f, uA, uB, yA, yB, d0, d1, nPicos, meioEsp, col) {
  const g = f.g(T), e = T === BT ? E(14) : pb, step = (uB - uA) / nPicos;
  for (let i = 0; i < nPicos; i++) {
    const x0 = uA + i * step, xm = x0 + step * .5, x1 = x0 + step;
    barraInclinada(g, f, x0, yA, xm, yB, d0, d1, meioEsp, col, e);
    barraInclinada(g, f, xm, yB, x1, yA, d0, d1, meioEsp, col, e);
  }
}

// Brasão em relevo branco no centro da gelosia por cima da porta principal
function brasao(f, uC, yC, dBase) {
  const g = f.g(DT), P = (u, y, d) => [f.x(u, d), y, f.z(u, d)];
  // Corpo do escudo (parte superior retangular + ponta arredondada em baixo)
  f.box(DT, uC - .21, uC + .21, yC - .06, yC + .24, dBase, dBase + .055, CAL, 'ftblr');
  const seg = 8, r = .21;
  for (let i = 0; i < seg; i++) {
    const a0 = Math.PI + Math.PI * i / seg, a1 = Math.PI + Math.PI * (i + 1) / seg;
    const x0 = uC + Math.cos(a0) * r, y0 = yC - .06 + Math.sin(a0) * .18;
    const x1 = uC + Math.cos(a1) * r, y1 = yC - .06 + Math.sin(a1) * .18;
    g.tri(P(uC, yC - .06, dBase + .055), P(x0, y0, dBase + .055), P(x1, y1, dBase + .055), CAL, pb, pb, pb, [f.nx, 0, f.nz]);
    g.quad(P(x0, y0, dBase), P(x1, y1, dBase), P(x1, y1, dBase + .055), P(x0, y0, dBase + .055), CAL_S, pb, pb, pb, pb, [f.dx * Math.cos((a0 + a1) / 2), Math.sin((a0 + a1) / 2), f.dz * Math.cos((a0 + a1) / 2)]);
  }
  // Borda ligeiramente elevada e cinco quinas em cruz ao centro
  f.box(DT, uC - .17, uC + .17, yC + .19, yC + .22, dBase + .055, dBase + .07, CAL_S, 'ftb');
  for (const [du, dy] of [[0, .05], [-.08, .05], [.08, .05], [0, .13], [0, -.04]]) {
    f.box(DT, uC + du - .022, uC + du + .022, yC + dy - .028, yC + dy + .028, dBase + .055, dBase + .074, CAL_S, 'ftblr');
  }
  // Pequeno remate/coroa no topo do escudo
  f.box(DT, uC - .14, uC + .14, yC + .24, yC + .29, dBase, dBase + .05, CAL, 'ftblr');
}

// Cornija denticulada branca ao longo do beiral
function cornijaDenticulada(f, ev, comTelhas = false) {
  const L = f.L;
  // Cimalha principal + filete inferior
  f.box(BT, -.04, L + .04, ev - .16, ev - .01, 0, .25, CAL, 'ftblr');
  f.box(BT, -.02, L + .02, ev - .23, ev - .16, 0, .15, CAL_S, 'fblr');
  // Dentículos brancos repetidos por baixo da cornija
  const passo = .235;
  for (let u = .12; u < L - .10; u += passo) {
    f.box(FT, u - .052, u + .052, ev - .32, ev - .22, 0, .11, CAL, 'fblr');
  }
  // Fileira de telhas canudo salientes na borda do beiral frontal
  if (comTelhas) {
    const pT = .23;
    for (let u = .11; u < L - .06; u += pT) {
      f.box(FT, u - .072, u + .072, ev - .05, ev + .055, .20, .43, TELHA, 'ftblr');
    }
  }
}

// Muro frontal com recortes triangulares 3D, pilares curvos de entrada e vedação leve atrás
function muroJardim(B, f, Y0) {
  const { MURO_A, MURO_B, GATE_A, GATE_B, M } = ESCOLA_CFG;
  const fm = fac(MURO_A, MURO_B), Lm = fm.L;
  const TH = .22, H_LOW = 1.12, H_PIER = 2.06;
  const P_L0 = GATE_A - .54, P_L1 = GATE_A;       // pilar esquerdo do portão
  const P_R0 = GATE_B, P_R1 = GATE_B + .54;       // pilar direito do portão
  const CURV_L = .88, CURV_R = .88;               // comprimento das curvas que descem para o muro baixo
  const ySolo = s => w.T0(fm.x(s, 0), fm.z(s, 0)) + .12;

  // Lanço de muro baixo recortado com triângulos em 3D, dividido em painéis com pequenos pilares intermédios
  const lancoRecortado = (s0, s1) => {
    const L = s1 - s0, nBays = Math.max(1, Math.round(L / 3.45));
    const pilW = .26;
    for (let k = 0; k < nBays; k++) {
      const a = lerp(s0, s1, k / nBays), b = lerp(s0, s1, (k + 1) / nBays);
      const ya = ySolo(a), yb = ySolo(b), ym = (ya + yb) / 2;
      const uA = k === 0 ? a : a + pilW / 2;
      const uB = k === nBays - 1 ? b : b - pilW / 2;

      // Base sólida inferior + travessa superior + capeamento
      fm.box(BT, uA, uB, ym - .55, ym + .44, -TH / 2, TH / 2, CAL, 'ftblr');
      fm.box(BT, uA, uB, ym + .88, ym + H_LOW, -TH / 2, TH / 2, CAL, 'ftblr');
      fm.box(BT, uA - .01, uB + .01, ym + H_LOW, ym + H_LOW + .045, -TH / 2 - .03, TH / 2 + .03, PEDRA, 'ftblr');

      // Recortes triangulares abertos (\/ \/ \/) em 3D real
      const nTri = Math.max(3, Math.round((uB - uA) / .44));
      faixaTriangulos(BT, fm, uA, uB, ym + .43, ym + .89, -TH / 2, TH / 2, nTri, .042, CAL);

      // Pilar intermédio entre painéis
      if (k > 0) {
        fm.box(BT, a - pilW / 2, a + pilW / 2, ya - .55, ya + H_LOW + .04, -TH / 2 - .015, TH / 2 + .015, CAL, 'ftblr');
        fm.box(BT, a - pilW / 2 - .02, a + pilW / 2 + .02, ya + H_LOW + .04, ya + H_LOW + .085, -TH / 2 - .035, TH / 2 + .035, PEDRA, 'ftblr');
      }
    }
    // Rede metálica discreta por trás do muro (como na fotografia)
    w.railRun(fm.x(s0, -.20), fm.z(s0, -.20), fm.x(s1, -.20), fm.z(s1, -.20), .18, 1.25, 'mesh', 1.4, REDE, FT);
    // Colisão do lanço
    w.addEdge(fm.x(s0, 0), fm.z(s0, 0), fm.x(s1, 0), fm.z(s1, 0), Math.max(ySolo(s0), ySolo(s1)) + H_LOW + .35, TH / 2 + .04);
  };

  // Pilares de entrada altos e orelhas curvas suaves a ligar ao muro baixo
  const pilarCurvo = (p0, p1, c0, c1, dir) => {
    const yp = ySolo((p0 + p1) / 2);
    // Pilar alto principal
    fm.box(BT, p0, p1, yp - .55, yp + H_PIER, -.17, .17, CAL, 'ftblr');
    fm.box(BT, p0 - .035, p1 + .035, yp + H_PIER, yp + H_PIER + .075, -.20, .20, PEDRA, 'ftblr');
    // Orelha curva em degraus suaves (côncava como nas fotos)
    const steps = 10, g = fm.g(BT), e14 = E(14);
    const hCurva = t => lerp(H_LOW, H_PIER - .34, t * t); // t=0 no muro baixo, t=1 junto ao pilar
    for (let i = 0; i < steps; i++) {
      const tA = i / steps, tB = (i + 1) / steps;
      const uA = dir > 0 ? lerp(c0, c1, tA) : lerp(c1, c0, tB);
      const uB = dir > 0 ? lerp(c0, c1, tB) : lerp(c1, c0, tA);
      const hA = dir > 0 ? hCurva(tA) : hCurva(tB);
      const hB = dir > 0 ? hCurva(tB) : hCurva(tA);
      const yA = yp + hA, yB = yp + hB, yMin = yp - .55;
      const P = (u, y, d) => [fm.x(u, d), y, fm.z(u, d)];
      g.quad(P(uA, yMin, TH / 2), P(uB, yMin, TH / 2), P(uB, yB, TH / 2), P(uA, yA, TH / 2), CAL, e14, e14, e14, e14, [fm.nx, 0, fm.nz]);
      g.quad(P(uB, yMin, -TH / 2), P(uA, yMin, -TH / 2), P(uA, yA, -TH / 2), P(uB, yB, -TH / 2), CAL, e14, e14, e14, e14, [-fm.nx, 0, -fm.nz]);
      g.quad(P(uA, yA, TH / 2 + .02), P(uB, yB, TH / 2 + .02), P(uB, yB, -TH / 2 - .02), P(uA, yA, -TH / 2 - .02), PEDRA, e14, e14, e14, e14, [0, 1, 0]);
    }
    const eA = Math.min(p0, c0), eB = Math.max(p1, c1);
    w.addEdge(fm.x(eA, 0), fm.z(eA, 0), fm.x(eB, 0), fm.z(eB, 0), yp + H_PIER, .18);
  };

  // Pilares de canto nas extremidades do muro da frente
  for (const s of [.14, Lm - .14]) {
    const yc = ySolo(s);
    fm.box(BT, s - .16, s + .16, yc - .55, yc + H_LOW + .18, -.16, .16, CAL, 'ftblr');
    fm.box(BT, s - .19, s + .19, yc + H_LOW + .18, yc + H_LOW + .24, -.19, .19, PEDRA, 'ftblr');
  }

  lancoRecortado(.28, P_L0 - CURV_L);
  pilarCurvo(P_L0, P_L1, P_L0 - CURV_L, P_L0, 1);
  pilarCurvo(P_R0, P_R1, P_R1, P_R1 + CURV_R, -1);
  lancoRecortado(P_R1 + CURV_R, Lm - .28);

  // Impede carros de atravessar o portão pedonal, mas deixa passar pessoas livremente
  const eGate = w.addEdge(fm.x(GATE_A, 0), fm.z(GATE_A, 0), fm.x(GATE_B, 0), fm.z(GATE_B, 0), ySolo(GATE_A) + 2.0, .05);
  if (eGate) eGate.largo = .34;

  // Muros laterais do jardim (fecham o recinto à esquerda e à direita até ao edifício)
  const lados = [
    [MURO_A, B.P[1]],
    [MURO_B, B.P[4]]
  ];
  for (const [pA, pB] of lados) {
    w.wallRun(pA[0], pA[1], pB[0], pB[1], 1.35, .22, CAL, LISO, { cap: PEDRA });
  }

  // ---------- relvado frontal, passeio central em tijoleira e lancil junto à fachada
  const P = B.P;
  // Todo o pátio frontal em relva verde fresca
  const patio = [MURO_A, MURO_B, P[4], P[3], P[2], P[1]];
  chao(patio, 17, RELVA, .085);

  // Faixa de passeio em pedra clara encostada à base da fachada
  const faixaFrente = [[0, 0], [f.L, 0], [f.L, .62], [0, .62]].map(([u, d]) => [f.x(u, d), f.z(u, d)]);
  chao(faixaFrente, 6, PEDRA, .096);

  // Caminho central em tijoleira/calçada do portão até aos degraus da escola
  const caminho = [
    [fm.x(GATE_A - .08, .25), fm.z(GATE_A - .08, .25)],
    [fm.x(GATE_B + .08, .25), fm.z(GATE_B + .08, .25)],
    [f.x(M + 1.02, .95), f.z(M + 1.02, .95)],
    [f.x(M - 1.02, .95), f.z(M - 1.02, .95)]
  ];
  chao(caminho, 22, CAMINHO, .106);

  // Lancis brancos discretos a ladear o caminho central
  for (const [sG, uF] of [[GATE_A - .10, M - 1.04], [GATE_B + .10, M + 1.04]]) {
    const a = [fm.x(sG, -.12), fm.z(sG, -.12)], b = [f.x(uF, 1.15), f.z(uF, 1.15)];
    const yA = w.T0(...a) + .11, yB = w.T0(...b) + .11;
    beam(FT, [a[0], yA + .04, a[1]], [b[0], yB + .04, b[1]], .045, PEDRA);
  }

  // Pequenos canteiros / arbustos baixos nos cantos interiores do jardim (sem tapar a fachada)
  for (const [u, d, r] of [[1.4, 7.6, .62], [22.8, 8.2, .65], [1.2, 2.2, .48], [23.0, 2.2, .48]]) {
    const x = f.x(u, d), z = f.z(u, d), y = w.T0(x, z) + .08;
    FT.at(x, z).lathe(x, y, z, [[r * .75, 0], [r, .28], [r * .85, .58], [r * .4, .78], [0, .84]], 9, rgb(0x3f6e34), pb);
    w.addEdge(x - .05, z, x + .05, z, y + .9, r * .65);
  }

  const ymGate = Math.max(w.H(fm.x((GATE_A + GATE_B) / 2, .3), fm.z((GATE_A + GATE_B) / 2, .3)), w.T0(fm.x((GATE_A + GATE_B) / 2, -.3), fm.z((GATE_A + GATE_B) / 2, -.3)) + .11);
  return { fm, ymGate };
}

export function escolaVelha() {
  const B = w.B[CASA_ESCOLA_VELHA];
  if (!B) return;
  const f = B.F[1], L = f.L, ev = B.eave;
  const { M, T, Y1, Y2, PORTA, H_PORTA, TRIO_E, TRIO_D, WW, WH, WC_W, WC_H, SILL_RC, SILL_P1, SILL_C1 } = ESCOLA_CFG;

  // Cota do piso térreo: limpa acima do terreno em toda a pegada e dá 3 degraus certos (~50 cm) na entrada
  let maxT0 = 0;
  for (const p of B.P) maxT0 = Math.max(maxT0, w.T0(p[0], p[1]));
  const Y0 = Math.max(45.52, maxT0 + .22);
  const yBot = B.mn - 1.2;
  const yRodape = Y0 + .26; // ~0,76 m acima do jardim frontal

  // Regista o telhado para escalada/caminhada no topo
  w.addTeto(B.P, B.RY, B.eave, 0);

  // ---------- 1. FACHADA PRINCIPAL (F[1], virada para a Av. dos Combatentes da Grande Guerra)
  const vaosFrente = [];
  // Trios de janelas em arco do R/C e do 1.º Andar
  for (const u of [...TRIO_E, ...TRIO_D]) {
    vaosFrente.push({ a: u - WW / 2, b: u + WW / 2, y0: Y0 + SILL_RC, y1: Y0 + SILL_RC + WH, arco: true, cols: 4, rows: 3 });
    vaosFrente.push({ a: u - WW / 2, b: u + WW / 2, y0: Y0 + Y1 + SILL_P1, y1: Y0 + Y1 + SILL_P1 + WH, arco: true, cols: 4, rows: 3 });
  }
  // Janela central em arco do 1.º Andar
  vaosFrente.push({ a: M - WC_W / 2, b: M + WC_W / 2, y0: Y0 + Y1 + SILL_C1, y1: Y0 + Y1 + SILL_C1 + WC_H, arco: true, cols: 2, rows: 1 });
  // Vão da porta principal no R/C (aberto para as duas folhas animadas de escolavelha_dentro.js)
  vaosFrente.push({ a: PORTA[0], b: PORTA[1], y0: Y0, y1: Y0 + H_PORTA, arco: false, porta: true });

  // Parede exterior recortada com verdadeiros arcos (a face interior é pintada com luz cozida em escolavelha_dentro.js)
  paredeComArcos(f, yBot, ev, vaosFrente, CAL, null, T, { gy: Y0 });

  // Caixilhos brancos e vidros transparentes em todas as janelas da fachada
  for (const v of vaosFrente) {
    if (v.arco) janelaArco(f, v.a, v.b, v.y0, v.y1, v.cols, v.rows, true);
  }

  // Rodapé verde esmeralda contínuo na frente (interrompido apenas pela escada central)
  f.box(BT, -.01, PORTA[0] - .54, yBot, yRodape, 0, .022, VERDE, 'ftblr');
  f.box(BT, PORTA[1] + .54, L + .01, yBot, yRodape, 0, .022, VERDE, 'ftblr');

  // Faixas horizontais listadas VERDES no R/C (nos dois trios de janelas)
  const spansTrio = trio => [
    [trio[0] - WW / 2 - .42, trio[0] - WW / 2],
    [trio[0] + WW / 2, trio[1] - WW / 2],
    [trio[1] + WW / 2, trio[2] - WW / 2],
    [trio[2] + WW / 2, trio[2] + WW / 2 + .42]
  ];
  const yArrRC = Y0 + SILL_RC + WH - WW / 2;
  const yArrP1 = Y0 + Y1 + SILL_P1 + WH - WW / 2;
  faixasListadas(f, spansTrio(TRIO_E), Y0 + SILL_RC, yArrRC, 5, VERDE, .025, true);
  faixasListadas(f, spansTrio(TRIO_D), Y0 + SILL_RC, yArrRC, 5, VERDE, .025, true);

  // Faixas horizontais listadas COR DE TIJOLO no 1.º Andar (nos dois trios + janela central)
  faixasListadas(f, spansTrio(TRIO_E), Y0 + Y1 + SILL_P1, yArrP1, 5, TIJOLO, .025, true);
  faixasListadas(f, spansTrio(TRIO_D), Y0 + Y1 + SILL_P1, yArrP1, 5, TIJOLO, .025, true);
  const yArrC1 = Y0 + Y1 + SILL_C1 + WC_H - WC_W / 2;
  faixasListadas(f, [[M - WC_W / 2 - .50, M - WC_W / 2], [M + WC_W / 2, M + WC_W / 2 + .50]], Y0 + Y1 + SILL_C1, yArrC1, 5, TIJOLO, .025, true);

  // ---------- 2. PORTAL CENTRAL: escada de 3 degraus em tijoleira, muretes listados, pilastras verdes e gelosia com brasão
  const pA = PORTA[0] - .54, pB = PORTA[1] + .54; // 10,77 .. 13,45 (2,68 m de largura total do portal)
  // Pilastras listadas verde/branco dos dois lados da porta principal + lintel verde
  faixasListadas(f, [[pA, PORTA[0]], [PORTA[1], pB]], yRodape - .12, Y0 + H_PORTA, 6, VERDE, .03, false);
  f.box(DT, pA, pB, Y0 + H_PORTA - .02, Y0 + H_PORTA + .12, 0, .036, VERDE, 'ftblr');
  // Soleira de pedra da porta
  f.box(BT, PORTA[0] - .06, PORTA[1] + .06, Y0 - .18, Y0 + .004, -.24, .06, PEDRA, 'ft');

  // 3 degraus de tijoleira vermelha + muretes baixos listados verde/branco a ladear a escada
  const yJard = w.T0(f.x(M, 1.3), f.z(M, 1.3)) + .10;
  const hDeg = (Y0 - yJard) / 3;
  for (let i = 0; i < 3; i++) {
    const d0 = i * .36, d1 = (i + 1) * .36 + .04;
    const yt = Y0 - i * hDeg;
    f.box(BT, PORTA[0] - .14, PORTA[1] + .14, yJard - .35, yt, d0, d1, i % 2 ? BARRO : BARRO.map(v => v * .97), 'ft');
    f.box(DT, PORTA[0] - .14, PORTA[1] + .14, yt - hDeg, yt - .03, d1, d1 + .01, BARRO_E, 'f');
  }
  // Muretes laterais da escada (listados a verde e branco, exatamente como na Foto 4)
  for (const [mA, mB] of [[pA - .06, PORTA[0] - .14], [PORTA[1] + .14, pB + .06]]) {
    const yM = Y0 + .16;
    f.box(BT, mA, mB, yJard - .35, yM, 0, 1.15, CAL, 'ftblr');
    f.box(DT, mA - .01, mB + .01, yM - .02, yM + .045, 0, 1.18, VERDE, 'ftblr');
    f.box(DT, mA - .01, mB + .01, yJard + .04, yJard + .22, 0, 1.16, VERDE, 'fblr');
    w.addEdge(f.x((mA + mB) / 2, .05), f.z((mA + mB) / 2, .05), f.x((mA + mB) / 2, 1.15), f.z((mA + mB) / 2, 1.15), yM + .06, (mB - mA) / 2);
  }

  // Gelosia geométrica triangular em 2 fiadas sobre a porta + brasão central em relevo
  const gY0 = Y0 + H_PORTA + .14, gY1 = Y0 + H_PORTA + 1.04, gYm = (gY0 + gY1) / 2;
  // Moldura saliente à volta do painel da gelosia + fundo escuro recuado
  f.box(BT, pA - .06, pB + .06, gY1, gY1 + .11, 0, .12, CAL, 'ftblr');
  f.box(BT, pA - .04, pA + .04, gY0, gY1, 0, .06, CAL, 'ftlr');
  f.box(BT, pB - .04, pB + .04, gY0, gY1, 0, .06, CAL, 'ftlr');
  f.plain(DT, pA + .03, pB - .03, gY0, gY1, .012, FUNDO_G);
  // Travessa horizontal intermédia e duas fiadas de triângulos 3D brancos
  f.box(DT, pA + .03, pB - .03, gYm - .028, gYm + .028, .015, .072, CAL, 'ftb');
  faixaTriangulos(DT, f, pA + .04, pB - .04, gY0 + .01, gYm - .01, .016, .072, 6, .032, CAL);
  faixaTriangulos(DT, f, pA + .04, pB - .04, gYm + .01, gY1 - .01, .016, .072, 6, .032, CAL);
  // Brasão branco em relevo centrado na gelosia
  brasao(f, M, gYm - .02, .055);

  // Mastro inclinado da bandeira por baixo da janela central do 1.º andar + pequeno galhardete verde/branco
  {
    const baseM = [f.x(M, .06), Y0 + Y1 + .66, f.z(M, .06)];
    const pontaM = [f.x(M, 1.85), Y0 + Y1 + 2.38, f.z(M, 1.85)];
    beam(FT, baseM, pontaM, .022, rgb(0xd4d7d8));
    // Suporte metálico na parede
    f.box(FT, M - .06, M + .06, Y0 + Y1 + .58, Y0 + Y1 + .74, 0, .08, FERRO, 'ftblr');
    // Bandeira verde e branca (cores de Campo Maior) ligeiramente ondulada
    const gf = f.g(DT), nF = 4;
    const atM = t => [lerp(pontaM[0], baseM[0], t), lerp(pontaM[1], baseM[1], t), lerp(pontaM[2], baseM[2], t)];
    for (let i = 0; i < nF; i++) {
      const t0 = .02 + i * .12, t1 = t0 + .12;
      const q0 = atM(t0), q1 = atM(t1);
      const ond0 = Math.sin(i * 1.4) * .05, ond1 = Math.sin((i + 1) * 1.4) * .05;
      const col = i < 2 ? VERDE : CAL;
      const A0 = [q0[0] + f.dx * ond0, q0[1], q0[2] + f.dz * ond0];
      const A1 = [q1[0] + f.dx * ond1, q1[1], q1[2] + f.dz * ond1];
      const B0 = [A0[0] + f.dx * .04, A0[1] - .66, A0[2] + f.dz * .04];
      const B1 = [A1[0] + f.dx * .04, A1[1] - .66, A1[2] + f.dz * .04];
      gf.quad(A0, A1, B1, B0, col, pb, pb, pb, pb, [f.dx, .1, f.dz]);
      gf.quad(A1, A0, B0, B1, col.map(v => v * .9), pb, pb, pb, pb, [-f.dx, .1, -f.dz]);
    }
  }

  // Placa cerâmica azul-e-branca discreta junto à entrada ("n.º 44")
  f.box(DT, pB + .22, pB + .62, Y0 + 1.56, Y0 + 1.84, 0, .022, rgb(0x28548c), 'ftblr');
  f.box(DT, pB + .25, pB + .59, Y0 + 1.59, Y0 + 1.81, .022, .026, CAL, 'f');

  // Cornija denticulada branca + telhas salientes no beiral da fachada
  cornijaDenticulada(f, ev, true);

  // ---------- 3. OUTRAS FACES DO EDIFÍCIO (F[0], F[2], F[3], F[4], F[5]): cal branca, rodapé verde, cornija e janelas coerentes
  const topoEm = (face, u) => B.RY([face.x(u, 0), face.z(u, 0)]);
  const pintaLado = (face, janelas = []) => {
    const Lf = face.L, yL = topoEm(face, 0), yR = topoEm(face, Lf);
    let yMax = Math.max(yL, yR);
    const nSeg = Math.max(2, Math.ceil(Lf / .8));
    for (let i = 1; i < nSeg; i++) yMax = Math.max(yMax, topoEm(face, Lf * i / nSeg));
    const empena = yMax > ev + .18;
    if (empena) {
      // Parede de empena/recorte acompanhando exatamente as águas do telhado (mesmo em cumeeiras descentradas)
      for (let i = 0; i < nSeg; i++) {
        const uA = Lf * i / nSeg, uB = Lf * (i + 1) / nSeg;
        face.wall(uA, uB, yBot, yBot, topoEm(face, uA), topoEm(face, uB), 0, CAL, LISO, { gy: Y0 });
      }
    } else if (janelas.length) {
      paredeComArcos(face, yBot, ev, janelas, CAL, null, .18, { gy: Y0 });
    } else {
      face.wall(0, Lf, yBot, yBot, ev, ev, 0, CAL, LISO, { gy: Y0 });
    }
    // Rodapé verde contínuo (interrompido nas portas)
    let uR = -.01;
    for (const j of janelas.filter(j => j.porta).sort((p, q) => p.a - q.a)) { face.box(BT, uR, j.a, yBot, yRodape, 0, .022, VERDE, 'ftblr'); uR = j.b; }
    face.box(BT, uR, Lf + .01, yBot, yRodape, 0, .022, VERDE, 'ftblr');
    // Cornija (só nas paredes de beiral horizontal)
    if (!empena && Lf > 2.2) cornijaDenticulada(face, ev, false);
    // Janelas em arco nas fachadas laterais e traseira
    for (const j of janelas) {
      if (!j.porta) janelaArco(face, j.a, j.b, j.y0, j.y1, j.cols || 4, j.rows || 3, false);
    }
  };

  // F[0] (poente, empena com 2 janelas por piso), F[2..3] (recorte nascente), F[4] (nascente), F[5] (traseira com 5 janelas por piso)
  {
    // F[0] poente: empena limpa com janelas em arco decorativas na parede
    const f0 = B.F[0];
    pintaLado(f0, []);
    for (const u of [3.8, 9.2]) {
      for (const [yBase, corF] of [[Y0 + SILL_RC, VERDE], [Y0 + Y1 + SILL_P1, TIJOLO]]) {
        const a = u - .68, b = u + .68, y1 = yBase + 1.62;
        janelaArco(f0, a, b, yBase, y1, 2, 1, false, .038);
        faixasListadas(f0, [[a - .30, a], [b, b + .30]], yBase, y1 - .68, 5, corF, .022, true);
      }
    }
    // F[2] e F[3] (pequenos segmentos do canto nascente)
    pintaLado(B.F[2], []);
    pintaLado(B.F[3], []);
    // F[4] nascente
    const f4 = B.F[4];
    pintaLado(f4, []);
    for (const u of [2.8, 6.2]) {
      for (const [yBase, corF] of [[Y0 + SILL_RC, VERDE], [Y0 + Y1 + SILL_P1, TIJOLO]]) {
        const a = u - .65, b = u + .65, y1 = yBase + 1.62;
        janelaArco(f4, a, b, yBase, y1, 2, 1, false, .038);
        faixasListadas(f4, [[a - .28, a], [b, b + .28]], yBase, y1 - .65, 5, corF, .022, true);
      }
    }
    // F[5] traseira (L = 26,62 m): 5 vãos em arco equilibrados em cada piso com listras verdes/tijolo
    const f5 = B.F[5], j5 = [];
    for (const u of [4.2, 8.6, 13.3, 18.0, 22.4]) {
      j5.push({ a: u - .74, b: u + .74, y0: Y0 + SILL_RC, y1: Y0 + SILL_RC + 1.72, arco: true, cols: 4, rows: 3 });
      j5.push({ a: u - .74, b: u + .74, y0: Y0 + Y1 + SILL_P1, y1: Y0 + Y1 + SILL_P1 + 1.72, arco: true, cols: 4, rows: 3 });
    }
    // Porta de serviço para o quintal (ao fundo do átrio)
    const pt = portaTras(B);
    j5.push({ a: pt.a, b: pt.c, y0: Y0, y1: Y0 + pt.h, arco: false, porta: true });
    pintaLado(f5, j5);
    for (const u of [4.2, 8.6, 13.3, 18.0, 22.4]) {
      faixasListadas(f5, [[u - 1.06, u - .74], [u + .74, u + 1.06]], Y0 + SILL_RC, Y0 + SILL_RC + .98, 5, VERDE, .022, true);
      faixasListadas(f5, [[u - 1.06, u - .74], [u + .74, u + 1.06]], Y0 + Y1 + SILL_P1, Y0 + Y1 + SILL_P1 + .98, 5, TIJOLO, .022, true);
    }
  }

  // ---------- 4. PINÁCULO / CATA-VENTO E CHAMINÉ METÁLICA NO TELHADO (visíveis nas Fotos 1 e 4)
  {
    // Dois pináculos cerâmicos brancos com catavento na cumeeira (um sobre cada ala)
    for (const uP of [5.8, 17.8]) {
      const px = f.x(uP, -6.52), pz = f.z(uP, -6.52), py = B.RY([px, pz]);
      const gP = DT.at(px, pz);
      gP.lathe(px, py - .1, pz, [[.22, 0], [.20, .18], [.10, .32], [.16, .48], [.14, .62], [.05, .82], [.02, 1.05]], 10, CAL, pb);
      pole(px, py + 1.0, pz, .95, .016, FERRO, DT, 6);
      beam(DT, [px - .36, py + 1.52, pz - .12], [px + .36, py + 1.52, pz + .12], .014, FERRO);
      beam(DT, [px + .12, py + 1.52, pz - .36], [px - .12, py + 1.52, pz + .36], .014, FERRO);
      beam(DT, [px - .26, py + 1.82, pz - .08], [px + .28, py + 1.82, pz + .08], .018, FERRO);
    }
    // Pequeno tubo de chaminé metálico escuro junto ao cata-vento nascente (Foto 4)
    const cx = f.x(19.3, -5.6), cz = f.z(19.3, -5.6), cy = B.RY([cx, cz]);
    pole(cx, cy - .15, cz, 1.05, .095, FERRO, DT, 8);
    DT.at(cx, cz).lathe(cx, cy + .90, cz, [[.15, 0], [.14, .06], [.03, .14], [0, .15]], 8, FERRO, pb);
  }

  // ---------- 5. MURO FRONTAL DE TRIÂNGULOS, PILARES CURVOS E JARDIM
  const { fm, ymGate } = muroJardim(B, f, Y0);

  // Luz exterior suave à noite sobre o portal de entrada e caminho
  (w.luzCafe ||= []).push([f.x(M, 1.8), yJard, f.z(M, 1.8), 5.2, yJard - .1]);

  // Guarda os dados para escolavelha_dentro.js e para o marco no mapa
  w.escolaVelha = {
    B, f, fm, Y0, Y1, Y2, ymGate, yJard,
    fora: { x: fm.x((ESCOLA_CFG.GATE_A + ESCOLA_CFG.GATE_B) / 2, 2.2), z: fm.z((ESCOLA_CFG.GATE_A + ESCOLA_CFG.GATE_B) / 2, 2.2) }
  };
}
