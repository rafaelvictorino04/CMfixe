// O som dos motores. Cada modelo tem o seu: cilindros, cavalos, gasolina ou gasóleo, turbo, rotações e caixa. Gravações por família e síntese de reserva.
// A onda leva um ciclo inteiro do motor (duas voltas da cambota): as explosões são os múltiplos do número de cilindros e o resto é a rouquidão. Mais cavalos soa mais grave, mais aberto e mais alto.
import { Gravacao } from './gravacoes.js';
import { clamp, lerp, damp } from './util.js';

// cv: cavalos; c: cilindros; d: 1 a gasóleo; t: turbo, de 0 a 1; r e i: rotações máximas e ao ralenti; m: mudanças; s: 1 a dois tempos; el: 1 elétrico; n: o motor a sério
const M = (n, cv, c, r, i, m, o = {}) => ({ n, cv, c, r, i, m, d: 0, t: 0, ...o });
export const MOTOR = {
  nismo: M('3.5 V6 Nismo',313,6,7500,760,6), m4gts: M('3.0 biturbo GTS',500,6,7600,760,7,{t:.85}),
  grilo: M('1.1 a gasolina', 34, 4, 5200, 750, 4), sardinha: M('1.2 16V a gasolina', 75, 4, 6200, 800, 5), cegonha: M('1.5 dCi', 105, 4, 4700, 820, 6, { d: 1, t: .5 }), carrinha: M('1.9 dCi', 100, 4, 4500, 800, 6, { d: 1, t: .5 }), master: M('2.5 dCi', 115, 4, 4200, 780, 5, { d: 1, t: .5 }),
  corsa: M('1.3 CDTI', 75, 4, 5000, 820, 5, { d: 1, t: .4 }), raposa: M('1.7 DTI', 75, 4, 4600, 820, 5, { d: 1, t: .35 }), ceifeira: M('3.1 TD', 109, 4, 4000, 720, 5, { d: 1.35, t: .3 }),
  a4: M('2.0 TDI', 140, 4, 4900, 800, 6, { d: 1.1, t: .55 }), lebre: M('2.0 TFSI', 265, 4, 6900, 800, 6, { t: .8 }), aguia: M('V8 4.2 FSI', 420, 8, 8250, 820, 6),
  serie3: M('2.0 diesel', 150, 4, 4900, 780, 6, { d: 1, t: .55 }), falcao: M('3.2 de seis em linha', 343, 6, 8000, 860, 6), javali: M('3.0 diesel', 218, 6, 4900, 700, 6, { d: .8, t: .5 }), guarda: M('2.0 diesel', 150, 4, 4900, 780, 6, { d: 1, t: .5 }),
  bm118: M('2.0 diesel, muito puxado', 143, 4, 5400, 800, 6, { d: 1, t: 1, f: 430 }), panda: M('1.3 Multijet, muito puxado', 75, 4, 5400, 860, 6, { d: 1.05, t: 1, f: 330 }),
  classea: M('1.6 turbo a gasolina', 122, 4, 6300, 780, 7, { t: .4 }), lobo: M('3.2 V6', 224, 6, 6200, 700, 5), taxi: M('2.5 de cinco cilindros, a gasóleo', 94, 5, 4800, 720, 5, { d: 1.25 }),
  gtr: M('3.8 V6 de dois turbos', 480, 6, 7000, 750, 6, { t: .6 }), porsche: M('3.0 de seis cilindros deitados', 450, 6, 7500, 780, 8, { t: .4 }), urus: M('4.0 V8 de dois turbos', 650, 8, 6800, 680, 8, { t: .5 }), ferrari: M('3.9 V8 de dois turbos', 670, 8, 8000, 850, 7, { t: .5 }),
  mclaren: M('4.0 V8 de dois turbos', 720, 8, 8200, 850, 7, { t: .6 }), lambo: M('6.5 V12', 700, 12, 8350, 850, 7), f40: M('2.9 V8 de dois turbos', 478, 8, 7750, 900, 5, { t: .85 }), bugatti: M('8.0 W16 de quatro turbos', 1500, 16, 6700, 720, 7, { t: .9 }),
  p206: M('1.4 a gasolina', 75, 4, 6000, 800, 5), punto: M('1.2 a gasolina', 60, 4, 6000, 820, 5), golf4: M('1.9 TDI', 110, 4, 4800, 820, 5, { d: 1.2, t: .5 }), saxo: M('1.6 16V a gasolina', 120, 4, 7200, 850, 5), ibiza: M('1.9 TDI', 100, 4, 4800, 820, 5, { d: 1.2, t: .5 }), fiesta: M('1.25 a gasolina', 75, 4, 6300, 800, 5), c2cv: M('0.6 de dois cilindros', 29, 2, 6200, 800, 4), uno: M('1.0 a gasolina', 45, 4, 5800, 800, 5),
  classec: M('2.2 CDI', 170, 4, 4800, 760, 7, { d: 1, t: .5 }), passat: M('2.0 TDI', 140, 4, 4900, 800, 6, { d: 1, t: .5 }), serie5: M('2.0 diesel', 184, 4, 4900, 760, 8, { d: .9, t: .55 }), a6: M('3.0 TDI de seis cilindros', 245, 6, 4900, 680, 7, { d: .75, t: .5 }), golf7: M('2.0 TSI', 230, 4, 6600, 780, 6, { t: .8 }), focus: M('2.0 EcoBoost', 250, 4, 6700, 800, 6, { t: .85 }), octavia: M('2.0 TSI', 220, 4, 6500, 780, 6, { t: .75 }),
  z350: M('3.5 V6', 280, 6, 7000, 720, 6, { f: .1 }), impreza: M('2.5 boxer turbo', 280, 4, 7000, 780, 6, { t: .9, f: .25, boxer:1 }), evo: M('2.0 turbo', 280, 4, 7200, 850, 6, { t: 1 }), rx7: M('1.3 biturbo de dois rotores', 255, 4, 8000, 950, 5, { t: .9, f: .2 }), mustang: M('5.0 V8', 421, 8, 7000, 700, 6, { f: .35 }), skyline: M('2.6 biturbo de seis em linha', 280, 6, 8000, 900, 6, { t: .95 }), m4: M('3.0 biturbo de seis em linha', 431, 6, 7600, 750, 7, { t: .6, f: .2 }), supra: M('3.0 biturbo de seis em linha', 330, 6, 7200, 750, 6, { t: .9 }),
  wrangler: M('2.8 diesel', 200, 4, 4400, 760, 6, { d: 1.2, t: .5 }), landcruiser: M('3.0 D-4D', 190, 4, 4400, 720, 6, { d: 1.2, t: .55 }), x6: M('4.0d de seis cilindros', 306, 6, 5200, 700, 8, { d: .7, t: .55 }), range: M('3.0 SDV6', 306, 6, 4800, 700, 8, { d: .7, t: .5 }), cayenne: M('4.8 V8', 420, 8, 6700, 680, 8, { f: .2 }), g63: M('4.0 V8 de dois turbos', 585, 8, 7000, 680, 9, { t: .5, f: .4 }),
  f458: M('4.5 V8 atmosférico', 570, 8, 9000, 900, 7), huracan: M('5.2 V10', 610, 10, 8250, 900, 7), sf90: M('4.0 V8 de dois turbos, híbrido', 1000, 8, 8000, 850, 8, { t: .5 }), veyron: M('8.0 W16 de quatro turbos', 1001, 16, 6400, 720, 7, { t: .9 }),
  trator: M('a gasóleo', 55, 3, 2400, 700, 1, { d: 1.6 }), zorra: M('50 a dois tempos, da Zündapp', 6, 1, 8500, 1500, 5, { s: 1 }), zorra125: M('125 a dois tempos', 15, 1, 9000, 1450, 6, { s: 1 }), vespa: M('125 a dois tempos', 8, 1, 6200, 1250, 4, { s: 1 }), pcx: M('125 a quatro tempos', 12, 1, 8700, 1650, 1),
  mt07: M('0.7 de dois cilindros', 73, 2, 9200, 1300, 6), gs1250: M('1.25 boxer de dois cilindros', 136, 2, 8600, 1050, 6), r1: M('1.0 de quatro cilindros', 200, 4, 14200, 1300, 6), panigale: M('1.1 V4', 214, 4, 14000, 1350, 6), trotinete: M('elétrica', 1, 1, 900, 0, 1, { el: 1 }),
};
const PADRAO = MOTOR.sardinha, forca = m => clamp(Math.log2((m.f || m.cv) / 36) / 5.3, 0, 1);   // f: cavalos a que soa um carro mexido
// velocidade máxima a sério, com o atrito, e a mudança, as rotações e a carga de agora
export const topo = t => t.vmx ??= 1 / (1 / t.max + .12 / t.acc);
export function caixa(v, m, dt) {
  const q=v.mo||={g:1,x:0,L:0,ct:0,tm:0,b:0,u:0},s=Math.abs(v.v||v.speed||0),eu=v.driver?.jog||v.thr;
  const decel=(q.u-s)/Math.max(dt,.001),trav=s>1&&(v.thr<-.05&&v.v>=0||decel>1.8||v.hand),th=typeof v.thr==='number'&&v.thr!==0?(v.v<-.5?Math.abs(v.thr):Math.max(0,v.thr)):clamp(-decel/(v.t.acc||1)*1.4,0,1)*(eu?0:1);
  q.u=s;q.ct=Math.max(0,q.ct-dt);q.tm+=dt;
  const V=topo(v.t)*(1+.045*(v.tune||0))*1.03, fim=g=>V*(g/m.m)**.92, X=g=>s/Math.max(.5,fim(g));
  const cima=.65+.30*th,baixo=trav?.57:.42+.15*th;
  if(s<.9){q.g=1;q.ct=0;q.tm=0;}
  else if(q.ct<=0&&q.tm>(trav?.20:.34)){
    const x=X(q.g),limite=trav?.87:Math.min(.93,cima-.085);
    // Reduções com histerese: a mudança de baixo tem de ter espaço para as rotações subirem.
    if(q.g>1&&(x<baixo||th>.74&&x<.58)&&X(q.g-1)<limite){
      let alvo=q.g-1;
      if(trav||th>.8)while(alvo>1&&X(alvo-1)<Math.min(.72,limite)&&X(alvo)<baixo)alvo--;
      v.reducao=(v.reducao||0)+(q.g-alvo);q.g=alvo;q.ct=.105;q.tm=0;
    }else if(!trav&&x>cima&&q.g<m.m){q.g++;q.ct=.15;q.tm=0;}
  }
  let x=X(q.g);x=Math.max(x,q.g===1?th*.34*(1-Math.min(1,x)):0);if(v.air>.15)x=lerp(x,.92,th);
  q.x = damp(q.x, clamp(x, 0, 1.04), q.ct ? 13 : 9, dt); q.L = damp(q.L, q.ct ? 0 : th, 14, dt); return q;
}

