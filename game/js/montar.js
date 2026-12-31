import { banco } from './vehicles.js';
import { clamp, lerp, damp, wrap } from './util.js';

// Entrar e sair dos veículos: ir até à porta, abrir, sentar e fechar.
// G.mont guarda o que está a decorrer: { v, n: lugar (0 é o volante), s: lado (1 é o do condutor), fase: 'ir' | 'abre' | 'entra' | 'fecha', ou 'sai' | 'bate', t }
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const tipo = t => t.bike ? 'mota' : t.open ? 'trator' : 'carro';
const DUR = { carro: [.64, .68], mota: [.1, .6], trator: [.16, .85] }; // segundos para abrir e para sentar
// onde se põe quem vai entrar, em medidas do veículo: um pouco atrás da porta, para ela poder abrir
export const sitio = (t, s, n = 0) => t.bike ? [s * .5, banco(t, n)[2]] : n > 1 ? [s * (t.w / 2 + .42), banco(t, n)[2] - .1] : t.open ? [s * 1.2, t.seat[2] + .85] : [s * (t.w / 2 + .46), t.porta.zr - .16];
const mundo = (v, [x, z]) => { const S = Math.sin(v.h), C = Math.cos(v.h); return [v.x + C * x + S * z, v.z - S * x + C * z]; };
// onde fica quem fecha a porta por fora: para lá do arco que ela faz
const fora = (t, s) => [s * (t.w / 2 + .8), t.porta.zr + .05];
const cabe = (G, v, s) => { const [x, z] = mundo(v, fora(v.t, s)); return v.speed < .6 && !G.w.push(x, z, .28).n && G.w.ray(G.P.x, G.P.z, x, z, G.P.y + 1) >= 1 && !G.cars.some(c => c !== v && Math.hypot(c.x - x, c.z - z) < 4 && G.carPush(c, { x, z, y: v.y }, .15)); };
const livre = (G, v, s, n) => { const [x, z] = mundo(v, sitio(v.t, s, n)); return !G.w.push(x, z, .3).n && G.w.ray(v.x, v.z, x, z, v.y + 1) >= 1 && !G.cars.some(c => c !== v && Math.hypot(c.x - x, c.z - z) < 4 && G.carPush(c, { x, z, y: v.y }, .15)); };
const abre = (v, s) => { if (!v.t.porta) return; if (v.porta) { v.porta.to = 1; v.porta.s = s; v.porta.devagar = v.porta.vel = 0; } else v.porta = { s, a: 0, to: 1, de: 0 }; };
const fecha = v => { if (v.porta) v.porta.to = 0; };

// do lado errado do carro: por onde se passa para lhe dar a volta, pela frente ou por trás, conforme o que estiver mais perto
const volta = (v, m, s, P) => {
  const t = v.t; if (t.bike) return null; const S = Math.sin(v.h), C = Math.cos(v.h), dx = P.x - v.x, dz = P.z - v.z, x = (dx * C - dz * S) * s, z = dx * S + dz * C, W = t.w / 2 + .5, L = t.half + t.r + .5; if (x > t.w / 2 + .1) return null;
  m.ponta ||= z < .2 ? -1 : 1; return mundo(v, z * m.ponta > L - .3 ? [s * W, m.ponta * L] : [-s * W, m.ponta * L]);
};
const lado = n => n === 1 || n === 3 ? -1 : 1, existe = (G, v) => G.cars.includes(v) || G.online.cars.includes(v);
export function comeca(G, v, n = 0) {
  const P = G.P, k = -Math.cos(v.h) * (P.x - v.x) + Math.sin(v.h) * (P.z - v.z) < 0 ? 1 : -1, aqui = Math.cos(v.h) * (P.x - v.x) - Math.sin(v.h) * (P.z - v.z) >= 0 ? 1 : -1, serve = s => s === aqui || livre(G, v, s, n), s = v.t.bike || v.t.open ? [k, -k].find(s => livre(G, v, s, n)) : (n ? [lado(n)] : [1, -1]).find(serve);   // do lado onde já estou, a porta serve sempre, mesmo que haja pouco espaço
  if (P.pose) P.setPose(null); P.air = P.prep = P.cai = P.agacha = P.baixo = P.baixa = 0;
  if (s === undefined) { G.senta(v, n); return; } // encostado dos dois lados: entra como dantes
  v.caida = 0; G.mont = { v, n, s, fase: 'ir', t: 0, ai: n ? null : v.ai }; if (v.ai && !n) { v.ai = null; v.thr = v.steer = 0; v.hand = 1; }
}
export function sai(G, v, n = 0) {
  const s = [lado(n), -lado(n)].find(s => livre(G, v, s, n)); if (s === undefined) return false; if (n < 2) abre(v, s); const P = G.P; P.setPose('monta'); P.m = { q: 1, r: 0, s, k: tipo(v.t), pe: v.t.pe }; P.vx = P.vz = P.anim = 0; G.mont = { v, n, s, fase: 'sai', t: 0, porta: n < 2 && !!v.porta }; coloca(G, v, s, 1, n); if (!v.t.bike) G.snd.sfx('door'); return true;
}
export function desiste(G) { const m = G.mont, P = G.P; if (!m) return; G.mont = null; P.m = P.agarra = P.agarra2 = null; if (m.n < 2) fecha(m.v); if (P.pose === 'monta') P.setPose(null); if (m.ai && m.v.driver && !m.v.ai) { m.v.ai = m.ai; m.v.hand = 0; } }

