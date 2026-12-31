import { buzina } from './habitaculo.js';
// O stand da MirandaCar por dentro: os modelos em exposição, o vendedor e o catálogo. O edifício está em mirandacar.js.
// O modelo que se escolhe no catálogo aparece logo na plataforma que roda, já na cor escolhida. Cada jogador vê a sua plataforma.
import { perfil } from './conducao.js';
import { THREE, clamp, pick, dist } from './util.js';
import { TYPES, Vehicle, lugares } from './vehicles.js';
import { Person, LOOK } from './actors.js';
import { pontoM as P, LUGARES_M as L, RUMO, CHAO } from './mirandacar.js';
import { MOTOR, topo } from './motor.js';
import { PRECOS, MAX_CARROS, compra, vende, valor, nomeCor } from './garagem.js';

export const CATEGORIAS = [
  ['Pequenos', ['uno', 'grilo', 'c2cv', 'saxo', 'corsa', 'punto', 'sardinha', 'fiesta', 'p206', 'ibiza', 'raposa', 'golf4']],
  ['Familiares', ['cegonha', 'carrinha', 'master', 'serie3', 'passat', 'lebre', 'classec', 'a4', 'focus', 'octavia', 'classea', 'serie5', 'golf7', 'lobo', 'a6']],
  ['Desportivos', ['z350', 'nismo', 'm4gts', 'falcao', 'impreza', 'evo', 'rx7', 'mustang', 'skyline', 'm4', 'supra', 'gtr', 'porsche']],
  ['Jipes', ['ceifeira', 'wrangler', 'landcruiser', 'javali', 'x6', 'range', 'cayenne', 'g63', 'urus']],
  ['Supercarros', ['aguia', 'f458', 'huracan', 'ferrari', 'mclaren', 'lambo', 'sf90', 'f40', 'veyron', 'bugatti']],
  ['Motas', ['zorra', 'vespa', 'zorra125', 'pcx', 'mt07', 'gs1250', 'r1', 'panigale']]].map(([n, L]) => [n, L.filter(t => TYPES[t])]);

const BRANCO = new THREE.Color(0xf4f6ff), CINZA = new THREE.Color(0x9a9da2), eur = n => n.toLocaleString('pt-PT', { useGrouping: 'always' }) + ' €', FRASES = ['Anda à vontade, que ver não paga.', 'Esse ali entrou ontem, está impecável.', 'Aqui não se vende gato por lebre.', 'Queres ver o catálogo? Chega aqui ao balcão.'];
const el = (n, c, t, p) => { const e = document.createElement(n); if (c) e.className = c; if (t !== undefined) e.textContent = t; if (p) p.append(e); return e; };
const toca = (b, f) => b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); f(e); });

