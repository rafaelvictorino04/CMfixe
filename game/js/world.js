import { relevoAltos } from './passeioalto.js';
import { cafesPorNome } from './cafes.js';
import { THREE, Geo, Tiles, rgb, clamp, lerp, hash, TAU } from './util.js';
import { details, signs } from './atlas.js';
import { pavimentos } from './pisos.js';
import { U, wallMaterial, roadMaterial, groundMaterial, cutMaterial, FX, E } from './mats.js';
import { houses } from './houses.js';
import { tom, muros } from './fachada.js';
import { SHOPSIGN } from './signs.js';
import { places, SPEC, MUROS } from './places.js';
import { street, mobilia } from './street.js';
import { PR as NIVEL } from './nivel.js';
import { vaos } from './vaos.js';
import { treeGeo2 } from './copas.js';
import { VIS } from './aspeto.js';
import { vidros } from './cafes.js';
import { relevo, limpa, pisoDuplo } from './liberdade.js';
import { preparaB5, acabaB5 } from './zonab5.js';
import { preparaFabricas, relevoFabricas, acabaFabricas } from './fabricas.js';
import { preparaGarrancho, acabaGarrancho } from './garrancho.js';
import { preparaCultural, acabaCultural } from './cultura.js';
import { relevoParque, noPatamar, preparaParque, acabaParque } from './parque.js';
import { relevoMiranda, preparaMiranda, acabaMiranda } from './mirandacar.js';
import { relevoSebastiao, acabaSebastiao } from './saosebastiao.js';
import { preparaZeca, relevoZeca, acabaZeca } from './zecaafonso.js';
import { preparaMuseus } from './museus.js';
import { preparaPorta, relevoPorta, acabaPorta } from './portavila.js';
import { preparaQuartel, acabaQuartel } from './quartel.js';
import { preparaConvento } from './convento.js';
import { preparaCantos } from './cantos.js';
import { preparaContinente } from './continente.js';
import { preparaSaude } from './saude.js';
import { preparaJulius } from './julius.js';
import { preparaMobilaria } from './mobilaria.js';
import { preparaAvenida, acabaAvenida } from './avenida.js';
import { preparaIberica } from './iberica.js';
import { preparaCafetariaJ } from './cafetariaj.js';
import { preparaCamelo } from './camelo.js';
import { preparaLar } from './lar.js';
import { preparaCoracao } from './coracao.js';
import { preparaAlameda } from './alameda.js';
import { C as CAIA, leCaia, preparaCaia, ligaCaia, estradas, terreno, fechaAgua, Mata } from './caia.js';
import { barragem } from './barragem.js';
import { DAMAS } from './damas.js';
import { N as NORTE, leNorte, ligaNorte, preparaNorte, estradasNorte, terrenoNorte } from './norte.js';
import { degolados } from './degolados.js';
import { E as LESTE, leLeste, ligaLeste, estradasLeste, terrenoLeste } from './leste.js';
import { enxara } from './enxara.js';
export { U, E };

const DRIVE = new Set(['primary', 'secondary', 'tertiary', 'unclassified', 'residential', 'service', 'unknown', 'track']);
const UP = [0, 1, 0], Y = new THREE.Vector3(0, 1, 0);