// põe a pessoa no caminho entre o chão (q = 0) e o banco (q = 1)
function coloca(G, v, s, q, n, P = G.P) {
  const t = v.t, [x0, z0] = sitio(t, s, n), k = tipo(t), [bx, by, bz] = banco(t, n), x1 = k === 'carro' ? Math.abs(bx) * s : bx, e = sm(0, 1, q), xm = k === 'carro' ? s * (t.w / 2 + .2) : lerp(x0, x1, .5), zm = k === 'carro' ? lerp(z0, bz, .8) : lerp(z0, bz, .5);
  const [x, z] = mundo(v, [lerp(lerp(x0, xm, e), lerp(xm, x1, e), e), lerp(lerp(z0, zm, e), lerp(zm, bz, e), e)]), sob = k === 'trator' ? sm(.1, .75, q) : k === 'mota' ? sm(.35, 1, q) : sm(.25, .95, q); P.x = x; P.z = z; P.y = lerp(G.w.H(x, z, v.y), v.y + by, q <= 0 ? 0 : sob);
  P.h = v.h - s * (k === 'mota' ? .35 : 1.15) * (1 - sm(.1, .8, q));
}
// A mão agarra o puxador e vai com ele enquanto a porta abre; larga-a a meio, já com o cotovelo dobrado para trás
// Ponto da porta no mundo, com a abertura que ela tem agora. r: distância à dobradiça; f: para fora (+) ou para dentro (-) da chapa
const naPorta = (v, s, r, y, f) => { const p = v.t.porta, a = v.porta?.a || 0, e = a * a * (3 - 2 * a) * 1.12, S = Math.sin(e), C = Math.cos(e), X = s * (p.X + f * C + r * S), z = p.zf - r * C + f * S, M = v.mat.elements; return [0, 1, 2].map(i => M[i] * X + M[4 + i] * y + M[8 + i] * z + M[12 + i]); };
const pega = (v, s) => { const p = v.t.porta; return naPorta(v, s, (p.zf - p.zr) * .5, p.yb + (p.ym - p.yb) * .68, -.17); }; // a pega do lado de dentro
function puxador(v, P, s, q) {
  const p = v.t.porta, a = v.porta?.a || 0; P.m.alvo = naPorta(v, s, p.zf - p.zr - .13, p.ym - .085, .035);
  P.m.garra = sm(.04, .32, q) * (1 - sm(.5, .85, a)); P.m.puxa = sm(.12, .75, a);
}
export function passo(G, dt) {
  const m = G.mont, v = m.v, n = m.n || 0, P = G.P, t = v.t, s = m.s, k = tipo(t), [ta, te] = DUR[k]; m.t += dt; if (v.porta) { porta(v, dt, G); if (v.porta) v.porta.ja = 1; } // a porta anda antes da mão, para irem juntas
  if (P.pose === 'down' || v.hp <= 0 || !existe(G, v)) return desiste(G);
  if (m.fase === 'ir') {
    const fim = mundo(v, sitio(t, s, n)), d = Math.hypot(fim[0] - P.x, fim[1] - P.z), [x, z] = volta(v, m, s, P) || fim, dx = x - P.x, dz = z - P.z, [ax, ay] = G.axes(); const chega = d < .22 || d < 1.3 && m.t > .7 && (m.ulD ?? 9) - d < .25 * dt || d < 1.3 && m.t > 3; m.ulD = d; if (!chega && m.t > (v.driver ? 5.5 : 4.5) || d > 8 || m.t > .35 && Math.hypot(ax, ay) > .6) return desiste(G);
    if (chega && v.speed < .8) { m.fase = 'abre'; m.t = 0; m.x = P.x; m.z = P.z; m.h = P.h; P.vx = P.vz = P.anim = 0; P.setPose('monta'); P.m = { q: 0, r: 0, s, k, pe: v.t.pe }; return; }
    const sp = Math.min(4.8, 1 + d * 3.4), a = Math.atan2(dx, dz); P.vx = damp(P.vx, Math.sin(a) * sp, 14, dt); P.vz = damp(P.vz, Math.cos(a) * sp, 14, dt); P.x += P.vx * dt; P.z += P.vz * dt; const h = G.w.push(P.x, P.z, .3, P.y + .2); P.x = h.px; P.z = h.pz;
    for (const c of [...G.cars, ...G.online.cars]) if (Math.abs(c.x - P.x) < 5 && Math.abs(c.z - P.z) < 5) { const o = G.carPush(c, P, c === v ? .28 : .3); if (o) { // contorna o carro em vez de ficar preso à esquina
      P.x += o[0]; P.z += o[1]; const l = Math.hypot(...o) || 1, tx = -o[1] / l, tz = o[0] / l, g = Math.sign(tx * dx + tz * dz) || 1; P.x += tx * g * sp * .6 * dt; P.z += tz * g * sp * .6 * dt; } }
    P.y = G.w.H(P.x, P.z, P.y); P.anim = Math.hypot(P.vx, P.vz); P.h += wrap(a - P.h) * (1 - Math.exp(-12 * dt)); return;
  }
  if (m.fase === 'abre') {
    const q = clamp(m.t / ta, 0, 1), [x, z] = mundo(v, sitio(t, s, n)), e = sm(0, .5, q); P.x = lerp(m.x, x, e); P.z = lerp(m.z, z, e); P.y = G.w.H(P.x, P.z, P.y); P.h = m.h + wrap(v.h - s * (k === 'mota' ? .35 : 1.15) - m.h) * sm(0, .7, q); P.m.r = sm(0, k === 'carro' ? .32 : .4, q); if (k === 'carro' && n < 2) puxador(v, P, s, q);
    if (!m.tem && q > .35) { m.tem = 1; if (!n && !(v.driver && v.driver !== P && !v.driver.jog)) G.toma(v); if (n < 2) { abre(v, s); if (v.porta) { v.porta.devagar = 1; m.porta = 1; } } if (!t.bike) G.snd.sfx('door'); } if (q >= 1) { m.t = 0; P.m.alvo = null; if (!n && v.driver && v.driver !== P && !v.driver.jog) { m.fase = 'puxa'; m.vitima = G.arranca(v); m.h = P.h; G.snd.sfx('hit', .35); } else m.fase = 'entra'; } return;
  }
  if (m.fase === 'puxa') return puxa(G, m, dt);
  if (m.fase === 'entra') { const q = clamp(m.t / te, 0, 1); P.m.q = q; P.m.r = 1 - sm(0, .3, q); if (P.m.alvo) P.m.garra = 0; coloca(G, v, s, q, n); if (q >= 1) { if (m.porta && v.porta) { m.fase = 'fecha'; m.t = 0; P.m.r = 0; } else { G.mont = null; P.m = null; G.senta(v, n); } } return; }
  if (m.fase === 'fecha') { // já sentado: debruça-se, agarra a pega de dentro e puxa a porta
    coloca(G, v, s, 1, n); const a = v.porta?.a || 0, w = sm(0, .24, m.t); if (m.t > .25 && v.porta) { v.porta.to = 0; v.porta.vel = 2.7; } P.agarra = { g: s, alvo: pega(v, s), w, fora: w * sm(0, .95, a), polo: [s * .35, -.75, -.5] };
    if (a < .16 || m.t > 1.2) { G.mont = null; P.m = null; if (v.porta && !n) { v.porta.de = s; v.porta.x = 0; } fecha(v); G.senta(v, n); P.agarra = null; } return;
  }
  if (m.fase === 'bate') { // cá fora: dá um passo para trás da porta e empurra-a
    const [ax, ay] = G.axes(), a = v.porta?.a || 0; if (Math.hypot(ax, ay) > .5 || !v.porta || a < .1 || m.t > 1.4) { G.mont = null; P.agarra = null; P.anim = 0; fecha(v); return; }
    const [x, z] = mundo(v, fora(t, s)), e = sm(0, .3, m.t), px = P.x, pz = P.z, p = t.porta; P.x = lerp(m.x, x, e); P.z = lerp(m.z, z, e); P.y = G.w.H(P.x, P.z, P.y); P.anim = Math.min(1.7, Math.hypot(P.x - px, P.z - pz) / Math.max(dt, .001)); if (P.anim < .15) P.anim = 0;
    P.h += wrap(v.h - s * lerp(.2, 1.35, sm(0, .75, 1 - a)) - P.h) * (1 - Math.exp(-17 * dt)); if (m.t > .3) { v.porta.to = 0; v.porta.vel = 2.5; } P.agarra = { g: s, alvo: naPorta(v, s, p.zf - p.zr - .1, p.ym - .03, .03), w: sm(.06, .28, m.t) * sm(.08, .3, a), empurra: sm(.1, .3, m.t) * sm(0, .5, a), polo: [s * .6, -.7, -.3] }; return;
  }
  const q = 1 - clamp((m.t - (m.porta ? .16 : 0)) / (te * .85), 0, 1); P.m.q = q; coloca(G, v, s, q, n); if (m.porta && v.porta) { const a = v.porta.a, w = 1 - sm(.25, .75, a); P.agarra = w > 0 ? { g: s, alvo: pega(v, s), w, fora: .5 * w * sm(0, .5, a), polo: [s * .35, -.75, -.5] } : null; }
  if (q <= 0) { P.m = P.agarra = null; P.setPose(null); if (m.porta && v.porta && cabe(G, v, s)) { m.fase = 'bate'; m.t = 0; m.x = P.x; m.z = P.z; } else { G.mont = null; P.h = v.h - s * .9; if (n < 2) fecha(v); } }
}
// Agarra quem vai ao volante pela roupa, puxa-o cá para fora, roda com o balanço e larga-o no chão atrás da porta
function puxa(G, m, dt) {
  const { v, s, vitima: p } = m, P = G.P, t = v.t, T = 1.15, u = clamp(m.t / T, 0, 1), [bx, by, bz] = banco(t, 0), W = t.w / 2, B = t.bike ? .3 : W, [x0, z0] = sitio(t, s, 0), fim = [s * (B + 2.05), z0 - .5], meio = [s * (B + .8), bz + .28], e = sm(.16, .74, u), a = lerp(Math.abs(bx) * s, meio[0], e), b = lerp(meio[0], fim[0], e), c = lerp(bz, meio[1], e), d = lerp(meio[1], fim[1], e);
  const [x, z] = mundo(v, [lerp(a, b, e), lerp(c, d, e)]), rc = sm(.1, .4, u) * (1 - sm(.8, 1, u)), [cx, cz] = mundo(v, [x0 - s * .06 * rc, z0 - .3 * rc]); P.x = cx; P.z = cz; P.y = G.w.H(cx, cz, v.y); P.m.q = 0; P.m.r = .55 * (1 - sm(.5, .9, u));
  if (p.pose === 'puxado') { p.x = x; p.z = z; p.pu = sm(.12, .6, u); p.y = lerp(v.y + by, G.w.H(x, z, v.y), sm(.3, .66, u)); p.h = v.h - s * Math.PI / 2 * sm(.1, .55, u); if (u > .6) { p.setPose('down'); p.levanta = 2.8; p.down = p.morto ? 1 : 0; const o = v.h + s * Math.PI / 2; p.vx = (Math.sin(o) - Math.sin(v.h) * .5) * 2.6; p.vz = (Math.cos(o) - Math.cos(v.h) * .5) * 2.6; if (p.st === 'puxado') p.st = 'flee'; p.fa = o; p.ft = 7; G.snd.sfx('hit', .7); for (let i = 0; i < 6; i++) G.smoke.emit({ x: p.x, y: p.y + .15, z: p.z, vx: (Math.random() - .5) * 2, vy: .5, vz: (Math.random() - .5) * 2, life: .5, s: .25, grow: .8, a: .3, r: .7, gg: .66, b: .6 }); } }
  // o corpo vira-se atrás de quem se puxa e volta à porta
  const alvo = Math.atan2(p.x - P.x, p.z - P.z), k = sm(.12, .5, u) * (1 - sm(.74, 1, u)); P.h = m.h + clamp(wrap(alvo - m.h), -2.1, 2.1) * k * .85; const w = sm(.02, .16, u) * (1 - sm(.55, .66, u)), S = Math.sin(p.h), C = Math.cos(p.h), y = p.y + lerp(.42, 1.18, sm(.05, .5, u)) , mao = g => ({ g, alvo: [p.x + C * .13 * g * -s + S * .12, y, p.z - S * .13 * g * -s + C * .12], w, polo: [g * .8, -.6, -.4], empurra: .5 * sm(.02, .2, u) * (1 - sm(.2, .5, u)) }); P.agarra = w > .01 ? mao(s) : null; P.agarra2 = w > .01 ? mao(-s) : null;
  if (u >= 1) { m.fase = 'entra'; m.t = 0; m.vitima = null; P.agarra = P.agarra2 = null; P.m.r = 0; }
}
// ---------- os guardas entram e saem do carro com os mesmos gestos. p.dc: { v, n, s, fase: 'sai' | 'bate' | 'abre' | 'entra', t }. Um de cada vez: v.tranca é quem está a usar a porta
export const portaDe = (G, v, p, n) => { const k = Math.cos(v.h) * (p.x - v.x) - Math.sin(v.h) * (p.z - v.z) >= 0 ? 1 : -1, s = [k, -k].find(s => livre(G, v, s, n)) ?? k; return { s, em: mundo(v, sitio(v.t, s, n)) }; };
export function desce(G, v, p, n) {
  const s = [lado(n), -lado(n)].find(s => livre(G, v, s, n)); if (s === undefined) return false; abre(v, s); p.setPose('monta'); p.m = { q: 1, r: 0, s, k: tipo(v.t), pe: v.t.pe }; p.vx = p.vz = p.anim = 0; p.dc = { v, n, s, fase: 'sai', t: 0 }; v.tranca = p; coloca(G, v, s, 1, n, p); if (Math.hypot(v.x - G.focus().x, v.z - G.focus().z) < 45) G.snd.sfx('door'); return true;
}
export function sobe(G, v, p, n, s) { p.setPose('monta'); p.m = { q: 0, r: 0, s, k: tipo(v.t), pe: v.t.pe }; p.vx = p.vz = p.anim = 0; p.dc = { v, n, s, fase: 'abre', t: 0, x: p.x, z: p.z, h: p.h }; v.tranca = p; }
export function larga(p) { const m = p.dc; if (!m) return; if (m.v.tranca === p) m.v.tranca = null; if (m.v.porta && m.v.porta.s === m.s) m.v.porta.to = 0; p.dc = p.m = p.agarra = null; if (p.pose === 'monta') p.setPose(null); }
// devolve 'fora' ou 'dentro' quando acaba
export function agente(G, p, dt) {
  const m = p.dc, { v, n, s } = m, t = v.t, [ta, te] = DUR.carro; m.t += dt; if (v.hp <= 0 || !existe(G, v) || v.speed > 1.6 || v.cp) { const q = p.m.q; larga(p); if (q > .3) { [p.x, p.z] = mundo(v, sitio(t, s, n)); } p.y = G.w.H(p.x, p.z, p.y); return 'fora'; }
  if (m.fase === 'sai') {
    const q = 1 - clamp((m.t - .16) / (te * .85), 0, 1), a = v.porta?.a || 0, w = 1 - sm(.25, .75, a); p.m.q = q; coloca(G, v, s, q, n, p); p.agarra = v.porta && w > 0 ? { g: s, alvo: pega(v, s), w, fora: .5 * w * sm(0, .5, a), polo: [s * .35, -.75, -.5] } : null;
    if (q <= 0) { p.m = p.agarra = null; p.setPose(null); if (v.porta) { m.fase = 'bate'; m.t = 0; m.x = p.x; m.z = p.z; } else { larga(p); return 'fora'; } } return;
  }
  if (m.fase === 'bate') { // dá um passo atrás e empurra a porta, já a olhar para quem persegue
    const a = v.porta?.a || 0; if (!v.porta || a < .1 || m.t > 1.2) { larga(p); p.anim = 0; return 'fora'; } const [x, z] = mundo(v, fora(t, s)), e = sm(0, .26, m.t), px = p.x, pz = p.z, o = t.porta; p.x = lerp(m.x, x, e); p.z = lerp(m.z, z, e); { const h = G.w.push(p.x, p.z, .28, p.y + .2); p.x = h.px; p.z = h.pz; } p.y = G.w.H(p.x, p.z, p.y); p.anim = Math.min(1.7, Math.hypot(p.x - px, p.z - pz) / Math.max(dt, .001)); if (p.anim < .15) p.anim = 0;
    p.h += wrap(v.h - s * lerp(.2, 1.35, sm(0, .75, 1 - a)) - p.h) * (1 - Math.exp(-17 * dt)); if (m.t > .22) { v.porta.to = 0; v.porta.vel = 3; } p.agarra = { g: s, alvo: naPorta(v, s, o.zf - o.zr - .1, o.ym - .03, .03), w: sm(.04, .2, m.t) * sm(.08, .3, a), empurra: sm(.08, .24, m.t) * sm(0, .5, a), polo: [s * .6, -.7, -.3] }; return;
  }
  if (m.fase === 'abre') {
    const q = clamp(m.t / ta, 0, 1), [x, z] = mundo(v, sitio(t, s, n)), e = sm(0, .5, q); p.x = lerp(m.x, x, e); p.z = lerp(m.z, z, e); p.y = G.w.H(p.x, p.z, p.y); p.h = m.h + wrap(v.h - s * 1.15 - m.h) * sm(0, .7, q); p.m.r = sm(0, .32, q); puxador(v, p, s, q); if (!m.tem && q > .35) { m.tem = 1; abre(v, s); v.porta.devagar = 1; if (Math.hypot(v.x - G.focus().x, v.z - G.focus().z) < 45) G.snd.sfx('door'); } if (q >= 1) { m.t = 0; m.fase = 'entra'; p.m.alvo = null; } return;
  }
  const q = clamp(m.t / te, 0, 1); p.m.q = q; p.m.r = 1 - sm(0, .3, q); coloca(G, v, s, q, n, p); if (q >= 1) { larga(p); return 'dentro'; }
}
// a porta move-se sozinha até onde lhe mandaram
export function porta(v, dt, G) { const p = v.porta; if (p.ja) { p.ja = 0; return; } p.a = clamp(p.a + (p.to ? p.devagar ? 2.9 : 4.2 : -(p.vel || 4.6)) * dt, 0, 1); if (p.x !== undefined) p.x = Math.min(1, p.x + dt * 5); if (!p.to && p.a <= 0) { v.porta = null; if (Math.hypot(v.x - G.P.x, v.z - G.P.z) < 25) G.snd.sfx('door'); } }
