// Interior do edifício da antiga escola primária (Av. dos Combatentes da Grande Guerra, n.º 44, edifício 2777),
// hoje sede do Núcleo Sportinguista de Campo Maior. Cada piso tem só duas salas, uma de cada lado do átrio central:
//   - R/C: à esquerda o bar do núcleo do Sporting Clube de Portugal (balcão com imperial e máquina de café, televisão com
//          o jogo, matraquilhos, mesas, camisolas, cachecóis, faixa e o emblema do leão); à direita a sala de arrumos
//          (estantes metálicas, caixas, grades e barris de cerveja, carteiras velhas empilhadas, cadeiras de plástico).
//          Escada de pedra do lado esquerdo do átrio, virada para a porta da rua, e porta de serviço ao fundo do átrio
//          para o quintal das traseiras.
//   - 1.º Andar: patamar com as duas salas fechadas à chave.
// Medidas locais de F[1]: x ao longo da fachada (esquerda -> direita de quem olha da rua), z para fora (negativo dentro), y acima de Y0.
import { THREE, Geo, rgb, lerp, clamp, hash, pick, TAU } from './util.js';
import { Sala } from './sala.js';
import { Fac } from './houses.js';
import { Person, LOOK } from './actors.js';
import { PortaDupla } from './portas.js';
import { CASA_ESCOLA_VELHA, ESCOLA_CFG, portaTras } from './escolavelha.js';

const {
  X0, X1, Z0, ZF, XL, XR, M, H_RC, Y1, H_P1, Y2,
  PORTA, H_PORTA, TRIO_E, TRIO_D, WW, WH, WC_W, WC_H, SILL_RC, SILL_P1, SILL_C1, GATE_A, GATE_B
} = ESCOLA_CFG;

// Escada de pedra encostada à parede esquerda do átrio: o primeiro degrau está virado para a porta da rua (z = SZB)
// e sobe para o fundo do edifício até ao patamar do 1.º andar (z = SZT). 20 degraus de 18 cm por 31,5 cm.
const SX0 = 9.40, SX1 = 10.80, SZB = -2.30, SZT = -8.60, N_DEG = 20;
// Corredor curto da porta de serviço das traseiras (entre a parede interior do fundo e a parede exterior F[5])
const RA = M - .55, RB = M + .55, ZR = -12.40, H_TR = 2.22;
// Vãos das portas interiores (em z): bar, arrumos e as duas salas fechadas do 1.º andar
const BAR_P = [-.50, -1.95], ARR_P = [-.55, -1.85], SUP_P = [-9.35, -10.45];
// Balcão do bar: x0, x1, frente, trás
const BAL = [X0, 7.20, -8.30, -8.95];
const MATRA = [7.9, -4.5];

const W1 = [1, 1, 1];
const CAL = rgb(0xf1eee7);          // reboco interior pintado
const TETO_C = rgb(0xf4f2ec);       // teto estucado
const VERDE = rgb(0x0b7a4a);        // verde Sporting
const VERDE_E = rgb(0x075436);      // verde escuro
const BRANCO = rgb(0xf5f5f1);
const MAD = rgb(0x6e4b30);          // madeira de carvalho envernizada
const MADE = rgb(0x3f2b1d);         // madeira escura
const PINHO = rgb(0xb08457);        // soalho do 1.º andar
const FERRO = rgb(0x2a2d30);
const INOX = rgb(0xb7bdc1);
const LATAO = rgb(0xc29a48);
const PRETO = rgb(0x18191b);
const PEDRA = rgb(0xe6e2da);        // mármore claro dos degraus
const PEDRA_E = rgb(0xcfc9bd);
const GRANITO = rgb(0x3d3b39);      // tampo do balcão
const LAMB = rgb(0xd6d0c2);         // lambrim de azulejo creme do átrio
const BETAO = rgb(0x9d9b95);        // chão de cimento dos arrumos
const CARTAO = rgb(0xab8352);
const CINZA_M = rgb(0x8f969c);      // estantes metálicas
const VERM = rgb(0xb3262a);
const VERDE_P = rgb(0x289652);      // porta principal verde (igual às fotos)
const VERDE_PE = rgb(0x1d703d);
const VPORTAO = rgb(0x1f5f3f);
const MOS_A = rgb(0xe2d9c6), MOS_B = rgb(0x8f6a54);   // mosaico hidráulico do átrio
const PISO_BAR = rgb(0xc9bda6);     // mosaico cerâmico bege do bar
const LENCOL = rgb(0xdcd9d0);       // lençóis a tapar móveis nas salas fechadas

// Luzes interiores: [piso (0 R/C, 1 1.º Andar), x, y, z, cor, força]
const LUZES = [
  [0, 12.6, 3.25, -2.4, [1, .96, .88], 1.45],
  [0, 12.6, 3.25, -6.6, [1, .96, .88], 1.35],
  [0, 12.1, 3.25, -10.6, [1, .96, .88], 1.25],
  [0, 2.6, 3.2, -2.6, [1, .95, .84], 1.6],
  [0, 6.4, 3.2, -2.6, [1, .95, .84], 1.6],
  [0, 2.6, 3.2, -6.0, [1, .95, .84], 1.55],
  [0, 6.4, 3.2, -6.0, [1, .95, .84], 1.55],
  [0, 3.8, 2.7, -9.6, [1, .9, .74], 1.7],
  [0, 17.6, 2.95, -3.2, [1, .92, .78], .95],
  [0, 21.0, 2.95, -6.8, [1, .92, .78], .9],
  [0, 17.8, 2.95, -9.8, [1, .92, .78], .85],
  [1, 12.8, Y1 + 3.0, -3.2, [1, .96, .88], 1.4],
  [1, 12.4, Y1 + 3.0, -9.9, [1, .96, .88], 1.4]
];

const CARTA = [
  { n: 'Bica', p: 1, d: 'Café Delta, curto e forte', s: 12, f: 0 },
  { n: 'Imperial', p: 1, d: 'Bem tirada, com colarinho', s: 30, f: 2 },
  { n: 'Caneca', p: 2, d: 'Para ver o jogo todo', s: 45, f: 3 },
  { n: 'Sumol de laranja', p: 1, d: 'Fresquinho', s: 38, f: 2 },
  { n: 'Tosta mista', p: 3, d: 'Em pão de forma', s: 0, f: 36 },
  { n: 'Bifana no pão', p: 3, d: 'Com mostarda', s: 0, f: 50 },
  { n: 'Prego no pão', p: 4, d: 'O petisco dos dias de jogo', s: 0, f: 58 }
];

export class AntigaEscola extends Sala {
  monta(G) {
    this.G = G;
    this.nivel = 0;
    this.trava = 99;
    const w = this.w = G.w, E0 = w.escolaVelha;
    const F = this.F = E0.f;
    this.fm = E0.fm;
    this.ymGate = E0.ymGate;
    this.FL = E0.Y0;
    this.R0 = Math.atan2(F.nx, F.nz);
    this.RM = Math.atan2(this.fm.nx, this.fm.nz);
    this.tr = portaTras(w.B[CASA_ESCOLA_VELHA]);
    this.T5 = this.tr.t;

    this.luzTipo = 2;
    this.luzBox = [X0, X1, ZR - .1, -.12];
    this.luzY = [-.2, Y2 + .1];
    this.luzCor = [.88, .86, .80];

    [this.cx, this.cz] = this.mundo(M, -5.8);
    this.g = new THREE.Group();
    this.g.position.set(F.p[0], this.FL, F.p[1]);
    this.g.rotation.y = this.R0;
    w.group.add(this.g);

    this.gMuro = new THREE.Group();
    this.gMuro.position.set(this.fm.p[0], this.ymGate, this.fm.p[1]);
    this.gMuro.rotation.y = this.RM;
    w.group.add(this.gMuro);

    this.gTras = new THREE.Group();
    this.gTras.position.set(this.T5.p[0], this.FL, this.T5.p[1]);
    this.gTras.rotation.y = Math.atan2(this.T5.nx, this.T5.nz);
    w.group.add(this.gTras);

    this.medeTras();
    this.constroi();
    this.paredes();
    this.chao();
    this.gente();
    this.g.updateMatrixWorld(true);
    this.gMuro.updateMatrixWorld(true);
    this.gTras.updateMatrixWorld(true);
    this.inv = this.g.matrixWorld.clone().invert();
  }

  // Desnível entre o chão interior e o quintal das traseiras: patamar + degraus de cimento
  medeTras() {
    const { w, T5, FL } = this, { uc } = this.tr;
    const yT = w.T0(T5.x(uc, 2.6), T5.z(uc, 2.6)) + .1;
    const h = FL - yT;
    this.dPat = .85;
    this.nDeg = h > .14 ? Math.max(1, Math.round(h / .17) - 1) : 0;
    this.hDeg = h > 0 ? h / (this.nDeg + 1) : 0;
    this.hTras = Math.max(0, h);
    this.dEnd = this.dPat + this.nDeg * .3;
  }

  localMuro(p) {
    const fm = this.fm, a = p.x - fm.p[0], b = p.z - fm.p[1];
    return [a * fm.dx + b * fm.dz, a * fm.nx + b * fm.nz];
  }

  localTras(p) {
    const t = this.T5, a = p.x - t.p[0], b = p.z - t.p[1];
    return [a * t.dx + b * t.dz, a * t.nx + b * t.nz];
  }

  dentroDe(x, z) {
    if (x > RA - .04 && x < RB + .04 && z <= ZF + .02 && z > ZR - .12) return true;
    return z < -.02 && z > ZF - .08 && x > X0 - .08 && x < X1 + .08;
  }

  naEscada(x, z) {
    return x >= SX0 - .04 && x <= SX1 + .04 && z >= SZT - .05 && z <= SZB + .05;
  }

  // 0 fora, 1 rés do chão, 2 primeiro andar
  zona(p) {
    if (Math.abs(p.x - this.cx) > 18 || Math.abs(p.z - this.cz) > 18) return 0;
    if (p.y < this.FL - .8 || p.y > this.FL + Y2 - .15) return 0;
    const [x, z] = this.local(p);
    if (!this.dentroDe(x, z)) return 0;
    return p.y >= this.FL + Y1 - .85 ? 2 : 1;
  }

  teto() {
    const [x, z] = this.local(this.G.P);
    if (this.nivel === 2 || (x > XL - .1 && x < SX1 + .35 && z > SZT - .45 && z < SZB + .45)) return this.FL + Y2;
    return this.FL + H_RC;
  }

  // Chão dos dois pisos, rampa da escada, degraus da entrada e degraus das traseiras
  chao() {
    const { w, FL, T5 } = this, H = w.H, { a: ta, c: tc } = this.tr;
    w.H = (X, Z, y) => {
      const a = X - this.cx, b = Z - this.cz;
      if (a * a + b * b > 420 || (y !== undefined && y < 1e8 && y > FL + Y2 + .4)) return H(X, Z, y);
      const [x, z] = this.local({ x: X, z: Z });
      // Degraus de tijoleira da entrada principal
      if (z >= -.04 && z < 1.24 && x > PORTA[0] - .16 && x < PORTA[1] + .16) {
        const t = clamp((z - .08) / 1.08, 0, 1);
        return Math.max(H(X, Z, y), lerp(FL, H(X, Z, y), t));
      }
      // Porta de serviço das traseiras: soleira, patamar e degraus para o quintal
      const u = (X - T5.p[0]) * T5.dx + (Z - T5.p[1]) * T5.dz, d = (X - T5.p[0]) * T5.nx + (Z - T5.p[1]) * T5.nz;
      if (u > ta - .3 && u < tc + .3 && d > -.25 && d < this.dEnd + .05) {
        if (d < 0 && (u < ta - .02 || u > tc + .02)) return H(X, Z, y);
        const t = clamp((d - this.dPat) / Math.max(.01, this.dEnd - this.dPat + .3), 0, 1);
        return Math.max(H(X, Z, y), lerp(FL, H(X, Z, y), t));
      }
      if (!this.dentroDe(x, z)) return H(X, Z, y);
      if (this.naEscada(x, z)) {
        const t = clamp((SZB - z) / (SZB - SZT), 0, 1);
        return FL + t * Y1;
      }
      if (y !== undefined && y < 1e8 && y > FL + Y1 - 1.05) return FL + Y1;
      return FL;
    };
  }

