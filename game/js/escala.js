// Escalar muros e telhados, deitar-se no chão e render-se.
// O mundo (world.js) guarda a altura de cada muro; w.beira diz se há algum à frente a que se possa deitar a mão e w.chao o que se pisa, contando com muros e telhados.
import { THREE, clamp, lerp, damp, wrap } from './util.js';
import { caixaCarro,localCarro } from './conducao.js';
import { sm } from './movimento.js';

const MEIO = 1.25, GALGA = .14;   // muros até esta altura passam-se com uma mão em cima; a que distância do cimo passa a anca
const ALCANCE = 2.75, PENDURA = 1.93;   // até que altura se chega a saltar do chão; distância dos pés às mãos quando se está pendurado
// tenta deitar a mão a um muro na direção a. Devolve true se começou a subir
export function agarraMuro(G, a) {
  const P = G.P, noAr = P.air ? 1 : 0; if (P.trepa || P.nada || P.rola || P.deitado || G.busy) return false; const q = G.w.beira(P.x, P.z, a, P.y, noAr ? PENDURA + .35 : ALCANCE, noAr ? .35 : .5); if (!q) return false; if (!P.baixo && galga(G, a, q)) return true;
  const dh = q.top - P.y, baixo = dh < 1.25, h = Math.atan2(q.dx, q.dz); P.trepa = { ...q, t: 0, dur: baixo ? .62 : lerp(1.15, 1.45, clamp((dh - 1.25) / 1.4, 0, 1)), baixo, x0: P.x, y0: P.y, z0: P.z, h0: P.h, h }; P.air = P.vy = P.prep = P.cai = P.agacha = P.baixo = P.baixa = P.torso = P.recarga = 0; P.vx = P.vz = P.anim = 0; P.setPose('trepa'); return true;
}
// muro baixo: apoia uma mão no cimo e passa as duas pernas juntas para o outro lado, sem parar. Agachado, ou sem sítio onde cair, sobe-se para cima dele
function galga(G, a, q) {
  const P = G.P, w = G.w, y0 = P.y, solo = Math.min(y0, w.chao(P.x, P.z, y0)); if (q.tel || q.g > .65 || q.top - solo > MEIO) return false; const v0 = Math.hypot(P.vx, P.vz), h = Math.atan2(q.dx, q.dz), livre = (x, z, y) => !w.push(x, z, .26, y).n;
  for (const viés of [clamp(Math.tan(clamp(wrap(a - h), -1, 1)), -.7, .7), 0]) { // primeiro na direção em que se vai; se não couber, a direito
    const d0 = (q.x - P.x) * q.dx + (q.z - P.z) * q.dz, D = d0 + q.g + .62, X = q.dx + q.dz * viés, Z = q.dz - q.dx * viés, lx = P.x + X * D, lz = P.z + Z * D, chao = w.chao(lx, lz, y0 + .3), mx = P.x + X * d0, mz = P.z + Z * d0;
    if (chao > q.top - .3 || !livre(lx, lz, Math.max(chao, solo - .4) + .2) || !livre(mx, mz, q.top + .25) || !livre((lx + mx) / 2, (lz + mz) / 2, q.top + .25)) continue;
    const g = viés < -.35 ? -1 : 1, cai = chao < solo - .5, n = Math.hypot(X, Z), hr = h + wrap(Math.atan2(X, Z) - h), v = clamp(v0 * .85, 1.8, 4.6), m = new THREE.Matrix4().makeRotationY(h + g * .35).setPosition(mx + q.dz * .33 * g - q.dx * q.g * .1, q.top, mz - q.dx * .33 * g - q.dz * q.g * .1);
    P.trepa = { galga: 1, g, t: 0, dur: lerp(.8, .62, clamp(v0 / 6, 0, 1)), x0: P.x, y0, z0: P.z, h0: P.h, h: h + (hr - h) * .3, h1: hr, top: q.top, lx, lz, ly: cai ? Math.max(chao, solo - .4) : chao, cai, vx: X / n * v, vz: Z / n * v, mao: m };
    P.air = P.vy = P.prep = P.cai = P.agacha = P.baixo = P.baixa = P.torso = P.recarga = 0; P.vx = P.vz = P.anim = 0; P.setPose('galga'); return true;
  } return false;
}
// Galgar um carro que está parado, com raio orientado na caixa deformada.
export function saltaCarro(G,a){
  const P=G.P,w=G.w;if(P.air||P.baixo||P.rola||P.nada||P.trepa||G.busy)return false;
  const dx=Math.sin(a),dz=Math.cos(a);let melhor=null;
  for(const v of [...G.cars,...G.online.cars]){
    if(v.t.bike||v.t.trator||v.t.van||v.speed>1.3||Math.abs(P.y-v.y)>.65)continue;
    const B=caixaCarro(v),p=localCarro(v,P.x,P.z),q=localCarro(v,P.x+dx,P.z+dz),X=q.x-p.x,Z=q.z-p.z;
    let perto=-Infinity,longe=Infinity;
    for(const [x,k,min,max] of [[p.x,X,-B.esq,B.dir],[p.z,Z,-B.tras,B.frente]]){
      if(Math.abs(k)<1e-5){if(x<min||x>max){perto=Infinity;break;}continue;}
      const u=(min-x)/k,t=(max-x)/k;perto=Math.max(perto,Math.min(u,t));longe=Math.min(longe,Math.max(u,t));
    }
    if(perto<-.16||perto>.9||longe<perto||longe>3.9||melhor&&perto>=melhor.perto)continue;
    const D=longe+.55,lx=P.x+dx*D,lz=P.z+dz*D,ly=w.chao(lx,lz,P.y+.4);
    if(Math.abs(ly-P.y)>.7||w.push(lx,lz,.34,ly+.23).n||w.ray(P.x,P.z,lx,lz,v.y+B.H+.22,v.y+B.H+.22)<.97)continue;
    if([...G.cars,...G.online.cars].some(c=>c!==v&&G.carPush(c,{x:lx,y:ly,z:lz},.28)))continue;
    melhor={v,B,perto,longe,D,lx,lz,ly};
  }
  if(!melhor)return false;
  const {v,B,perto,longe,D,lx,lz,ly}=melhor,top=v.y+B.H,g=1;
  const mao=new THREE.Matrix4().makeRotationY(a).setPosition(P.x+dx*(perto+.25)+dz*.26,top,P.z+dz*(perto+.25)-dx*.26);
  P.trepa={galga:1,carro:v,g,t:0,dur:.76+D*.12,x0:P.x,y0:P.y,z0:P.z,h0:P.h,h:a,h1:a,top,lx,lz,ly,cai:false,vx:dx*2.9,vz:dz*2.9,mao,entra:Math.max(.22,perto/D),sai:Math.min(.86,longe/D)};
  P.air=P.vy=P.prep=P.cai=P.agacha=P.baixo=P.baixa=P.torso=P.recarga=0;P.vx=P.vz=P.anim=0;P.setPose('galga');return true;
}
function passaMuro(G, dt) {
  const P = G.P, T = P.trepa, a = T.t; if (P.pose !== 'galga') { P.trepa = P.agarra = P.agarra2 = null; return; } T.t += dt / T.dur; const u = Math.min(1, T.t), som = (t, k, v) => { if (a < t && u >= t) G.snd.sfx(k, v); }; som(.05, 'step'); som(.24, 'roca', .7); som(.9, 'step');
  const s = lerp(u, sm(0, 1, u), .4); P.x = lerp(T.x0, T.lx, s); P.z = lerp(T.z0, T.lz, s); P.y = T.carro?lerp(lerp(T.y0,T.top+.04,sm(.04,.33,u)),T.ly,sm(.68,.98,u)):lerp(lerp(T.y0, Math.max(T.top + GALGA - .9, Math.min(T.y0, T.ly)), sm(.08, .4, u)), T.ly, sm(.58, .92, u)); P.h = T.h0 + wrap(T.h - T.h0) * sm(0, .2, u) + wrap(T.h1 - T.h) * sm(.6, 1, u); P.tr = u; T.anca = T.top + GALGA - P.y;
  const e = T.mao.elements; P.agarra = { g: T.g, obj: T.mao, k: 'muro', alvo: [e[12], e[13] + .03, e[14]], w: sm(.05, .24, u) * (1 - sm(.12, .42, (P.x - e[12]) * Math.sin(T.h) + (P.z - e[14]) * Math.cos(T.h))), polo: [T.g * .8, .1, -.6] };
  if (u >= 1) { P.trepa = P.agarra = P.agarra2 = null; P.setPose(null); P.vx = T.vx; P.vz = T.vz; P.anim = Math.hypot(T.vx, T.vz); P.phase = T.g > 0 ? Math.PI : 0; P.corre = 0; if (T.cai) { P.air = 1; P.vy = -1; P.alto = P.y; P.lado = -T.g; } else { P.cai = .3; P.forca = .35; } }
}
export function trepa(G, dt) {
  if (G.P.trepa.galga) return passaMuro(G, dt);
  const P = G.P, T = P.trepa, a = T.t; T.t += dt / T.dur; const u = Math.min(1, T.t), som = (t, k, v) => { if (a < t && u >= t) G.snd.sfx(k, v); }; if (P.pose !== 'trepa') { P.trepa = P.agarra = P.agarra2 = null; return; }
  const V = T.baixo ? lerp(.42, 1, u) : u, S = Math.sin(T.h), C = Math.cos(T.h), fx = T.x - S * (T.g + .3), fz = T.z - C * (T.g + .3), chega = T.baixo ? sm(0, .3, u) : sm(0, .16, u), yp = Math.max(T.y0, T.top - PENDURA), pux = sm(.3, .68, V), cima = sm(.64, .93, V);
  som(T.baixo ? .06 : .14, 'step'); som(.45, 'roca'); som(.92, 'step');
  P.x = lerp(lerp(T.x0, fx, chega), T.lx, cima); P.z = lerp(lerp(T.z0, fz, chega), T.lz, cima); P.y = lerp(lerp(lerp(T.y0, yp, chega), Math.max(T.y0, T.top - .92), pux), T.ly, sm(.62, .84, V)); P.h = T.h0 + wrap(T.h - T.h0) * sm(0, .15, u); P.tr = V;
  const w = sm(.02, T.baixo ? .2 : .14, u) * (1 - sm(.8, .93, V)), m = s => [T.x - S * (T.g - .07) + C * .23 * s, T.top + .03, T.z - C * (T.g - .07) - S * .23 * s]; P.agarra = { g: 1, alvo: m(1), w, polo: [.7, -.5, -.6] }; P.agarra2 = { g: -1, alvo: m(-1), w, polo: [-.7, -.5, -.6] };
  if (u >= 1) { P.trepa = P.agarra = P.agarra2 = null; P.setPose(null); P.cai = .6; P.forca = .7; P.corre = 0; if (T.salta) { P.air = 1; P.vy = .6; P.vx = S * 2.2; P.vz = C * 2.2; P.cai = 0; } }
}
// ---------- deitado
export function deita(G) {
  const P = G.P; if (P.deitado) { P.deitado = 0; return; } if (P.air || P.nada || P.trepa || P.rola || P.prep || P.pose && P.pose !== 'aim' && P.pose !== 'hands') return; if (P.pose === 'hands') P.setPose(null); P.deitado = 1; P.baixo = 0; G.snd.sfx('rola', .5);
}
export function noChao(G, dt) {
  const P = G.P; if (P.deitado && (P.air || P.nada || P.trepa || P.pose && P.pose !== 'aim')) P.deitado = 0; P.deita = clamp((P.deita || 0) + (P.deitado ? dt / .95 : -dt / 1.05), 0, 1);
}
// 1 em pé; deitado passa-se muito mais despercebido, ainda mais com a carabina, que dispara de longe
export const vulto = P => P.deita > .7 ? P.arma === 3 ? .3 : .5 : 1;
// ---------- mãos no ar: larga a arma e deixa de ser alvo; a Guarda prende sem disparar
export function rende(G) {
  const P = G.P; if (P.pose === 'hands') { P.setPose(null); return; } if (P.air || P.nada || P.trepa || P.rola || P.pose && P.pose !== 'aim' && P.pose !== 'dance') return; P.deitado = P.baixo = 0; P.recarga = 0; G.slot = -1; G.weapon = 0; G.aimU = 0; G.keys.delete('Aim'); P.setPose('hands'); if (G.stars && !(G.time - (G.rendT ?? -99) < 8)) { G.rendT = G.time; G.bubble('Rendo-me! Não disparem!'); }
}
