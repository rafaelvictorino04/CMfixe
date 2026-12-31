// Carros comprados: ficam registados em nome de quem os pagou, com matrícula própria. Só o dono os conduz; os amigos podem ir à boleia.
// G.garagem é a lista dos meus: { t: modelo, c: cor, p: matrícula, av: 1 se está para arranjar, x, z, h: onde ficou }. No carro que está na rua, v.meu aponta para o registo e v.dono = [código do dono, nome, matrícula] segue pela rede.
import { equipa, equipamento } from './habitaculo.js';
import { TYPES, Vehicle, lugares, arranja } from './vehicles.js';
import { dist, pick } from './util.js';
import { texto } from './rede.js';
import { poePneus } from './pneus.js';
import { abreMala, temCoisas } from './mala.js';

// Preços: a lista do Rafael. Até 4500 € é o que ele pediu; daí para cima desce cada vez mais (4500 · (preço / 4500)^0,745), porque um trabalho rende 50 a 80 € e um carro de 65 000 € levava dias a juntar.
export const PRECOS = {
  uno: 800, grilo: 900, c2cv: 1000, saxo: 1200, corsa: 1500, punto: 1800, sardinha: 2500, fiesta: 2800, p206: 3000, ibiza: 3500, raposa: 3800, golf4: 4500,
  cegonha: 2400, carrinha: 3400, master: 3900, serie3: 7500, passat: 8200, lebre: 9000, classec: 9300, a4: 9900, focus: 11500, octavia: 12000, classea: 12200, serie5: 12500, golf7: 13000, lobo: 13500, a6: 14500,
  z350: 16000, nismo: 21000, m4gts: 48500, falcao: 20500, impreza: 22000, evo: 23000, rx7: 25000, mustang: 29000, skyline: 33000, m4: 33000, supra: 36500, gtr: 38000, porsche: 45000,
  ceifeira: 3600, wrangler: 25000, landcruiser: 29000, javali: 33000, x6: 36500, range: 38000, cayenne: 40000, g63: 61000, urus: 90000,
  aguia: 64000, f458: 76000, huracan: 84000, ferrari: 95000, mclaren: 103000, lambo: 115000, sf90: 140000, f40: 240000, veyron: 290000, bugatti: 500000,
  zorra: 500, vespa: 1100, zorra125: 1400, pcx: 2200, mt07: 5500, gs1250: 14000, r1: 15000, panigale: 22000 }, MAX_CARROS = 8;
const LETRAS = 'ABCDEFGHJLMNPQRSTUVXZ', le = () => { try { return localStorage.getItem('cmfixe-id'); } catch { return null; } };
export const euSou = (() => { let id = le(); if (!/^[a-z0-9]{8,20}$/.test(id || '')) { id = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => (b % 36).toString(36)).join(''); try { localStorage.setItem('cmfixe-id', id); } catch { } } return id; })();
const matricula = () => { const l = () => pick([...LETRAS]) + pick([...LETRAS]); return `${l()}-${String(Math.random() * 100 | 0).padStart(2, '0')}-${l()}`; };
// o que vem da rede ou do que está gravado
export const donoDe = d => Array.isArray(d) && typeof d[0] === 'string' && /^[A-Z]{2}-\d\d-[A-Z]{2}$/.test(d[2]) ? [d[0].slice(0, 20), texto(d[1], 16) || 'Jogador', d[2]] : null;
export const abreGaragem = L => (Array.isArray(L) ? L : []).filter(q => q && Object.hasOwn(PRECOS, q.t) && /^[A-Z]{2}-\d\d-[A-Z]{2}$/.test(q.p)).slice(0, MAX_CARROS).map(q => ({ kit: q.kit, t: q.t, c: q.c & 0xffffff, p: q.p, av: q.av ? 1 : 0, ord: Number.isFinite(q.ord)?q.ord:0, hp: q.hp > 0 && q.hp <= 1 ? q.hp : 1, vd: Array.isArray(q.vd) ? q.vd.slice(0, 18) : 0, pn: Array.isArray(q.pn) ? q.pn.slice(0, 2) : 0, ma: Array.isArray(q.ma) ? abreMala(q.t, q.ma) : 0, ...([q.x, q.z, q.h].every(Number.isFinite) ? { x: q.x, z: q.z, h: q.h } : null) }));
const estado = (G, v) => Object.assign(v.meu, { kit: equipamento(v), c: v.col.getHex(), hp: Math.round(Math.max(.15, Math.min(1, v.hp / v.t.hp)) * 100) / 100, vd: G.online?.vidros(v) || 0, pn: v.fu ? [v.fu, v.ja || 0] : 0, ma: temCoisas(v) ? v.ml : 0 });   // chapa, vidros e pneus ficam como estão até irem à oficina
export const grava = G => { for (const v of G.cars) if (v.meu) Object.assign(estado(G, v), { x: Math.round(v.x * 10) / 10, z: Math.round(v.z * 10) / 10, h: Math.round(v.h * 100) / 100 }); return G.garagem; };
export const conduz = v => !v.dono || v.dono[0] === euSou;
export const recusa = (G, v) => G.hud.toast(`Este carro é de ${v.dono[1]} (${v.dono[2]}). Só o dono o conduz.`, 'bad');
export const rotulo = v => v.dono ? v.dono[0] === euSou ? `${v.t.name}, o teu` : `${v.t.name} de ${v.dono[1]}, ${v.dono[2]}` : '';
const nome = G => texto(G.online?.nome, 16) || 'Jogador';