  // Colisões: paredes exteriores, divisórias por piso, escada e móveis
  paredes() {
    const { w, FL, F, T5 } = this;
    const A = (x0, z0, x1, z1, topo = Y2 + 1, base = -5, th = .06) => {
      const e = w.addEdge(...this.mundo(x0, z0), ...this.mundo(x1, z1), FL + topo, th);
      if (e) e.bot = FL + base;
      return e || {};
    };
    const B = w.B[CASA_ESCOLA_VELHA];

    // Paredes exteriores (F[5] com o vão da porta das traseiras)
    for (const i of [0, 2, 3, 4]) {
      const fi = B.F[i];
      w.addEdge(...fi.p, ...fi.q, B.eave + 1.2, .12);
    }
    {
      const { a, c } = this.tr, P = u => [T5.x(u, 0), T5.z(u, 0)];
      w.addEdge(...T5.p, ...P(a - .1), B.eave + 1.2, .1);
      w.addEdge(...P(c + .1), ...T5.q, B.eave + 1.2, .1);
      const e = w.addEdge(...P(a - .1), ...P(c + .1), B.eave + 1.2, .1);
      if (e) e.bot = FL + H_TR;
      const e2 = w.addEdge(...P(a), ...P(c), FL + H_TR, .05);
      if (e2) { e2.bot = FL - 1; e2.largo = .325; }
    }
    // Fachada frontal (F[1]) aberta só no vão da porta principal
    A(0, -.12, PORTA[0] - .06, -.12, 8.6, -5, .12);
    A(PORTA[1] + .06, -.12, F.L, -.12, 8.6, -5, .12);
    A(PORTA[0] - .06, -.12, PORTA[1] + .06, -.12, 8.6, H_PORTA, .12);
    A(PORTA[0], -.06, PORTA[1], -.06, H_PORTA, -1, .05).largo = .325;

    // Casca interior
    A(X0, Z0, X0, ZF, Y2 + 1, -1, .06);
    A(X1, Z0, X1, ZF, Y2 + 1, -1, .06);
    A(X0, ZF, RA, ZF, Y2 + 1, -1, .06);
    A(RB, ZF, X1, ZF, Y2 + 1, -1, .06);
    A(RA, ZF, RB, ZF, Y2 + 1, H_TR, .06);
    // Corredor da porta de serviço
    A(RA, ZF, RA, ZR, H_TR + .3, -1, .05);
    A(RB, ZF, RB, ZR, H_TR + .3, -1, .05);

    // R/C: parede do bar (porta à frente) e parede dos arrumos (porta à frente)
    const RC = (x0, z0, x1, z1, th = .06) => A(x0, z0, x1, z1, Y1 - .15, -1, th);
    RC(XL, Z0, XL, BAR_P[0]);
    RC(XL, BAR_P[1], XL, ZF);
    RC(XR, Z0, XR, ARR_P[0]);
    RC(XR, ARR_P[1], XR, ZF);
    // 1.º Andar: as duas salas estão fechadas à chave (paredes inteiras)
    const P1 = (x0, z0, x1, z1, th = .06) => A(x0, z0, x1, z1, Y2 + .5, Y1 - .35, th);
    P1(XL, Z0, XL, ZF);
    P1(XR, Z0, XR, ZF);

    // Escada: corrimão do lado do átrio, varanda à volta do vão no 1.º andar e costas da escada no R/C
    A(SX1, SZB, SX1, SZT, Y1 + 1.05, -1, .05);
    A(XL, SZB, SX1, SZB, Y1 + 1.05, Y1 - .35, .05);
    A(XL, SZT, SX1, SZT, Y1 - .2, -1, .05);

    for (const [x0, z0, x1, z1, top, bot, r] of this.moveis) A(x0, z0, x1, z1, top, bot, r);
  }