export async function loadWorld(scene, onp, small = false) {
  const [T] = await Promise.all([fetch('data/town.json').then(r => r.json()), leCaia(small), leLeste(), leNorte()]); onp(.25, 'A desenhar portas e janelas');
  const tex = await new THREE.TextureLoader().loadAsync('data/ground.jpg'); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const tick = () => new Promise(r => setTimeout(r, 0)); await tick();
  const { x0, z0, size, n: N } = T, CELULA = size / N, CELL = CELULA, hh = Float32Array.from(T.h, v => v / 50);
  limpa(T); preparaB5(T); preparaFabricas(T); preparaGarrancho(T); preparaJulius(T); preparaMobilaria(T); preparaAvenida(T); preparaIberica(T); preparaCafetariaJ(T); preparaCamelo(T); preparaLar(T); preparaCoracao(T); preparaAlameda(T); preparaCultural(T); preparaParque(T); preparaMiranda(T); preparaZeca(T); preparaMuseus(T); preparaPorta(T); preparaQuartel(T); preparaConvento(T); preparaCantos(T); preparaContinente(T); preparaSaude(T); relevoPorta(hh, N, x0, z0, CELL); relevoMiranda(hh, N, x0, z0, CELL); relevoSebastiao(hh, N, x0, z0, CELL); relevoZeca(hh, N, x0, z0, CELL); const parque = relevoParque(hh, N, x0, z0, CELL), malha = relevo(hh, N, x0, z0, CELL); relevoFabricas(malha, N, x0, z0, CELL);
  // muros, portões e anexos entre casas (tapa.py): os espaços que o mapa deixava vazios
  for (const [k, ...c] of T.tapa || []) if (k === 'b') T.b.push([3, c[0], 0, '2000', c[1], [-1, 0, 0, 0]]); else (k === 'm' ? T.gw : T.gates).push(c);
  T.shops.push(...T.novas || []); cafesPorNome(T); preparaCaia(T); preparaNorte(T); if (NORTE.on) SPEC[NORTE.b0 + NORTE.J.damas] = DAMAS;
  const w = { T, x0, z0, size, names: T.names, group: new THREE.Group(), lamps: [], cull: [], roads: [], nodes: T.nodes.map(([x, z]) => ({ x: x / 10, z: z / 10, e: [] })), night: [], LEAF, leafGeo: VIS.tronco ? { uv: 2, aC: 3 } : { uv: 2 }, folhas: [] };
  scene.add(w.group); ligaCaia(w); ligaLeste(w); ligaNorte(w);
  w.A = details(NIVEL.folha); await tick(); w.S = signs(small ? .6 : 1, T.names.map((n, i) => ['r' + i, n]), SHOPSIGN(T)); onp(.35, 'A assentar os cubos e a calçada'); await tick();
  U.pedra.value = await pavimentos(small, tick);

  // --- relevo
  // O baluarte por cima do Campo da Feira: lá dentro o chão está à altura da muralha, cá fora à altura do largo.
  const BAL = [[175, 150], [187.5, 137.5], [196.3, 128.7], [197.7, 136.8], [209.8, 190.5], [162.5, 204.8], [162.5, 175], [175, 162.5]], baixo = hh, alto = hh.slice(), noBal = (x, z) => { let c = false; for (let i = 0, j = BAL.length - 1; i < BAL.length; j = i++) if ((BAL[i][1] > z) !== (BAL[j][1] > z) && x < (BAL[j][0] - BAL[i][0]) * (z - BAL[i][1]) / (BAL[j][1] - BAL[i][1]) + BAL[i][0]) c = !c; return c; };
  for (const [z, ...L] of [[137.5, 0, 0, 36.9, 36.9], [150, 0, 36.9, 36.9, 36.9], [162.5, 0, 36.9, 36.9, 36.9], [175, 35.4, 36.7, 36.9, 36.9], [187.5, 35.2, 36.7, 36.9, 36.9], [200, 35, 36.6, 36.9, 36.9], [212.5, 35, 36.6, 36.9, 36.9]]) L.forEach((y, i) => { const o = Math.round((z - z0) / CELL) * (N + 1) + Math.round((175 + 12.5 * i - x0) / CELL); alto[o] = Math.max(alto[o], y); });
  w.bal = BAL;
  // Recinto da Escola Secundária: lá dentro o pátio é quase de nível, cá fora a rua do bairro fica três metros abaixo (o muro de suporte está em ensino.js)
  const pat = hh.slice(), recuo = 1.5, naEsc = (x, z) => (x - 384.1) * .812 - (z + 611.3) * .583 > 1.2 && (416.7 - x) * .6074 - (z + 556.3) * .7944 > recuo && (z + 712) * .9479 - (x - 464.4) * .3187 > recuo && (z + 681.1) * .8487 - (x - 556.3) * .5288 > recuo;
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = x0 + i * CELL, z = z0 + j * CELL; if (x < 400 || x > 590 || z < -700 || z > -545) continue; const f = clamp(((x - 384.1) * .812 - (z + 611.3) * .583 - 10) / 14, 0, 1), o = j * (N + 1) + i; pat[o] = Math.max(hh[o], lerp(hh[o], Math.min(59.86, 57.75 + .055 * Math.hypot(x - 416.7, z + 556.3)), f)); }
  const H = w.T0 = (x, z) => {
    if ((x < x0 || z < z0) && NORTE.em(x, z)) return NORTE.alt(x, z); if (x < x0 && CAIA.on) return CAIA.alt(x, z); if ((x >= x0 + size || z < z0) && LESTE.em(x, z)) return LESTE.alt(x, z);
    const hh = x > 162 && x < 210 && z > 128 && z < 205 && noBal(x, z) ? alto : x > 387.5 && x < 569 && z > -712.5 && z < -543 && naEsc(x, z) ? pat : noPatamar(x, z) ? parque : baixo; let u = clamp((x - x0) / CELL, 0, N - .001), v = clamp((z - z0) / CELL, 0, N - .001), i = u | 0, j = v | 0, o = j * (N + 1) + i; u -= i; v -= j;
    const a = hh[o], b = hh[o + 1], c = hh[o + N + 1], d = hh[o + N + 2];
    return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
  };
  // Altura do piso: o passeio fica 11 cm acima da faixa de rodagem.
  const PR = Math.ceil(size), pav = new Uint8Array(PR * PR), pk = new Uint8Array(PR * PR), LIFT = { road: .07, pav: .18 };
  w.onPav = (x, z) => { const i = (x - x0) | 0, j = (z - z0) | 0; return i >= 0 && j >= 0 && i < PR && j < PR ? pav[j * PR + i] === 1 : NORTE.pav(x, z) === 1; };
  w.pisoEm = (x, z) => { const i = (x - x0) | 0, j = (z - z0) | 0; return i >= 0 && j >= 0 && i < PR && j < PR && pav[j * PR + i] === 1 ? pk[j * PR + i] : NORTE.piso(x, z); };      // de que é o passeio neste sítio
  // Degraus e patamares: pequenas zonas com altura própria, marcadas na mesma grelha dos passeios.
  const plat = w.plat = []; w.platform = (P, fn) => { if (plat.push(fn) > 250) return; const X = P.map(p => p[0]), Z = P.map(p => p[1]); for (let x = Math.floor(Math.min(...X) - x0); x <= Math.max(...X) - x0; x++) for (let z = Math.floor(Math.min(...Z) - z0); z <= Math.max(...Z) - z0; z++) pav[z * PR + x] = plat.length + 1; };
  w.H = (x, z, y) => { if ((x < x0 || z < z0) && NORTE.em(x, z)) return NORTE.chao(x, z, y); if (x < x0 && CAIA.on) return CAIA.chao(x, z, y); if ((x >= x0 + size || z < z0) && LESTE.em(x, z)) return LESTE.chao(x, z, y); const i = (x - x0) | 0, j = (z - z0) | 0, v = i >= 0 && j >= 0 && i < PR && j < PR ? pav[j * PR + i] : 0; if (v > 1) { const h = plat[v - 2](x, z); if (h !== null) return h; } return H(x, z) + (v ? LIFT.pav : LIFT.road); };
  const gm = groundMaterial(tex);
  const CH = 28;
  for (let cj = 0; cj < N; cj += CH) for (let ci = 0; ci < N; ci += CH) {
    const pos = [], nor = [], uv = [], idx = [];
    for (let j = 0; j <= CH; j++) for (let i = 0; i <= CH; i++) {
      const gi = ci + i, gj = cj + j, x = x0 + gi * CELL, z = z0 + gj * CELL, h = (a, b) => malha[clamp(b, 0, N) * (N + 1) + clamp(a, 0, N)];
      pos.push(x, h(gi, gj), z); uv.push(gi / N, 1 - gj / N);
      const nx = h(gi - 1, gj) - h(gi + 1, gj), nz = h(gi, gj - 1) - h(gi, gj + 1), l = Math.hypot(nx, 2 * CELL, nz); nor.push(nx / l, 2 * CELL / l, nz / l);
      if (i < CH && j < CH) { const o = j * (CH + 1) + i; idx.push(o, o + CH + 1, o + 1, o + CH + 2, o + 1, o + CH + 1); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const m = new THREE.Mesh(g, gm); m.receiveShadow = true; m.renderOrder = 3; w.group.add(m);
  }
  // Planície até ao horizonte
  { const g = new THREE.RingGeometry(size * .48, 6000, 48, 1).rotateX(-Math.PI / 2); if (CAIA.on) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getX(i) < -1400) p.setX(i, -1400); if (LESTE.on) for (let i = 0; i < p.count; i++) { if (p.getX(i) > 1400) p.setX(i, 1400); if (p.getZ(i) < -1400) p.setZ(i, -1400); } } const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0xa3945f })); m.position.set(x0 + size / 2, 6, z0 + size / 2); w.group.add(m); }

  // --- colisões: grelha com as arestas dos edifícios e muros
  const HC = 10, grid = new Map(), key = (i, j) => i * 4096 + j, ids = v => Math.floor((v + 2000) / HC);
  // Rotunda Continente/Intermarché: as faixas são as vias secundárias do mapa
  // (centro -366,-306). Nenhum collider de mobiliário/limite antigo pode tapar o asfalto.
  const faixaLivre=[];
  for(const id of [125,126,127,134,148,149,150,136,137,146,153,151,154,155]){
    const r=T.roads[id],P=r?.[7]||[];
    for(let i=0;i+3<P.length;i+=2){const ax=P[i]/10,az=P[i+1]/10,bx=P[i+2]/10,bz=P[i+3]/10;
      if(Math.hypot((ax+bx)/2+366,(az+bz)/2+306)>34)continue;
      const dx=bx-ax,dz=bz-az,len=dx*dx+dz*dz;if(len>.001)faixaLivre.push({ax,az,dx,dz,len,raio:Math.max(1.25,r[3]/20-.8)});
    }
  }
  // A ilha desta rotunda fica atravessável por opção de jogo.
  const zonaRotunda=(x,z)=>Math.hypot(x+366,z+306)<22.5;
  const faixaSuper=(x,z)=>zonaRotunda(x,z)||Math.abs(x+366)<43&&Math.abs(z+306)<43&&faixaLivre.some(e=>{const t=clamp(((x-e.ax)*e.dx+(z-e.az)*e.dz)/e.len,0,1);return Math.hypot(x-e.ax-t*e.dx,z-e.az-t*e.dz)<e.raio;});

  w.addEdge = (ax, az, bx, bz, top, th = 0) => {
    const L = Math.hypot(bx - ax, bz - az); if (L < .05) return;
    const e = { ax, az, bx, bz, L, dx: (bx - ax) / L, dz: (bz - az) / L, top, th, q: 0 };
    const i0 = ids(Math.min(ax, bx) - 2), i1 = ids(Math.max(ax, bx) + 2), j0 = ids(Math.min(az, bz) - 2), j1 = ids(Math.max(az, bz) + 2);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = key(i, j); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(e); } return e;
  };
  const cimo = (e, t) => e.tel.y([e.ax + e.dx * t, e.az + e.dz * t]);   // altura do telhado por cima da parede e, a t metros do começo
  // Empurra um círculo para fora das paredes. Devolve a normal do último contacto.
  const hit = { n: 0, x: 0, z: 0, px: 0, pz: 0 };
  // tira uma parede do caminho (casas com interior). O telhado também sai: uma parede com telhado trava pela altura dele, e não por e.top
  w.abate = e => { e.top = -Infinity; e.tel = null; };
  w.push = (x, z, r, y = -1e9) => {
    hit.n = 0; hit.px = x; hit.pz = z; if(zonaRotunda(x,z))return hit; const a = grid.get(key(ids(x), ids(z))); if (!a) return hit;
    for (const e of a) {
      if (y > e.top && !e.tel || y < e.bot || r < e.largo) continue;   // bot: paredes que só existem num andar de cima; largo: portas por onde passa gente mas não carros
      const rx = hit.px - e.ax, rz = hit.pz - e.az, t = clamp(rx * e.dx + rz * e.dz, 0, e.L), qx = rx - e.dx * t, qz = rz - e.dz * t, d2 = qx * qx + qz * qz, R = r + e.th; if (e.tel && y > e.tel.beira - .1 && y > cimo(e, t) - .1) continue;   // só passa por cima da parede quem já está à altura do telhado nesse sítio
      // Ignora a faixa e a ilha desta rotunda, sem alterar os restantes muros.
      if(faixaSuper(e.ax+e.dx*t,e.az+e.dz*t))continue;
      const side = rx * -e.dz + rz * e.dx;
      if (!e.th && side < 0) { // por dentro de um edifício: só corrige se acabou de atravessar
        if (side > -1.1 && t > .01 && t < e.L - .01) { hit.px += -e.dz * (r - side); hit.pz += e.dx * (r - side); hit.x = -e.dz; hit.z = e.dx; hit.n++; } continue;
      }
      if (d2 < R * R) { const d = Math.sqrt(d2) || .001, nx = d2 > 1e-6 ? qx / d : -e.dz, nz = d2 > 1e-6 ? qz / d : e.dx; hit.px += nx * (R - d); hit.pz += nz * (R - d); hit.x = nx; hit.z = nz; hit.n++; }
    }
    return hit;
  };
  // --- telhados e muros onde se pode subir. P: contorno; y: altura do telhado num ponto; beira: a altura mais baixa dele; par: quanto o muro da frente passa o telhado
  const tetos = new Map(); w.addTeto = (P, y, beira, par = 0) => { const t = { P, y, beira, par }, X = P.map(p => p[0]), Z = P.map(p => p[1]); for (let i = ids(Math.min(...X)); i <= ids(Math.max(...X)); i++) for (let j = ids(Math.min(...Z)); j <= ids(Math.max(...Z)); j++) { const k = key(i, j); let a = tetos.get(k); if (!a) tetos.set(k, a = []); a.push(t); } return t; };
  const cume = (e, t) => e.ta === undefined ? e.top : lerp(e.ta, e.tb, t / e.L);
  // o que se pisa em (x, z) para quem está à altura y: o chão, o cimo de um muro ou um telhado
  w.chao = (x, z, y) => {
    let h = w.H(x, z, y); if(zonaRotunda(x,z))return h; const k = key(ids(x), ids(z)); for (const e of grid.get(k) || []) { if (!e.th || e.bot || e.largo || e.top > y + .6 || e.top < h) continue; const rx = x - e.ax, rz = z - e.az, t = clamp(rx * e.dx + rz * e.dz, 0, e.L); if (Math.hypot(rx - e.dx * t, rz - e.dz * t) > Math.max(e.th, .1) + .2) continue; const c = cume(e, t); if (c > h && c <= y + .3) h = c; }
    for (const t of tetos.get(k) || []) { if (t.beira > y + .6 || !w.inPoly(x, z, t.P)) continue; const c = t.y([x, z]); if (c > h && c <= y + .5) h = c; } return h;
  };
  // o muro ou beiral que está à frente de (x, z) no rumo a, com o cimo entre y + min e y + max; g é a meia grossura e (lx, ly, lz) onde se fica depois de subir
  w.beira = (x, z, a, y, max, min) => {
    if(zonaRotunda(x,z))return null; const S = Math.sin(a), C = Math.cos(a); let b = null, bd = .72; for (const e of grid.get(key(ids(x), ids(z))) || []) {
      if (e.bot || e.largo || e.L < .35 || !e.th && !e.tel) continue; const rx = x - e.ax, rz = z - e.az, t = clamp(rx * e.dx + rz * e.dz, 0, e.L), qx = e.ax + e.dx * t, qz = e.az + e.dz * t, vx = qx - x, vz = qz - z, d = Math.hypot(vx, vz) || .001, dist = d - e.th; if (e.tel && rx * -e.dz + rz * e.dx < 0) continue; if (dist > bd || dist < -.2 || (vx * S + vz * C) / d < .55) continue;
      let nx = vx / d, nz = vz / d; if (t > .02 && t < e.L - .02) { const s = Math.sign(nx * -e.dz + nz * e.dx) || 1; nx = -e.dz * s; nz = e.dx * s; } const top = e.tel ? e.tel.y([qx, qz]) + e.tel.par : cume(e, t); if (top - y < min || top - y > max) continue;
      const fino = !e.tel && e.th < .09, l = e.tel ? .42 : fino ? .5 : 0, lx = qx + nx * l, lz = qz + nz * l; let ly = e.tel ? Math.max(w.H(lx, lz, y), e.tel.y([lx, lz])) : Math.max(top, w.H(lx, lz, top)); if (ly > top + .9) continue; const p = w.push(lx, lz, .2, ly + .3); if (p.n) continue;
      bd = dist; b = { x: qx, z: qz, dx: nx, dz: nz, g: e.th, tel: !!e.tel, top, lx, ly, lz, salta: fino && w.H(lx, lz, y) < top - .3 }; if (fino && !b.salta) b.ly = Math.max(w.H(lx, lz, y), Math.min(ly, top)); }
    return b;
  };
  let stamp = 0;
  // Primeira parede entre dois pontos (0..1), ou 1 se o caminho está livre.
  w.ray = (x, z, X, Z, y0 = 0, y1 = y0) => {
    stamp++; let best = 1; const dx = X - x, dz = Z - z, L = Math.hypot(dx, dz), st = Math.ceil(L / (HC * .5));
    for (let s = 0; s <= st; s++) {
      const a = grid.get(key(ids(x + dx * s / st), ids(z + dz * s / st))); if (!a) continue;
      for (const e of a) {
        if (e.q === stamp || e.largo) continue; e.q = stamp;
        const ex = e.bx - e.ax, ez = e.bz - e.az, den = dx * ez - dz * ex; if (Math.abs(den) < 1e-9) continue;
        const t = ((e.ax - x) * ez - (e.az - z) * ex) / den, u = ((e.ax - x) * dz - (e.az - z) * dx) / den;
        if (t > 0 && t < best && !zonaRotunda(x+dx*t,z+dz*t) && u > -.02 && u < 1.02 && lerp(y0, y1, t) < (e.tel ? Math.max(cimo(e, u * e.L), y0 > e.tel.beira ? 0 : e.top) : e.top) && !(lerp(y0, y1, t) < e.bot)) best = t;
      }
    }
    return best;
  };


  // --- materiais e folhas de desenho por quadrícula
  const M = w.mat = { wall: wallMaterial(), cut: cutMaterial(w.A.tex, { off: -1, fundo: 1 }), dentro: cutMaterial(w.A.tex, { off: 0 }), leaf: cutMaterial(w.A.tex, { wind: true, at: .38 }), sign: cutMaterial(w.S.tex, { off: -2, glow: true, at: .3 }), line: new THREE.LineBasicMaterial({ color: 0x3b3936 }), plain: new THREE.MeshLambertMaterial({ vertexColors: true }) };
  w.fac = M.wall; w.lam = M.plain; w.one = (() => { const r = w.A.r.one; return [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2]; })();
  const BT = w.BT = new Tiles(170, () => new Geo(FX)), DT = w.DT = new Tiles(170, () => new Geo({ uv: 2 })), FT = w.FT = new Tiles(100, () => new Geo({ uv: 2 })), IT = w.IT = new Tiles(100, () => new Geo({ uv: 2 })), GT = w.GT = new Tiles(200, () => new Geo({ uv: 2 })), LT = w.LT = new Tiles(170, () => []);
  w.pb = { uv: w.one };                                              // atributos de uma peça lisa nas folhas DT e FT
  w.tiles = []; const flush = (t, mat, o = {}) => { for (const [ky, g] of t.m) { if (g.empty) continue; const m = new THREE.Mesh(NIVEL.fachadas && mat === M.cut ? vaos(w, g.build()) : g.build(), mat); m.castShadow = !!o.cast; m.receiveShadow = !o.norec; if (o.order) m.renderOrder = o.order; const [kx, kz] = ky.split(',').map(v => (+v + .5) * t.s), fr = o.far || kx < x0 && o.fora || o.ald && NORTE.em(kx, kz) && o.ald; if (fr) { m.userData.far = fr; w.cull.push(m); } else if (kx > x0) w.tiles.push({ m, x: kx, z: kz }); w.group.add(m); } t.clear(); };

  // --- ruas
  const COL = [0x827f7b, 0x8c8880, 0xb59a6c, 0xc8bba4, 0xb4aea2, 0x958c81, 0xcfcdc6, 0xb0a390].map(rgb);
  const oldP = [[-355, -60], [-210, -195], [-55, -160], [110, -150], [230, -40], [205, 190], [60, 290], [-13, 405], [-170, 440], [-255, 255], [-310, 150]];
  const inPoly = (x, z, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
  w.inPoly = inPoly; w.old = (x, z) => inPoly(x, z, oldP);
  const RT = new Tiles(350, () => new Geo({ aA: 4, aK: 1 })), ST = new Tiles(300, () => new Geo({ aA: 4, aK: 1 })), KT = new Tiles(170, () => new Geo({ aA: 4, aK: 1 }));
  const cut = (P, a, b, c) => { const o = []; for (let i = 0, n = P.length; i < n; i++) { const p = P[i], q = P[(i + 1) % n], u = a * p[0] + b * p[1] - c, v = a * q[0] + b * q[1] - c; if (u >= 0) o.push(p); if (u * v < 0) { const t = u / (u - v); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } return o; };
  // assenta um polígono convexo no relevo, cortado pelas células do terreno: dois pisos que se cruzam nunca se atravessam um ao outro
  const assenta = (g, A, up, col, at, CELL = CELULA) => {
    let ax = 1e9, bx = -1e9, az = 1e9, bz = -1e9; for (const p of A) { if (p[0] < ax) ax = p[0]; if (p[0] > bx) bx = p[0]; if (p[1] < az) az = p[1]; if (p[1] > bz) bz = p[1]; }
    const i0 = Math.floor((ax - x0) / CELL), i1 = Math.floor((bx - x0) / CELL), j0 = Math.floor((az - z0) / CELL), j1 = Math.floor((bz - z0) / CELL);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const X = x0 + i * CELL, Z = z0 + j * CELL; let P = A; if (i0 !== i1) P = cut(cut(P, 1, 0, X), -1, 0, -X - CELL); if (j0 !== j1 && P.length > 2) P = cut(cut(P, 0, 1, Z), 0, -1, -Z - CELL); if (P.length < 3) continue; if (CELL === CELULA && LESTE.fino?.(X + CELL / 2, Z + CELL / 2)) { assenta(g, P, up, col, at, CELL / 8); continue; }
      for (const s of [1, -1]) { const Q = cut(P, s, s, s * (X + Z + CELL)); if (Q.length < 3) continue; const v = Q.map(p => g.vert([p[0], H(p[0], p[1]) + up(p), p[1]], UP, col, at(p))); for (let k = 1; k + 1 < Q.length; k++) { const a = Q[0], b = Q[k], c = Q[k + 1]; if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0) g.idx(v[0], v[k + 1], v[k]); else g.idx(v[0], v[k], v[k + 1]); } }
    }
  };
  const lado = (x, z) => { if (LESTE.fino?.(x, z)) { const c = CELL / 8, i = Math.floor((x - x0) / c), j = Math.floor((z - z0) / c); return 1e12 + (i * 65536 + j) * 2 + (x + z > x0 + z0 + (i + j + 1) * c ? 1 : 0); } const i = Math.floor((x - x0) / CELL), j = Math.floor((z - z0) / CELL); return (i * 4096 + j) * 2 + (x + z > x0 + z0 + (i + j + 1) * CELL ? 1 : 0); };   // em que triângulo do terreno está o ponto
  const plano = Q => { let n = 0; for (let i = 0; i < 4; i++) { const a = Q[i], b = Q[(i + 1) % 4], c = Q[(i + 2) % 4], v = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]); n += v > 1e-4 ? 1 : v < -1e-4 ? -1 : 0; } return Math.abs(n) === 4; };   // convexo e sem dobras
  // quadrilátero assente no relevo; cada canto é [x, z, altura acima do relevo, ...atributos], que variam em linha reta
  const quadra = (g, Q, col, k) => {
    const t = lado(Q[0][0], Q[0][1]), f = q => ({ aA: q.slice(3), aK: k }), V = q => [q[0], H(q[0], q[1]) + q[2], q[1]];
    if (Q.every(q => lado(q[0], q[1]) === t)) {
      const s = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);   // numa curva apertada o lado de dentro dobra-se: cada metade vira-se para cima por si
      if (s(Q[0], Q[1], Q[2]) * s(Q[0], Q[2], Q[3]) >= 0) g.quad(V(Q[0]), V(Q[1]), V(Q[2]), V(Q[3]), col, f(Q[0]), f(Q[1]), f(Q[2]), f(Q[3]), UP);
      else { g.tri(V(Q[0]), V(Q[1]), V(Q[2]), col, f(Q[0]), f(Q[1]), f(Q[2]), UP); g.tri(V(Q[0]), V(Q[2]), V(Q[3]), col, f(Q[0]), f(Q[2]), f(Q[3]), UP); }
      return; }
    for (const [A, B, C, F] of [[Q[0], Q[1], Q[2], Q[3]], [Q[0], Q[2], Q[3]]]) { const ux = B[0] - A[0], uz = B[1] - A[1], vx = C[0] - A[0], vz = C[1] - A[1], D = ux * vz - uz * vx; if (Math.abs(D) < 1e-5) continue;
      const em = p => { const x = p[0] - A[0], z = p[1] - A[1], b = (x * vz - z * vx) / D, c = (ux * z - uz * x) / D; return i => A[i] + (B[i] - A[i]) * b + (C[i] - A[i]) * c; };
      const h = F && em(F), um = F && plano(Q) && [.002, .03, .05, .03, .03].every((e, i) => Math.abs(h(i + 2) - F[i + 2]) < e);   // retângulo: os dois triângulos são o mesmo plano e vão juntos
      assenta(g, um ? Q : [A, B, C], p => em(p)(2), col, p => { const h = em(p); return { aA: [h(3), h(4), h(5), h(6)], aK: k }; }); if (um) return; }
  };
  const strip = (r, pts) => {               // sem: rua sem passeio, o piso vai de parede a parede
    const reta = (a, p, b) => { const ux = p.x - a.x, uz = p.z - a.z, vx = b.x - p.x, vz = b.z - p.z; return Math.abs(ux * vz - uz * vx) < .002 * Math.hypot(ux, uz) * Math.hypot(vx, vz); };
    const K = []; pts.forEach((p, i) => {   // nas retas bastam as pontas: quem segue o relevo é o corte pelas células
      const a = K[K.length - 1], b = pts[i + 1], c = pts[i + 2]; if (a && b && c && i > 1 && p.s > 26 && p.len - p.s > 26 && Math.hypot(b.x - a.x, b.z - a.z) < 60 && reta(pts[i - 2], pts[i - 1], p) && reta(pts[i - 1], p, b) && reta(p, b, c)) return;
      K.push(p); }); pts = K;
    let prev = null, acc = 0; const L = pts.length, half = r.w / 2, ex = half + .22, k = r.kind, mark = k === 0 && ['primary', 'secondary', 'tertiary', 'unclassified'].includes(r.cls), [uA, uB] = r.sobe, fim = Math.min(14, r.len * .4);
    for (let i = 0; i < L; i++) {
      const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(L - 1, i + 1)];
      let tx = b.x - a.x, tz = b.z - a.z, l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
      let m = 1; if (i && i < L - 1) { const ux = p.x - a.x, uz = p.z - a.z, ul = Math.hypot(ux, uz) || 1; m = 1 / Math.max(.6, (ux * tx + uz * tz) / ul); }
      if (i) acc += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z);
      const up = LIFT.road + (k === 2 ? -.022 : lerp(uA, uB, clamp((p.s - fim) / Math.max(1, r.len - 2 * fim), 0, 1))), mk = mark ? clamp(Math.min(p.s, p.len - p.s) / 3 - 2.4, 0, 1) : 0;   // os caminhos de terra passam por baixo do alcatrão
      const row = [-1, 0, 1].map(s => [p.x - tz * s * ex * m, p.z + tx * s * ex * m, up, s * ex, acc, half + (r.sem ? 3 : 0), mk]);
      if (prev) { const g = RT.at(p.x, p.z), d = (q, o) => (q[2][0] - q[0][0]) * (o[1][0] - q[1][0]) + (q[2][1] - q[0][1]) * (o[1][1] - q[1][1]);
        if (Math.abs(d(prev, row)) < .02 && Math.abs(d(row, prev)) < .02) quadra(g, [prev[0], prev[2], row[2], row[0]], r.cor, k); else for (let s = 0; s < 2; s++) quadra(g, [prev[s], prev[s + 1], row[s + 1], row[s]], r.cor, k); }
      prev = row;
    }
  };
  const disc = (x, z, r, col, k, up = -.012) => { const g = RT.at(x, z), u = LIFT.road + up, P = q => [x + Math.cos(q) * r, z + Math.sin(q) * r], e = { aA: [r * .5, 0, r * 3, 0], aK: k }; assenta(g, Array.from({ length: 12 }, (_, i) => P(i / 12 * TAU)), () => u, col, () => e); };
  const rua = ([a, b, cls, wd, sw, name, ow, P, surf, cor, sem, vis], i, fora) => {
    wd /= 10; sw /= 10; const raw = []; for (let j = 0; j < P.length; j += 2) raw.push({ x: P[j] / 10, z: P[j + 1] / 10 });
    const pts = [raw[0]]; let len = 0; raw[0].s = 0;
    for (let j = 1; j < raw.length; j++) { const p = raw[j - 1], q = raw[j], l = Math.hypot(q.x - p.x, q.z - p.z), n = Math.ceil(l / 4); for (let k = 1; k <= n; k++) pts.push({ x: lerp(p.x, q.x, k / n), z: lerp(p.z, q.z, k / n), s: len + l * k / n }); len += l; }
    for (const p of pts) p.len = len;
    const mid = pts[pts.length >> 1], r = { i, a, b, cls, w: wd, sw, name, ow, pts, len, old: w.old(mid.x, mid.z), drive: DRIVE.has(cls), kind: surf ?? 0, cor: cor ? rgb(cor) : COL[surf ?? 0], sem: !!sem }; r.pk = ['residential', 'tertiary', 'unclassified'].includes(cls) && r.kind !== 2 ? ow ? wd >= 5.7 ? 2 : 0 : wd >= 8.2 ? 1 : 0 : 0; // 1: carros parados dos dois lados, 2: só à direita
    if (fora !== 1) { w.roads.push(r); w.nodes[a].e.push(r); if (b !== a) w.nodes[b].e.push(r); }
    let ver = pts; if (vis) { const [s0, s1] = vis.map(v => v / 10), em = s => { const j = Math.max(1, pts.findIndex(p => p.s >= s)), p = pts[j - 1], q = pts[j], t = (s - p.s) / (q.s - p.s || 1); return { x: lerp(p.x, q.x, t), z: lerp(p.z, q.z, t), s, len }; }; ver = s1 - s0 < .5 ? [] : [em(s0), ...pts.filter(p => p.s > s0 + .05 && p.s < s1 - .05), em(Math.min(s1, len - .001))]; } // um caminho só se vê fora da rua
    r.ver = ver; r.sobe = [0, 0]; return r;
  }; T.roads.forEach(rua); const fora = [...estradas((r, i) => rua(r, i, 1)), ...estradasLeste((r, i) => rua(r, i, 1)), ...estradasNorte((r, i) => rua(r, i, 1))];
  // onde se encontram pisos diferentes, a rua que segue em frente fica por cima e o piso da outra acaba na berma dela
  const PESO = { primary: 6, secondary: 5, tertiary: 4, unclassified: 3, residential: 2, service: 1 };
  w.nodes.forEach((n, ni) => { const G = new Map(); for (const e of n.e) { if (e.kind === 2) continue; const c = e.kind + ',' + e.cor; let q = G.get(c); if (!q) G.set(c, q = { L: [], v: 0 }); q.L.push(e); q.v = Math.max(q.v, (PESO[e.cls] || 0) * 10 + e.w); } if (G.size < 2) return;
    [...G.values()].sort((a, b) => (b.L.length > 1) - (a.L.length > 1) || b.v - a.v).forEach((q, i) => { const u = i > 1 ? 0 : i ? G.size > 2 ? .012 : 0 : .024; for (const e of q.L) { if (e.a === ni) e.sobe[0] = u; if (e.b === ni) e.sobe[1] = u; } if (!i && q.L.length > 1) { const e = q.L[0]; n.cotovelo = [Math.min(...q.L.map(e => e.w)) / 2, e.cor, e.kind]; } }); });
  for (const r of w.roads) { strip(r, r.ver); delete r.ver; }
  for (const r of fora) { if (!r.ver.length) continue; strip(r, r.ver); delete r.ver; for (const p of [r.pts[0], r.pts.at(-1)]) disc(p.x, p.z, r.w / 2 + .15, r.cor, r.kind, r.kind === 2 ? -.03 : -.012); }
  for (const n of w.nodes) { const d = n.e.filter(e => e.drive && e.cls !== 'track'); if (!d.length) continue; const m = d.reduce((a, b) => a.w > b.w ? a : b); disc(n.x, n.z, m.w / 2, m.cor, m.kind === 7 ? 16 : m.kind); if (n.cotovelo) { const [r, c, k] = n.cotovelo; disc(n.x, n.z, r, c, k === 7 ? 16 : k, .02); } }

  // --- passeios, praças e relvados: polígonos assentes sobre o relevo, cortados pelas células do terreno
  const dec = (r, o = []) => { let x = 0, z = 0; for (let i = 0; i < r.length; i += 2) { x += r[i]; z += r[i + 1]; o.push([x / T.q + x0, z / T.q + z0]); } return o; }; w.dec = dec;
  const V2 = P => P.map(p => new THREE.Vector2(p[0], p[1]));
  const ear = w.ear = (P, holes = []) => { try { return THREE.ShapeUtils.triangulateShape(V2(P), holes.map(V2)); } catch { return []; } };
  const drape = w.drape = (g, rings, lift, col, at) => { const all = rings.flat(); for (const t of ear(rings[0], rings.slice(1))) assenta(g, t.map(i => all[i]), () => lift, col, at); };
  const fill = w.fill = (rings, kd = 0) => { if (NORTE.enche(rings, kd)) return; let a = 1e9, b = -1e9; for (const p of rings[0]) { a = Math.min(a, p[1]); b = Math.max(b, p[1]); } for (let j = Math.max(0, Math.floor(a - z0)); j <= Math.min(PR - 1, Math.floor(b - z0)); j++) { const z = z0 + j + .5, X = []; for (const R of rings) for (let i = 0, n = R.length; i < n; i++) { const p = R[i], q = R[(i + 1) % n]; if ((p[1] > z) !== (q[1] > z)) X.push(p[0] + (z - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); } X.sort((p, q) => p - q); for (let k = 0; k + 1 < X.length; k += 2) for (let i = Math.max(0, Math.round(X[k] - x0)); i < Math.min(PR, Math.round(X[k + 1] - x0)); i++) { pav[j * PR + i] = 1; pk[j * PR + i] = kd; } } };
  // k: calçada miúda, lajeta, cubo, pedra irregular (clara ou rosada) ou pavê; v: a variante, ou o rumo das lajetas em graus
  const PC = { 3: rgb(0xc8bba4), 6: rgb(0xc4c1b8), 22: rgb(0xb7ab97), 23: rgb(0x9d998f), 25: rgb(0xc0b7a8), 26: rgb(0xc4c0b7) }, ROSA = rgb(0xc7ae9f);
  for (const [k, v, ...R] of T.pav) {
    const r = R.map(q => dec(q)); if (r[0].length < 3) continue; fill(r, k); const e = { aA: [9, 0, 99, 0], aK: k }, C = Math.cos(v * Math.PI / 180), S = Math.sin(v * Math.PI / 180);
    drape(ST.at(r[0][0][0], r[0][0][1]), r, LIFT.pav, k === 25 && v ? ROSA : PC[k], k === 22 || k === 26 ? p => ({ aA: [p[0] * C + p[1] * S, p[1] * C - p[0] * S, 99, 0], aK: k }) : () => e);
  }
  for (const [k, cor, ...R] of T.nivel) { const r = R.map(q => dec(q)), e = { aA: [9, 0, 99, 0], aK: k === 7 ? 16 : k }; if (r[0].length > 2) drape(ST.at(r[0][0][0], r[0][0][1]), r, LIFT.road - .006, rgb(cor), () => e); }
  { const c = rgb(0xc7a43a); for (const a of T.amar) for (let i = 0; i + 3 < a.length; i += 2) {        // linha amarela junto ao lancil
    const x = a[i] / 10, z = a[i + 1] / 10, X = a[i + 2] / 10, Z = a[i + 3] / 10, l = Math.hypot(X - x, Z - z) || 1, n = Math.ceil(l / 4), nx = -(Z - z) / l * .055, nz = (X - x) / l * .055, g = RT.at(x, z), P = (t, s) => [lerp(x, X, t) + nx * s, lerp(z, Z, t) + nz * s, LIFT.road + .036, 0, 0, 1, 0];
    for (let j = 0; j < n; j++) quadra(g, [P(j / n, -1), P(j / n, 1), P((j + 1) / n, 1), P((j + 1) / n, -1)], c, 27); } }
  const AC = { 2: [rgb(0xa48f72), .045, 2], 3: [PC[3], LIFT.pav, 3], 4: [rgb(0xaaa69e), LIFT.pav, 23], 6: [PC[6], LIFT.pav, 6], 5: [COL[5], .068, 5], 10: [rgb(0x65666a), .05, 10], 15: [rgb(0xcfc8bb), LIFT.pav, 15], 17: [rgb(0x6f8a3c), .04, 17], 18: [rgb(0xddd6c8), .13, 18], 101: [COL[1], .062, 1] };
  for (const [k, ...R] of T.areas) { const r = R.map(q => dec(q)), [c0, l, kk] = AC[k] || AC[17]; if (r[0].length < 3) continue; const via = k === 5 && w.roads.find(e => e.kind === 5 && e.pts.some(p => r[0].some(q => Math.hypot(q[0] - p.x, q[1] - p.z) < 5))), c = via ? via.cor : c0;   // alcatrão da mesma cor da rua que o atravessa
    let bl = 0, a = 0; r[0].forEach((p, i) => { const q = r[0][(i + 1) % r[0].length], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L > bl) { bl = L; a = Math.atan2(q[1] - p[1], q[0] - p[0]); } }); const C = Math.cos(a), S = Math.sin(a), o = r[0][0]; if (l === LIFT.pav) fill(r); drape(ST.at(o[0], o[1]), r, l, c, p => ({ aA: [(p[0] - o[0]) * C + (p[1] - o[1]) * S + 500, (p[1] - o[1]) * C - (p[0] - o[0]) * S + 492, k === 5 ? 2e3 : 99, 0], aK: kk })); }
  w.swim = []; for (const [pl, ...a] of T.water) if (pl) { const P = []; for (let i = 0; i < a.length; i += 2) P.push([a[i] / 10, a[i + 1] / 10]); const h = P.map(p => H(p[0], p[1])); w.swim.push({ P, y: Math.max(...h) + .17, lo: Math.min(...h) }); }
  w.pitch = []; for (const [sp, k, ...c] of T.rects) { const P = []; for (let i = 0; i < 8; i += 2) P.push([c[i] / 10, c[i + 1] / 10]); let L = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]), W = Math.hypot(P[2][0] - P[1][0], P[2][1] - P[1][1]); if (L < W) { P.push(P.shift()); [L, W] = [W, L]; }
    const o = P[0], ux = (P[1][0] - o[0]) / L, uz = (P[1][1] - o[1]) / L, vx = (P[3][0] - o[0]) / W, vz = (P[3][1] - o[1]) / W; w.pitch.push({ sp, k, P, L, W, ux, uz, vx, vz, x: (P[0][0] + P[2][0]) / 2, z: (P[0][1] + P[2][1]) / 2 });
    drape(ST.at(o[0], o[1]), [P], .06, rgb(k === 8 ? 0x5f8f3a : k === 9 ? 0x3f7f4a : sp === 1 ? 0x3f7a8c : sp === 2 ? 0x2f66a8 : 0x9a5a48), p => ({ aA: [(p[0] - o[0]) * ux + (p[1] - o[1]) * uz, (p[0] - o[0]) * vx + (p[1] - o[1]) * vz, L, W], aK: k + 32 * sp })); }
  // lancil: topo de granito e espelho virado para a rua
  { const c = rgb(0xc3beb3), cf = rgb(0x98948b); for (const r of T.kerb) { const P = dec(r); let s = 0; for (let i = 0; i + 1 < P.length; i++) { const p = P[i], q = P[i + 1], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < .05) continue; const dx = (q[0] - p[0]) / L, dz = (q[1] - p[1]) / L, mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2, sd = w.onPav(mx - dz * 1.1, mz + dx * 1.1) ? 1 : -1, nx = -dz * sd, nz = dx * sd, n = Math.ceil(L / 6), g = KT.at(mx, mz);
      for (let k = 0; k < n; k++) { const a = L * k / n, b = L * (k + 1) / n, A = [p[0] + dx * a, p[1] + dz * a], B = [p[0] + dx * b, p[1] + dz * b], ya = H(A[0], A[1]), yb = H(B[0], B[1]), e = v => ({ aA: [0, s + v, 9, 0], aK: 12 }), T1 = LIFT.pav + .012, o = .23, f = -.02;
        g.quad([A[0] + nx * f, ya + T1, A[1] + nz * f], [B[0] + nx * f, yb + T1, B[1] + nz * f], [B[0] + nx * o, yb + T1, B[1] + nz * o], [A[0] + nx * o, ya + T1, A[1] + nz * o], c, e(a), e(b), e(b), e(a), UP);
        g.quad([A[0] + nx * f, ya, A[1] + nz * f], [B[0] + nx * f, yb, B[1] + nz * f], [B[0] + nx * f, yb + T1, B[1] + nz * f], [A[0] + nx * f, ya + T1, A[1] + nz * f], cf, e(a), e(b), e(b), e(a), [-nx, 0, -nz]); }
      s += L; } } }
  // passadeiras
  { const c = rgb(0xf1efe8); w.crossings = []; for (const [cx, cz] of T.cross) { const x = cx / 10, z = cz / 10; let best = null, bd = 9; for (const r of w.roads) if (r.drive) for (let i = 0; i < r.pts.length; i++) { const p = r.pts[i], d = Math.hypot(p.x - x, p.z - z); if (d < bd) { bd = d; best = [r, i]; } }
      if (!best || bd > 5) continue; const [r, i] = best, a = r.pts[Math.max(0, i - 1)], b = r.pts[Math.min(r.pts.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1, tx = (b.x - a.x) / l, tz = (b.z - a.z) / l, g = RT.at(x, z); w.crossings.push({ x, z, tx, tz, r });
      for (let s = -r.w / 2 + .45; s < r.w / 2 - .3; s += 1) { const Q = (u, v) => [x + tx * v - tz * u, z + tz * v + tx * u, LIFT.road + .036, 0, 0, 1, 0]; quadra(g, [Q(s, -1.7), Q(s + .5, -1.7), Q(s + .5, 1.7), Q(s, 1.7)], c, r.kind === 1 || r.kind === 21 ? 27 : 4); if (Math.hypot(x - 421.9, z + 731.5) < 2 && s + 1 < r.w / 2) quadra(g, [Q(s + .5, -1.7), Q(s + 1, -1.7), Q(s + 1, 1.7), Q(s + .5, 1.7)], rgb(0x7c3a38), 4); } } }
  flush(ST, roadMaterial(-1), { order: 2 }); flush(RT, roadMaterial(-2), { order: 1, fora: 520 }); flush(KT, roadMaterial(0), { far: 210 });      // de cima para baixo: cada ponto do ecrã só é pintado uma vez
  onp(.5, 'A caiar as casas'); await tick();

  // --- muros, sebes e vedações
  const STONE = rgb(0xa8947b), WH = rgb(0xf4f1e9), BLK = rgb(0x1d1d1e), GRN = rgb(0x1f5a3a), A = w.A.r;
  w.wbox = (x, y, z, W, h, D, rot, col, k = 14, o = {}) => { // caixa com textura contínua nas faces
    const g = o.g || BT.at(x, z), C = Math.cos(rot), S = Math.sin(rot), P = (a, b, c) => [x + a * C + c * S, y + b, z - a * S + c * C], a = W / 2, b = D / 2, at = (u, v) => ({ aF: [u, v, o.H || 0, k + 32 * (o.bk || 0)], aB: [...(o.band || [0, 0, 0]), o.seed ?? .5] });
    for (const [p, q, L, n] of [[[-a, b], [a, b], W, [S, 0, C]], [[a, -b], [-a, -b], W, [-S, 0, -C]], [[a, b], [a, -b], D, [C, 0, -S]], [[-a, -b], [-a, b], D, [-C, 0, S]]]) g.quad(P(p[0], 0, p[1]), P(q[0], 0, q[1]), P(q[0], h, q[1]), P(p[0], h, p[1]), col, at(0, o.v0 || 0), at(L, o.v0 || 0), at(L, (o.v0 || 0) + h), at(0, (o.v0 || 0) + h), n);
    if (!o.notop) { const t = o.top ?? k, c = o.tcol || col, q = (u, v) => ({ aF: [u, v, 0, t], aB: [0, 0, 0, o.seed ?? .5] }); g.quad(P(-a, h, b), P(a, h, b), P(a, h, -b), P(-a, h, -b), c, q(0, 0), q(W, 0), q(W, D), q(0, D), UP); } };
  w.wallRun = (x1, z1, x2, z2, h, th, col, k, o = {}) => {
    const L = Math.hypot(x2 - x1, z2 - z1); if (L < .1) return; const st = Math.max(1, Math.ceil(L / 7)), dx = (x2 - x1) / L, dz = (z2 - z1) / L, nx = -dz * th / 2, nz = dx * th / 2, g = BT.at(x1, z1), sd = hash(x1, z1), e = (u, v) => ({ aF: [u, v, o.H || 0, k + 32 * (o.bk || 0)], aB: [...(o.band || [0, 0, 0]), sd] });
    for (let i = 0; i < st; i++) {
      const a = i / st, b = (i + 1) / st, ax = lerp(x1, x2, a), az = lerp(z1, z2, a), bx = lerp(x1, x2, b), bz = lerp(z1, z2, b), ha = H(ax, az), hb = H(bx, bz), y0 = Math.min(ha, hb) - 1, ya = (o.lvl ?? ha) + h, yb = (o.lvl ?? hb) + h, ua = a * L, ub = b * L;
      const F = [ax + nx, az + nz], G = [bx + nx, bz + nz], I = [bx - nx, bz - nz], J = [ax - nx, az - nz], q = (p, y) => [p[0], y, p[1]], n = [-dz, 0, dx], m = [dz, 0, -dx];
      g.quad(q(F, y0), q(G, y0), q(G, yb), q(F, ya), col, e(ua, y0 - ha), e(ub, y0 - hb), e(ub, yb - hb), e(ua, ya - ha), n); g.quad(q(I, y0), q(J, y0), q(J, ya), q(I, yb), col, e(ub, y0 - hb), e(ua, y0 - ha), e(ua, ya - ha), e(ub, yb - hb), m);
      const c = o.cap || col, ce = o.cap ? { aF: [0, 0, 0, 14], aB: [0, 0, 0, sd] } : null, x = o.cap ? .05 : 0, O = (p, y, s) => [p[0] - dz * x * s, y, p[1] + dx * x * s]; g.quad(O(F, ya, 1), O(G, yb, 1), O(I, yb, -1), O(J, ya, -1), c, ce || e(ua, 0), ce || e(ub, 0), ce || e(ub, th), ce || e(ua, th), UP); if (o.cap) { g.quad(O(F, ya - .07, 1), O(G, yb - .07, 1), O(G, yb, 1), O(F, ya, 1), c, ce, ce, ce, ce, n); g.quad(O(I, yb - .07, -1), O(J, ya - .07, -1), O(J, ya, -1), O(I, yb, -1), c, ce, ce, ce, ce, m); }
      if (!i) g.quad(q(J, y0), q(F, y0), q(F, ya), q(J, ya), col, e(0, y0 - ha), e(th, y0 - ha), e(th, h), e(0, h), [-dx, 0, -dz]); if (i === st - 1) g.quad(q(G, y0), q(I, y0), q(I, yb), q(G, yb), col, e(0, y0 - hb), e(th, y0 - hb), e(th, h), e(0, h), [dx, 0, dz]);
      if (!o.livre) { const e = w.addEdge(ax, az, bx, bz, Math.max(ya, yb) + (o.rail || 0), th / 2); if (e) { e.ta = ya + (o.rail || 0); e.tb = yb + (o.rail || 0); } }
    }
    if (o.mer) for (let s = .7; s < L; s += 1.9) { const x = x1 + dx * s, z = z1 + dz * s, y = (o.lvl ?? H(x, z)) + h - .1; g.box(x - nx * .72, y, z - nz * .72, 1, 1.15, .5, col, E(k), -Math.atan2(dz, dx)); }
  };
  // gradeamento: repete o recorte ao longo da linha
  w.railRun = (x1, z1, x2, z2, y, h, item, per, col, T2 = DT, lvl) => { const L = Math.hypot(x2 - x1, z2 - z1), n = Math.max(1, Math.round(L / per)), g = T2.at((x1 + x2) / 2, (z1 + z2) / 2), r = A[item], nx = -(z2 - z1) / L, nz = (x2 - x1) / L; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, ax = lerp(x1, x2, a), az = lerp(z1, z2, a), bx = lerp(x1, x2, b), bz = lerp(z1, z2, b), ya = (lvl ?? H(ax, az)) + y, yb = (lvl ?? H(bx, bz)) + y; g.quad([ax, ya, az], [bx, yb, bz], [bx, yb + h, bz], [ax, ya + h, az], col, { uv: [r[0], r[1]] }, { uv: [r[2], r[1]] }, { uv: [r[2], r[3]] }, { uv: [r[0], r[3]] }, [nx, 0, nz]); } };
  for (const [ty, ...c] of T.walls) for (let i = 0; i + 3 < c.length && ty !== 6; i += 2) {            // as do tipo 6 estão em castelo.js
    const a = c[i] / 10, b = c[i + 1] / 10, d = c[i + 2] / 10, e = c[i + 3] / 10; if (Math.hypot(d - a, e - b) < .4) continue;
    if (ty === 1 && a > 130 && a < 212 && b > 120 && d < 212 && e > 120) continue; // muralha do baluarte: está em largos.js
    const mu = ty === 2 || ty === 10 ? MUROS.find(m => (a + d) / 2 > m[0] && (b + e) / 2 > m[1] && (a + d) / 2 < m[2] && (b + e) / 2 < m[3]) : null; if (mu) { const [, , , , h, th, col, k, cap, it, ih, ic] = mu; w.wallRun(a, b, d, e, h, th, col, k, { cap, rail: it ? ih : 0 }); if (it) w.railRun(a, b, d, e, h, ih, it, it === 'mesh' ? ih : 1.6, ic); continue; }
    if (ty === 0 || ty === 5) w.wallRun(a, b, d, e, ty === 5 ? 12 : 6.5, 1.5, STONE, 6, { mer: true });
    else if (ty === 1) w.wallRun(a, b, d, e, Math.hypot(d - a, e - b) < 15 && c.length < 6 ? 1.6 : 4, 1.4, rgb(0xc9b490), 8); else if (ty === 2) w.wallRun(a, b, d, e, 1.9, .24, WH, 1, { cap: rgb(0xe6e2d8) }); else if (ty === 4) w.wallRun(a, b, d, e, 1.15, .75, rgb(0x55752f), 9);
    else if (ty === 8) w.wallRun(a, b, d, e, 2.5, .4, rgb(0xb08468), 8, { cap: rgb(0xcdbda6) });
    else if (ty === 10) { w.wallRun(a, b, d, e, .6, .24, WH, 0, { cap: rgb(0xe2dfd6), rail: 1.6 }); w.railRun(a, b, d, e, .6, 1.5, 'bars', 1.6, rgb(0x9aa0a2)); }
    else { w.railRun(a, b, d, e, 0, 1.4, 'mesh', 1.4, rgb(0x7e8985)); w.addEdge(a, b, d, e, H(a, b) + 1.4, .05); }
  }
  const GW = { 6: [.75, .22, 0xd9ccb0, 12, 'fen', BLK, 0xe6dcc4], 7: [.62, .2, 0xf5f2ea, 0, 'fen', BLK, 0xe9e5db], 11: [.6, .2, 0xf5f2ea, 0, 'fen', GRN, 0xe9e5db], 13: [.72, .24, 0xd4c5a6, 12, 'cob', rgb(0xffffff), 0xefebe1], 14: [1.35, .2, 0xf4f1e8, 0, null, 0, 0xe9e5db], 16: [1.2, .2, 0xf4f1e8, 0, null, 0, 0xe9e5db], 15: [2.1, .24, 0xf6f3ec, 1, null, 0, 0xe6e1d6] };
  const gwDe = muros(w); // a cada casa o seu muro: o que se viu ou o de uma casa vista na mesma rua
  for (const [cod, ...c] of T.gw) for (let i = 0; i + 3 < c.length; i += 2) {
    const ty = cod % 20, M = ty === 14 ? null : gwDe((cod / 20 | 0) - 1); if (M) { const a = c[i] / 10, b = c[i + 1] / 10, d = c[i + 2] / 10, e = c[i + 3] / 10, [h, col, k, it, tint, rh] = M; if (Math.hypot(d - a, e - b) < .15) continue; w.wallRun(a, b, d, e, h, k === 0 ? .2 : .24, tom(col), k, { cap: k === 7 || k === 12 ? rgb(0xe6dcc4) : rgb(0xe9e5db), rail: it ? rh || .75 : 0 }); if (it) w.railRun(a, b, d, e, h + .02, rh || (it === 'cob' ? .5 : it === 'balu' ? .72 : .78), it, it === 'cob' ? 1 : it === 'balu' ? 1.1 : 1.6, tom(tint)); continue; }
    const a = c[i] / 10, b = c[i + 1] / 10, d = c[i + 2] / 10, e = c[i + 3] / 10, L = Math.hypot(d - a, e - b); if (L < .15) continue; const [h, th, col, k, it, tint, cap] = GW[ty], sd = hash(Math.round(a / 9), Math.round(b / 9)), bd = k === 0 && sd > .55 ? { H: .32, band: rgb([0xd29a2a, 0xa3a49f, 0x8fb0cc][sd * 40 % 3 | 0]) } : {};
    w.wallRun(a, b, d, e, h, th, rgb(col), k, { cap: rgb(cap), rail: it ? .75 : 0, ...bd }); if (it) w.railRun(a, b, d, e, h + .02, it === 'cob' ? .5 : .78, sd > .7 && it === 'fen' ? 'fen2' : it, it === 'cob' ? 1 : 1.6, tint);
    if (ty === 15 && L > 1.2) { const g = FT.at(a, b), nx = -(e - b) / L, nz = (d - a) / L; for (let s = .5; s < L; s += 1) { const q = hash(a + s, b); if (q < .35) continue; const x = lerp(a, d, s / L), z = lerp(b, e, s / L), y = H(x, z) + h + .05, r = A.lfVine; for (const f of [1, -1]) { const X = x + nx * .2 * f, Z = z + nz * .2 * f, W = .75; g.quad([X - (d - a) / L * W, y - 1.1 - q * .5, Z - (e - b) / L * W], [X + (d - a) / L * W, y - 1.1 - q * .5, Z + (e - b) / L * W], [X + (d - a) / L * W, y + .25, Z + (e - b) / L * W], [X - (d - a) / L * W, y + .25, Z - (e - b) / L * W], [1, 1, 1], { uv: [r[0], r[1]] }, { uv: [r[2], r[1]] }, { uv: [r[2], r[3]] }, { uv: [r[0], r[3]] }, [nx * f, .3, nz * f]); } } }
  }
  for (const [cod, t, ...c] of T.gates) { const ty = cod % 20, M = gwDe((cod / 20 | 0) - 1), [a, b, d, e] = c.map(v => v / 10), L = Math.hypot(d - a, e - b); if (L < .5) continue; const x = (a + d) / 2, z = (b + e) / 2, y = Math.max(H(a, b), H(d, e)), rot = -Math.atan2(e - b, d - a), h = ty === 15 ? 2.2 : ty === 14 || ty === 16 ? 1.45 : 1.35, sd = hash(a, e), col = M && M[3] && M[3] !== 'balu' && M[3] !== 'cob' ? tom(M[4]) : ty === 11 ? GRN : ty === 6 || ty === 7 ? BLK : [BLK, GRN, rgb(0xe9e9e4), rgb(0x5a3520)][sd * 4 | 0], ww = M ? [tom(M[1]), M[2]] : ty === 6 || ty === 13 ? [rgb(0xd9ccb0), 12] : [rgb(0xf5f2ea), 0];
    for (const [X, Z] of [[a, b], [d, e]]) { w.wbox(X, y - .6, Z, .34, h + .85, .34, rot, ww[0], ww[1], { notop: true }); w.wbox(X, y + h + .25, Z, .44, .08, .44, rot, rgb(0xe4e0d5)); }
    if (Math.hypot(x - 494, z + 504.5) < 1.5) { const u = -(e - b) / L, v = (d - a) / L; w.railRun(a, b, a - u * L * .96, b - v * L * .96, .06, h, 'gate1', 99, BLK); continue; } // o portão da Casita está sempre aberto
    w.railRun(a, b, d, e, .06, h, t === 1 ? 'gate1' : 'gate2', 99, col); w.addEdge(a, b, d, e, y + h, .06); }
  for (const [m, cod, X, Z] of T.fim) {                    // onde um muro acaba mesmo, acaba num pilar
    const x = X / 10, z = Z / 10, y = H(x, z), M = m ? null : gwDe((cod / 20 | 0) - 1), G = m ? null : GW[cod % 20];
    if (m && cod === 3) { w.wbox(x, y - .4, z, .1, 1.9, .1, 0, rgb(0x7e8985)); continue; }
    const [h, c, k] = m ? [cod === 10 ? 2.1 : 1.95, WH, 1] : M ? [M[0] + (M[3] ? M[5] || .75 : .05), tom(M[1]), M[2]] : [G[0] + (G[4] ? .75 : .05), rgb(G[2]), G[3]];
    w.wbox(x, y - .6, z, .36, h + .7, .36, 0, c, k, { notop: true }); w.wbox(x, y + h + .1, z, .46, .08, .46, 0, rgb(0xe4e0d5));
  }

  relevoAltos(w);
  // --- casas, edifícios próprios de Campo Maior e mobiliário das ruas
  await houses(w, tick, SPEC); onp(.68, 'A erguer o castelo e a Matriz'); await tick();
  mobilia(w); places(w); onp(.78, 'A pendurar placas e letreiros'); await tick();
  street(w); acabaB5(); acabaFabricas(); acabaGarrancho(); acabaAvenida(); acabaCultural(); acabaParque(); acabaMiranda(); acabaSebastiao(); acabaZeca(); acabaPorta(); acabaQuartel(); await tick();
  if (CAIA.on) { w.CT = new Tiles(350, () => new Geo({ aA: 4, aK: 1 })); terreno(); w.mata = new Mata(treeGeo); barragem(w); if (LESTE.on) { terrenoLeste(); enxara(w); } if (NORTE.on) { terrenoNorte(); degolados(w); } fechaAgua(); flush(w.CT, roadMaterial(-2), { order: 1, fora: 900 }); } vidros(w);
  flush(BT, M.wall, { cast: true, ald: 900 }); flush(DT, M.cut, { far: 430 }); flush(FT, M.cut, { far: 150 }); flush(IT, M.dentro, { far: 130 }); flush(GT, M.sign, { far: 380, norec: true });
  for (const a of LT.values()) { if (!a.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(a), 3)); g.computeBoundingSphere(); const m = new THREE.LineSegments(g, M.line); m.userData.far = 190; w.cull.push(m); w.group.add(m); } LT.clear();
  onp(.88, 'A plantar plátanos e laranjeiras'); await tick();

  // --- instâncias por quadrícula
  const inst = w.inst = (geo, mat, list, size, set, shadow = true, far = 420) => {
    const t = new Tiles(size, () => []); for (const l of list) t.at(l[0], l.z ?? l[2]).push(l); const Q = new THREE.Matrix4(), out = [];
    for (const a of t.values()) { const m = new THREE.InstancedMesh(geo, mat, a.length); a.forEach((l, i) => { set(l, Q, m, i); m.setMatrixAt(i, Q); }); m.castShadow = shadow; m.receiveShadow = shadow; m.computeBoundingSphere(); m.userData.far = far; w.cull.push(m); w.group.add(m); out.push(m); } return out;
  };
  trees(w, H, inst);

  // --- candeeiros: consola nas ruas antigas, coluna de ferro nas praças, poste metálico no resto
  const O4 = { uv: w.one };
  { const D = rgb(0x1f2422), GL = [...rgb(0xffefc8), 0], S = rgb(0x9a9fa0);
    const lantern = (g, x, y, z) => { g.box(x, y, z, .15, .05, .15, D, O4); g.box(x, y + .05, z, .2, .38, .2, GL, O4, 0, 1.5); for (const a of [-1, 1]) for (const b of [-1, 1]) g.box(x + a * .115, y + .05, z + b * .115, .03, .38, .03, D, O4); g.box(x, y + .43, z, .4, .05, .4, D, O4); g.box(x, y + .48, z, .36, .18, .36, D, O4, 0, .2); g.box(x, y + .66, z, .05, .1, .05, D, O4); };
    let g = new Geo({ uv: 2 }); g.lathe(0, 0, 0, [[.2, 0], [.2, .12], [.13, .2], [.12, .7], [.15, .76], [.07, .95], [.05, 2.9], [.09, 2.98], [.04, 3.06]], 8, D, O4); g.box(0, 2.72, 0, .5, .035, .035, D, O4); lantern(g, 0, 3.06, 0); inst(g.build(), M.cut, w.lamps.filter(l => l[4] === 1), 350, set, true, 260);
    g = new Geo({ uv: 2 }); g.box(0, .1, -.02, .05, .62, .05, D, O4); g.box(0, .62, .34, .035, .035, .72, D, O4); g.box(0, .3, .2, .03, .03, .5, D, O4, 0); g.box(0, .52, .62, .03, .14, .03, D, O4); lantern(g, 0, -.2, .62); inst(g.build(), M.cut, w.lamps.filter(l => l[4] === 2).map(l => [l[0], l[5], l[2], l[3]]), 350, set, false, 200);
    g = new Geo({ uv: 2 }); g.lathe(0, 0, 0, [[.11, 0], [.10, .9], [.055, 6.9]], 7, S, O4); let py = 6.9, pz = 0; for (const [y, z] of [[7.3, .12], [7.55, .42], [7.62, .9], [7.6, 1.35]]) { const l = Math.hypot(y - py, z - pz), my = (y + py) / 2, mz = (z + pz) / 2, a = Math.atan2(y - py, z - pz), q = .035; g.quad([-q, py, pz], [-q, y, z], [q, y, z], [q, py, pz], S, O4); g.quad([-q, py - q, pz + q], [q, py - q, pz + q], [q, y - q, z], [-q, y - q, z], S, O4); g.quad([-q, py, pz], [-q, py - q * 2, pz], [-q, y - q * 2, z], [-q, y, z], S, O4); g.quad([q, py, pz], [q, y, z], [q, y - q * 2, z], [q, py - q * 2, pz], S, O4); py = y; pz = z; } g.box(0, 7.5, 1.6, .24, .11, .62, rgb(0xb9bdbd), O4, 0, .7); g.box(0, 7.47, 1.62, .17, .03, .42, GL, O4); inst(g.build(), M.cut, w.lamps.filter(l => !l[4]), 350, set, true, 300);
    g = new Geo({ uv: 2 }); g.lathe(0, 0, 0, [[.09, 0], [.09, .5], [.045, .55], [.04, 3.05], [.1, 3.08], [.1, 3.14]], 7, D, O4); g.lathe(0, 3.12, 0, [[.08, 0], [.19, .09], [.235, .23], [.2, .37], [.1, .45], [0, .47]], 10, [...rgb(0xe9ecea), 0], O4); { const L = w.lamps.filter(l => l[4] === 3); if (L.length) inst(g.build(), M.cut, L, 350, set, true, 260); }   // globo de vidro em coluna preta
    function set(l, Q) { Q.makeRotationY(l[3]); Q.setPosition(l[0], l[1], l[2]); } }
  w.pools = []; { const g = new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), c = []; for (let i = 0; i < g.attributes.position.count; i++) { const v = i ? 0 : .5; c.push(v, v * .68, v * .32); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    w.poolMat = new THREE.MeshBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -12 });
    const n = new THREE.Vector3(), V = new THREE.Vector3(), Q = new THREE.Quaternion(), Sc = new THREE.Vector3(); w.pools = inst(g, w.poolMat, w.lamps.concat((w.luzCafe || []).filter(l => !w.lamps.some(p => Math.hypot(p[0] - l[0], p[2] - l[2]) < 6)).map(l => [l[0], l[1], l[2], 0, 4, l[3], l[4]])), 350, (l, m) => { const o = l[4] === 2 ? 1.2 : l[4] ? 0 : 1.6, x = l[0] + Math.sin(l[3]) * o, z = l[2] + Math.cos(l[3]) * o; n.set(H(x - 3, z) - H(x + 3, z), 6, H(x, z - 3) - H(x, z + 3)).normalize(); const R = l[4] === 4 ? l[5] : l[4] ? 6 : 9; m.compose(V.set(x, (l[6] ?? H(x, z)) + .24, z), Q.setFromUnitVectors(Y, n), Sc.set(R, 1, R)); }, false); w.pools.forEach(m => m.renderOrder = 6); }
  // --- água
  { const g = new Geo(); for (const [pl, ...a] of T.water) { const P = []; for (let i = 0; i < a.length; i += 2) P.push([a[i] / 10, a[i + 1] / 10]); const y = Math.max(...P.map(p => H(p[0], p[1]))) + (pl ? .17 : .12) + (P.some(p => w.onPav(p[0], p[1])) ? .2 : 0), c = pl ? rgb(0x3fb8d8) : rgb(0x5b7d78); for (const t of ear(P)) g.tri(...t.map(i => [P[i][0], y, P[i][1]]), c, {}, {}, {}, UP); }
    if (!g.empty) { const m = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 120, specular: 0x99aabb, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); m.onBeforeCompile = s => { s.uniforms.uTime = U.time; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position.xz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vP; uniform float uTime;').replace('#include <color_fragment>', `#include <color_fragment>\nvec2 q=vP*1.6; float c1=sin(q.x+sin(q.y*1.3+uTime)*1.2)+sin(q.y*1.1+sin(q.x*.9-uTime*.8)*1.3); diffuseColor.rgb*=.86+.34*smoothstep(.2,1.6,abs(c1));`); }; const mesh = new THREE.Mesh(g.build(), m); mesh.receiveShadow = true; w.group.add(mesh); } }
  CAIA.perto = w.tiles; CAIA.fecha?.(); LESTE.fecha?.(); NORTE.fecha?.(); pisoDuplo(w); buildGraph(w); return w;
}

// ---------- árvores: tronco, copa escura por dentro e folhas recortadas por fora
const LEAF = [ // [folha, altura, tronco, copas [x, y, z, rx, ry, n], cor do tronco, cor da folha, tamanho da folha]
  ['lfOl', .9, .2, [[0, 2.3, 0, 1.5, 1.1, 20], [.7, 1.9, .5, .9, .7, 8]], 0x6d6354, 0xb9c3a0, 1.35], ['lfSm', 1.6, .24, [[0, 3.6, 0, 2.2, 1.6, 26], [1, 3, .8, 1.2, .9, 8]], 0x5b5044, 0x8d9c70, 1.7],
  ['lfPlat', 3, .2, [[0, 5.2, 0, 1.3, 2, 16], [0, 8.6, 0, 1.2, 2.6, 18]], 0x8c8878, 0xa9bd76, 1.5], ['lfSm', 1.5, .11, [[0, 2.55, 0, 1.12, 1, 24]], 0x75685a, 0x86b04c, .95],
  null, ['lfPlat', 2.6, .19, [[0, 5.3, 0, 2.7, 1.8, 34], [1.6, 4.6, .9, 1.4, 1, 9], [-1.5, 4.8, -1, 1.4, 1, 9], [.2, 6.7, -.2, 1.7, 1.1, 10]], 0xcfc6b0, 0xc2cc92, 1.8],
  ['lfSm', 1.9, .13, [[0, 3.2, 0, 1.55, 1.3, 30]], 0x6f675a, 0x7fa056, 1.1], ['lfNe', .5, .14, [[0, 2.2, 0, .95, 2, 18], [0, 5, 0, .8, 2.2, 18], [0, 7.6, 0, .45, 1.6, 10]], 0x6a5a48, 0x7c9c66, 1.25],
  ['lfNe', 5.2, .22, [[0, 6.4, 0, 3.2, 1.05, 34], [1.7, 6, 1, 1.6, .8, 8], [-1.6, 6.1, -1.1, 1.6, .8, 8]], 0x8a6a50, 0x8aa85c, 1.9], ['lfOl', 1.9, .2, [[0, 4, 0, 2.3, 1.7, 26], [0, 2.7, 0, 2.6, 1, 20]], 0x6f5f50, 0xa8c472, 1.6],
  ['lfSm', 3, .24, [[0, 6.2, 0, 3, 2.3, 34], [1.9, 5.2, 1, 1.7, 1.3, 10], [-1.8, 5.5, -1.1, 1.7, 1.3, 10]], 0x857b6e, 0xa8bc6c, 2], ['lfRosa', .2, .06, [[0, 1.1, 0, 1.15, 1, 20]], 0x75685a, 0xffffff, 1.05],
  ['lfSm', 1.8, .1, [[0, 3.3, 0, 1.35, 1.35, 30]], 0x5f5148, 0x9c4f78, 1],                                    // 12: abrunheiro de folha roxa
  ['lfNe', .2, .1, [[0, 1.5, 0, .56, 1.5, 20], [0, 3.6, 0, .62, 1.8, 24], [0, 5.7, 0, .5, 1.7, 18], [0, 7.4, 0, .26, 1.2, 8]], 0x6a5a48, 0x6d8d5c, .8], // 13: cipreste
  ['lfSm', 2.3, .055, [[0, 3.5, 0, .8, 1.15, 13], [.25, 4.5, .1, .5, .75, 6]], 0x6f675a, 0x86a65a, .85],       // 14: árvore nova, ainda com tutor
  ['lfNe', 1.7, .3, [[0, 3.3, 0, 3.5, 1.25, 34], [0, 5.9, 0, 2.75, 1.3, 26], [0, 8.4, 0, 1.95, 1.35, 18], [0, 10.7, 0, 1.15, 1.3, 11], [0, 12.6, 0, .5, 1, 5]], 0x6b5648, 0x7f9f8c, 1.75],  // 15: cedro
  ['lfJac', 2, .15, [[0, 4.2, 0, 1.7, 1.2, 26], [1.4, 3.5, .8, 1.15, .85, 12], [-1.3, 3.7, -.9, 1.15, .85, 12]], 0x7d7468, 0xf4f0ff, 1.3],        // 16: jacarandá em flor
  ['lfNe', .3, .16, [[0, 1.7, 0, 1.7, 1.5, 28], [0, 3.3, 0, 1.45, 1.35, 20]], 0x7a5f4a, 0x86a862, 1.45],   // 17: pinheiro manso ainda novo, copa até ao chão
  ['lfLanL', .1, .04, [[0, .6, 0, 1.02, .72, 20]], 0x6b5c46, 0xffffff, .8], ['lfLanA', .1, .04, [[0, .6, 0, 1.02, .72, 20]], 0x6b5c46, 0xffffff, .8],   // 18, 19: lantanas
  ['lfSm', .1, .04, [[0, .78, 0, .98, .92, 20]], 0x6b5c46, 0x5d7a45, .85],                                    // 20: arbusto escuro
  ['lfTip', 2.7, .27, [[0, 6.7, 0, 3.2, 1.25, 38], [2.7, 6, 1.1, 2.2, .95, 18], [-2.5, 6.2, -1.4, 2.2, .95, 18], [.5, 5.9, -2.8, 2, .9, 14]], 0x83796a, 0xb4c491, 1.75],   // 21: tipuana, copa larga
  ['lfOl', .1, .04, [[0, .7, 0, 1.15, .8, 22]], 0x6b5c46, 0xb9bd62, .9],   // 22: arbusto baixo e claro, das floreiras
  ['lfSm', 1.3, .15, [[0, 3.4, 0, 2.1, 1.35, 30], [1.5, 2.9, .8, 1.35, .95, 10], [-1.4, 3, -.9, 1.35, .95, 10]], 0x57493c, 0xb8945a, 1.35],   // 23: copa larga já com as cores do outono
  ['lfOl', 6, .26, [[0, 8.2, 0, 1.7, 1.5, 16], [1.5, 10.4, .7, 1.75, 1.7, 20], [-1.3, 12.2, -.8, 1.8, 1.8, 20], [.3, 14.6, .2, 1.6, 1.6, 18]], 0xc9bda6, 0x9fb08a, 1.7],   // 24: eucalipto
  ['lfSm', 2.6, .21, [[0, 5.6, 0, 2.2, 1.9, 30], [1.3, 4.7, .7, 1.4, 1.1, 10], [-1.2, 5, -.8, 1.4, 1.1, 10], [.1, 7.7, 0, 1.4, 1.3, 14]], 0x7f776a, 0x93b45c, 1.6],   // 25: freixo
  ['lfPlat', 3.4, .19, [[0, 5, 0, 1.75, 1.7, 26], [.3, 7, .2, 1.95, 1.9, 30], [-.2, 9.1, -.1, 1.7, 1.9, 26], [0, 11.1, 0, 1.1, 1.6, 16]], 0xc4c1b4, 0xa9bb9a, 1.6],   // 26: choupo branco
  ['lfNe', 1.7, .24, [[0, 4.3, 0, 2.3, 1.5, 28], [1.9, 3, 1, 1.3, 1.5, 14], [-1.8, 3.1, -1.1, 1.3, 1.5, 14], [.8, 3, -1.9, 1.2, 1.4, 12]], 0x6e6250, 0xa9bf7c, 1.55],   // 27: salgueiro, com os ramos a cair
  ['lfSm', 1.5, .17, [[0, 3.4, 0, 1.9, 1.5, 24], [0, 5.6, 0, 1.6, 1.5, 20], [0, 7.6, 0, 1, 1.3, 12]], 0x5a5148, 0x6f9148, 1.5]];   // 28: amieiro
export function treeGeo(w, k, lo) {
  const g = new Geo(VIS.tronco ? { uv: 2, aC: 3 } : { uv: 2 }), one = { uv: w.one }, A = w.A.r, rc = (r, i, j) => ({ uv: [i ? r[2] : r[0], j ? r[3] : r[1]] });
  if (k === 4) { g.lathe(0, -.3, 0, [[.36, 0], [.26, .8], [.21, 3], [.2, 7.2], [.34, 7.6], [.2, 8]], lo ? 5 : 8, rgb(0x857056), one); const r = A.lfPalm, nf = lo ? 11 : 17; for (let i = 0; i < nf; i++) { const a = i * 2.4, up = 1 - i / nf, c = Math.cos(a), s = Math.sin(a); let R0 = .1, y0 = 7.7, px = [], th = .25 + up * 1.05; for (let j = 0; j <= 3; j++) { px.push([R0, y0, j / 3]); R0 += Math.cos(th) * .95; y0 += Math.sin(th) * .95; th -= .75; } for (let j = 0; j < 3; j++) { const [ra, ya, ta] = px[j], [rb, yb, tb] = px[j + 1], W = .42, P = (R, y, o) => [c * R - s * o, y, s * R + c * o], v = t => lerp(r[1], r[3], t), l = [...rgb(up > .4 ? 0xb4cc86 : 0x93a566), .9]; g.quad(P(ra, ya, -W), P(ra, ya, W), P(rb, yb, W), P(rb, yb, -W), l, { uv: [r[0], v(ta)] }, { uv: [r[2], v(ta)] }, { uv: [r[2], v(tb)] }, { uv: [r[0], v(tb)] }, [c * .4, .9, s * .4]); } } return g.build(); }
  if (NIVEL.arvores && LEAF[k][1] >= .5 && k !== 13) return treeGeo2(w, LEAF[k], k, lo, g);
  const [leaf, th, tr, crowns, tc, lc, sz] = LEAF[k], r = A[leaf], C = rgb(tc), L = rgb(lc), cy = crowns[0][1]; g.lathe(0, -.3, 0, lo ? [[tr * 1.2, 0], [tr * .6, cy]] : [[tr * 1.5, 0], [tr * 1.05, .45], [tr * .9, th + .3], [tr * .5, cy]], lo ? 4 : 7, C, one);
  if (k === 5 && !lo) for (let i = 0; i < 6; i++) g.box(Math.cos(i * 2.4) * .15, .5 + i * .38, Math.sin(i * 2.4) * .15, .13, .3, .13, rgb(i % 2 ? 0xa39b86 : 0xe6dfce), one, i);
  if (!lo && crowns.length > 1 && k !== 2 && k !== 7) for (const [x, y, z] of crowns) { const b = [0, th, 0], e = [x * .9 + .15, y - .2, z * .9], q = tr * .42; for (const [a, d] of [[1, 0], [0, 1]]) g.quad([b[0] - q * a, b[1], b[2] - q * d], [b[0] + q * a, b[1], b[2] + q * d], [e[0] + q * a * .5, e[1], e[2] + q * d * .5], [e[0] - q * a * .5, e[1], e[2] - q * d * .5], C, one); }
  // folhagem: tufos em todas as direções, com a luz de uma copa redonda
  // primeiro o tronco, os miolos e um terço dos tufos: é só isso que se desenha no mapa de sombras (sombra), que assim custa muito menos
  let m = 0, sombra = 0; const resto = [], core = [L[0] * .16, L[1] * .20, L[2] * .13]; for (const [x, y, z, rx, ry, nn] of crowns) {
    const n = lo ? Math.max(4, Math.round(nn * .36)) : Math.round(nn * 1.2), S0 = sz * (lo ? 1.35 : .96); if (lo) g.lathe(x, y - ry * .62, z, [[0, 0], [rx * .6, ry * .62], [0, ry * 1.24]], 5, core, one);
    else { // miolo da copa: opaco e irregular, com folhagem pintada, para tapar o que está atrás e nunca parecer uma bola lisa
      const f = A.lfMiolo, ns = 7, R = [[0, -.62], [.46, -.4], [.6, .04], [.44, .44], [0, .64]], V = R.map(([q, h], j) => Array.from({ length: ns }, (_, i) => { const a = (i + j * .5) / ns * TAU, e = q ? .84 + hash(i * 7 + j, m + 3) * .34 : 1; return { p: [x + Math.cos(a) * q * rx * e, y + h * ry * (.9 + hash(i + j * 5, m) * .2), z + Math.sin(a) * q * rx * e], n: [Math.cos(a) * q * 1.3, h * 1.1 + .45, Math.sin(a) * q * 1.3], c: L.map(t => t * (.6 + .3 * j / 4 + hash(i * 3 + j, m + 9) * .12)) }; }));
      for (let j = 0; j < 4; j++) for (let i = 0; i < ns; i++) { const e = (i + 1) % ns, a = V[j][i], b = V[j][e], c = V[j + 1][e], d = V[j + 1][i], u = hash(i, j) < .5; if (j < 3) tri(a, d, c, [0, 0], [0, 1], [1, 1], u); if (j) tri(a, c, b, [0, 0], [1, 1], [1, 0], u); }
      function tri(a, b, c, p, q, s, u) { const A1 = b.p.map((v, k) => v - a.p[k]), B1 = c.p.map((v, k) => v - a.p[k]); if ((A1[1] * B1[2] - A1[2] * B1[1]) * a.n[0] + (A1[2] * B1[0] - A1[0] * B1[2]) * (a.n[1] - .45) + (A1[0] * B1[1] - A1[1] * B1[0]) * a.n[2] < 0) [b, c, q, s] = [c, b, s, q]; const t = v => ({ uv: [lerp(f[0], f[2], u ? v[0] : 1 - v[0]), lerp(f[1], f[3], v[1])] }); g.tri(a.p, b.p, c.p, a.c, t(p), t(q), t(s), [a, b, c].reduce((o, w) => o.map((z, k) => z + w.n[k] / 3), [0, 0, 0])); }
    }
    for (let i = 0; i < n; i++, m++) { const v = 1 - 2 * (i + .5) / n, a = i * 2.39996 + m, q = Math.sqrt(1 - v * v), nx = Math.cos(a) * q, nz = Math.sin(a) * q, d = .66 + hash(m, k) * .28, c = [x + nx * rx * d, y + v * ry * d, z + nz * rx * d], N = [nx * .78, v * .62 + .6, nz * .78], l = Math.hypot(...N); N[0] /= l; N[1] /= l; N[2] /= l;
      const yw = hash(m, 3) * TAU, pt = (hash(m, 5) - .5) * 2, ro = hash(m, 11) * TAU, S = S0 * (.8 + hash(m, 7) * .45) * .5, cw = Math.cos(yw), sw = Math.sin(yw), cp = Math.cos(pt), sp = Math.sin(pt), e1 = [cw, 0, sw], e2 = [-sw * sp, cp, cw * sp], co = Math.cos(ro) * S, si = Math.sin(ro) * S, P = (s, t) => { const u = s * co - t * si, o = s * si + t * co; return [c[0] + e1[0] * u + e2[0] * o, c[1] + e2[1] * o, c[2] + e1[2] * u + e2[2] * o]; }, b = .74 + .4 * clamp((v + 1) / 2, 0, 1) + (hash(m, 9) - .5) * .22, col = [L[0] * b, L[1] * b, L[2] * b, .9];
      const folha = () => g.quad(P(-1, -1), P(1, -1), P(1, 1), P(-1, 1), col, rc(r, 0, 0), rc(r, 1, 0), rc(r, 1, 1), rc(r, 0, 1), N); if (i % (lo ? 2 : 3) === 0) folha(); else resto.push(folha); }
  }
  sombra = g.i.n; resto.forEach(f => f());
  if (k === 3) { const f = A.fruto, nf = lo ? 9 : 24; for (let i = 0; i < nf; i++) { const v = .8 - 1.6 * (i + .5) / nf, a = i * 2.4, q = Math.sqrt(1 - v * v), X = Math.cos(a) * q, Z = Math.sin(a) * q, s = lo ? .11 : .066, c = [X * 1.14, 2.52 + v, Z * 1.14], P = (i2, j) => [c[0] - Math.sin(a) * i2 * s, c[1] + j * s, c[2] + Math.cos(a) * i2 * s]; g.quad(P(-1, -1), P(1, -1), P(1, 1), P(-1, 1), [1, 1, 1], rc(f, 0, 0), rc(f, 1, 0), rc(f, 1, 1), rc(f, 0, 1), [X, .3, Z]); } }
  const b = g.build(); b.userData.sombra = sombra; return b;
}
function trees(w, H, inst) {
  const L = w.T.trees.map(([x, z, k]) => [x / 10, k, z / 10]); if (w.extraTrees) L.push(...w.extraTrees); w.treeMeshes = []; const V = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), c = new THREE.Color(), blocked = t => w.push(t[0], t[2], .5).n > 0;
  for (let k = 0; k < LEAF.length; k++) { const a = L.filter(t => t[1] === k && (t[3] || !blocked(t))); if (!a.length) continue; const lo = treeGeo(w, k, true), far = k < 2 || k === 8 ? 380 : 440;
    for (const m of inst(treeGeo(w, k), w.mat.leaf, a, 170, (t, m, me, i) => { const h = hash(t[0], t[2]), s = t[3] || (k === 3 || k === 6 ? .92 + h * .2 : k === 5 ? .95 + h * .25 : .75 + h * .5), g = w.H(t[0], t[2]) - (t[4] || 0); if (k && k !== 11 && (k < 18 || k === 21)) w.addEdge(t[0] - .1, t[2], t[0] + .1, t[2], 1e3, .16); m.compose(V.set(t[0], g, t[2]), Q.setFromAxisAngle(Y, hash(t[2], t[0]) * 6), S.set(s, s * (.92 + hash(t[0]) * .18), s)); me.setColorAt(i, c.setRGB(.88 + h * .2, .92 + hash(t[2]) * .14, .86 + h * .14)); }, true, 48)) {
      const q = new THREE.InstancedMesh(lo, w.mat.leaf, m.count); q.instanceMatrix = m.instanceMatrix; q.instanceColor = m.instanceColor; q.castShadow = q.receiveShadow = true; q.boundingSphere = m.boundingSphere.clone(); q.userData = { near: 36, far, k, lo: 1 }; m.userData.k = k; for (const f of [m, q]) if (f.geometry.userData.sombra) { f.onBeforeShadow = (r, o, c, s, g) => g.setDrawRange(0, g.userData.sombra); f.onAfterShadow = (r, o, c, s, g) => g.setDrawRange(0, Infinity); } w.cull.push(q); w.group.add(q); w.treeMeshes.push(m, q); } }
}

