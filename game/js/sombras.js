// Sombras do sol em três quadros lado a lado na mesma folha: perto (muito nítido), à volta e ao longe.
// As casas, árvores e muros não se mexem: a sombra deles fica guardada noutra folha e só se refaz quando se anda uns metros ou o sol roda.
// Em cada imagem copia-se a folha guardada e desenham-se por cima só os carros e as pessoas.
import { THREE } from './util.js';
const R = [14, 42, 120], PASSO = [5, 12, 36], FUNDO = 520;   // meio lado de cada quadro e de quanto em quanto se muda de sítio, em metros
const f1 = v => v.toFixed(5), K1 = R[2] / R[0], K2 = R[2] / R[1];
// u: sítio no quadro de longe (0 a 1); n e m: centros dos outros dois nesse quadro. Devolve o sítio na folha e qual dos quadros é
export const QUADRO = `vec3 quadro(vec2 u,vec2 n,vec2 m){ vec2 a=(u-n)*${f1(K1)}+.5, d=abs(a-.5); if(max(d.x,d.y)<.496) return vec3(a.x/3.,a.y,0.); a=(u-m)*${f1(K2)}+.5; d=abs(a-.5); if(max(d.x,d.y)<.498) return vec3((a.x+1.)/3.,a.y,1.); return vec3((clamp(u.x,.001,.999)+2.)/3.,u.y,2.); }\n`;
{ const C = THREE.ShaderChunk, k = 'shadowmap_pars_fragment', i = C[k].lastIndexOf('#endif');
  // o three só passa à placa o que é das sombras dele: o centro do quadro de perto vai em shadowMapSize e o do meio em shadowRadius e shadowIntensity
  // orla suave: 16 pontos pesados pela distância, para não se verem degraus; onde é tudo sol ou tudo sombra bastam cinco
  C[k] = C[k].slice(0, i) + `${QUADRO}
  float sombraSol(sampler2D t,vec2 n,float my,float bias,float mx,vec4 c){ if(c.x<0.||c.y<0.||c.x>1.||c.y>1.||c.z>1.) return 1.; vec3 q=quadro(c.xy,n,vec2(mx,my)); vec2 S=vec2(textureSize(t,0)), p=q.xy*S-.5, b=floor(p), f=p-b; ivec2 o=ivec2(b); float z=c.z-(q.z<.5?${f1(.065 / FUNDO)}:q.z<1.5?${f1(.13 / FUNDO)}:${f1(.26 / FUNDO)});
    #define PT(x,y) step(z,unpackRGBAToDepth(texelFetch(t,o+ivec2(x,y),0)))
    float a=PT(-1,-1),d=PT(2,-1),e=PT(-1,2),g=PT(2,2),h=PT(0,0),s=a+d+e+g+h; if(s<.5||s>4.5) s=step(2.5,s); else { vec2 w=1.-f;
      s=w.y*(a*w.x+PT(0,-1)+PT(1,-1)+d*f.x)+(PT(-1,0)*w.x+h+PT(1,0)+PT(2,0)*f.x)+(PT(-1,1)*w.x+PT(0,1)+PT(1,1)+PT(2,1)*f.x)+f.y*(e*w.x+PT(0,2)+PT(1,2)+g*f.x); s/=9.; }
    vec2 l=abs(c.xy-.5); return mix(s,1.,smoothstep(.44,.5,max(l.x,l.y))); }
  #define getShadow sombraSol
` + C[k].slice(i);
  // nas superfícies redondas (postes, troncos), a passagem da luz para a sombra faz-se aos poucos em vez de aos dentes
  { const q = 'getShadow( directionalShadowMap', c = C.lights_fragment_begin; if (c.includes(q)) C.lights_fragment_begin = c.replace(q, 'smoothstep( 0.02, 0.24, dot( geometryNormal, directLight.direction ) ) * ' + q); }
  // ao perto a sombra encosta ao que a faz; ao longe, onde cada ponto apanha mais, afasta-se um pouco para não riscar as paredes
  C.shadowmap_vertex = C.shadowmap_vertex.replace('directionalLightShadows[ i ].shadowNormalBias', '(directionalLightShadows[ i ].shadowNormalBias+min(distance(worldPosition.xyz,cameraPosition),90.)*.0032)'); }

