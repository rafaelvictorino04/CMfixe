// Ecrã de entrada numa sala: enquanto está à frente, ficam prontas as pessoas, os materiais e a rua, para não haver soluços nos primeiros passos.
import { $ } from './hud.js';
import { tel } from './nivel.js';
import { realca } from './realce.js';
const respira = () => new Promise(r => { let f = 0; const v = () => { if (!f) { f = 1; r(); } }; requestAnimationFrame(() => setTimeout(v, 0)); setTimeout(v, 120); });   // deixa o browser pintar a barra; com a janela escondida segue na mesma
const ate = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms))]);
export async function entra(G, nome, novo) {
  const c = $('load'), bar = (v, t) => { $('bar').style.transform = `scaleX(${v})`; if (t) $('ltxt').textContent = t; }, R = G.crowd.real, joga = (dt, pinta) => { G.state = 'play'; try { G.frame(dt, pinta); } finally { G.state = 'entrada'; } };
  G.state = 'entrada'; $('hud').hidden = true; c.classList.add('sala'); $('lt').textContent = nome || 'Campo Maior'; bar(.04, 'A chamar as pessoas'); c.hidden = false; await respira();
  try {
    // 1. as pessoas que ainda vêm a caminho; se a rede estiver muito lenta entra-se com as que há
    const fim = performance.now() + 25000; let feito = false; Promise.resolve(R.vem).then(() => { feito = true; }); while (!feito && performance.now() < fim) { bar(.04 + .36 * Math.min(1, R.partes.size / (R.total || 33))); await respira(); }
    // 2. materiais e texturas
    bar(.42, 'A preparar a luz e os materiais'); await respira(); await realca(G); const larga = await R.aquece(G.ren, f => { bar(.42 + .2 * f); return respira(); });
    bar(.64); await respira(); const v = new Set(); G.scene.traverse(o => { for (const m of [].concat(o.material || [])) if (!v.has(m)) { v.add(m); for (const k of ['map', 'normalMap', 'alphaMap']) if (m[k]?.image) G.ren.initTexture(m[k]); } });
    if (G.ren.compileAsync) await ate(G.ren.compileAsync(G.scene, G.cam).catch(() => { }), 20000);
    // os carros que o menu não teve tempo de fazer
    if (!tel) { const n = G.garage.falta.size + 9; for (let i = 0; G.garage.adianta(); i++) { if (i % 3 === 2) { bar(.66 + .12 * i / n, 'A estacionar os carros'); await respira(); } } }
    // 3. a rua à volta: carros, gente, relva e casas, vistos para os quatro lados
    bar(.78, 'A arrumar a rua'); await respira(); G.fresh = 0; G.keys.clear(); for (let i = 0; i < 12; i++) joga(1 / 30, false); const yaw = G.camYaw; for (let i = 0; i < 6; i++) { G.camYaw = yaw + i * Math.PI / 2; G.cullT = 0; joga(1 / 30, true); if (!i) larga?.(); bar(.80 + .03 * (i + 1)); await respira(); } G.camYaw = yaw;
    for (let i = 0; G._relva?.falta && i < 40; i++) { joga(1 / 60, true); if (i % 4 === 3) await respira(); } joga(1 / 60, true); const gl = G.ren.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); bar(1, 'Pronto'); await respira();
  } catch (e) { console.warn('entrada', e); }
  c.hidden = true; c.classList.remove('sala'); $('hud').hidden = false; G.pressed.clear(); G.state = 'play'; G.last = performance.now(); G.frameMs = 16; G.adT = G.last + 6000; G.adT0 = 1;
  if (novo) G.hud.banner('Campo Maior', 'Bom dia. Esta é a tua Casita, na Avenida Calouste Gulbenkian.');
}
