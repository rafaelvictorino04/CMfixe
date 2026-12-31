// Matrículas: 80 em cada 100 portuguesas e 20 espanholas, que há sempre muitos espanhóis em Campo Maior. Números inventados, com o feitio certo para a idade de cada carro.
// O número da chapa vai escondido nos dois bits mais baixos de cada cor do carro (0 a 63): não se vê, e assim a mesma chapa aparece a todos os jogadores sem mandar mais nada pela rede.
import { THREE } from './util.js';
const LP = 'ABCDEFGHIJLMNOPQRSTUVXZ', LE = 'BCDFGHJKLMNPRSTVWXYZ', COL = 4, LIN = 18, CW = 256, CH = 56, FIXAS = 64;
// tipos: a (até 1992), b (1992 a 2005), c (2005 a 2020), d (desde 2020); e: espanholas até 2000; f: espanholas desde 2000
const GRUPOS = { a: [0, 8], b: [8, 22], c: [22, 38], d: [38, 48], e: [48, 52], f: [52, 60] }, ESPECIAL = { bm118: 60, panda: 61, guarda: 62 };
const lista = (() => { let s = 20291; const r = n => { s = (s * 48271) % 2147483647; return s % n; }, d2 = () => String(r(100)).padStart(2, '0'), l = (A, n) => Array.from({ length: n }, () => A[r(A.length)]).join(''), ano = (a, b) => [a + r(b - a + 1), 1 + r(12)], F = { a: () => ({ t: `${'BCDEFGHILMNOPQRSTUVX'[r(20)]}${LP[r(23)]}-${d2()}-${d2()}` }), b: () => ({ t: `${d2()}-${d2()}-${'ABCDEFGHIJLMNOPQRSTUVXZ'[r(23)]}${LP[r(23)]}`, a: ano(98, 104) }), c: () => ({ t: `${d2()}-${'ABCDEFGHIJLMNOPQRSTUVXZ'[r(23)]}${LP[r(23)]}-${d2()}`, a: ano(105, 119) }), d: () => ({ t: `A${LP[r(20)]} ${d2()} ${l(LP, 2)}` }), e: () => ({ t: `${['BA', 'BA', 'BA', 'CC'][r(4)]} ${1000 + r(8999)} ${l('ABCDFGHJKLMNPRST', 1 + r(2))}`, e: 1 }), f: () => ({ t: `${String(r(10000)).padStart(4, '0')} ${'BCDFGHJKLM'[r(10)]}${l(LE, 2)}`, e: 1 }) }, L = []; for (const k in GRUPOS) for (let i = GRUPOS[k][0]; i < GRUPOS[k][1]; i++) L[i] = F[k](); L[60] = { t: '60-FQ-36', a: [108, 9] }; L[61] = { t: '31-CZ-47', a: [107, 2] }; L[62] = { t: 'GNR L-2036', g: 1 }; L[63] = { t: 'MirandaCar', g: 1 }; return L; })();
// que chapas pode ter um carro: era [primeiro grupo português, último]
export const chapaAoCalhas = (tipo, m, r = Math.random) => { if (ESPECIAL[tipo]) return ESPECIAL[tipo]; const [a, b] = m.era || 'bc', G = r() < .2 ? b === 'a' || b === 'b' && r() < .5 ? 'e' : 'f' : null, P = G || 'abcd'.slice('abcd'.indexOf(a), 'abcd'.indexOf(b) + 1); let n = 0; for (const k of P) n += GRUPOS[k][1] - GRUPOS[k][0]; let q = r() * n | 0; for (const k of P) { const w = GRUPOS[k][1] - GRUPOS[k][0]; if (q < w) return GRUPOS[k][0] + q; q -= w; } return 8; };
export const naCor = (cor, i) => cor & 0xfcfcfc | (i >> 4 & 3) << 16 | (i >> 2 & 3) << 8 | i & 3;
const daCor = c => (c >> 16 & 3) << 4 | (c >> 8 & 3) << 2 | c & 3;
export const indice = v => v.chI ??= ESPECIAL[v.type] ?? daCor(v.col.getHex()) % 60;
export const matriculaDe = v => v.dono?.[2] || lista[indice(v)].t;