const ondas = new Map();
function onda(c, m) {
  const k = [m.c, m.s | 0, m.d ? 1 : 0,m.boxer?1:0].join(); if (ondas.get(c)?.[k]) return ondas.get(c)[k]; const N = 100, re = new Float32Array(N), im = new Float32Array(N), C = m.c; let a = 17 + C * 31; const r = () => (a = a * 16807 % 2147483647) / 2147483647;
  // explosões, meia ordem (os dois lados de um V não soam iguais) e a aspereza de cada cilindro
  const meia = { 1: 0, 3: 0, 4: .22, 5: .30, 6: .10, 8: .42, 10: .24, 12: .07, 16: .20 }[C] ?? .15, aspero = C < 3 ? .5 : C < 6 ? .16 : C < 9 ? .10 : .05; for (let i = 1; i < N; i++) { const o = i / C, inteira = i % C === 0, A = inteira ? 1 / o ** (m.d ? .72 : .95) : C % 2 === 0 && i % (C / 2) === 0 ? meia / (o + .5) : aspero * (.4 + r() * .8) / (1 + o * .8), f = inteira ? i * .7 : r() * 6.28; re[i] = A * Math.cos(f); im[i] = A * Math.sin(f); }
  if(m.boxer)for(let i=1;i<N;i++){let R=0,I=0;for(const [p,a] of [[0,1],[.21,.62],[.5,.94],[.71,.66]]){R+=a*Math.cos(2*Math.PI*i*p);I-=a*Math.sin(2*Math.PI*i*p);}const e=1/(1+(i/5)**1.55);re[i]=R*e;im[i]=I*e;}
  const w = c.createPeriodicWave(re, im); (ondas.get(c) || ondas.set(c, {}).get(c))[k] = w; return w;
}
let curva = null; const dobra = () => { if (!curva) { curva = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = i / 512 - 1; curva[i] = Math.tanh(x * 2.4 + .22) - Math.tanh(.22); } } return curva; };