// --- navegação
function buildGraph(w) {
  const { nodes, roads } = w; for (const n of nodes) n.d = n.e.filter(e => e.drive && e.cls !== 'track');
  const cost = { primary: .7, secondary: .75, tertiary: .8, residential: 1, unclassified: .95, service: 1.5, unknown: 1.6 };
  w.other = (r, i) => r.a === i ? r.b : r.a; w.canGo = (r, from) => !r.ow || (r.ow > 0 ? r.a === from : r.b === from);
  const G = new Tiles(60, () => []); for (const r of roads) for (let i = 0; i < r.pts.length; i++) G.at(r.pts[i].x, r.pts[i].z).push([r, i]);
  w.nearRoad = (x, z, ok = r => r.drive, max = 120) => {
    let best = null, bd = max; for (let R = 0; R <= Math.ceil(max / 60) && (!best || R < 2); R++) for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) { if (Math.max(Math.abs(a), Math.abs(b)) !== R) continue; const c = G.m.get(Math.floor(x / 60 + a) + ',' + Math.floor(z / 60 + b)); if (c) for (const [r, i] of c) { if (!ok(r)) continue; const d = Math.hypot(r.pts[i].x - x, r.pts[i].z - z); if (d < bd) { bd = d; best = { r, i, d }; } } }
    return best;
  };
  // A* entre pontos; devolve lista de {r, from} (troço e nó de partida)
  w.route = (x, z, X, Z, wrong = true) => {
    const perto = (x, z) => { const n = w.nearRoad(x, z, r => r.drive && r.cls !== 'track', 400), k = w.nearRoad(x, z, r => r.cls === 'track' && w.nodes[r.a].d.length + w.nodes[r.b].d.length > 0, 30); return k && (!n || k.d < n.d - 7) ? k : n; }, s = perto(x, z), t = perto(X, Z); if (!s || !t) return null;
    const goal = nodes[t.r.a], g = new Map(), from = new Map(), open = [], h = i => Math.hypot(nodes[i].x - goal.x, nodes[i].z - goal.z) * .7, push = (i, c) => { open.push([c + h(i), i, c]); let k = open.length - 1; while (k && open[k][0] < open[(k - 1) >> 1][0]) { const p = (k - 1) >> 1;[open[k], open[p]] = [open[p], open[k]]; k = p; } }, pop = () => { const o = open[0], l = open.pop(); if (open.length) { open[0] = l; let k = 0; for (; ;) { let a = 2 * k + 1; if (a >= open.length) break; if (a + 1 < open.length && open[a + 1][0] < open[a][0]) a++; if (open[a][0] >= open[k][0]) break;[open[k], open[a]] = [open[a], open[k]]; k = a; } } return o; };
    const sl = s.r.pts[s.i].s; for (const [i, c] of [[s.r.a, sl], [s.r.b, s.r.len - sl]]) if (!g.has(i) || g.get(i) > c) { g.set(i, c); push(i, c); }
    while (open.length) { const [, i, c] = pop(); if (c > g.get(i)) continue; if (i === t.r.a || i === t.r.b) { const p = []; let k = i; while (from.has(k)) { const f = from.get(k); p.unshift(f); k = f.from; } return { list: p, start: s, end: t, first: k, last: i }; }
      for (const r of nodes[i].d) { const j = w.other(r, i), k = c + r.len * (cost[r.cls] || 1) * (w.canGo(r, i) ? 1 : wrong ? 4 : 50); if (k < (g.get(j) ?? 1e9)) { g.set(j, k); from.set(j, { r, from: i }); push(j, k); } } }
    return null;
  };
  w.laneOff = r => r.lo !== undefined ? r.lo : r.pk === 1 ? (r.w / 2 - 2.05) / 2 : r.pk === 2 ? -1.02 : r.ow || r.w < 4.8 ? 0 : r.w / 4;
  // Pontos do troço no sentido da marcha, encostados à direita
  w.lane = (r, from, off = null, trim = 3) => {
    const P = r.a === from ? r.pts : [...r.pts].reverse(), o = off ?? w.laneOff(r), out = [], L = r.len, t = Math.min(trim, L * .3);
    P.forEach((p, i) => { const s = r.a === from ? p.s : L - p.s; if (s < t || s > L - t) return; const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1; out.push({ x: p.x - (b.z - a.z) / l * o, z: p.z + (b.x - a.x) / l * o, r }); });
    if (!out.length) out.push({ x: P[P.length >> 1].x, z: P[P.length >> 1].z, r }); return out;
  };
  w.routePts = (R, X, Z, off) => { const o = []; const cut = (r, i, to) => { const a = r.a === to ? r.pts.slice(0, i + 1).reverse() : r.pts.slice(i); return a; };
    if (R.start.r === R.end.r) { const a = R.start.i, b = R.end.i, p = R.start.r.pts; return [...(a <= b ? p.slice(a, b + 1) : p.slice(b, a + 1).reverse()), { x: X, z: Z }]; }
    o.push(...cut(R.start.r, R.start.i, R.first)); for (const e of R.list) o.push(...w.lane(e.r, e.from, off)); o.push(...cut(R.end.r, R.end.i, R.last).reverse()); o.push({ x: X, z: Z }); return o; };
}