const X = new THREE.Vector3(), Y = new THREE.Vector3(), d = new THREE.Vector3(), d2 = new THREE.Vector3(), M = new THREE.Matrix4(), BI = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
export class Sombras {
  constructor(G) {
    this.G = G; const r = this.ren = G.ren, sm = r.shadowMap, L = this.L = G.sun.shadow; this.faz = sm.render.bind(sm); this.D = new THREE.Vector3(); this.X = new THREE.Vector3(); this.Y = new THREE.Vector3(); this.c = R.map(() => [0, 0]); this.n = 0; this.z0 = 0; this.t = 0; this.med = new THREE.Vector2(.5, .5); this.grupos = null;
    this.cam = R.map(q => new THREE.OrthographicCamera(-q, q, q, -q, 0, FUNDO)); this.fr = R.map(() => new THREE.Frustum()); let k = 0; this.k = v => k = v;
    // uma luz a fingir, só para o three desenhar um quadro de cada vez
    const s = this.s = { map: null, mapSize: new THREE.Vector2(), camera: null, autoUpdate: true, needsUpdate: true, ext: new THREE.Vector2(3, 1), getFrameExtents() { return this.ext; }, getViewportCount: () => 1, getViewport: () => this.vp.set(k, 0, 1, 1), updateMatrices() { }, getFrustum: () => this.fr[k] }; this.vp = new THREE.Vector4(); this.luz = [{ shadow: s }];
    this.cena = { visible: true, layers: new THREE.Layers(), children: [] }; L.mapSize.set(.5, .5); L.radius = .5; L.intensity = .5; L.bias = 0; L.normalBias = .03; L.updateMatrices = () => { };
    sm.render = (luzes, cena, cam) => { if (cena !== this.G.scene) { this.faz(luzes, cena, cam); return; } if (!sm.enabled || !sm.needsUpdate || !luzes.length || !this.T) return; this.passo(cam); };
  }
  // T: lado de cada quadro, em pontos
  tamanho(T) { T = Math.min(T, Math.floor(this.ren.capabilities.maxTextureSize / 3)); if (T === this.T) return; this.larga(); this.T = T; const o = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false }; this.est = new THREE.WebGLRenderTarget(T * 3, T, o); this.viva = new THREE.WebGLRenderTarget(T * 3, T, o); for (const a of [this.est, this.viva]) { a.scissorTest = true; this.ren.initRenderTarget(a); } this.ult = null; this.L.map = this.viva; this.s.mapSize.set(T, T); this.tudo = true; }
  larga() { this.est?.dispose(); this.viva?.dispose(); this.L.map = null; this.T = 0; }
  // em que quadros é que isto pode aparecer: um bit por quadro. Ao longe, rodas e pessoas não fazem sombra que se veja
  // e que parte de cada quadro ocupa (B), para só se copiar essa
  marca(k, u, v, m) { const b = this.B[k]; if (u - m < b[0]) b[0] = u - m; if (v - m < b[1]) b[1] = v - m; if (u + m > b[2]) b[2] = u + m; if (v + m > b[3]) b[3] = v + m; }
  onde(o) {
    if (o.isLight || o.isPoints || o === this.G.dome || o.isMesh && !o.castShadow && !o.children.length) return 0; if (!o.isInstancedMesh) { let q = 0; const s = o.isSkinnedMesh && o.boundingSphere ? o.boundingSphere : o.isMesh && !o.children.length ? (o.geometry.boundingSphere || o.geometry.computeBoundingSphere(), o.geometry.boundingSphere) : null; if (!s) { for (let k = 0; k < 3; k++) this.marca(k, this.c[k][0], this.c[k][1], R[k]); return 7; } d2.copy(s.center); if (!o.isSkinnedMesh) d2.applyMatrix4(o.matrixWorld); const u = d2.dot(this.X), v = d2.dot(this.Y), m = s.radius + 2; for (let k = 0; k < (o.isSkinnedMesh ? 2 : 3); k++) if (Math.abs(u - this.c[k][0]) < R[k] + m && Math.abs(v - this.c[k][1]) < R[k] + m) { q |= 1 << k; this.marca(k, u, v, m); } return q; } const n = o.count; if (!n) return 0; const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const mi = g.boundingSphere.radius < 1.3, A = o.instanceMatrix.array, X = this.X, Y = this.Y, c = this.c; let q = 0;
    for (let i = 0; i < n; i++) { const x = A[i * 16 + 12], y = A[i * 16 + 13], z = A[i * 16 + 14], u = x * X.x + y * X.y + z * X.z, v = x * Y.x + y * Y.y + z * Y.z; for (let k = mi ? 1 : 2; k >= 0; k--) if (Math.abs(u - c[k][0]) < R[k] + 4 && Math.abs(v - c[k][1]) < R[k] + 4) { q |= 1 << k; this.marca(k, u, v, 4); } else break; } return q;
  }
  desenha(k, alvo, filhos, limpa) { const T = this.T, r = this.ren; this.k(k); this.s.map = alvo; this.s.camera = this.cam[k]; alvo.scissor.set(k * T, 0, T, T); this.cena.children = filhos; const lp = r.clear; if (!limpa) r.clear = () => { }; r.shadowMap.needsUpdate = true; try { this.faz(this.luz, this.cena, this.G.cam); } finally { if (!limpa) delete r.clear; if (r.clear !== lp) r.clear = lp; } }
  passo() {
    const G = this.G, sm = this.ren.shadowMap, w = G.w, f = G.sun.target.position; this.n++; d.copy(G.sun.position).sub(f).normalize(); const grupo = this.fixos ||= [w.group];
    // o sol guardado só roda de décimo em décimo de grau (cerca de um segundo)
    let tudo = this.tudo || this.D.dot(d) < .9999985 || this.filhos !== w.group.children.length || this.pede; if (tudo) { this.D.copy(d); this.X.set(0, 1, 0).cross(d).normalize(); this.Y.copy(d).cross(this.X).normalize(); }
    const p = [f.dot(this.X), f.dot(this.Y)], z = f.dot(this.D); if (Math.abs(z - this.z0) > 45) { this.z0 = Math.round(z / 30) * 30; tudo = true; }
    const refaz = []; for (let k = 0; k < 3; k++) { const c = this.c[k], s = PASSO[k]; if (tudo || Math.abs(p[0] - c[0]) > s * .62 || Math.abs(p[1] - c[1]) > s * .62) { const t = 2 * R[k] / this.T, q = Math.max(1, Math.round(s / t)) * t; c[0] = Math.round(p[0] / q) * q; c[1] = Math.round(p[1] / q) * q; refaz.push(k); } }
    for (const k of refaz) { const c = this.cam[k], [x, y] = this.c[k], z = this.z0 + FUNDO * .55; c.matrixAutoUpdate = false; c.matrixWorld.makeBasis(this.X, this.Y, this.D).setPosition(X.copy(this.X).multiplyScalar(x).addScaledVector(this.Y, y).addScaledVector(this.D, z)); c.matrixWorldInverse.copy(c.matrixWorld).invert(); this.fr[k].setFromProjectionMatrix(M.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); this.desenha(k, this.est, grupo, true); }
    if (tudo) { this.tudo = this.pede = false; this.filhos = w.group.children.length; }
    // o que se mexe, por cima da cópia. Ao longe basta de duas em duas imagens
    const mex = [[], [], []], B = this.B = R.map(() => [1e9, 1e9, -1e9, -1e9]); for (const o of G.scene.children.flatMap(o => o.isGroup && o !== w.group && o.visible && o.matrixWorld.elements[12] === 0 && o.matrixWorld.elements[14] === 0 ? o.children : o)) if (o !== w.group && o.visible) { const q = this.onde(o); for (let k = 0; k < 3; k++) if (q >> k & 1) mex[k].push(o); } const gl = this.ren.getContext(), st = this.ren.state, P = this.ren.properties, T = this.T;
    for (let k = 0; k < 3; k++) { if (k === 2 && this.n % 2 && !refaz.includes(2)) continue; const c = this.c[k], e = T / (2 * R[k]), lim = q => Math.max(0, Math.min(T, q)), b = B[k], n = [lim(Math.floor((b[0] - c[0]) * e + T / 2)), lim(Math.floor((b[1] - c[1]) * e + T / 2)), lim(Math.ceil((b[2] - c[0]) * e + T / 2)), lim(Math.ceil((b[3] - c[1]) * e + T / 2))], L = this.ult ||= [], a = refaz.includes(k) || !L[k] ? [0, 0, T, T] : [Math.min(n[0], L[k][0]), Math.min(n[1], L[k][1]), Math.max(n[2], L[k][2]), Math.max(n[3], L[k][3])]; L[k] = n[2] > n[0] && n[3] > n[1] ? n : [T, T, 0, 0]; if (a[2] <= a[0] || a[3] <= a[1]) continue;
      st.setScissorTest(false); st.bindFramebuffer(gl.READ_FRAMEBUFFER, P.get(this.est).__webglFramebuffer); st.bindFramebuffer(gl.DRAW_FRAMEBUFFER, P.get(this.viva).__webglFramebuffer); const x = k * T; gl.blitFramebuffer(x + a[0], a[1], x + a[2], a[3], x + a[0], a[1], x + a[2], a[3], gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST); st.bindFramebuffer(gl.READ_FRAMEBUFFER, null); if (mex[k].length) this.desenha(k, this.viva, mex[k], false); }
    this.L.matrix.multiplyMatrices(BI, this.cam[2].projectionMatrix).multiply(this.cam[2].matrixWorldInverse); const o = this.c[2], u = k => this.c[k].map((v, i) => (v - o[i]) / (2 * R[2]) + .5), a = u(0), b = u(1); this.L.mapSize.set(...a); this.med.set(...b); this.L.radius = b[0]; this.L.intensity = b[1]; sm.needsUpdate = false;
  }
}