// uma voz é um motor a trabalhar; o meu carro tem uma e os dois mais perto têm as outras
class Voz {
  constructor(c, out, nb, som) {
    const G = (v = 0) => { const g = c.createGain(); g.gain.value = v; return g; }, O = t => { const o = c.createOscillator(); if (t) o.type = t; o.start(); return o; }, F = (t, f, q = .7, g = 0) => { const b = c.createBiquadFilter(); b.type = t; b.frequency.value = f; b.Q.value = q; b.gain.value = g; return b; }, liga = (...L) => { for (let i = 1; i < L.length; i++) L[i - 1].connect(L[i]); };
    Object.assign(this, { c, som, o: O(), o2: O(), pre: G(.4), sh: c.createWaveShaper(), corpo: F('peaking', 120, .9, 7), voz: F('peaking', 650, 1.1, 3), lp: F('lowpass', 400, .8), hp: F('highpass', 34), g: G(), pan: c.createStereoPanner ? c.createStereoPanner() : G(1), am: O('sawtooth'), amg: G(), bate: G(), bf: F('bandpass', 1300, .7), ru: c.createBufferSource(), sopro: G(), sf: F('bandpass', 700, .6), tu: O(), tg: G(), v: null, m: null, b: 0, livre: 0 });
    this.real=new Gravacao(c,this.pan);
    this.sh.curve = dobra(); this.ru.buffer = nb; this.ru.loop = true; this.ru.start(); liga(this.o, this.pre); const g2 = G(.55); liga(this.o2, g2, this.pre); this.o2.detune.value = 4; liga(this.pre, this.sh, this.corpo, this.voz, this.lp, this.hp, this.g); liga(this.am, this.amg, this.bate.gain); liga(this.ru, this.bf, this.bate, this.g); liga(this.ru, this.sf, this.sopro, this.g); liga(this.tu, this.tg, this.g); liga(this.g, this.pan, out);
  }
  cala(t = .08) { this.real.para(); this.g.gain.setTargetAtTime(0, this.c.currentTime, t); }
  // q: caixa(v); vol: distância; pan: de que lado; dop: a aproximar-se ou a afastar-se
  toca(v, m, q, dt, vol = 1, pan = 0, dop = 1) {
    const t = this.c.currentTime, S = (p, x, k = .035) => p.setTargetAtTime(x, t, k); if (this.m !== m) { this.m = m; this.o.setPeriodicWave(onda(this.c, m)); this.o2.setPeriodicWave(onda(this.c, m)); this.b = 0; }
    const gravado=this.real.toca(v,m,q,vol,dop);
    if (m.el) { S(this.pre.gain, 0); S(this.bate.gain, 0); S(this.sopro.gain, .02 * q.x); S(this.sf.frequency, 900); S(this.tu.frequency, 240 + 1150 * q.x); S(this.tg.gain, .012 * clamp(q.x * 4, 0, 1) * (.35 + q.L)); S(this.g.gain, vol * .5, .05); if (this.pan.pan) S(this.pan.pan, pan, .06); return; }
    const f = forca(m), x = q.x, L = q.L, d = m.d, rpm = m.i + (m.r - m.i) * x + (x < .02 ? Math.sin(t * 7.3) * 12 + Math.sin(t * 17.1) * 9 : 0), fc = rpm / (m.s ? 60 : 120) * dop, fe = fc * m.c; S(this.o.frequency, fc); S(this.o2.frequency, m.boxer?fc:fc*.5); S(this.am.frequency, fe);
    S(this.pre.gain, .36 + .18 * L + .16 * f + .06 * x); S(this.corpo.frequency, 150 - 62 * f + 60 * x); S(this.voz.frequency,(d?360:470)+340*x*f); S(this.voz.gain,d?2:1.5+2*f*x); S(this.lp.frequency, (d?300:420)+x*(d?580:750+850*f)+L*(d?460:480+550*f));
    const bt = d ? d * (.060 * (1 - .62 * x) + .035 * L) : .004 + .012 * L; S(this.bate.gain, bt * .5); S(this.amg.gain, bt * .8); S(this.bf.frequency, d ? 1150 + 750 * x : 2200); if(m.boxer){S(this.corpo.frequency,95+48*x);S(this.voz.gain,-2);S(this.lp.frequency,590+920*x+340*L);} S(this.sopro.gain, (m.boxer?.32:1)*((.008 + .022 * f) * L * (.3 + x) + .003 * x)); S(this.sf.frequency, 280 + 540 * x);
    const alvo = m.t * L * clamp(x * 1.5, 0, 1), an = this.b; this.b = damp(this.b, alvo, alvo > this.b ? 3.2 : 6, dt); S(this.tu.frequency, 630 + 760 * this.b); S(this.tg.gain, .0009 * m.t * this.b * this.b);
    // ao largar o acelerador: o suspiro do turbo e, nos desportivos a gasolina, os estalos do escape
    if (gravado<.5 && vol > .3 && !q.ct && L < .20 && (this.La ?? 0) >= .25 && t-(this.ultimoEscape||-10)>.65) { this.ultimoEscape=t; if (an > .42 && !d) this.som.noise(.26, 2700, .035 * m.t * an * vol, 'bandpass'); else if (an > .5) this.som.noise(.2, 1700, .045 * an * vol, 'bandpass'); if (!d && !m.s && m.cv > 250 && x > .5) for (let i = 0; i < 2 + f * 4; i++) this.som.noise(.045, 500 + Math.random() * 700, (.035 + .07 * f) * vol * (.5 + Math.random() * .5), 'lowpass', .05 + Math.random() * .5); } this.La = L;
    S(this.g.gain, (1-.72*gravado) * vol * (m.cv < 20 ? 1.2 : 1) * (.15 + .10 * f + L * (.035 + .10 * f) + x * (.02 + .06 * f)), .05); if (this.pan.pan) S(this.pan.pan, pan, .06);
  }
}
export class Motores {
  constructor(som) {
    this.bus = som.c.createGain(); this.bus.gain.value=.31; this.bus.connect(som.out);
    this.caixaSom=som.c.createGain(); this.caixaSom.gain.value=.67; this.caixaSom.connect(som.out);
    for(const m of Object.values(MOTOR))if(!m.el)onda(som.c,m);
    this.V = [0, 1, 2].map(() => new Voz(som.c, this.bus, som.nb, som)); this.som = som; this.u = som.c.currentTime; }
  troca(v,m,dt) {
    const anterior=this.mudancas?.get(v), q=v.moSim&&v.mo?v.mo:caixa(v,m,dt);(this.mudancas||=new WeakMap()).set(v,q.g);
    if (anterior && anterior!==q.g && !m.el && v.speed>3) {
      const sobe=q.g>anterior;
      this.som.noise(.045,1150,.085,'bandpass',0,this.caixaSom);
      this.som.tone(sobe?100:82,.075,'sine',.055,sobe?60:95,.025,this.caixaSom);
      this.som.noise(.05,580,.09,'lowpass',.066,this.caixaSom);
    }
    return q;
  }
  cala() { for (const z of this.V) z.cala(); this.u = this.som.c.currentTime; }
  // meu: o carro em que vou; L: os outros todos; cam: a câmara, que é onde estão os ouvidos
  passo(meu, L = [], cam) {
    const t = this.som.c.currentTime, dt = clamp(t - this.u, .001, .1), [eu, ...O] = this.V; this.u = t; if (meu && meu.hp > 0 && !meu.afogado) { const m = MOTOR[meu.type] || PADRAO; if (this.de !== meu) { this.de = meu; this.arr = t + .55; if (meu.t.bike && meu.driver && !((meu.v || 0) > 1)) this.arranca(m); else this.arr = t; } if (t < this.arr) eu.cala(.02); else eu.toca(meu, m, this.troca(meu, m, dt), dt); } else { eu.cala(); this.de = null; }
    if (!cam) { for (const z of O) z.cala(); return; } const p = cam.position, e = cam.matrixWorld.elements, D = v => Math.hypot(v.x - p.x, (v.y || 0) + .6 - p.y, v.z - p.z), P = L.filter(v => v !== meu && v.driver && v.hp > 0 && !v.t.semSom && Math.abs(v.x - p.x) < 60 && Math.abs(v.z - p.z) < 60).map(v => [D(v), v]).sort((a, b) => a[0] - b[0]).slice(0, O.length), quer = new Set(P.map(q => q[1]));
    for (const z of O) if (z.v && !quer.has(z.v)) { z.cala(.1); z.v = null; z.livre = t + .3; } for (const [d, v] of P) { let z = O.find(o => o.v === v); if (!z) { z = O.find(o => !o.v && o.livre <= t); if (!z) continue; z.v = v; z.dA = d; } const m = MOTOR[v.type] || PADRAO, vr = clamp((z.dA - d) / dt, -45, 45); z.dA = d; z.vr = damp(z.vr || 0, vr, 8, dt); z.toca(v, m, v.moSim&&v.mo?v.mo:caixa(v, m, dt), dt, .8 / (1 + (d / 7) ** 1.7) * clamp((60 - d) / 15, 0, 1), clamp(((v.x - p.x) * e[0] + (v.y - p.y) * e[1] + (v.z - p.z) * e[2]) / Math.max(3, d), -1, 1) * .8, 1 / (1 - z.vr / 340)); }
  }
  // motor de arranque e as primeiras explosões
  arranca(m) { if (m.el) { this.som.tone(880, .07, 'sine', .05, 880); this.som.tone(1320, .09, 'sine', .05, 1320, .09); return; } if (m.s) { for (let i = 0; i < 2; i++) this.som.noise(.12, 500, .16, 'lowpass', i * .24); return; } const n = m.cv > 300 ? 5 : 4; for (let i = 0; i < n; i++) { this.som.noise(.07, m.d ? 700 : 950, .11, 'bandpass', i * .115); this.som.tone(m.d ? 82 : 104, .1, 'sawtooth', .045, m.d ? 74 : 92, i * .115); } this.som.noise(.22, 420, .2 + forca(m) * .2, 'lowpass', n * .115); }
}