export class Stand {
  constructor(G) {
    this.G = G; const w = G.w; this.aberto = false; this.cat = 4; this.i = 0; this.cor = 0; this.volta = 0; this.fora = [];
    const [x, z] = P(...L.vende), p = this.p = G.npc.stand = new Person(x, z, LOOK({ tipo: 'homem', real: 'vendedor', skin: 0xd6a07a, hair: 0x2a1d16, top: 0x22304a, leg: 0x1b1e24, shoe: 0x17130f, slv: true }), { scale: 1 }); p.y = CHAO; p.h = RUMO; p.fixed = true; p.casa = 1; this.placas = new THREE.Group(); this.placas.visible = false; w.group.add(this.placas);
    // cá fora: um de cada, virados para a estrada, com a placa do preço
    for (const [t, a, o, h] of L.fora) this.fora.push(this.expoe(t, ...P(a, o), RUMO + h)); this.mota = this.expoe('zorra125', ...P(...L.mota), RUMO + .3, CHAO + .112); this.mota.dentro = 1; this.gira('bugatti', 0); { const [a, b] = P(...L.roda); w.addEdge(a - .1, b, a + .1, b, CHAO + 1.2, 1.55); }
  }
  // um carro que não anda: só ocupa lugar
  expoe(t, x, z, h, y) { const w = this.G.w, v = new Vehicle(t, x, z, h, w, TYPES[t].cols[0]), S = Math.sin(h) * v.t.half * .9, C = Math.cos(h) * v.t.half * .9; if (y !== undefined) { v.y = y; v.pitch = v.roll = 0; } v.montra = 1; v.chI = 63; w.addEdge(x - S, z - C, x + S, z + C, v.y + (v.t.cab?.[0]?.[5] || 1.1) - .1, v.t.w / 2 + .02); return v; }
  gira(t, c) { const [x, z] = P(...L.roda); if (this.roda?.type !== t) { this.roda = new Vehicle(t, x, z, 0, this.G.w, 0xffffff); this.roda.chI = 63; this.roda.pitch = this.roda.roll = 0; this.roda.y = CHAO + .14; } this.roda.col.set(TYPES[t].cols[c] ?? TYPES[t].cols[0]); }
  get carros() { return this.perto ? [...this.fora, this.mota, this.roda] : []; }
  placa(v) { // cavalete com o nome e o preço, à frente do carro
    const c = document.createElement('canvas'); c.width = 320; c.height = 200; const g = c.getContext('2d'), k = TYPES[v.type], F = '"Barlow Condensed","Arial Narrow",sans-serif'; g.fillStyle = '#f7f7f4'; g.fillRect(0, 0, 320, 200); g.fillStyle = '#1f5a3a'; g.fillRect(0, 0, 320, 52); g.fillStyle = '#fff'; g.font = `700 34px ${F}`; g.textAlign = 'center'; g.fillText(k.name, 160, 38, 300); g.fillStyle = '#14171a'; g.font = `700 70px ${F}`; g.fillText(eur(PRECOS[v.type]), 160, 124, 300); g.fillStyle = '#5b6166'; g.font = `600 27px ${F}`; g.fillText(`${MOTOR[v.type].cv} cv, ${lugares(k)} lugares`, 160, 172, 300);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(.72, .45), new THREE.MeshLambertMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .25 })), S = Math.sin(v.h), C = Math.cos(v.h), d = v.t.half + v.t.r + .35, l = v.t.w / 2 + .1, X = v.x + S * d + C * l, Z = v.z + C * d - S * l, y = v.dentro ? CHAO : this.G.w.H(X, Z); m.position.set(X, y + .82, Z); m.rotation.set(-.28, v.h, 0, 'YXZ'); const costas = new THREE.Mesh(new THREE.BoxGeometry(.74, .47, .02), new THREE.MeshLambertMaterial({ color: 0x24272b })); costas.position.set(X - S * .013, y + .816, Z - C * .013); costas.rotation.copy(m.rotation); const pe = new THREE.Mesh(new THREE.BoxGeometry(.05, .8, .05), new THREE.MeshLambertMaterial({ color: 0x24272b })); pe.position.set(X - S * .1, y + .38, Z - C * .1); const base = new THREE.Mesh(new THREE.BoxGeometry(.42, .03, .3), pe.material); base.position.set(X - S * .1, y + .015, Z - C * .1); base.rotation.y = v.h; for (const q of [costas, pe, base]) q.castShadow = true; this.placas.add(m, costas, pe, base);
  }

  passo(dt) {
    const G = this.G, f = G.focus(), p = this.p, [x, z] = P(...L.roda), d = Math.hypot(f.x - x, f.z - z); this.perto = d < 190; if (!this.perto) { this.placas.visible = false; return; } if (!this.feitas && d < 120) { this.feitas = 1; for (const v of [...this.fora, this.mota]) this.placa(v); } this.placas.visible = d < 120;
    this.volta += dt * (this.aberto ? .45 : .22); this.roda.h = this.volta; if (this.aberto) { if (G.state === 'play' && (G.P.hp <= 0 || G.P.pose === 'down')) this.fecha(); return; }
    const e = dist(p, f), la = !G.dentro && this.la(f); p.quieto = !la; if (!la) p.h = RUMO; if (la && !this.viu) { this.viu = 1; if (!(G.time - (this.olaT ?? -99) < 45) && !G.stars) { this.olaT = G.time; G.bubble(`${G.ola()}! Seja bem-vindo à MirandaCar.`, p); } } else if (!la && e > 25) this.viu = 0; if (la && (this.fT = (this.fT ?? 18) - dt) < 0) { this.fT = 22 + Math.random() * 14; G.bubble(pick(FRASES), p); }
  }
  // com as luzes do stand acesas não faz escuro lá dentro, nem à noite
  luz(h, dt) { const G = this.G, a = this.aberto ? 1 : this.perto && G.state !== 'menu' && this.la(G.P) ? .8 : 0; this.lz = clamp((this.lz || 0) + Math.sign(a - (this.lz || 0)) * Math.min(dt * 2.5, Math.abs(a - (this.lz || 0))), 0, 1); if (this.lz < .01) return; h.intensity += (Math.max(2.6, h.intensity * 1.9) - h.intensity) * this.lz; h.color.lerp(BRANCO, .75 * this.lz); h.groundColor.lerp(CINZA, .6 * this.lz); }
  // dentro da sala?
  la(f) { const [a, b] = P(27, 21.8), dx = f.x - a, dz = f.z - b; return dx * dx + dz * dz < 64 && naSala(f); }
  interage(E) {
    const G = this.G, Q = G.P; if (!this.perto || G.dentro) return ''; if (dist(this.p, Q) < 3.6 && this.la(Q)) { if (E) this.abre(); return 'E: falar com o vendedor'; }
    let b = null, bd = 1e9; for (const v of [...this.fora, this.mota]) { const S = Math.sin(v.h), C = Math.cos(v.h), dx = Q.x - v.x, dz = Q.z - v.z, d = Math.max(0, Math.abs(dx * S + dz * C) - v.t.half - v.t.r) + Math.max(0, Math.abs(dx * C - dz * S) - v.t.w / 2); if (d < 1.3 && d < bd) { bd = d; b = v; } } if (!b && Math.hypot(Q.x - this.roda.x, Q.z - this.roda.z) < L.rodaR + 1) b = this.roda;
    if (b) { if (E) this.abre(b.type); return `${TYPES[b.type].name}, ${eur(PRECOS[b.type])}   E: ver no catálogo`; } return '';
  }

  // ---------- catálogo
  abre(t) {
    const G = this.G; if (G.stars) { G.hud.toast('Com a Guarda atrás de ti, o vendedor não quer conversa.', 'bad'); return; } if (G.gen) { G.hud.toast('Acaba primeiro o que estás a fazer.'); return; }
    G.tel?.fecha(true); G.sala.fechaCarta(); G.keys.clear(); G.P.vx = G.P.vz = 0; if (t) { this.cat = CATEGORIAS.findIndex(c => c[1].includes(t)); this.i = CATEGORIAS[this.cat][1].indexOf(t); this.cor = 0; } else if (this.cat >= CATEGORIAS.length) this.cat = this.i = 0;
    this.aberto = true; document.exitPointerLock?.(); document.body.classList.add('cat'); if (!t) G.bubble(pick(['Ora vamos lá ver o que temos.', 'O que é que procura?']), this.p); this.monta(); this.e.hidden = false; this.mostra(); G.snd.sfx('blip');
  }
  fecha() { if (!this.aberto) return; const G = this.G; this.aberto = false; this.e.hidden = true; document.body.classList.remove('cat'); G.cy = G.cL = G.cD = G.cF = undefined; G.camIdle = 0; if (G.state === 'play' && !document.body.classList.contains('touch')) try { document.getElementById('c').requestPointerLock?.()?.catch?.(() => { }); } catch { } }
  monta() {
    if (this.e) return; const e = this.e = document.getElementById('catalogo'), q = this.q = {}; const esq = el('div', 'ct-esq', undefined, e); q.cat = el('div', 'ct-cat', '', esq); q.nome = el('h2', 'ct-nome', '', esq); q.preco = el('div', 'ct-preco', '', esq); const baixo = el('div', 'ct-esq ct-baixo', undefined, e); q.barras = el('div', 'ct-barras', undefined, baixo); q.b = ['Velocidade', 'Potência', 'Proteção', 'Resistência'].map(n => { const l = el('div', 'ct-b', undefined, q.barras); el('span', '', n, l); const t = el('i', '', undefined, l), u = el('u', '', undefined, t); return [u, el('b', '', '', l)]; }); q.cores = el('div', 'ct-cores', undefined, baixo);
    const d = el('div', 'ct-dir', undefined, e), h = el('div', 'ct-topo', undefined, d); el('b', '', 'MirandaCar', h); q.din = el('span', '', '', h); const x = el('button', 'ct-x', '✕', h); x.setAttribute('aria-label', 'Fechar'); toca(x, () => this.fecha()); q.cats = el('div', 'ct-cats', undefined, d); q.lista = el('div', 'ct-lista', undefined, d); q.teste=el('button','ct-teste','Test drive · 60 s   [Y]',d);
    toca(q.teste,()=>this.teste());
    q.ficha=el('div','ct-ficha','',esq);
    q.compra = el('button', 'p ct-compra', '', d); toca(q.compra, () => this.compra()); q.nota = el('div', 'ct-nota kb', 'Setas para escolher, números para a cor, E para comprar, Q para sair', d);
  }
  get meus() { return this.cat === CATEGORIAS.length; }
  get lista() { const G = this.G; return this.meus ? G.garagem.map(q => ({ t: q.t, q, p: valor(q), d: q.p })) : CATEGORIAS[this.cat][1].map(t => ({ t, p: PRECOS[t], d: `${perfil({type:t,t:TYPES[t]})} · ${lugares(TYPES[t])} lugares` })); }
  vai(cat, i, cor = 0) { const n = CATEGORIAS.length + (this.G.garagem.length ? 1 : 0); this.cat = (cat + n) % n; const L = this.lista; this.i = (i + L.length) % L.length; this.cor = cor; this.certo = 0; this.mostra(); this.G.snd.sfx('telTap'); }
  mostra() {
    const G = this.G, q = this.q, T = this.lista, o = T[this.i] || T[0], k = TYPES[o.t], cores = [...new Set(k.cols)], n = (v, m) => `${clamp(v / m, .04, 1) * 100}%`; q.teste.hidden=this.meus;
    q.ficha.textContent=perfil({type:o.t,t:k})+'  /  '+MOTOR[o.t].n+'  /  '+lugares(k)+' lugares';
    q.cat.textContent = this.meus ? o.d : CATEGORIAS[this.cat][0]; q.nome.textContent = k.name; q.preco.textContent = this.meus ? `Dão-te ${eur(o.p)}` : eur(o.p); q.din.textContent = `Tens ${eur(G.money)}`; q.din.classList.toggle('falta', !this.meus && G.money < o.p);
    for (const [j, [v, m, t]] of [[topo(k), 56, `${Math.round(topo(k) * 3.6 / 5) * 5} km/h`], [Math.sqrt(MOTOR[o.t].cv), 39, `${MOTOR[o.t].cv.toLocaleString('pt-PT')} cv`], [Math.max(.02, k.prot), 1, ''], [k.hp, 210, '']].entries()) { q.b[j][0].style.width = n(v, m); q.b[j][1].textContent = t; }
    q.cores.textContent = ''; if (!this.meus) cores.forEach((c, i) => { const b = el('button', i === this.cor ? 'on' : '', undefined, q.cores); b.style.background = '#' + c.toString(16).padStart(6, '0'); b.title = nomeCor(c); b.setAttribute('aria-label', nomeCor(c)); toca(b, () => this.vai(this.cat, this.i, i)); }); if (this.meus) { this.gira(o.t, 0); this.roda.col.set(o.q.c); } else { this.gira(o.t, 0); this.roda.col.set(cores[this.cor] ?? cores[0]); }
    q.cats.textContent = ''; [...CATEGORIAS.map(c => c[0]), ...(G.garagem.length ? ['Os meus'] : [])].forEach((c, i) => { const b = el('button', i === this.cat ? 'on' : '', c, q.cats); toca(b, () => this.vai(i, 0)); if (i === this.cat) b.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }); });
    q.lista.textContent = ''; T.forEach((r, i) => { const b = el('button', i === this.i ? 'on' : '', undefined, q.lista), s = el('span', '', undefined, b); el('b', '', TYPES[r.t].name, s); el('small', '', r.d, s); el('i', G.money < r.p && !this.meus ? 'falta' : '', eur(r.p), b); toca(b, () => this.vai(this.cat, i)); if (i === this.i) b.scrollIntoView?.({ block: 'nearest' }); });
    const cheio = !this.meus && G.garagem.length >= MAX_CARROS, falta = o.p - G.money, pode = this.meus || !cheio && falta <= 0; q.compra.disabled = !pode; q.compra.textContent = this.certo ? this.meus ? `Vender mesmo por ${eur(o.p)}?` : `Confirmar: ${eur(o.p)}` : this.meus ? 'Vender' : cheio ? `Já tens ${MAX_CARROS} carros` : falta > 0 ? `Faltam-te ${eur(falta)}` : 'Comprar'; q.compra.classList.toggle('certo', !!this.certo);
  }
  compra() {
    const G = this.G, o = this.lista[this.i]; if (!o || this.q.compra.disabled) { G.snd.sfx('bad'); return; } if (!this.certo) { this.certo = 1; G.snd.sfx('blip'); this.mostra(); return; } this.certo = 0;
    if (this.meus) { vende(G, o.q); this.vai(G.garagem.length ? this.cat : 0, 0); return; } const cores = [...new Set(TYPES[o.t].cols)], livre = L.entrega.map(q => P(...q)).find(([x, z]) => ![...G.cars, ...G.online.cars].some(c => Math.hypot(c.x - x, c.z - z) < 4.5)) || P(...L.entrega[0]);
    if (compra(G, o.t, cores[this.cor], { x: livre[0], z: livre[1], h: RUMO })) { this.fecha(); G.bubble(pick(['Fez um belo negócio!', 'Trate-o bem, que ele dura.', 'As chaves estão na ignição.']), this.p); }
  }
  teste() {
    const G=this.G;
    if (!this.aberto || this.meus || G.dentro || G.prova || G.stars || G.morto || G.gen) return;
    const {t}=this.lista[this.i], cor=this.roda.col.getHex();
    const vagas=L.entrega.map(a=>P(...a));
    const ponto=vagas.find(([x,z])=>![...G.cars,...G.online.cars].some(c=>Math.hypot(c.x-x,c.z-z)<5))||vagas[0];
    const v=new Vehicle(t,...ponto,RUMO,G.w,cor);
    v.ensaio=true; v.driver=G.P;
    this.fecha(); G.keys.clear(); G.pressed.clear(); G.busy=false;
    G.prova={v,tempo:60,x:G.P.x,z:G.P.z,yaw:G.camYaw};
    G.camYaw=v.h; G.camIdle=0;
    document.body.classList.add('inv');
  }
  teclaTeste(k) {
    if(k==='KeyF'||k==='Escape') this.termina();
    else if(k==='KeyH') buzina(this.G.snd,0);
  }
  termina(voltar=true) {
    const G=this.G;
    if(!G.prova) return;
    G.camYaw=G.prova.yaw; G.cy=G.cL=G.cD=G.cF=undefined;
    G.prova=null; G.keys.clear(); G.pressed.clear();
    document.body.classList.remove('inv');
    G.snd.engine(); G.snd.loops(0,0,0);
    if(voltar) G.hud.toast('Teste concluído · MirandaCar');
  }
  tecla(k) {
    if (k==='KeyY') return this.teste();
    const c = /^(Digit|Numpad)([1-9])$/.exec(k); if (['Escape', 'KeyQ', 'KeyF', 'Backspace'].includes(k)) this.fecha(); else if (k === 'ArrowLeft' || k === 'KeyA') this.vai(this.cat - 1, 0); else if (k === 'ArrowRight' || k === 'KeyD') this.vai(this.cat + 1, 0); else if (k === 'ArrowUp' || k === 'KeyW') this.vai(this.cat, this.i - 1); else if (k === 'ArrowDown' || k === 'KeyS') this.vai(this.cat, this.i + 1); else if (k === 'KeyE' || k === 'Enter' || k === 'Space') this.compra(); else if (c && !this.meus && c[2] <= new Set(TYPES[this.lista[this.i].t].cols).size) this.vai(this.cat, this.i, c[2] - 1);
  }
  // a câmara fica parada a olhar para a plataforma, com o carro no espaço que o painel deixa livre
  camara(c) {
    const [x, z] = P(...L.cam), [a, b] = P(...L.roda), larg = c.aspect > 1.25, dx = a - x, dz = b - z, l = Math.hypot(dx, dz), k = larg ? 3.1 * Math.min(.44, 390 / innerWidth) : 0; c.position.set(x, CHAO + 1.95, z); c.lookAt(a - dz / l * k, CHAO + (larg ? .3 : -2), b + dx / l * k); const f = larg ? 50 : 78; if (Math.abs(c.fov - f) > .1) { c.fov = f; c.updateProjectionMatrix(); }
  }
}
// contorno da sala: t de 22.1 a 31.8, o de 15.4 a 28.2
let C0; function naSala(f) {
  const [A0, A1, A2] = C0 ||= [P(22.1, 15.4), P(31.8, 15.4), P(22.1, 28.2)], x = f.x - A0[0], z = f.z - A0[1], a = (x * (A1[0] - A0[0]) + z * (A1[1] - A0[1])) / 9.7, b = (x * (A2[0] - A0[0]) + z * (A2[1] - A0[1])) / 12.8; return a > 0 && a < 9.7 && b > 0 && b < 12.8 && Math.abs(f.y - CHAO) < 2;
}