const pintaCarro = (g, i, { t, a, e, g: gnr }) => {
  const x = (i % COL) * CW, y = Math.floor(i / COL) * CH; g.save(); g.translate(x, y); g.fillStyle = '#0c0c0d'; g.fillRect(0, 0, CW, CH); g.fillStyle = '#eef0ee'; g.beginPath(); g.roundRect(4, 4, CW - 8, CH - 8, 5); g.fill(); g.strokeStyle = '#1a1a1a'; g.lineWidth = 1.6; g.beginPath(); g.roundRect(6.5, 6.5, CW - 13, CH - 13, 4); g.stroke();
  let x0 = 10, x1 = CW - 10; if (!gnr) { g.fillStyle = '#0b3fa0'; g.beginPath(); g.roundRect(4, 4, 25, CH - 8, [5, 0, 0, 5]); g.fill(); g.fillStyle = '#f6d21c'; for (let k = 0; k < 12; k++) { const u = k / 12 * Math.PI * 2; g.beginPath(); g.arc(16.5 + Math.cos(u) * 7.2, 17.5 + Math.sin(u) * 7.2, 1.25, 0, 7); g.fill(); } g.fillStyle = '#fff'; g.font = '700 17px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(e ? 'E' : 'P', 16.5, 46); x0 = 32; }
  if (a) { g.fillStyle = '#f2c81a'; g.fillRect(CW - 28, 4, 24, CH - 8); g.fillStyle = '#111'; g.font = '700 16px Arial, sans-serif'; g.textAlign = 'center'; g.fillText(String(a[0] % 100).padStart(2, '0'), CW - 16, 25); g.fillText(String(a[1]).padStart(2, '0'), CW - 16, 44); x1 = CW - 31; }
  g.fillStyle = '#121214'; g.font = '700 44px "DIN Alternate", Bahnschrift, "Arial Narrow", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(t).width, W = x1 - x0 - 8, k = Math.min(1, W / w); g.translate((x0 + x1) / 2, CH / 2 + 2.5); g.scale(k, 1); g.fillText(t, 0, 0); g.restore(); };

// chapa das motas: mais pequena e em duas linhas
const M_COL = 8, M_W = 128, M_H = 96;
const pintaMota = (g, i, { t, a, e }) => {
  const L = t.split(/[ -]/), [cima, baixo] = e ? [L.length > 2 ? L.slice(0, 2).join(' ') : L[0], L.at(-1)] : [L.slice(0, -1).join('-'), L.at(-1)];
  g.save(); g.translate((i % M_COL) * M_W, Math.floor(i / M_COL) * M_H); g.fillStyle = '#0c0c0d'; g.fillRect(0, 0, M_W, M_H); g.fillStyle = '#eef0ee'; g.beginPath(); g.roundRect(3, 3, M_W - 6, M_H - 6, 5); g.fill(); g.strokeStyle = '#1a1a1a'; g.lineWidth = 1.4; g.beginPath(); g.roundRect(5, 5, M_W - 10, M_H - 10, 4); g.stroke();
  if (!t) return g.restore();
  g.fillStyle = '#0b3fa0'; g.beginPath(); g.roundRect(3, 3, 19, 42, [5, 0, 0, 0]); g.fill(); g.fillStyle = '#f6d21c'; for (let k = 0; k < 12; k++) { const u = k / 12 * Math.PI * 2; g.beginPath(); g.arc(12.5 + Math.cos(u) * 5.4, 14 + Math.sin(u) * 5.4, 1, 0, 7); g.fill(); } g.fillStyle = '#fff'; g.font = '700 14px Arial, sans-serif'; g.textAlign = 'center'; g.fillText(e ? 'E' : 'P', 12.5, 39);
  g.fillStyle = '#121214'; g.textBaseline = 'middle'; for (const [q, x0, x1, y] of [[cima, 24, M_W - 7, 27], [baixo, 10, M_W - 10, 69]]) { g.font = '700 41px "DIN Alternate", Bahnschrift, "Arial Narrow", Arial, sans-serif'; g.save(); g.translate((x0 + x1) / 2, y); g.scale(Math.min(1, (x1 - x0 - 4) / g.measureText(q).width), 1); g.fillText(q, 0, 0); g.restore(); } g.restore(); };

export class Matriculas {
  constructor(scene, max = 220, mota) {
    const [COL, CW, CH, pinta] = mota ? [M_COL, M_W, M_H, pintaMota] : [4, 256, 56, pintaCarro]; Object.assign(this, { COL, pinta });
    const c = this.c = document.createElement('canvas'); c.width = COL * CW; c.height = 1024; this.g = c.getContext('2d'); lista.forEach((q, i) => pinta(this.g, i, q)); this.t = new THREE.CanvasTexture(c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4; this.livres = new Map();
    // chapa fina: a frente leva o desenho, os lados são pretos
    const W = mota ? .098 : .26, H = mota ? .078 : .055, D = mota ? .003 : .008, G = new THREE.BoxGeometry(W * 2, H * 2, D).translate(0, 0, D / 2), u = G.attributes.uv; for (let i = 0; i < u.count; i++) { const f = i >> 2 === 4; if (!f) u.setXY(i, .5, .012); } const ix = [...G.index.array].filter((_, i) => i < 30); G.setIndex(ix);
    this.o = new THREE.InstancedBufferAttribute(new Float32Array(max * 2), 2); this.o.setUsage(THREE.DynamicDrawUsage); G.setAttribute('iO', this.o); const m = new THREE.MeshLambertMaterial({ map: this.t }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 iO;').replace('#include <uv_vertex>', `#include <uv_vertex>\nvMapUv=vec2((iO.x+uv.x)/${COL}.,1.-(iO.y+1.-uv.y)*${(CH / 1024).toFixed(6)});`); };
    this.m = new THREE.InstancedMesh(G, m, max); this.m.count = 0; this.m.frustumCulled = false; this.m.receiveShadow = true; scene.add(this.m); this.max = max;
  }
  // matrícula própria (carros comprados): ocupa um dos oito lugares do fim, o que não se usa há mais tempo
  lugar(v) { const p = v.dono?.[2]; if (!p) return indice(v); const L = this.livres; if (L.has(p)) { const i = L.get(p); L.delete(p); L.set(p, i); return i; } let i = FIXAS + L.size; if (L.size >= COL * LIN - FIXAS) { const k = L.keys().next().value; i = L.get(k); L.delete(k); } L.set(p, i); this.pinta(this.g, i, { t: p.replaceAll('-', ' ') }); this.t.needsUpdate = true; return i; }
  poe(v, M, qual) { const P = v.t.ch; if (!P || this.m.count >= this.max) return; const base=P[qual], dano=v.t.bike?0:(v.chapa?.[qual]||0)/100;
    if(dano>.88) return; // colisão severa arranca a chapa
    const i = this.lugar(v), k = this.m.count++;
    if(dano>0){ const {x,y,z}=pos.setFromMatrixPosition(base), f=smooth(1,2,Math.abs(z))*(1-smooth(.85,1.38,y))*dano, vinco=Math.sin(y*26+z*7+x*5);
      X.multiplyMatrices(M,base).multiply(D.makeTranslation(0,f*(.125+.072*vinco),-f*(.46+.063*vinco))).multiply(D.makeRotationZ(dano*.3*(qual?-1:1)));
    } else X.multiplyMatrices(M,base);
    this.m.setMatrixAt(k,X); this.o.setXY(k, i % this.COL, Math.floor(i / this.COL)); }
  acaba() { const m = this.m; m.visible = m.count > 0; if (m.count) m.instanceMatrix.needsUpdate = this.o.needsUpdate = true; }
}
const X = new THREE.Matrix4(), D=new THREE.Matrix4(), pos=new THREE.Vector3();
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
// onde ficam as duas chapas num modelo: encostadas à carroçaria, com a mesma inclinação
export const sitioChapas = (c, m) => ['f', 't'].map((vista, i) => { const y = m.chapa[i], s = c.sitioDe(vista, 0, y), a = c.sitioDe(vista, 0, y + .04), b = c.sitioDe(vista, 0, y - .04), k = i ? -1 : 1, dz = (a.p[2] - b.p[2]) * k, dy = a.p[1] - b.p[1], inc = Math.max(-.5, Math.min(.35, Math.atan2(dz, dy))); const z = Math.max(a.p[2] * k - .04 * Math.sin(inc), b.p[2] * k + .04 * Math.sin(inc), s.p[2] * k) + .006 + (m.chapaFora?.[i] || 0); return new THREE.Matrix4().makeRotationY(i ? Math.PI : 0).setPosition(0, y, z * k).multiply(new THREE.Matrix4().makeRotationX(inc)); });