  // ---------- Textura única (2048×1536): emblema, televisão, faixa, cachecóis, camisolas, fotografias, ementa e placas
  papeis() {
    const c = document.createElement('canvas'), LA = 2048, AA = 1536;
    c.width = LA; c.height = AA;
    const g = c.getContext('2d'), R = {};
    const FO = '"Barlow Condensed","Arial Narrow",Arial,sans-serif';
    const SER = 'Georgia,"Times New Roman",serif';
    const VS = '#0b7a4a', VSE = '#06502f', BR = '#f6f6f2', OURO = '#d9b65c';
    const reg = (k, x, y, l, a, fn) => {
      R[k] = [x, y, l, a];
      g.save();
      g.beginPath(); g.rect(x, y, l, a); g.clip();
      g.translate(x, y);
      fn(l, a);
      g.restore();
    };
    const txt = (t, x, y, font, cor, al = 'left') => { g.font = font; g.fillStyle = cor; g.textAlign = al; g.fillText(t, x, y); };
    const escudo = (x, y, l, a) => {
      g.beginPath();
      g.moveTo(x, y); g.lineTo(x + l, y); g.lineTo(x + l, y + a * .56);
      g.quadraticCurveTo(x + l, y + a * .88, x + l / 2, y + a);
      g.quadraticCurveTo(x, y + a * .88, x, y + a * .56);
      g.closePath();
    };
    // Leão rampante estilizado
    const leao = (cx, cy, s, cor) => {
      g.save(); g.translate(cx, cy); g.scale(s, s); g.fillStyle = cor; g.strokeStyle = cor;
      const P = [[-10, -62], [8, -70], [24, -60], [22, -44], [34, -40], [30, -28], [14, -30], [18, -14], [38, -6], [46, -20], [54, -14], [44, 4], [24, 8], [22, 26], [34, 44], [50, 40], [48, 56], [30, 60], [10, 40], [-4, 44], [-2, 62], [-20, 66], [-18, 46], [-26, 30], [-34, 10], [-30, -10], [-44, -22], [-40, -34], [-24, -30], [-22, -46]];
      g.beginPath();
      P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
      g.closePath(); g.fill();
      g.lineWidth = 7; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-28, 32); g.quadraticCurveTo(-64, 24, -54, -12); g.quadraticCurveTo(-50, -24, -60, -30); g.stroke();
      g.restore();
    };
    const emblema = (cx, cy, s) => {
      escudo(cx - 80 * s, cy - 100 * s, 160 * s, 200 * s); g.fillStyle = OURO; g.fill();
      escudo(cx - 72 * s, cy - 92 * s, 144 * s, 184 * s); g.fillStyle = VS; g.fill();
      g.save(); escudo(cx - 72 * s, cy - 92 * s, 144 * s, 184 * s); g.clip();
      g.fillStyle = BR;
      for (let i = 0; i < 3; i++) g.fillRect(cx - 80 * s, cy + (34 + i * 24) * s, 160 * s, 11 * s);
      g.restore();
      leao(cx, cy - 24 * s, .6 * s, OURO);
    };
    const moldura = (l, a, cor = '#3f2b1d', fundo = '#ece8de', m = 14) => {
      g.fillStyle = cor; g.fillRect(0, 0, l, a);
      g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, 0, l, 4); g.fillRect(0, 0, 4, a);
      g.fillStyle = fundo; g.fillRect(m, m, l - 2 * m, a - 2 * m);
    };
    const ruido = (l, a, n, alfa, seed = 1) => {
      for (let i = 0; i < n; i++) {
        g.fillStyle = `rgba(0,0,0,${alfa * hash(i, seed)})`;
        g.fillRect(hash(i, seed + 1) * l, hash(i, seed + 2) * a, 2 + hash(i, seed + 3) * 6, 2 + hash(i, seed + 4) * 6);
      }
    };

    // 1. Emblema do leão numa placa de madeira (por cima do balcão)
    reg('crest', 0, 0, 400, 480, (l, a) => {
      g.fillStyle = '#3f2b1d'; g.fillRect(0, 0, l, a);
      g.strokeStyle = '#5a3f2a'; g.lineWidth = 10; g.strokeRect(12, 12, l - 24, a - 24);
      g.fillStyle = 'rgba(0,0,0,.3)'; escudo(l / 2 - 150, 60, 310, 380); g.fill();
      emblema(l / 2, 235, 1.85);
      txt('NÚCLEO SPORTINGUISTA', l / 2, a - 26, `700 26px ${FO}`, OURO, 'center');
    });

    // 2. Ecrã da televisão: jogo do Sporting em direto
    reg('tv', 410, 0, 640, 360, (l, a) => {
      for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#3c8a37' : '#469640'; g.fillRect(i * l / 12, 0, l / 12 + 1, a); }
      const gr = g.createLinearGradient(0, 0, 0, a); gr.addColorStop(0, 'rgba(0,0,0,.25)'); gr.addColorStop(.4, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, l, a);
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(80, 60); g.lineTo(l - 80, 60); g.lineTo(l + 40, a + 10); g.lineTo(-40, a + 10); g.closePath(); g.stroke();
      g.beginPath(); g.moveTo(l / 2, 60); g.lineTo(l / 2, a + 10); g.stroke();
      g.beginPath(); g.ellipse(l / 2, 210, 90, 40, 0, 0, TAU); g.stroke();
      // Jogadores: listas verdes e brancas contra camisolas vermelhas
      const jog = [[150, 150, 1], [220, 250, 1], [300, 190, 1], [380, 120, 1], [420, 280, 1], [520, 170, 1], [250, 110, 0], [340, 240, 0], [460, 210, 0], [560, 260, 0], [190, 300, 0]];
      for (const [x, y, s] of jog) {
        const e = .7 + y / a * .6;
        g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x + 4, y + 26 * e, 9 * e, 3 * e, 0, 0, TAU); g.fill();
        if (s) { for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? BR : VS; g.fillRect(x - 7 * e, y + k * 4 * e, 14 * e, 4 * e); } }
        else { g.fillStyle = '#c42a2a'; g.fillRect(x - 7 * e, y, 14 * e, 16 * e); }
        g.fillStyle = '#1a1a1a'; g.fillRect(x - 6 * e, y + 16 * e, 12 * e, 10 * e);
        g.fillStyle = '#d9a27c'; g.beginPath(); g.arc(x, y - 5 * e, 5 * e, 0, TAU); g.fill();
      }
      g.fillStyle = '#fff'; g.beginPath(); g.arc(398, 150, 5, 0, TAU); g.fill();
      // Marcador e logótipo do canal
      g.fillStyle = 'rgba(10,14,20,.88)'; g.fillRect(18, 16, 300, 34);
      g.fillStyle = VS; g.fillRect(18, 16, 64, 34); g.fillStyle = '#b8262a'; g.fillRect(170, 16, 64, 34);
      txt('SCP', 50, 42, `700 24px ${FO}`, '#fff', 'center');
      txt('2 - 1', 126, 42, `700 24px ${FO}`, '#fff', 'center');
      txt('SCB', 202, 42, `700 24px ${FO}`, '#fff', 'center');
      txt("67:12", 276, 42, `600 22px ${FO}`, '#e8e8e8', 'center');
      txt('DESPORTO 1', l - 24, 42, `700 22px ${FO}`, 'rgba(255,255,255,.85)', 'right');
      txt('EM DIRETO', l - 24, 64, `600 16px ${FO}`, '#ff5a50', 'right');
    });

    // 3. Faixa grande do núcleo
    reg('faixa', 1060, 0, 980, 200, (l, a) => {
      g.fillStyle = VS; g.fillRect(0, 0, l, a);
      g.fillStyle = BR; g.fillRect(0, 12, l, 10); g.fillRect(0, a - 22, l, 10);
      emblema(80, 102, .62); emblema(l - 80, 102, .62);
      txt('NÚCLEO SPORTINGUISTA', l / 2, 92, `700 60px ${FO}`, BR, 'center');
      txt('DE CAMPO MAIOR', l / 2, 152, `700 46px ${FO}`, OURO, 'center');
      ruido(l, a, 140, .08, 3);
    });

    // 4. Lema do clube
    reg('lema', 1060, 210, 980, 110, (l, a) => {
      g.fillStyle = BR; g.fillRect(0, 0, l, a);
      g.fillStyle = VS; g.fillRect(0, 0, l, 10); g.fillRect(0, a - 10, l, 10);
      txt('ESFORÇO · DEDICAÇÃO · DEVOÇÃO · GLÓRIA', l / 2, 72, `700 50px ${FO}`, VSE, 'center');
    });

    // 5. Cachecol (repete-se ao longo das paredes)
    reg('cachecol', 1060, 330, 980, 90, (l, a) => {
      for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? BR : VS; g.fillRect(i * l / 14, 0, l / 14 + 1, a); }
      g.fillStyle = VS; g.fillRect(140, 10, l - 280, a - 20);
      txt('SPORTING CLUBE DE PORTUGAL', l / 2, 62, `700 44px ${FO}`, BR, 'center');
      ruido(l, a, 200, .1, 5);
    });

    // 6. Camisolas emolduradas (costas, com nome e número)
    const camisola = (l, a, nome, num) => {
      moldura(l, a, '#2f2116', '#e6e1d4', 16);
      const cx = l / 2;
      g.save();
      g.beginPath();
      g.moveTo(cx - 58, 62); g.lineTo(cx - 118, 92); g.lineTo(cx - 150, 158); g.lineTo(cx - 106, 184); g.lineTo(cx - 90, 150);
      g.lineTo(cx - 90, a - 52); g.lineTo(cx + 90, a - 52); g.lineTo(cx + 90, 150); g.lineTo(cx + 106, 184); g.lineTo(cx + 150, 158);
      g.lineTo(cx + 118, 92); g.lineTo(cx + 58, 62); g.quadraticCurveTo(cx, 80, cx - 58, 62); g.closePath();
      g.fillStyle = BR; g.fill(); g.clip();
      g.fillStyle = VS;
      for (let y = 70; y < a; y += 52) g.fillRect(0, y, l, 26);
      g.restore();
      g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.25)';
      txt(nome, cx, 150, `700 30px ${FO}`, '#111', 'center');
      g.font = `700 130px ${FO}`; g.textAlign = 'center'; g.lineWidth = 8; g.strokeStyle = VSE; g.strokeText(num, cx, 300); g.fillStyle = BR; g.fillText(num, cx, 300);
      g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.moveTo(16, 16); g.lineTo(l * .55, 16); g.lineTo(16, a * .6); g.fill();
    };
    reg('camisola', 0, 490, 360, 420, (l, a) => camisola(l, a, 'CAMPO MAIOR', '10'));
    reg('camisola2', 370, 490, 360, 420, (l, a) => camisola(l, a, 'NÚCLEO', '1906'));

    // 7. Fotografia do Estádio José Alvalade
    reg('alvalade', 740, 430, 600, 340, (l, a) => {
      moldura(l, a, '#1e1e1e', '#ffffff', 12);
      const gr = g.createLinearGradient(0, 12, 0, 150); gr.addColorStop(0, '#6aa2d8'); gr.addColorStop(1, '#cfe2ef');
      g.fillStyle = gr; g.fillRect(12, 12, l - 24, a - 24);
      // Bancadas com as cadeiras coloridas
      const cores = ['#2e8b57', '#f2c230', '#f4f4f0', '#3aa0d8', '#e0603a', '#1f6f45'];
      for (let r = 0; r < 9; r++) for (let i = 0; i < 46; i++) {
        g.fillStyle = cores[(hash(i, r) * cores.length) | 0];
        g.fillRect(14 + i * 12.6, 60 + r * 13, 12, 12);
      }
      g.fillStyle = '#c9ccd0'; g.fillRect(12, 50, l - 24, 10);
      g.fillStyle = '#4a9a43'; g.beginPath(); g.moveTo(12, a - 12); g.lineTo(80, 182); g.lineTo(l - 80, 182); g.lineTo(l - 12, a - 12); g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(l / 2, 182); g.lineTo(l / 2, a - 12); g.stroke();
      g.fillStyle = 'rgba(0,0,0,.72)'; g.fillRect(12, a - 50, l - 24, 38);
      txt('ESTÁDIO JOSÉ ALVALADE · LISBOA', l / 2, a - 22, `700 26px ${FO}`, '#fff', 'center');
    });

    // 8. Fotografia da equipa do núcleo (torneio de futebol de salão)
    reg('equipa', 1350, 430, 600, 340, (l, a) => {
      moldura(l, a, '#2f2116', '#efe8d8', 14);
      g.fillStyle = '#7d8f6a'; g.fillRect(14, 14, l - 28, a - 90);
      g.fillStyle = '#c8bfae'; g.fillRect(14, 120, l - 28, 130);
      const figura = (x, y, e, sentado) => {
        for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? '#f2f2ec' : '#1c7a4c'; g.fillRect(x - 15 * e, y + k * 9 * e, 30 * e, 9 * e); }
        g.fillStyle = '#f2f2ec'; g.fillRect(x - 14 * e, y + 36 * e, 28 * e, sentado ? 12 * e : 18 * e);
        g.fillStyle = '#c99a78'; g.beginPath(); g.arc(x, y - 10 * e, 10 * e, 0, TAU); g.fill();
        g.fillStyle = '#3a2a1e'; g.beginPath(); g.arc(x, y - 14 * e, 10 * e, Math.PI, 0); g.fill();
      };
      for (let i = 0; i < 6; i++) figura(110 + i * 76, 112, 1.25, false);
      for (let i = 0; i < 5; i++) figura(148 + i * 76, 178, 1.3, true);
      g.fillStyle = '#e9e9e9'; g.beginPath(); g.arc(l / 2, 246, 14, 0, TAU); g.fill();
      g.fillStyle = 'rgba(112,82,40,.16)'; g.fillRect(14, 14, l - 28, a - 28);
      txt('Núcleo Sportinguista de Campo Maior · Torneio de Futsal', l / 2, a - 44, `italic 22px ${SER}`, '#3a2c1e', 'center');
      txt('Época 1998/99', l / 2, a - 20, `600 20px ${FO}`, '#5a4630', 'center');
    });

    // 9. Ementa em ardósia
    reg('ementa', 0, 920, 460, 560, (l, a) => {
      g.fillStyle = '#6b4a30'; g.fillRect(0, 0, l, a);
      g.fillStyle = '#23292a'; g.fillRect(16, 16, l - 32, a - 32);
      for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,255,${.02 + hash(i, 6) * .03})`; g.fillRect(hash(i, 7) * l, hash(i, 8) * a, 30 + hash(i, 9) * 80, 6 + hash(i, 10) * 14); }
      txt('EMENTA', l / 2, 72, `700 52px ${FO}`, '#f3f0e4', 'center');
      g.strokeStyle = 'rgba(243,240,228,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(60, 90); g.lineTo(l - 60, 90); g.stroke();
      const it = [['Bica', '0,70 €'], ['Imperial', '1,00 €'], ['Caneca', '2,00 €'], ['Sumol / Coca-Cola', '1,20 €'], ['Água', '0,80 €'], ['Tosta mista', '2,50 €'], ['Bifana no pão', '3,00 €'], ['Prego no pão', '3,50 €'], ['Caracóis (época)', '3,50 €']];
      it.forEach(([n, p], i) => {
        txt(n, 40, 140 + i * 40, `italic 28px ${SER}`, '#f3f0e4');
        txt(p, l - 40, 140 + i * 40, `600 28px ${SER}`, '#f2dc8a', 'right');
      });
      txt('Dias de jogo: petiscos!', l / 2, a - 40, `italic 30px ${SER}`, '#9ee0b4', 'center');
    });

    // 10. Calendário dos próximos jogos
    reg('jogos', 470, 920, 420, 520, (l, a) => {
      g.fillStyle = '#f8f7f2'; g.fillRect(0, 0, l, a);
      g.fillStyle = VS; g.fillRect(0, 0, l, 86);
      emblema(52, 44, .32);
      txt('PRÓXIMOS JOGOS', 100, 56, `700 40px ${FO}`, BR);
      const J = [['DOM 20:30', 'Sporting – Braga'], ['QUA 20:00', 'Liga dos Campeões'], ['SÁB 18:00', 'V. Guimarães – Sporting'], ['DOM 19:00', 'Sporting – Famalicão'], ['QUI 21:00', 'Taça de Portugal']];
      J.forEach(([d, j], i) => {
        const y = 140 + i * 66;
        g.fillStyle = i % 2 ? '#eef3ef' : '#ffffff'; g.fillRect(18, y - 38, l - 36, 58);
        txt(d, 32, y, `700 26px ${FO}`, VSE);
        txt(j, 160, y, `600 26px ${FO}`, '#222');
      });
      txt('Todos os jogos na TV do Núcleo!', l / 2, a - 34, `700 26px ${FO}`, VS, 'center');
    });

    // 11. Reclame dos Cafés Delta (máquina de café)
    reg('delta', 900, 780, 420, 150, (l, a) => {
      g.fillStyle = '#7a1d1f'; g.fillRect(0, 0, l, a);
      g.fillStyle = '#9a2a2b'; g.fillRect(8, 8, l - 16, a - 16);
      txt('Delta', l / 2, 92, `italic 700 78px ${SER}`, '#f6efe2', 'center');
      txt('CAFÉS · CAMPO MAIOR', l / 2, 128, `700 24px ${FO}`, '#f2d28a', 'center');
    });

    // 12. Placas das portas e sinal de saída
    reg('p_bar', 900, 940, 380, 90, (l, a) => {
      g.fillStyle = VS; g.fillRect(0, 0, l, a);
      g.strokeStyle = BR; g.lineWidth = 4; g.strokeRect(6, 6, l - 12, a - 12);
      emblema(44, 46, .26);
      txt('BAR DO NÚCLEO', l / 2 + 26, 58, `700 36px ${FO}`, BR, 'center');
    });
    reg('p_arr', 900, 1040, 380, 90, (l, a) => {
      g.fillStyle = '#e8e6e0'; g.fillRect(0, 0, l, a);
      g.strokeStyle = '#555'; g.lineWidth = 3; g.strokeRect(5, 5, l - 10, a - 10);
      txt('ARRUMOS', l / 2, 60, `700 40px ${FO}`, '#333', 'center');
    });
    reg('p_saida', 900, 1140, 300, 110, (l, a) => {
      g.fillStyle = '#12924a'; g.fillRect(0, 0, l, a);
      g.fillStyle = '#fff';
      g.beginPath(); g.arc(58, 26, 9, 0, TAU); g.fill();
      g.lineWidth = 8; g.strokeStyle = '#fff'; g.lineCap = 'round';
      g.beginPath(); g.moveTo(54, 40); g.lineTo(46, 66); g.lineTo(30, 86); g.moveTo(46, 66); g.lineTo(64, 78); g.lineTo(62, 98); g.moveTo(52, 46); g.lineTo(34, 56); g.moveTo(52, 46); g.lineTo(72, 56); g.stroke();
      txt('SAÍDA', 186, 72, `700 44px ${FO}`, '#fff', 'center');
    });

    // 13. Quadro de avisos do núcleo (átrio)
    reg('avisos', 1330, 780, 620, 420, (l, a) => {
      g.fillStyle = '#b88b5a'; g.fillRect(0, 0, l, a);
      ruido(l, a, 260, .12, 9);
      g.strokeStyle = '#6b4a30'; g.lineWidth = 14; g.strokeRect(0, 0, l, a);
      const folha = (x, y, fw, fh, cor, tit, linhas, rot) => {
        g.save(); g.translate(x + fw / 2, y + fh / 2); g.rotate(rot); g.translate(-fw / 2, -fh / 2);
        g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(5, 5, fw, fh);
        g.fillStyle = cor; g.fillRect(0, 0, fw, fh);
        g.fillStyle = '#c4242c'; g.beginPath(); g.arc(fw / 2, 10, 6, 0, TAU); g.fill();
        txt(tit, fw / 2, 42, `700 24px ${FO}`, VSE, 'center');
        linhas.forEach((ln, i) => txt(ln, 14, 74 + i * 24, `500 19px ${FO}`, '#333'));
        g.restore();
      };
      folha(26, 30, 180, 170, '#faf8f0', 'QUOTAS 2027', ['Pagamento ao balcão', 'Sócio: 2 € por mês', 'Traz o cartão!'], -.03);
      folha(222, 24, 180, 180, '#eef5ef', 'JANTAR DO NÚCLEO', ['Aniversário do clube', 'Sábado, 20h00', 'Inscrições no bar'], .02);
      folha(418, 34, 176, 170, '#fdf6dc', 'EXCURSÃO', ['Ida a Alvalade', 'Autocarro às 13h', 'Vagas limitadas'], -.02);
      folha(60, 222, 240, 170, '#faf8f0', 'AVISO', ['Proibido fumar', 'no interior da sede.', 'Obrigado.'], .025);
      folha(330, 220, 250, 176, '#ffffff', 'FUTSAL', ['Treinos à quinta-feira', 'Pavilhão Rui Nabeiro', '21h00'], -.015);
    });

    // 14. Pendão exterior verde e branco com o emblema (fachada, ao lado da porta)
    reg('bandeira', 1330, 1210, 620, 282, (l, a) => {
      g.fillStyle = VS; g.fillRect(0, 0, l, a);
      g.fillStyle = BR;
      for (let i = 0; i < 4; i++) g.fillRect(0, 24 + i * 66, l, 22);
      g.beginPath(); g.arc(l / 2, a / 2, 112, 0, TAU); g.fill();
      emblema(l / 2, a / 2 + 4, .95);
      ruido(l, a, 180, .1, 11);
    });

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return {
      t: tex,
      uv: (k, a, b) => {
        const [x, y, l, h] = R[k];
        return { uv: [(x + 1 + a * (l - 2)) / LA, 1 - (y + 1 + (1 - b) * (h - 2)) / AA] };
      }
    };
  }

  // ---------- Geometria dos dois pisos, mobiliário e portas
  constroi() {
    const { w, g: raiz } = this;
    const g = new Geo({ uv: 2 }), pp = new Geo({ uv: 2 }), lamp = new Geo({ uv: 2 }), vg = new Geo({ uv: 2 }), ext = new Geo({ uv: 2 });
    const pb = w.pb, LU = { uv: [0, 0] };
    const T = { at: () => g }, pw = { A: w.A, S: w.S, one: w.one, pb, GT: T };
    this.moveis = [];
    this.lugares = [];
    const PAP = this.papeis();

    const b = (x0, x1, y0, y1, z0, z1, c) => g.box((x0 + x1) / 2, y0, (z0 + z1) / 2, Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0), c, pb, 0, 1, 1, true);
    const rb = (x, y, z, l, h, d, c, r = 0) => g.box(x, y, z, l, h, d, c, pb, r, 1, 1, true);
    const torno = (x, y, z, prof, c, n = 10) => g.lathe(x, y, z, prof, n, c, pb);
    const facL = (x0, z0, x1, z1) => new Fac(pw, [x0, z0], [x1, z1]);
    const movel = (x0, z0, x1, z1, h, r, piso = 0) => {
      const yB = piso ? Y1 : 0;
      this.moveis.push([x0, z0, x1, z1, yB + h, yB - .35, r]);
    };
    const assento = (x, z, h, piso = 0) => {
      const [wx, wz] = this.mundo(x, z);
      const q = { x: wx, z: wz, lx: x, lz: z, y: this.FL + (piso ? Y1 : 0), h: this.rot(h), piso, p: null };
      this.lugares.push(q);
      return q;
    };
    const malha = (o, U, V, n, c, m = .55, corFn) => {
      const nu = Math.max(1, Math.round(Math.hypot(...U) / m));
      const nv = Math.max(1, Math.round(Math.hypot(...V) / m));
      const Q = (i, j) => o.map((q, k) => q + U[k] * i / nu + V[k] * j / nv);
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
        g.quad(Q(i, j), Q(i + 1, j), Q(i + 1, j + 1), Q(i, j + 1), corFn ? corFn(i, j) : c, pb, pb, pb, pb, n);
      }
    };
    // Viga de secção quadrada entre dois pontos (corrimãos, escadote)
    const viga = (p, q, r, c) => {
      const dd = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(...dd) || 1, t = dd.map(v => v / L);
      const ax = Math.abs(t[1]) < .9 ? [0, 1, 0] : [1, 0, 0];
      const cr = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      let s = cr(t, ax); const sl = Math.hypot(...s) || 1; s = s.map(v => v / sl);
      const u = cr(s, t);
      const C = (o, i, j) => o.map((v, k) => v + (s[k] * i + u[k] * j) * r);
      const K = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      for (let k = 0; k < 4; k++) {
        const [i0, j0] = K[k], [i1, j1] = K[(k + 1) % 4];
        const n = s.map((v, m) => v * (i0 + i1) / 2 + u[m] * (j0 + j1) / 2);
        g.quad(C(p, i0, j0), C(p, i1, j1), C(q, i1, j1), C(q, i0, j0), c, pb, pb, pb, pb, n);
      }
    };

    // Papel/quadro colado numa parede f (u esquerda->direita vista de frente, d saliente)
    const papel = (f, k, u0, u1, y0, y1, d = .018, G2 = pp, cor = W1) => G2.quad(
      [f.x(u0, d), y0, f.z(u0, d)], [f.x(u1, d), y0, f.z(u1, d)],
      [f.x(u1, d), y1, f.z(u1, d)], [f.x(u0, d), y1, f.z(u0, d)],
      cor, PAP.uv(k, 0, 0), PAP.uv(k, 1, 0), PAP.uv(k, 1, 1), PAP.uv(k, 0, 1), [f.nx, 0, f.nz]
    );
    const quadro = (f, k, u0, u1, y0, y1, c = MADE, d = .026) => {
      f.box(T, u0 - .02, u1 + .02, y0 - .02, y1 + .02, 0, d, c, 'ftblr');
      papel(f, k, u0, u1, y0, y1, d + .004);
    };
    const vidroZ = (x0, x1, y0, y1, z) => vg.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], W1, LU, LU, LU, LU, [0, 0, 1]);
    const vidroX = (x, z0, z1, y0, y1) => vg.quad([x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0], W1, LU, LU, LU, LU, [-1, 0, 0]);

    // Parede interior com lambrim (barra) e rodapé
    const barraFn = c => (i, j) => c.map(v => v * (.95 + hash(i * 3 + 1, j * 7 + 2) * .08));
    const paredeInt = (f, u0, u1, yBase, pe, barra = null, hB = .85, d = 0) => {
      if (u1 - u0 < .02) return;
      const O = [f.x(u0, d), yBase, f.z(u0, d)], U = [f.dx * (u1 - u0), 0, f.dz * (u1 - u0)], N = [f.nx, 0, f.nz];
      if (barra && hB > 0) {
        malha(O, U, [0, hB, 0], N, barra, .2, barraFn(barra));
        malha([O[0], yBase + hB, O[2]], U, [0, pe - hB, 0], N, CAL, .65);
        f.box(T, u0, u1, yBase + hB - .02, yBase + hB + .02, d, d + .018, barra === VERDE ? BRANCO : MAD, 'ftb');
      } else {
        malha(O, U, [0, pe, 0], N, CAL, .65);
      }
      f.box(T, u0, u1, yBase, yBase + .08, d, d + .014, barra === VERDE ? VERDE_E : MADE, 'ft');
    };

    // Parede divisória de dupla face com vãos de portas [[u0, u1, hPorta]]
    const divisoria = (xA, zA, xB, zB, yBase, pe, portas = [], c1 = null, c2 = null, esp = .10) => {
      const f1 = facL(xA, zA, xB, zB), f2 = facL(xB, zB, xA, zA), L = f1.L, h = esp / 2;
      const V = [...portas].sort((p, q) => p[0] - q[0]);
      let u = 0;
      for (const [p0, p1, hp = 2.2] of V) {
        paredeInt(f1, u, p0, yBase, pe, c1, .85, h);
        paredeInt(f2, L - p0, L - u, yBase, pe, c2, .85, h);
        if (pe - hp > .05) {
          malha([f1.x(p0, h), yBase + hp, f1.z(p0, h)], [f1.dx * (p1 - p0), 0, f1.dz * (p1 - p0)], [0, pe - hp, 0], [f1.nx, 0, f1.nz], CAL, .6);
          malha([f2.x(L - p1, h), yBase + hp, f2.z(L - p1, h)], [f2.dx * (p1 - p0), 0, f2.dz * (p1 - p0)], [0, pe - hp, 0], [f2.nx, 0, f2.nz], CAL, .6);
        }
        // Aro de madeira e soleira
        f1.box(T, p0 - .06, p0 + .02, yBase, yBase + hp + .06, -h - .014, h + .014, MAD, 'ftblr');
        f1.box(T, p1 - .02, p1 + .06, yBase, yBase + hp + .06, -h - .014, h + .014, MAD, 'ftblr');
        f1.box(T, p0 - .06, p1 + .06, yBase + hp - .02, yBase + hp + .06, -h - .014, h + .014, MAD, 'ftblr');
        f1.box(T, p0, p1, yBase, yBase + .012, -h, h, PEDRA_E, 'ft');
        u = p1;
      }
      paredeInt(f1, u, L, yBase, pe, c1, .85, h);
      paredeInt(f2, 0, L - u, yBase, pe, c2, .85, h);
    };

    // Folha de porta interior numa parede de x constante (fechada no vão ou aberta encostada à parede)
    const folhaX = (xc, zA, zB, yB, hp, cor) => {
      const z0 = Math.min(zA, zB) + .015, z1 = Math.max(zA, zB) - .015, e = .022;
      b(xc - e, xc + e, yB + .01, yB + hp - .01, z0, z1, cor);
      for (const s of [-1, 1]) {
        for (const [ya, yc] of [[.18, .98], [1.12, hp - .18]]) b(xc + s * e - .006, xc + s * e + .006, yB + ya, yB + yc, z0 + .11, z1 - .11, cor.map(v => v * .86));
        const zk = zB > zA ? z1 - .1 : z0 + .1;
        b(xc + s * (e + .004) - .016, xc + s * (e + .004) + .016, yB + .99, yB + 1.03, zk - .06, zk + .06, LATAO);
        b(xc + s * (e + .002) - .01, xc + s * (e + .002) + .01, yB + .86, yB + .94, zk - .02, zk + .02, LATAO);
      }
    };

    // Candeeiros
    const plafon = (x, yT, z, l = .6, p = .6) => {
      b(x - l / 2 - .03, x + l / 2 + .03, yT - .05, yT, z - p / 2 - .03, z + p / 2 + .03, BRANCO);
      lamp.box(x, yT - .07, z, l, .022, p, [1, .97, .9], LU, 0, 1, 1, true);
    };
    const pendente = (x, yT, z, cor) => {
      b(x - .006, x + .006, yT - .62, yT, z - .006, z + .006, PRETO);
      torno(x, yT - .84, z, [[.24, 0], [.23, .03], [.08, .19], [.03, .22]], cor, 14);
      lamp.lathe(x, yT - .86, z, [[0, 0], [.06, .03], [.07, .08], [0, .11]], 8, [1, .95, .8], LU);
    };
    const lampada = (x, yT, z) => {
      b(x - .005, x + .005, yT - .4, yT, z - .005, z + .005, PRETO);
      torno(x, yT - .45, z, [[.025, 0], [.025, .05]], PRETO, 8);
      lamp.lathe(x, yT - .54, z, [[0, 0], [.04, .02], [.045, .06], [.02, .09], [0, .09]], 8, [1, .93, .76], LU);
    };

    // Cadeira de café em madeira com assento verde
    const cadeira = (x, z, h, piso = 0, estofo = VERDE, senta = true) => {
      const yB = piso ? Y1 : 0, s = Math.sin(h), c = Math.cos(h);
      const q = (a, d, y0, y1, l, e, col) => rb(x + a * c + d * s, yB + y0, z - a * s + d * c, l, y1 - y0, e, col, h);
      q(0, 0, .43, .47, .42, .41, estofo || MAD);
      q(0, -.19, .47, .88, .40, .03, MAD);
      q(0, -.19, .66, .74, .40, .035, MADE);
      for (const a of [-.18, .18]) for (const d of [-.17, .17]) q(a, d, 0, .43, .032, .032, MADE);
      return senta ? assento(x, z, h, piso) : null;
    };
    const mesa = (x, z, l = .8) => {
      b(x - l / 2, x + l / 2, .72, .76, z - l / 2, z + l / 2, MAD);
      b(x - l / 2 + .03, x + l / 2 - .03, .66, .72, z - l / 2 + .03, z + l / 2 - .03, MADE);
      torno(x, 0, z, [[.24, 0], [.22, .03], [.04, .06], [.035, .66]], FERRO, 10);
      b(x - .05, x + .05, .76, .86, z - .03, z + .03, INOX);
      movel(x - .1, z, x + .1, z, .78, l / 2 + .02);
    };

    // Padrões de chão
    const pinhoCor = (i, j) => { const tab = Math.floor((j + (i % 2) * 3) / 5), v = .88 + hash(i, tab) * .18; return PINHO.map(q => q * v); };
    const mosaicoCor = (i, j) => ((i + j) % 2 ? MOS_A : MOS_B).map(q => q * (.94 + hash(i, j) * .08));
    const barCor = (i, j) => PISO_BAR.map(q => q * (.92 + hash(i * 5 + 3, j * 11 + 1) * .1));
    const betaoCor = (i, j) => BETAO.map(q => q * (.86 + hash(i, j * 3 + 7) * .16));

    // =========================================================================
    // 1. CASCA: chãos, laje com o vão da escada, tetos e paredes perimetrais
    // =========================================================================
    malha([X0, .002, ZF], [XL - X0, 0, 0], [0, 0, Z0 - ZF], [0, 1, 0], 0, .4, barCor);            // Bar
    malha([XL, .002, ZF], [XR - XL, 0, 0], [0, 0, Z0 - ZF], [0, 1, 0], 0, .3, mosaicoCor);        // Átrio
    malha([RA, .002, ZR], [RB - RA, 0, 0], [0, 0, ZF - ZR], [0, 1, 0], 0, .3, mosaicoCor);        // Corredor das traseiras
    malha([XR, .002, ZF], [X1 - XR, 0, 0], [0, 0, Z0 - ZF], [0, 1, 0], 0, .6, betaoCor);          // Arrumos
    b(PORTA[0] + .08, PORTA[1] - .08, .003, .016, -1.1, -.32, rgb(0x5a4632));                       // capacho

    const lajeRect = (x0, x1, z0, z1) => {
      malha([x0, H_RC, z0], [x1 - x0, 0, 0], [0, 0, z1 - z0], [0, -1, 0], TETO_C, .7);
      malha([x0, Y1 + .002, z0], [x1 - x0, 0, 0], [0, 0, z1 - z0], [0, 1, 0], 0, .38, pinhoCor);
    };
    lajeRect(X0, XL, ZF, Z0);
    lajeRect(XR, X1, ZF, Z0);
    lajeRect(XL, XR, SZB, Z0);
    lajeRect(SX1, XR, SZT, SZB);
    lajeRect(XL, XR, ZF, SZT);
    // Remates à volta do vão da escada
    b(SX1, SX1 + .04, H_RC, Y1 + .01, SZT, SZB, CAL);
    b(XL, SX1 + .04, H_RC, Y1 + .01, SZB, SZB + .04, CAL);
    b(XL, SX1, H_RC, Y1 + .01, SZT - .04, SZT, CAL);
    b(XL, XL + .05, H_RC - .01, Y1 + .01, SZT, SZB, CAL);
    // Teto do corredor das traseiras e do 1.º andar
    malha([RA, H_TR, ZR], [RB - RA, 0, 0], [0, 0, ZF - ZR], [0, -1, 0], TETO_C, .5);
    malha([X0, Y2, ZF], [X1 - X0, 0, 0], [0, 0, Z0 - ZF], [0, -1, 0], TETO_C, .8);

    const ESQ = facL(X0, Z0, X0, ZF), DIR = facL(X1, ZF, X1, Z0), FUN = facL(X0, ZF, X1, ZF);
    paredeInt(ESQ, 0, ESQ.L, 0, H_RC, VERDE);
    paredeInt(ESQ, 0, ESQ.L, Y1, H_P1, null);
    paredeInt(DIR, 0, DIR.L, 0, H_RC, null);
    paredeInt(DIR, 0, DIR.L, Y1, H_P1, null);
    paredeInt(FUN, 0, XL - X0, 0, H_RC, VERDE);
    paredeInt(FUN, XL - X0, RA - X0, 0, H_RC, LAMB);
    paredeInt(FUN, RB - X0, XR - X0, 0, H_RC, LAMB);
    malha([RA, H_TR, ZF], [RB - RA, 0, 0], [0, H_RC - H_TR, 0], [0, 0, 1], CAL, .5);
    paredeInt(FUN, XR - X0, FUN.L, 0, H_RC, null);
    paredeInt(FUN, 0, FUN.L, Y1, H_P1, null);
    // Corredor das traseiras: paredes laterais, aro e soleira
    paredeInt(facL(RA, ZF, RA, ZR), 0, ZF - ZR, 0, H_TR, LAMB);
    paredeInt(facL(RB, ZR, RB, ZF), 0, ZF - ZR, 0, H_TR, LAMB);
    b(RA - .07, RA, 0, H_TR + .07, ZF, ZF + .03, MAD);
    b(RB, RB + .07, 0, H_TR + .07, ZF, ZF + .03, MAD);
    b(RA - .07, RB + .07, H_TR, H_TR + .07, ZF, ZF + .03, MAD);

    // Face interior da fachada (z = Z0), recortada nos vãos e com o lambrim certo em cada sala
    const RUA = facL(X1, Z0, X0, Z0), rx = x => X1 - x;
    const PEDRA_I = rgb(0xe4ddd0);
    const barraEm = (x, piso) => piso ? null : x < XL ? VERDE : x < XR ? LAMB : null;
    const faixaX = (xa, xb, yBase, pe, piso) => {
      const cortes = [xa, ...[XL, XR].filter(q => q > xa + .01 && q < xb - .01), xb];
      for (let i = 0; i < cortes.length - 1; i++) {
        const c0 = cortes[i], c1 = cortes[i + 1];
        paredeInt(RUA, rx(c1), rx(c0), yBase, pe, barraEm((c0 + c1) / 2, piso));
      }
    };
    const pintaFrenteInt = (yBase, pe, vaos, piso) => {
      const ordenados = [...vaos].sort((p, q) => p[0] - q[0]);
      let u = X0;
      for (const [a, c, y0, y1, arco] of ordenados) {
        if (a > u + .02) faixaX(u, a, yBase, pe, piso);
        const bc = barraEm((a + c) / 2, piso);
        if (y0 > yBase + .02) {
          const hB = bc ? Math.min(y0 - yBase, .85) : 0;
          if (hB > .02) malha([RUA.x(rx(c)), yBase, RUA.z(rx(c))], [RUA.dx * (c - a), 0, RUA.dz * (c - a)], [0, hB, 0], [0, 0, -1], bc, .2, barraFn(bc));
          if (y0 - yBase > hB + .02) malha([RUA.x(rx(c)), yBase + hB, RUA.z(rx(c))], [RUA.dx * (c - a), 0, RUA.dz * (c - a)], [0, y0 - yBase - hB, 0], [0, 0, -1], CAL, .6);
          b(a - .05, c + .05, y0 - .04, y0, Z0 - .07, Z0 + .01, PEDRA_I);
        }
        if (yBase + pe > y1 + .02) malha([RUA.x(rx(c)), y1, RUA.z(rx(c))], [RUA.dx * (c - a), 0, RUA.dz * (c - a)], [0, yBase + pe - y1, 0], [0, 0, -1], CAL, .6);
        if (arco) {
          const rad = (c - a) / 2, yc = y1 - rad, cm = (a + c) / 2, seg = 12;
          for (let i = 0; i < seg; i++) {
            const t0 = Math.PI * (1 - i / seg), t1 = Math.PI * (1 - (i + 1) / seg);
            const xA = cm + Math.cos(t0) * rad, yA = yc + Math.sin(t0) * rad;
            const xB = cm + Math.cos(t1) * rad, yB = yc + Math.sin(t1) * rad;
            g.quad([xB, yB, Z0], [xA, yA, Z0], [xA, y1 + .005, Z0], [xB, y1 + .005, Z0], CAL, pb, pb, pb, pb, [0, 0, -1]);
          }
        }
        u = c;
      }
      if (X1 > u + .02) faixaX(u, X1, yBase, pe, piso);
    };
    const vaosRC = [
      ...TRIO_E.map(c => [c - WW / 2, c + WW / 2, SILL_RC, SILL_RC + WH, 1]),
      [PORTA[0], PORTA[1], 0, H_PORTA, 0],
      ...TRIO_D.map(c => [c - WW / 2, c + WW / 2, SILL_RC, SILL_RC + WH, 1])
    ];
    const vaosP1 = [
      ...TRIO_E.map(c => [c - WW / 2, c + WW / 2, Y1 + SILL_P1, Y1 + SILL_P1 + WH, 1]),
      [M - WC_W / 2, M + WC_W / 2, Y1 + SILL_C1, Y1 + SILL_C1 + WC_H, 1],
      ...TRIO_D.map(c => [c - WW / 2, c + WW / 2, Y1 + SILL_P1, Y1 + SILL_P1 + WH, 1])
    ];
    pintaFrenteInt(0, H_RC, vaosRC, 0);
    pintaFrenteInt(Y1, H_P1, vaosP1, 1);
    b(PORTA[0] - .08, PORTA[0], 0, H_PORTA + .08, Z0 - .03, Z0 + .02, MAD);
    b(PORTA[1], PORTA[1] + .08, 0, H_PORTA + .08, Z0 - .03, Z0 + .02, MAD);
    b(PORTA[0] - .08, PORTA[1] + .08, H_PORTA, H_PORTA + .08, Z0 - .03, Z0 + .02, MAD);

    // =========================================================================
    // 2. DIVISÓRIAS (duas salas por piso) E PORTAS INTERIORES
    // =========================================================================
    // R/C: bar à esquerda (porta logo à entrada) e arrumos à direita
    divisoria(XL, Z0, XL, ZF, 0, H_RC, [[Z0 - BAR_P[0], Z0 - BAR_P[1], 2.25]], LAMB, VERDE);
    divisoria(XR, ZF, XR, Z0, 0, H_RC, [[ARR_P[1] - ZF, ARR_P[0] - ZF, 2.2]], LAMB, null);
    // 1.º Andar: as duas salas fechadas, com as portas ao fundo do patamar
    divisoria(XL, Z0, XL, ZF, Y1, H_P1, [[Z0 - SUP_P[0], Z0 - SUP_P[1], 2.15]], null, null);
    divisoria(XR, ZF, XR, Z0, Y1, H_P1, [[SUP_P[1] - ZF, SUP_P[0] - ZF, 2.15]], null, null);
    // Porta do bar aberta e encostada à parede do bar; porta dos arrumos aberta para dentro
    folhaX(XL - .07, BAR_P[1] - .02, BAR_P[1] - 1.45, 0, 2.23, MAD);
    folhaX(XR + .07, ARR_P[1] - .02, ARR_P[1] - 1.32, 0, 2.18, rgb(0x8a8578));
    // Portas fechadas à chave das salas do 1.º andar
    folhaX(XL, SUP_P[0], SUP_P[1], Y1, 2.15, MAD);
    folhaX(XR, SUP_P[1], SUP_P[0], Y1, 2.15, MAD);

    const fAtE = facL(XL + .055, Z0, XL + .055, ZF);   // parede do átrio do lado do bar, virada para +x
    const fAtD = facL(XR - .055, ZF, XR - .055, Z0);   // parede do átrio do lado dos arrumos, virada para -x
    const fBar = facL(XL - .055, ZF, XL - .055, Z0);   // a mesma parede, vista de dentro do bar (virada para -x)
    papel(fAtE, 'p_bar', (Z0 - BAR_P[0]) - .05, (Z0 - BAR_P[1]) + .05, 2.4, 2.75);
    papel(fAtD, 'p_arr', (ARR_P[1] - ZF) + .2, (ARR_P[0] - ZF) - .2, 2.36, 2.6);

    // =========================================================================
    // 3. ESCADA DE MÁRMORE (lado esquerdo do átrio, virada para a porta da rua)
    // =========================================================================
    {
      const run = (SZB - SZT) / N_DEG, rise = Y1 / N_DEG;
      for (let i = 0; i < N_DEG; i++) {
        const zA = SZB - i * run, zB = zA - run, yTop = (i + 1) * rise;
        b(SX0, SX1, 0, yTop - .03, zB, zA, CAL);
        b(SX0, SX1, yTop - rise, yTop - .03, zA - .006, zA + .004, PEDRA_E);
        b(SX0, SX1 + .02, yTop - .03, yTop, zB, zA + .025, PEDRA.map(v => v * (.97 + hash(i, 3) * .05)));
      }
      // Rodapé de pedra a acompanhar o lance na face do lado do átrio
      for (let i = 0; i < N_DEG; i++) {
        const zA = SZB - i * run, zB = zA - run;
        b(SX1, SX1 + .015, 0, .12 + (i + 1) * rise, zB, zA, PEDRA_E.map(v => v * .96));
      }
      // Guarda de ferro e corrimão de madeira do lado do átrio
      for (let i = 0; i < N_DEG; i++) {
        const z = SZB - (i + .5) * run, yTop = (i + 1) * rise;
        b(SX1 - .05, SX1 - .03, yTop, yTop + .86, z - .01, z + .01, FERRO);
      }
      viga([SX1 - .04, rise + .9, SZB - .05], [SX1 - .04, Y1 + .9, SZT], .028, MAD);
      viga([SX1 - .04, rise + .2, SZB - .05], [SX1 - .04, Y1 + .2, SZT], .012, FERRO);
      b(SX1 - .08, SX1 + .01, 0, 1.05, SZB - .08, SZB + .01, FERRO);
      torno(SX1 - .035, 1.05, SZB - .035, [[.05, 0], [.04, .05], [0, .07]], LATAO, 8);
      // Corrimão de parede do lado esquerdo
      viga([XL + .1, rise + .88, SZB - .1], [XL + .1, Y1 + .88, SZT + .05], .022, MAD);
      // Varanda de ferro no 1.º andar à volta do vão
      const gH = .98;
      b(SX1 - .03, SX1 + .03, Y1 + gH - .05, Y1 + gH, SZT, SZB + .03, MAD);
      b(XL, SX1 + .03, Y1 + gH - .05, Y1 + gH, SZB - .03, SZB + .03, MAD);
      for (let z = SZB - .12; z > SZT + .05; z -= .12) b(SX1 - .01, SX1 + .01, Y1, Y1 + gH - .05, z - .01, z + .01, FERRO);
      for (let x = XL + .12; x < SX1; x += .12) b(x - .01, x + .01, Y1, Y1 + gH - .05, SZB - .01, SZB + .01, FERRO);
      b(SX1 - .04, SX1 + .04, Y1, Y1 + gH + .04, SZB - .04, SZB + .04, FERRO);
    }

    // =========================================================================
    // 4. ÁTRIO DO R/C E PATAMAR DO 1.º ANDAR
    // =========================================================================
    {
      quadro(fAtD, 'avisos', 6.7, 8.4, 1.3, 2.45, MADE, .02);
      // Quadro elétrico, extintor e sinal de saída sobre a porta das traseiras
      b(14.15, 14.6, 1.45, 1.95, Z0 - .12, Z0, rgb(0xc9cbc7));
      b(14.17, 14.58, 1.47, 1.93, Z0 - .125, Z0 - .12, rgb(0xb5b8b4));
      torno(RB + .45, .02, ZF + .16, [[.08, 0], [.085, .04], [.085, .5], [.06, .56], [.02, .6], [.02, .64]], VERM, 10);
      b(RB + .43, RB + .47, .6, .7, ZF + .16, ZF + .28, PRETO);
      b(RB + .35, RB + .55, .1, .5, ZF, ZF + .05, rgb(0xd8d4cc));
      papel(FUN, 'p_saida', M - X0 - .3, M - X0 + .3, H_TR + .14, H_TR + .36, .02, ext, [.95, .95, .95]);
      // Emblema emoldurado e lema na parede sobre a escada
      quadro(fAtE, 'lema', Z0 - (-2.6), Z0 - (-5.4), 3.0, 3.31, MADE, .02);
      quadro(fAtE, 'equipa', Z0 - (-3.4), Z0 - (-4.65), 3.5, 4.21, MADE, .02);
      // Candeeiros do átrio
      plafon(12.6, H_RC, -2.4);
      plafon(12.6, H_RC, -6.6);
      plafon(12.1, H_RC, -10.6);

      // Patamar: banco corrido, vaso com planta, extintor e candeeiros
      const yP = Y1;
      b(XR - .48, XR - .08, yP + .42, yP + .46, -5.6, -3.9, MAD);
      b(XR - .12, XR - .08, yP + .46, yP + .9, -5.6, -3.9, MAD);
      for (const z of [-5.45, -4.05]) b(XR - .44, XR - .12, yP, yP + .42, z - .03, z + .03, MADE);
      movel(XR - .28, -5.5, XR - .28, -4.0, .6, .22, 1);
      assento(XR - .3, -4.75, -Math.PI / 2, 1);
      torno(13.95, yP, -.75, [[.2, 0], [.24, .38], [.22, .42], [0, .42]], rgb(0xa5532f), 12);
      for (let i = 0; i < 9; i++) {
        const a = i / 9 * TAU, r = .1 + hash(i, 2) * .12;
        torno(13.95 + Math.cos(a) * r, yP + .42, -.75 + Math.sin(a) * r, [[.05, 0], [.14, .3], [.1, .62 + hash(i, 4) * .3], [0, .7 + hash(i, 4) * .3]], rgb(0x3f6e34).map(v => v * (.85 + hash(i, 5) * .3)), 7);
      }
      movel(13.95, -.75, 13.95, -.75, 1, .28, 1);
      torno(14.65, yP + .02, -8.9, [[.08, 0], [.085, .04], [.085, .5], [.06, .56], [.02, .6], [.02, .64]], VERM, 10);
      quadro(fAtD, 'alvalade', 5.4, 6.9, yP + 1.35, yP + 2.2, rgb(0x1e1e1e), .02);
      plafon(12.8, Y2, -3.2);
      plafon(12.4, Y2, -9.9);
    }

    // =========================================================================
    // 5. R/C — BAR DO NÚCLEO DO SPORTING (x = 0,72 .. 9,35)
    // =========================================================================
    {
      // ---------- Balcão: frente listada verde e branca, tampo de granito, apoio de pés em inox
      const [bx0, bx1, bzF, bzT] = BAL;
      b(bx0, bx1, 0, 1.0, bzT, bzF - .06, MADE);
      b(bx0, bx1, .12, 1.0, bzF - .06, bzF, VERDE);
      for (const y of [.36, .62, .86]) b(bx0, bx1 + .004, y, y + .09, bzF - .004, bzF + .004, BRANCO);
      b(bx1 - .004, bx1 + .004, .12, 1.0, bzT, bzF, VERDE);
      b(bx0, bx1, 0, .12, bzF - .1, bzF - .03, PRETO);
      b(bx0, bx1 + .08, 1.0, 1.05, bzT - .05, bzF + .08, GRANITO);
      viga([bx0, .22, bzF + .14], [bx1, .22, bzF + .14], .018, INOX);
      for (let x = bx0 + .5; x < bx1; x += 1.4) b(x - .012, x + .012, .12, .22, bzF, bzF + .15, INOX);
      movel(bx0, (bzF + bzT) / 2, bx1, (bzF + bzT) / 2, 1.1, .38);
      // Coluna da imperial com duas torneiras e tabuleiro
      torno(2.6, 1.05, -8.62, [[.06, 0], [.05, .02], [.045, .38], [.075, .4], [.075, .47], [0, .49]], INOX, 12);
      for (const dx of [-.05, .05]) {
        b(2.6 + dx - .012, 2.6 + dx + .012, 1.32, 1.35, -8.58, -8.48, INOX);
        b(2.6 + dx - .016, 2.6 + dx + .016, 1.35, 1.5, -8.5, -8.46, PRETO);
      }
      b(2.4, 2.8, 1.05, 1.07, -8.55, -8.36, INOX);
      for (let i = 0; i < 3; i++) torno(2.95 + i * .1, 1.05, -8.5, [[.03, 0], [.04, .14], [0, .14]], [1, .88, .55], 8);
      // Vitrina de bolos (pastéis de nata e bolas de Berlim)
      b(5.6, 6.85, 1.05, 1.12, -8.85, -8.35, INOX);
      vidroZ(5.62, 6.83, 1.12, 1.42, -8.36);
      b(5.62, 6.83, 1.41, 1.43, -8.84, -8.36, rgb(0xd8e4e4));
      for (let i = 0; i < 8; i++) torno(5.75 + (i % 4) * .3, 1.12, -8.72 + ((i / 4) | 0) * .22, [[.045, 0], [.045, .025], [.035, .03], [0, .03]], i < 4 ? rgb(0xe0a83c) : rgb(0xd4a060), 8);
      // Caixa registadora, guardanapos e chávenas
      b(1.05, 1.5, 1.05, 1.22, -8.9, -8.5, rgb(0x2e3134));
      b(1.08, 1.47, 1.22, 1.32, -8.86, -8.7, rgb(0x3e4246));
      b(4.4, 4.52, 1.05, 1.16, -8.6, -8.5, INOX);
      for (let i = 0; i < 4; i++) torno(4.75 + i * .12, 1.05, -8.58, [[.035, 0], [.042, .06], [0, .055]], BRANCO, 8);

      // ---------- Parede do fundo: frigorífico, armário, máquina de café Delta, prateleiras de garrafas, espelho e emblema
      // Frigorífico de bebidas com porta de vidro iluminada
      b(X0, X0 + .72, 0, 1.95, ZF, ZF + .66, rgb(0xe9e9e6));
      b(X0 + .04, X0 + .68, .12, 1.72, ZF + .05, ZF + .64, PRETO);
      for (const y of [.5, .9, 1.3]) b(X0 + .05, X0 + .67, y, y + .015, ZF + .06, ZF + .6, INOX);
      {
        const cb = [0xe6b23a, 0x2f8a3e, 0xc8302c, 0x6a3a1c, 0xe8e4d8].map(rgb);
        let k = 0;
        for (const y of [.14, .515, .915, 1.315]) for (let x = X0 + .1; x < X0 + .64; x += .09) {
          k++;
          torno(x, y, ZF + .45, [[.03, 0], [.03, .16], [.012, .22], [.012, .25], [0, .25]], cb[k % cb.length], 7);
        }
      }
      lamp.box(X0 + .36, 1.7, ZF + .6, .6, .02, .03, [.9, .95, 1], LU, 0, 1, 1, true);
      vidroZ(X0 + .04, X0 + .68, .12, 1.72, ZF + .665);
      b(X0, X0 + .72, 1.74, 1.95, ZF + .64, ZF + .67, VERDE);
      movel(X0 + .36, ZF + .33, X0 + .36, ZF + .33, 2, .42);
      // Armário de apoio com tampo de inox
      b(X0 + .76, 6.6, 0, .9, ZF, ZF + .55, MAD);
      for (let x = X0 + .76; x < 6.6; x += .6) b(x, x + .012, .06, .86, ZF + .55, ZF + .556, MADE);
      b(X0 + .76, 6.6, .9, .94, ZF, ZF + .58, INOX);
      movel(X0 + .8, ZF + .28, 6.55, ZF + .28, 1, .3);
      // Máquina de café
      b(4.45, 5.35, .94, 1.42, ZF + .08, ZF + .5, rgb(0x8c1d1f));
      b(4.45, 5.35, 1.42, 1.48, ZF + .06, ZF + .52, INOX);
      for (const x of [4.68, 5.12]) { b(x - .05, x + .05, 1.18, 1.26, ZF + .5, ZF + .58, INOX); b(x - .015, x + .015, 1.1, 1.18, ZF + .55, ZF + .58, PRETO); }
      b(4.5, 5.3, .94, .97, ZF + .5, ZF + .6, PRETO);
      for (let i = 0; i < 6; i++) torno(4.55 + i * .13, 1.48, ZF + .3, [[.03, 0], [.035, .05], [0, .05]], BRANCO, 7);
      // Moinho de café
      torno(5.6, .94, ZF + .3, [[.08, 0], [.08, .22], [.05, .26], [.09, .4], [.03, .46], [0, .46]], PRETO, 10);
      // Espelho, prateleiras de vidro e garrafas
      b(1.0, 6.4, 1.2, 2.3, ZF + .004, ZF + .014, rgb(0x9fb4ba));
      {
        const cg = [0x2c4a2a, 0x7a3a14, 0xb9a874, 0x8c1a1a, 0xc99b3a, 0x2e4a63, 0xe4e0d2, 0x4a2a14].map(rgb);
        let k = 0;
        for (const y of [1.36, 1.72, 2.08]) {
          b(1.0, 6.4, y, y + .014, ZF + .015, ZF + .24, rgb(0xd2e2e2));
          b(1.0, 6.4, y - .03, y, ZF + .015, ZF + .03, LATAO);
          for (let x = 1.12; x < 6.3; x += .12 + hash(k, 3) * .05) {
            k++;
            if (hash(k, 7) < .1) continue;
            const r = .03 + hash(k, 2) * .012, h = .2 + hash(k, 5) * .1;
            torno(x, y + .014, ZF + .13, [[r, 0], [r, h * .58], [r * .36, h * .76], [r * .36, h], [0, h]], cg[(hash(k, 9) * cg.length) | 0], 7);
          }
        }
      }
      quadro(FUN, 'crest', 3.7 - X0 - .38, 3.7 - X0 + .38, 2.4, 3.31, MADE, .03);
      quadro(FUN, 'delta', 4.9 - X0 - .5, 4.9 - X0 + .5, 2.42, 2.78, MADE, .02);
      quadro(FUN, 'jogos', 7.1 - X0, 7.82 - X0, 1.35, 2.24, MADE, .02);
      // Luz de balcão
      pendente(2.2, H_RC, -8.6, VERDE);
      pendente(4.0, H_RC, -8.6, VERDE);
      pendente(5.8, H_RC, -8.6, VERDE);

      // ---------- Bancos altos ao balcão
      for (let i = 0; i < 6; i++) {
        const x = 1.5 + i * .95, z = bzF + .55;
        torno(x, 0, z, [[.2, 0], [.18, .03], [.03, .05], [.03, .7]], FERRO, 10);
        torno(x, .3, z, [[.14, 0], [.14, .02], [0, .02]], FERRO, 10);
        torno(x, .7, z, [[.17, 0], [.18, .06], [.16, .09], [0, .1]], VERDE, 12);
        movel(x - .03, z, x + .03, z, .8, .16);
      }

      // ---------- Mesas e cadeiras (viradas para a televisão)
      this.lugarCl = [];
      for (const [mx, mz] of [[2.6, -2.5], [5.2, -2.5], [2.6, -5.3], [5.2, -5.3]]) {
        mesa(mx, mz);
        const lE = cadeira(mx + .62, mz, -Math.PI / 2);
        cadeira(mx - .62, mz, Math.PI / 2);
        cadeira(mx, mz - .62, 0);
        cadeira(mx, mz + .62, Math.PI);
        if (mz < -4) this.lugarCl.push(lE);
        // Copos e cinzeiro de vidro em cima das mesas
        torno(mx + .15, .76, mz - .1, [[.032, 0], [.038, .13], [0, .13]], [1, .86, .5], 8);
        torno(mx - .12, .76, mz + .14, [[.05, 0], [.06, .025], [0, .02]], rgb(0xb8c8c4), 8);
      }

      // ---------- Televisão na parede esquerda
      {
        const tz = -4.4, ty0 = 1.95, ty1 = 2.73, tl = .7;
        b(X0, X0 + .06, ty0 + .25, ty0 + .5, tz - .15, tz + .15, PRETO);
        b(X0 + .06, X0 + .12, ty0 - .03, ty1 + .03, tz - tl - .03, tz + tl + .03, PRETO);
        papel(ESQ, 'tv', Z0 - tz - tl, Z0 - tz + tl, ty0, ty1, .125, ext, [.95, .95, .95]);
        // Coluna de som pequena por baixo
        b(X0 + .02, X0 + .14, ty0 - .2, ty0 - .08, tz - .4, tz + .4, rgb(0x222326));
      }

      // ---------- Matraquilhos (bonecos verdes e brancos contra vermelhos)
      {
        const [mx, mz] = MATRA, L2 = .64, P2 = .38;
        b(mx - L2, mx + L2, .62, .92, mz - P2, mz + P2, MAD);
        b(mx - L2 + .05, mx + L2 - .05, .78, .8, mz - P2 + .05, mz + P2 - .05, rgb(0x3c8a37));
        for (const [x, z] of [[mx - L2 + .06, mz - P2 + .06], [mx + L2 - .06, mz - P2 + .06], [mx - L2 + .06, mz + P2 - .06], [mx + L2 - .06, mz + P2 - .06]]) b(x - .04, x + .04, 0, .62, z - .04, z + .04, MADE);
        b(mx - L2 - .02, mx - L2 + .02, .8, .88, mz - .1, mz + .1, BRANCO);
        b(mx + L2 - .02, mx + L2 + .02, .8, .88, mz - .1, mz + .1, BRANCO);
        const varas = [-.52, -.37, -.15, .07, .3, .46];
        varas.forEach((dx, i) => {
          const x = mx + dx, verde = i % 2 === 0;
          b(x - .008, x + .008, .88, .9, mz - P2 - .22, mz + P2 + .22, INOX);
          b(x - .02, x + .02, .875, .915, (verde ? mz - P2 - .3 : mz + P2 + .12), (verde ? mz - P2 - .12 : mz + P2 + .3), PRETO);
          const n = [1, 2, 3, 5, 3, 2][i];
          for (let k = 0; k < n; k++) {
            const z = mz + (k - (n - 1) / 2) * (2 * P2 - .1) / Math.max(n, 2);
            b(x - .018, x + .018, .8, .94, z - .025, z + .025, verde ? (k % 2 ? BRANCO : VERDE) : VERM);
            torno(x, .94, z, [[.02, 0], [.02, .03], [0, .035]], rgb(0xe0b48c), 6);
          }
        });
        movel(mx - L2, mz, mx + L2, mz, .95, P2 + .15);
      }

      // ---------- Vitrina de taças do núcleo (encostada à parede do átrio)
      {
        const x0 = XL - .45, x1 = XL - .06, z0 = -7.4, z1 = -6.2;
        b(x0, x1, 0, .7, z0, z1, MADE);
        b(x1 - .04, x1, .7, 1.95, z0, z1, MADE);
        for (const z of [z0, z1 - .04]) b(x0, x1, .7, 1.95, z, z + .04, MADE);
        b(x0, x1, 1.92, 1.98, z0, z1, MADE);
        for (const y of [1.12, 1.52]) b(x0 + .02, x1, y, y + .012, z0 + .04, z1 - .04, rgb(0xd2e2e2));
        vidroX(x0, z0 + .04, z1 - .04, .72, 1.92);
        for (const [y, z, s] of [[.7, -6.55, 1.2], [.7, -7.05, 1], [1.132, -6.5, .8], [1.132, -6.8, .9], [1.132, -7.1, .8], [1.532, -6.8, 1.1]]) {
          torno((x0 + x1) / 2, y, z, [[.06 * s, 0], [.05 * s, .025 * s], [.015 * s, .1 * s], [.08 * s, .22 * s], [.07 * s, .27 * s], [0, .25 * s]], LATAO, 10);
        }
        movel(x0 + .2, z0 + .1, x0 + .2, z1 - .1, 2, .25);
      }

      // ---------- Paredes: faixa, lema, cachecóis, camisolas, fotografias e ementa
      quadro(fBar, 'faixa', (-7.4) - ZF + .1, (-3.0) - ZF, 2.2, 3.0, VERDE_E, .02);
      quadro(fBar, 'ementa', (-9.55) - ZF, (-8.75) - ZF, 1.3, 2.27, MAD, .02);
      quadro(ESQ, 'camisola', Z0 - (-1.0), Z0 - (-1.72), 1.45, 2.29, MADE, .03);
      quadro(ESQ, 'camisola2', Z0 - (-7.0), Z0 - (-7.72), 1.45, 2.29, MADE, .03);
      quadro(ESQ, 'equipa', Z0 - (-2.35), Z0 - (-3.35), 1.55, 2.12, MADE, .02);
      quadro(ESQ, 'alvalade', Z0 - (-5.55), Z0 - (-6.75), 1.5, 2.18, rgb(0x1e1e1e), .02);
      papel(fBar, 'lema', (-6.1) - ZF, (-3.4) - ZF, 1.72, 2.02, .02);
      for (const [f, u0, u1] of [[ESQ, .3, 2.5], [ESQ, 2.8, 5.0], [ESQ, 6.2, 8.4], [ESQ, 8.7, 10.9], [FUN, 6.4, 8.4], [fBar, 8.7, 10.9]]) {
        papel(f, 'cachecol', u0, u1, 3.04, 3.24, .02);
        f.box(T, u0 - .01, u0 + .02, 3.0, 3.26, 0, .025, BRANCO, 'ftblr');
      }

      // ---------- Ventoinha de teto e candeeiros
      {
        const fx = 3.9, fz = -3.9;
        b(fx - .012, fx + .012, H_RC - .4, H_RC, fz - .012, fz + .012, BRANCO);
        torno(fx, H_RC - .55, fz, [[.02, 0], [.12, .04], [.13, .12], [.06, .16], [.02, .16]], BRANCO, 12);
        for (let i = 0; i < 4; i++) {
          const a = i * Math.PI / 2 + .3;
          rb(fx + Math.cos(a) * .45, H_RC - .5, fz - Math.sin(a) * .45, .62, .012, .14, MAD, a);
        }
      }
      for (const [x, z] of [[2.6, -2.6], [6.4, -2.6], [2.6, -6.0], [6.4, -6.0]]) plafon(x, H_RC, z, .5, .5);
    }

    // =========================================================================
    // 6. R/C — SALA DE ARRUMOS (x = 14,87 .. 23,68)
    // =========================================================================
    {
      const estanteMetal = (x0, x1, z0, z1, h, nP, seed) => {
        for (const [x, z] of [[x0, z0], [x1 - .04, z0], [x0, z1 - .04], [x1 - .04, z1 - .04]]) b(x, x + .04, 0, h, z, z + .04, CINZA_M);
        const passo = (h - .2) / (nP - 1), along = x1 - x0 > z1 - z0;
        const L0 = along ? x0 : z0, L1 = along ? x1 : z1, P0 = along ? z0 : x0, P1 = along ? z1 : x1;
        for (let k = 0; k < nP; k++) {
          const y = .12 + k * passo;
          b(x0, x1, y, y + .025, z0, z1, CINZA_M.map(v => v * 1.08));
          if (k === nP - 1) break;
          let s = L0 + .06, i = 0;
          while (s < L1 - .2) {
            i++;
            const r = hash(i + seed, k * 7 + seed), lw = .25 + hash(i, k + seed) * .35;
            const hh = Math.min(.16 + hash(i * 3, k + seed) * .26, passo - .06);
            if (r < .12) { s += .2; continue; }
            const e = Math.min(s + lw, L1 - .05), pd = (P1 - P0) * (.7 + hash(i, 9) * .25), pm = (P0 + P1) / 2;
            if (r > .84) {
              for (let q = s + .12; q < e - .1; q += .24) {
                if (along) torno(q, y + .025, pm, [[.1, 0], [.1, .2], [.09, .21], [0, .21]], rgb(0xd0d2d0), 9);
                else torno(pm, y + .025, q, [[.1, 0], [.1, .2], [.09, .21], [0, .21]], rgb(0xd0d2d0), 9);
              }
            } else {
              const cor = r > .72 ? [rgb(0x2b5fa8), rgb(0xc4302c), rgb(0x3a8a4a)][i % 3] : CARTAO.map(v => v * (.82 + hash(i, k) * .28));
              if (along) b(s, e, y + .025, y + .025 + hh, P0 + .03, P0 + .03 + pd, cor);
              else b(P0 + .03, P0 + .03 + pd, y + .025, y + .025 + hh, s, e, cor);
            }
            s = e + .03;
          }
        }
        if (along) movel(x0 + .1, (z0 + z1) / 2, x1 - .1, (z0 + z1) / 2, h, (z1 - z0) / 2 + .02);
        else movel((x0 + x1) / 2, z0 + .1, (x0 + x1) / 2, z1 - .1, h, (x1 - x0) / 2 + .02);
      };
      estanteMetal(X1 - .62, X1 - .04, -3.4, -1.0, 2.0, 5, 3);
      estanteMetal(X1 - .62, X1 - .04, -6.0, -3.6, 2.0, 5, 11);
      estanteMetal(X1 - .62, X1 - .04, -8.6, -6.2, 2.0, 5, 19);
      estanteMetal(17.0, 18.7, ZF + .05, ZF + .6, 2.0, 5, 27);
      estanteMetal(18.9, 20.6, ZF + .05, ZF + .6, 2.0, 5, 35);

      // Barris de cerveja e grades de garrafas do bar
      for (const [x, z, y] of [[16.0, -6.0, 0], [16.45, -6.0, 0], [16.9, -6.0, 0], [16.0, -6.45, 0], [16.45, -6.45, 0], [16.22, -6.22, .66]]) {
        torno(x, y, z, [[.2, 0], [.21, .05], [.2, .1], [.2, .5], [.21, .55], [.2, .6], [.06, .62], [.06, .66], [0, .66]], INOX, 12);
      }
      movel(15.95, -6.22, 16.95, -6.22, 1.3, .42);
      for (let col = 0; col < 2; col++) for (let k = 0; k < 4; k++) {
        const x = 15.55 + col * .45, z = -4.0, cor = (k + col) % 2 ? rgb(0x2f7a3a) : rgb(0xb3262a);
        b(x - .2, x + .2, k * .29, k * .29 + .27, z - .15, z + .15, cor);
        if (k === 3) for (let i = 0; i < 12; i++) torno(x - .15 + (i % 4) * .1, k * .29 + .2, z - .1 + ((i / 4) | 0) * .1, [[.028, 0], [.028, .06], [.012, .1], [0, .1]], rgb(0x4a2a14), 6);
      }
      movel(15.35, -4.0, 16.2, -4.0, 1.2, .2);

      // Carteiras velhas da antiga escola empilhadas (umas viradas ao contrário)
      const carteira = (x, z, y0, invertida) => {
        const tA = invertida ? y0 : y0 + .7, tB = tA + .04;
        b(x - .55, x + .55, tA, tB, z - .25, z + .25, MAD.map(v => v * .92));
        const l0 = invertida ? tB : y0, l1 = invertida ? tB + .7 : tA;
        for (const dx of [-.5, .5]) for (const dz of [-.2, .2]) b(x + dx - .02, x + dx + .02, l0, l1, z + dz - .02, z + dz + .02, FERRO);
      };
      for (const x of [19.0, 20.4]) {
        carteira(x, -5.4, 0, false);
        carteira(x, -5.4, .74, true);
        movel(x - .5, -5.4, x + .5, -5.4, 1.5, .3);
      }
      // Pilhas de cadeiras de plástico brancas
      for (const x of [21.55, 22.35]) {
        const z = -10.95;
        for (const dx of [-.2, .2]) for (const dz of [-.2, .2]) b(x + dx - .015, x + dx + .015, 0, .42, z + dz - .015, z + dz + .015, BRANCO);
        for (let k = 0; k < 8; k++) b(x - .23, x + .23, .42 + k * .07, .45 + k * .07, z - .23, z + .23, BRANCO.map(v => v * (k % 2 ? .97 : 1)));
        b(x - .23, x + .23, .45, 1.36, z - .26, z - .22, BRANCO);
        movel(x, z, x, z, 1.4, .3);
      }
      // Mesas articuladas encostadas à parede, arca congeladora e bandeira enrolada
      for (let k = 0; k < 3; k++) b(XR + .08 + k * .05, XR + .11 + k * .05, 0, .76, -6.2, -4.4, k % 2 ? rgb(0xcfc8b8) : MAD);
      movel(XR + .15, -6.1, XR + .15, -4.5, .8, .12);
      b(15.2, 16.5, 0, .85, ZF + .05, ZF + .75, rgb(0xecece8));
      b(15.2, 16.5, .85, .88, ZF + .05, ZF + .75, rgb(0xd8d8d2));
      movel(15.3, ZF + .4, 16.4, ZF + .4, .9, .36);
      b(X1 - .3, X1 - .27, 0, 2.3, -.55, -.52, rgb(0xd0d0cc));
      torno(X1 - .285, .5, -.535, [[.07, 0], [.09, .3], [.08, 1.4], [.07, 1.6], [0, 1.62]], VERDE, 9);
      // Escadote, balde e vassoura
      {
        const xA = 21.35, xB = 21.85, zF = -1.85, zT = -2.55, zM = -2.2, yM = 1.75;
        for (const x of [xA, xB]) { viga([x, 0, zF], [x, yM, zM], .022, INOX); viga([x, 0, zT], [x, yM, zM], .022, INOX); }
        for (const y of [.42, .84, 1.26]) { const z = lerp(zF, zM, y / yM); b(xA, xB, y, y + .03, z - .06, z + .06, INOX); }
        b(xA, xB, yM - .03, yM + .02, zM - .12, zM + .12, INOX);
        movel(xA, zM, xB, zM, 1.8, .38);
        torno(X1 - .35, 0, -10.0, [[.13, 0], [.16, .28], [0, .28]], rgb(0x2b5fa8), 10);
        b(X1 - .1, X1 - .08, 0, 1.4, -9.5, -9.48, rgb(0xb88a4a));
        b(X1 - .15, X1 - .03, 0, .08, -9.62, -9.36, rgb(0x2a2a2a));
      }
      lampada(17.6, H_RC, -3.2);
      lampada(21.0, H_RC, -6.8);
      lampada(17.8, H_RC, -9.8);
    }

    // =========================================================================
    // 7. 1.º ANDAR — SALAS FECHADAS (vê-se só pelas janelas: móveis tapados com lençóis)
    // =========================================================================
    {
      const yP = Y1;
      for (const [x, z, l, p, h] of [[4.4, -5.6, 2.2, 1.1, .78], [6.8, -9.6, 1.6, .7, 1.2], [19.6, -5.4, 2.4, 1.0, .8], [17.0, -9.8, 1.4, .6, 1.5]]) {
        b(x - l / 2, x + l / 2, yP, yP + h, z - p / 2, z + p / 2, LENCOL.map(v => v * (.95 + hash(x, z) * .06)));
        b(x - l / 2 - .03, x + l / 2 + .03, yP, yP + .1, z - p / 2 - .03, z + p / 2 + .03, LENCOL.map(v => v * .9));
      }
      for (const [x, z] of [[1.6, -10.6], [2.3, -10.6], [22.4, -1.6]]) {
        for (let k = 0; k < 6; k++) b(x - .21, x + .21, yP + .42 + k * .08, yP + .46 + k * .08, z - .2, z + .2, MAD);
        for (const dx of [-.19, .19]) for (const dz of [-.18, .18]) b(x + dx - .015, x + dx + .015, yP, yP + .42, z + dz - .015, z + dz + .015, MADE);
      }
      for (const [x, z] of [[3.0, -3.0], [6.4, -3.0], [3.0, -8.0], [6.4, -8.0], [17.6, -3.0], [21.2, -3.0], [17.6, -8.0], [21.2, -8.0]]) plafon(x, Y2, z, .5, .5);
    }

    // =========================================================================
    // 8. EXTERIOR: pendão do núcleo ao lado da porta principal (como na fotografia)
    // =========================================================================
    {
      const pA = PORTA[1] + .74, pB = PORTA[1] + 2.4;
      F_EXT(ext, PAP, pA, pB, .78, 1.5);
    }
    function F_EXT(G2, P2, u0, u1, y0, y1) {
      const d = .045, c = [.93, .93, .91];
      G2.quad([u0, y0, d], [u1, y0, d], [u1, y1, d], [u0, y1, d], c, P2.uv('bandeira', 0, 0), P2.uv('bandeira', 1, 0), P2.uv('bandeira', 1, 1), P2.uv('bandeira', 0, 1), [0, 0, 1]);
      for (const [x0, x1] of [[u0 - .02, u0 + .01], [u1 - .01, u1 + .02]]) G2.box((x0 + x1) / 2, y1 - .04, d - .01, x1 - x0, .08, .03, [.3, .3, .32], LU, 0, 1, 1, true);
    }

    // =========================================================================
    // 9. LUZ COZIDA NOS VÉRTICES
    // =========================================================================
    for (const k of [g, pp]) {
      for (let i = 0; i < k.nv; i++) {
        const x = k.p.a[i * 3], y = k.p.a[i * 3 + 1], z = k.p.a[i * 3 + 2];
        const nx = k.nr.a[i * 4] / 127, ny = k.nr.a[i * 4 + 1] / 127, nz = k.nr.a[i * 4 + 2] / 127;
        const pisoV = y >= Y1 - .12 ? 1 : 0;
        const dia = clamp(1 + z / 5.4, 0, 1) * .22;
        const fechado = pisoV && (x < XL - .1 || x > XR + .1);
        const L = fechado ? [.34 + dia, .33 + dia, .32 + dia] : [.27 + dia, .265 + dia, .255 + dia * 1.05];
        for (const [pL, X, Hh, Z, c, I] of LUZES) {
          const mesmoPiso = pL === pisoV;
          const escada = x > XL - .5 && x < SX1 + 1.2 && z > SZT - 1.2 && z < SZB + 1.2;
          const m = mesmoPiso ? 1 : escada ? .42 : .05;
          if (m < .07 || fechado) continue;
          const a = X - x, e = Hh - y, o = Z - z, D = a * a + e * e + o * o;
          if (D > 95) continue;
          const l = Math.sqrt(D) || 1;
          const v = m * I * (.28 + .72 * Math.max(0, (a * nx + e * ny + o * nz) / l)) / (1 + .22 * D);
          for (let j = 0; j < 3; j++) L[j] += c[j] * v;
        }
        for (let j = 0; j < 3; j++) k.c.a[i * 4 + j] = Math.min(255, k.c.a[i * 4 + j] * Math.min(L[j], 1.15));
      }
    }

    const bola = new THREE.Sphere(new THREE.Vector3(this.cx, this.FL + 3.5, this.cz), 18);
    const junta = (ge, m, far = 135, near) => {
      if (ge.empty) return;
      const k = new THREE.Mesh(ge.build(), m);
      k.boundingSphere = bola;
      k.frustumCulled = false;
      k.userData.far = far;
      if (near) k.userData.near = near;
      w.cull.push(k);
      raiz.add(k);
      return k;
    };
    const bas = o => new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, ...o });
    junta(g, bas({ map: w.A.tex, alphaTest: .42 }), 140);
    junta(pp, bas({ map: PAP.t }), 95);
    junta(lamp, bas({}), 140);
    junta(ext, bas({ map: PAP.t }), 140);
    const vMesh = junta(vg, w.mVidro, 75);
    if (vMesh) vMesh.renderOrder = 6;

    // De muito longe, fundo escuro na porta principal
    {
      const o = new Geo({ uv: 2 });
      o.box((PORTA[0] + PORTA[1]) / 2, 0, -.32, PORTA[1] - PORTA[0], H_PORTA, .02, [.14, .16, .14], LU);
      junta(o, bas({}), 1e9, 140);
    }

    // =========================================================================
    // 10. PORTAS: principal verde (dupla), portão do jardim e porta de serviço das traseiras
    // =========================================================================
    this.folhas = [1, -1].map(s => {
      const l = (PORTA[1] - PORTA[0]) / 2 - .025;
      const o = new THREE.Group(), q = new Geo({ uv: 2 });
      const bx = (x0, x1, y0, y1, z0, z1, col) => q.box(s * (x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, col, pb, 0, 1, 1, true);
      bx(0, l, .02, H_PORTA - .02, -.026, .026, VERDE_P);
      for (const [ya, yb] of [[.18, 1.02], [1.18, H_PORTA - .18]]) {
        bx(.10, l - .10, ya, yb, -.035, .035, VERDE_PE);
        bx(.15, l - .15, ya + .05, yb - .05, -.042, .042, VERDE_P.map(v => v * 1.05));
      }
      for (const zz of [.055, -.055]) {
        q.box(s * (l - .14), 1.02, zz, .045, .11, .028, FERRO, pb, 0, 1, 1, true);
        q.box(s * (l - .14), .96, zz * 1.15, .07, .07, .016, FERRO, pb, 0, 1, 1, true);
      }
      o.add(new THREE.Mesh(q.build(), w.mat.dentro));
      o.position.set(s > 0 ? PORTA[0] + .02 : PORTA[1] - .02, 0, -.10);
      raiz.add(o);
      o.s = s;
      o.puxa = l - .14;
      return o;
    });
    this.portaEscola = new PortaDupla(PORTA[0], PORTA[1], -.10, this.folhas);

    this.folhasPortao = [1, -1].map(s => {
      const l = (GATE_B - GATE_A) / 2 - .02, hP = 1.94;
      const o = new THREE.Group(), q = new Geo({ uv: 2 });
      const bx = (x0, x1, y0, y1, z0, z1, col) => q.box(s * (x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, col, pb, 0, 1, 1, true);
      bx(0, .05, .03, hP, -.024, .024, VPORTAO);
      bx(l - .05, l, .03, hP, -.024, .024, VPORTAO);
      bx(0, l, .03, .08, -.024, .024, VPORTAO);
      bx(0, l, hP - .05, hP, -.024, .024, VPORTAO);
      bx(.04, l - .04, .07, .50, -.014, .014, VPORTAO.map(v => v * .94));
      bx(0, l, 1.04, 1.09, -.022, .022, VPORTAO);
      for (let i = 1; i <= 4; i++) {
        const u = lerp(.05, l - .05, i / 5);
        bx(u - .010, u + .010, .50, hP - .05, -.012, .012, VPORTAO);
      }
      bx(l - .14, l - .05, .96, 1.14, -.03, .03, FERRO);
      for (const zz of [.05, -.05]) q.box(s * (l - .11), 1.03, zz, .09, .024, .024, FERRO, pb, 0, 1, 1, true);
      o.add(new THREE.Mesh(q.build(), w.mat.dentro));
      o.position.set(s > 0 ? GATE_A + .02 : GATE_B - .02, 0, 0);
      this.gMuro.add(o);
      o.s = s;
      o.puxa = l - .11;
      return o;
    });
    this.portaJardim = new PortaDupla(GATE_A, GATE_B, 0, this.folhasPortao);

    // Porta de serviço das traseiras (uma folha de tábuas pintada de verde) + soleira, patamar e degraus de cimento
    {
      const { a, c } = this.tr, l = c - a - .03, zD = -.09, q = new Geo({ uv: 2 });
      const bx = (x0, x1, y0, y1, z0, z1, col) => q.box((x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, col, pb, 0, 1, 1, true);
      bx(0, l, .02, H_TR - .02, -.025, .025, VERDE_P);
      for (const zz of [-1, 1]) {
        for (let i = 1; i < 6; i++) bx(l * i / 6 - .006, l * i / 6 + .006, .08, H_TR - .08, zz * .026 - .003, zz * .026 + .003, VERDE_PE);
        bx(.06, l - .06, .25, .33, zz * .03 - .006, zz * .03 + .006, VERDE_PE);
        bx(.06, l - .06, H_TR - .35, H_TR - .27, zz * .03 - .006, zz * .03 + .006, VERDE_PE);
        bx(l - .16, l - .06, .98, 1.02, zz * .045 - .015, zz * .045 + .015, FERRO);
      }
      bx(l - .14, l - .08, .9, .96, -.035, .035, LATAO);
      const o = new THREE.Group();
      o.add(new THREE.Mesh(q.build(), w.mat.dentro));
      o.position.set(a + .015, 0, zD);
      this.gTras.add(o);
      o.s = 1;
      o.puxa = l - .11;
      this.folhaTras = o;
      this.portaTras = new PortaDupla(a, c, zD, [o]);
      this.portaTras.m = c;

      const s = new Geo({ uv: 2 }), n = this.nDeg, hD = this.hDeg, fundo = -this.hTras - .6;
      const sb = (x0, x1, y0, y1, z0, z1, col) => s.box((x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, col, pb, 0, 1, 1, true);
      sb(a - .06, c + .06, -.06, .006, -.2, .05, PEDRA);
      sb(a - .35, c + .35, fundo, -.004, .05, this.dPat, PEDRA_E);
      for (let k = 1; k <= n; k++) {
        const d0 = this.dPat + (k - 1) * .3, d1 = this.dPat + k * .3;
        sb(a - .35, c + .35, fundo, -k * hD - .004, d0, d1, PEDRA_E.map(v => v * (.96 + hash(k, 2) * .05)));
        sb(a - .35, c + .35, -k * hD - .02, -k * hD + .002, d0 - .02, d0 + .03, PEDRA);
      }
      // Candeeiro de parede sobre a porta
      sb((a + c) / 2 - .09, (a + c) / 2 + .09, H_TR + .3, H_TR + .52, .02, .14, FERRO);
      s.box((a + c) / 2, H_TR + .33, .12, .12, .16, .04, [1, .93, .75], LU, 0, 1, 1, true);
      this.gTras.add(new THREE.Mesh(s.build(), w.mat.dentro));
    }
  }

  // Gente da casa: o empregado do bar e dois sócios a ver o jogo
  gente() {
    const N = this.G.npc;
    const cria = (k, x, y, z, h, look, pose) => {
      const [X, Z] = this.mundo(x, z), p = N[k] = new Person(X, Z, LOOK(look), { scale: 1 });
      p.h = this.rot(h); p.fixed = true; p.y = this.FL + y; p.casa = 1; p.quieto = 1;
      if (pose) p.setPose(pose);
      return p;
    };
    this.barman = cria('scp_barman', 3.7, 0, -9.55, 0, { tipo: 'homem', skin: 0xd2a07c, hair: 0x2a2018, top: 0x0b7a4a, leg: 0x23252a, shoe: 0x1b1714 });
    const looks = [
      { tipo: 'velhote', skin: 0xc08e6c, hair: 0x8c8a86, top: 0x2f6b45, leg: 0x4b4238, shoe: 0x2a1f18, hat: 0x35322e, boina: true },
      { tipo: 'homem', skin: 0xd9a27c, hair: 0x46301f, top: 0xe8e8e2, leg: 0x2b3446, shoe: 0x2a1f18 }
    ];
    this.cl = (this.lugarCl || []).slice(0, 2).map((s, i) => {
      const p = cria('scp_c' + i, s.lx, 0, s.lz, 0, looks[i], 'bench');
      p.x = s.x; p.z = s.z; p.h = s.h; s.p = p;
      return p;
    });
    this.cl.push(this.barman);
  }

  // Limita a câmara às paredes interiores quando o jogador está dentro
  tapa(x, z, X, Z) {
    const [a, p] = this.local({ x, z }), [c, q] = this.local({ x: X, z: Z });
    let t = p < -.3 && q > -.3 ? (-.3 - p) / (q - p) : 1;
    const fundo = a > RA && a < RB ? ZR - .05 : ZF + .12;
    for (const [u, v, L, s] of [
      [a, c, X0 + .12, -1], [a, c, X1 - .12, 1],
      [p, q, fundo, -1], [p, q, Z0 - .04, 1]
    ]) {
      if (s * (v - L) > 0 && s * (u - L) < 0) t = Math.min(t, (L - u) / (v - u));
    }
    return clamp(t, .05, 1);
  }

  passo(dt) {
    const G = this.G, P = G.P, d = Math.hypot(P.x - this.cx, P.z - this.cz);
    const vis = d < 160;
    for (const f of this.folhas) f.visible = vis;
    for (const f of this.folhasPortao) f.visible = vis;
    this.folhaTras.visible = vis;
    this.nivel = G.dentro ? 0 : this.zona(P);
    this.trava = 99;
    if (d > 75) return;

    const pessoas = [
      G.dentro || G.mont ? null : P,
      ...G.peds.filter(p => p.pose !== 'down' && (p.st === 'cop' || p.st === 'fight' || this.zona(p))),
      ...G.online.list
    ].filter(p => p && p.y < this.FL + 2.4);
    const som = (k, v) => G.snd.sfx(k, v);

    const genteEscola = pessoas.map(p => { const [x, z] = this.local(p); return { p, x, z, eu: p === P }; });
    this.portaEscola.passo(dt, genteEscola, som);
    this.trava = Math.min(this.trava, this.portaEscola.trava);

    const genteMuro = pessoas.map(p => { const [x, z] = this.localMuro(p); return { p, x, z, eu: p === P }; });
    this.portaJardim.passo(dt, genteMuro, som);
    this.trava = Math.min(this.trava, this.portaJardim.trava);

    const genteTras = pessoas.map(p => { const [x, z] = this.localTras(p); return { p, x, z, eu: p === P }; });
    this.portaTras.passo(dt, genteTras, som);
    this.trava = Math.min(this.trava, this.portaTras.trava);

    if (P.agarraPorta && (P.pose === 'down' || G.dentro)) P.agarra = P.agarra2 = P.agarraPorta = null;

    // Bar do núcleo: cumprimento à entrada e conversa de café
    const [x] = this.local(P), noBar = this.nivel === 1 && x < XL;
    if (noBar && !this.noBar && !(G.time - (this.olaT ?? -99) < 45) && !G.stars) {
      this.olaT = G.time;
      G.bubble(`${G.ola()}! ${pick(['Bem-vindo ao núcleo!', 'Senta-te, que o jogo já começou.', 'O que vai ser, uma imperial?'])}`, this.barman);
    }
    if (this.noBar && !noBar) this.fechaCarta();
    this.noBar = noBar;
    if (noBar && (this.cT = (this.cT ?? 12) - dt) < 0) {
      this.cT = 16 + Math.random() * 14;
      if (!G.carta && this.cl.length) G.bubble(pick([
        'Este ano é que é!', 'Grande golo, rapaz!', 'Ó árbitro, isso é penálti!', 'Mais uma imperial, se faz favor.',
        'Viste o jogo de domingo?', 'Esforço, dedicação, devoção e glória!', 'Para a semana vamos a Alvalade.', 'Isto hoje está bom é para o Sporting.'
      ]), pick(this.cl));
    }
  }

  limpa() { this.fechaCarta(); }

  rumo(p, alvo) {
    if (Math.abs(alvo.x - this.cx) + Math.abs(alvo.z - this.cz) > 65) return alvo;
    const a = this.zona(p), b = this.zona(alvo);
    if (a === b) return alvo;
    const [x, z] = this.local(p);
    const pt = (X, Z) => { const [q, r] = this.mundo(X, Z); return { x: q, z: r, meio: 1 }; };
    if (!a && Math.hypot(x - M, z) > 18) return alvo;
    if (a && b) return a === 1 ? (z < SZB - .2 && x > SX1 ? pt(11.4, -1.6) : pt(10.1, -1.8)) : (z > SZT ? pt(11.6, -9.4) : pt(10.1, -9.0));
    const al = Math.abs(x - M) < .5;
    return a ? (al || z > -.8 ? pt(M, 1.5) : pt(M, -1.2)) : (al && z < 1.8 ? pt(M, -1.2) : pt(M, 1.4));
  }

  pede() {
    const G = this.G, P = G.P;
    P.h = this.rot(Math.PI);
    this.abreCarta('Bar do Núcleo Sportinguista', 'Ao balcão', CARTA, i => {
      if (P.comeT > 0) return;
      if (G.fome > 94 && G.sede > 94 && P.hp > 95) { G.hud.toast('Estás cheio. Volta mais logo.'); return; }
      if (!G.paga(i.p)) return;
      G.fome = clamp(G.fome + i.f, 0, 100);
      G.sede = clamp(G.sede + i.s, 0, 100);
      P.hp = Math.min(100, P.hp + 10 + i.f * .4);
      P.comeT = 1.15; P.comeV = 1;
      G.bubble(pick(['Aqui tens!', 'É para já.', 'Saúde, e viva o Sporting!']), this.barman);
      G.save();
    });
  }

  interage(E) {
    const G = this.G, P = G.P;
    if (P.pose === 'bench') return 'Anda para te levantares';
    const [x, z] = this.local(P), n = this.nivel;

    if (n === 1 && x < BAL[1] + .3 && z > BAL[2] && z < BAL[2] + 1.15) {
      if (E) this.pede();
      return 'E: pedir ao balcão';
    }
    if (n === 1 && x < 1.6 && z < -3.5 && z > -5.4) {
      if (E) G.hud.toast(pick([
        'Canto para o Sporting... cabeceamento... GOLO!',
        'Remate de fora da área, a bola passa ao lado do poste.',
        'Livre perigoso à entrada da área. O núcleo inteiro de pé!',
        'Está 2-1 para o Sporting aos 67 minutos.'
      ]));
      return 'E: ver o jogo';
    }
    if (n === 1 && Math.hypot(x - MATRA[0], z - MATRA[1]) < 1.15) {
      if (E) {
        G.snd.sfx('hit', .3);
        const a = 1 + (Math.random() * 6 | 0), b = Math.random() * 6 | 0;
        G.hud.toast(a > b ? `Ganhaste nos matraquilhos por ${a}-${b}!` : `Perdeste nos matraquilhos por ${a}-${b}...`);
      }
      return 'E: jogar matraquilhos';
    }
    if (n === 2 && z < SUP_P[0] + .4 && z > SUP_P[1] - .4 && (x < XL + 1.0 || x > XR - 1.0)) {
      if (E) { G.snd.sfx('door', .5); G.hud.toast('A sala está fechada à chave.'); }
      return 'E: abrir a porta';
    }

    const pisoAtual = n === 2 ? 1 : 0;
    let melhor = null, bd = .95;
    for (const q of this.lugares) {
      if (q.p || q.piso !== pisoAtual) continue;
      const dd = Math.hypot(q.x - P.x, q.z - P.z);
      if (dd < bd) { bd = dd; melhor = q; }
    }
    if (melhor) {
      if (E) {
        P.x = melhor.x; P.z = melhor.z; P.y = melhor.y; P.h = melhor.h;
        P.vx = P.vz = 0; P.setPose('bench');
        melhor.p = P; G.sitQ = melhor;
      }
      return 'E: sentar';
    }
    return '';
  }
}