const guardaLocal=q=>{delete q.x;delete q.z;delete q.h;};
const ocupado=(G,v)=>v===G.dentro||!!v.driver||G.online?.list?.some(p=>p.banco?.v===v)||v.pas?.some?.(Boolean);
const livres=(G,q)=>G.cars.filter(v=>v.meu&&v.meu!==q&&!ocupado(G,v)).sort((a,b)=>(a.meu.ord||0)-(b.meu.ord||0));
const podeSpawn=(G,q)=>(!q||!G.cars.some(v=>v.meu===q&&ocupado(G,v)))&&G.cars.filter(v=>v.meu&&v.meu!==q&&ocupado(G,v)).length<2;
// põe um carro meu na rua, em (x, z), e tira-o de onde estava
export function poeNaRua(G, q, s) {
  if(!podeSpawn(G,q))return null;
  const outros=G.cars.filter(v=>v.meu&&v.meu!==q), remover=livres(G,q); while(outros.length>=2){const v=remover.shift();if(!v)return null;estado(G,v);guardaLocal(v.meu);G.rm(v);outros.splice(outros.indexOf(v),1);}
  q.ord=Math.max(0,...G.garagem.map(o=>o.ord||0))+1;
  for (const v of [...G.cars]) if (v.meu === q) { estado(G, v); G.rm(v); } for (const o of [...G.cars]) if (o !== G.dentro && !o.keep && !o.meu && dist(o, s) < 4.6) G.rm(o);
  const v = new Vehicle(q.t, s.x, s.z, s.h, G.w, q.c); equipa(v,q.kit); v.meu = q; v.dono = [euSou, nome(G), q.p]; v.hand = 1; v.left = G.time; v.hp = v.t.hp * (q.hp || 1); if (q.vd) G.online.poeVidros(v, q.vd); if (q.pn) poePneus(v, q.pn[0] | 0, q.pn[1] | 0); if (q.ma) v.ml = abreMala(q.t, q.ma); G.cars.push(v); return v;
}
// ao começar a jogar, os carros aparecem onde ficaram
export function estaciona(G) { if (G.owned.has('falcao')) { G.owned.delete('falcao'); if (G.garagem.length < MAX_CARROS) G.garagem.push({ t: 'falcao', c: 0xe0a818, p: matricula(), av: 0 }); } const rua=G.garagem.filter(q=>q.x!==undefined&&!q.av).sort((a,b)=>(a.ord||0)-(b.ord||0));for(const q of rua.slice(0,-2))guardaLocal(q); for (const q of rua.slice(-2)) if (q.x !== undefined && !q.av && !G.w.push(q.x, q.z, .6).n && !G.cars.some(v => v.meu === q || dist(v, q) < 3)) poeNaRua(G, q, q); }
export const naRua = (G, q) => G.cars.find(v => v.meu === q);
// ardeu: fica por arranjar até se pagar
export function perdeu(G, v) { if (!v.meu) return; v.chapa = null; v.meu.kit = equipamento(v); v.meu.av = 1; v.meu.hp = 1; v.meu.vd = v.meu.pn = v.meu.ma = 0; delete v.meu.x; delete v.meu.z; delete v.meu.h; const q = v.meu; v.meu = null; G.hud.toast(`O teu ${TYPES[q.t].name} ardeu. Paga o arranjo no telemóvel, em Garagem.`, 'bad'); G.save(); }
export const arranjo = q => Math.max(30, Math.round(PRECOS[q.t] * .08));

export function estadoGaragem(G,q){const v=naRua(G,q),hp=q.av?0:v?Math.max(0,v.hp/v.t.hp):q.hp??1;const danificado=q.av||hp<.999||!!(v?(v.chapa?.some(Boolean)||v.fu||v.vp||v.ja):(q.kit?.[3]?.some?.(Boolean)||q.vd?.length||q.pn?.length));return {hp,preco:q.av?arranjo(q):danificado?Math.max(30,Math.round(arranjo(q)*Math.max(.15,1-hp))):0};}
export function reparaGaragem(G,q){const v=naRua(G,q),e=estadoGaragem(G,q);if(!e.preco)return 'O veículo já está em ótimo estado.';if(G.stars)return 'Não podes arranjar veículos durante uma perseguição.';if(v&&v.speed>1)return 'Imobiliza o veículo antes de o arranjar.';if(!G.paga(e.preco))return '';if(v){arranja(v);estado(G,v);}q.av=0;q.hp=1;q.vd=q.pn=0;if(Array.isArray(q.kit))q.kit[3]=0;G.snd.sfx('ok');G.save();return 'Veículo reparado.';}
// pelo telemóvel: trazem-no para a rua mais perto
export function manda(G, q) {
  if (G.dentro) return 'Sai primeiro do carro.'; if (G.stars) return 'Com a Guarda atrás de ti, ninguém te leva o carro.'; if (G.gen) return 'Acaba primeiro o que estás a fazer.'; if (G.time < (G.garT || 0)) return `Já vai outro a caminho. Espera ${Math.ceil(G.garT - G.time)} segundos.`;
  if(!podeSpawn(G,q))return 'Os teus veículos estão ocupados. Liberta um lugar primeiro.';
  if(q.av)return 'Arranja primeiro o veículo.';
  const f = G.focus(), n = G.roadSpot(f.x, f.z); let s = n; for (const [a, b] of [[8, 0], [-8, 0], [13, 0], [-13, 0], [0, 0]]) { const X = n.x + Math.sin(n.h) * a, Z = n.z + Math.cos(n.h) * a, p = G.roadSpot(X, Z); if (!G.w.push(p.x, p.z, 1).n && dist(p, f) > 3.5 && ![...G.cars, ...G.online.cars].some(c => (c.dono || c.driver || c.keep) && c.meu !== q && dist(c, p) < 5)) { s = p; break; } }
  if(!poeNaRua(G,q,s))return 'Não há lugar disponível.'; G.garT = G.time + 20; G.snd.sfx('ok'); G.save(); return `O teu ${TYPES[q.t].name} está ali na rua.`;
}

// ---------- MirandaCar
export const nomeCor = (() => { const c = h => { const r = h >> 16 & 255, g = h >> 8 & 255, b = h & 255, M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 510, s = M - m; if (s < 26 || s < M * .16) return l < .16 ? 'Preto' : l < .4 ? 'Cinzento-escuro' : l < .78 ? 'Cinzento' : 'Branco'; let H = M === r ? ((g - b) / s + 6) % 6 : M === g ? (b - r) / s + 2 : (r - g) / s + 4; H *= 60; const n = H < 14 || H > 340 ? 'Vermelho' : H < 38 ? l < .35 ? 'Castanho' : 'Laranja' : H < 66 ? l > .75 ? 'Creme' : 'Amarelo' : H < 170 ? 'Verde' : H < 255 ? 'Azul' : 'Bordô'; return n + (l > .62 && n !== 'Creme' ? '-claro' : l < .22 && n !== 'Castanho' ? '-escuro' : ''); }; return c; })();
export const valor = q => Math.round(PRECOS[q.t] * (q.av ? .3 : .5));
// s: onde se entrega
export function compra(G, t, cor, s) {
  if (G.garagem.length >= MAX_CARROS || !podeSpawn(G,null) || !G.paga(PRECOS[t])) return false; const r = { t, c: cor, p: matricula(), av: 0, kit:[0,0,0,0,1,0] }; G.garagem.push(r); poeNaRua(G, r, s); G.way = { x: s.x, z: s.z }; G.gps = null; G.navigate(); G.snd.sfx('ok'); G.hud.banner(TYPES[t].name, `Matrícula ${r.p}, em nome de ${nome(G)}`, 'win'); G.hud.toast('Está lá fora, à saída do stand. No telemóvel, em Garagem, podes pedi-lo onde estiveres.', 'good'); G.save(); return true;
}
export function vende(G, q) { const v = naRua(G, q); if (v && v === G.dentro) return; if ((v ? v.ml : q.ma)?.some?.(Boolean)) { G.hud.toast('Tira primeiro as coisas da mala.', 'bad'); return; } const p = valor(q); if (v) G.rm(v); G.garagem = G.garagem.filter(o => o !== q); G.addMoney(p); G.hud.toast(`Vendeste o ${TYPES[q.t].name} por ${p} €.`, 'good'); G.save(); }
