// Aspeto do jogo por cima dos materiais (mats.js), por partes que se ligam conforme a qualidade escolhida:
// cor: sol, céu e sombras mais ricos · cantos: sombra de contacto e brilho das luzes (o mais pesado) · relevo: chão, paredes e telhados
// luz: o sol que ressalta das paredes e do chão, e os candeeiros nas fachadas (ricochete.js)
// vidros: céu e casas refletidos · verde: tons e luz nas copas · relva: folhas a sério à volta de quem joga · gente: roupa e pele
import { QUADRO } from './sombras.js';
import { THREE, hash } from './util.js';
import { U } from './mats.js';
import { PR, marcaLeve, marcaRealce, realceMax } from './nivel.js';
import { Ricochete, junta } from './ricochete.js';
import { passosCeu, tinge } from './ceu.js';
import { PV, quer, realca } from './realce.js';
import { VIS } from './aspeto.js';

export const LIGA = { cor: 1, cantos: 0, luz: 0, relevo: 0, vidros: 0, verde: 0, relva: 0, gente: 0, foto: 0, raios: 0 };
// p: as partes da qualidade escolhida (nivel.js), cada uma de 0 a 2
export const niveis = p => {
  const L = p.luz, T = p.tex; Object.assign(LIGA, { cor: 1, cantos: +(L > 0), luz: +(L > 0), relevo: +(T > 0), vidros: +(T > 0), verde: +(p.veg > 0), relva: +(p.veg > 1), gente: +(T > 0), foto: +(T > 1), raios: +(L > 1) });
  Object.assign(quer, { ao: +(L > 0), contacto: 0, luz: +(L > 1), som: p.som, normais: +(T > 1), rug: +(T > 1), var: +(T > 1) }); passosCeu.value = L ? 20 : 8;   // contacto fica a 0: as sombras de perto (sombras.js) já encostam aos objetos, e aquele efeito deixava dentes nas janelas e nos postes
};
// quando a automática vê o jogo lento, tira primeiro o que mais pesa, a começar pela luz e pelos materiais (se teve de os tirar todos, da próxima vez abre já com menos). Devolve se ainda havia o que tirar
export const alivia = () => {
  if (quer.contacto) { Object.assign(quer, { contacto: 0, luz: 0, som: Math.min(quer.som, 1) }); return true; } if (quer.ao || quer.normais) { Object.assign(quer, { ao: 0, normais: 0, rug: 0, var: 0 }); marcaRealce(Math.max(0, realceMax() - 1)); return true; }
  for (const k of ['cantos', 'luz', 'relva']) if (LIGA[k]) { LIGA[k] = 0; if (k === 'relva') marcaLeve(1); return true; } return false;
};

const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const tela = (fs, u) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: 'varying vec2 v;\n' + fs, depthTest: false, depthWrite: false, toneMapped: false });
const PROF = 'uniform highp sampler2D tD; uniform vec2 px; uniform vec4 P; float zv(vec2 u){float d=texture2D(tD,u).x*2.-1.;return P.x/(d+P.y);} vec3 pv(vec2 u){u=(floor(u/px+.25)+.5)*px; float z=zv(u);return vec3((u*2.-1.)*P.zw*z,-z);}\n';   // z positivo para a frente

class Passes {
  constructor(ren) {
    this.ren = ren; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.s = new THREE.Scene(); this.s.add(this.q);
    const u = this.u = { tD: { value: null }, px: { value: new THREE.Vector2() }, P: { value: new THREE.Vector4() } };
    // oclusão: quanto do céu fica tapado à volta de cada ponto, em dois tamanhos (cantos e pés; ruas estreitas e beirais)
    this.mA = tela(PROF + `void main(){ float z=zv(v); if(z>160.){gl_FragColor=vec4(1.);return;} vec3 p=pv(v), a=pv(v+vec2(px.x,0.))-p, b=p-pv(v-vec2(px.x,0.)), c=pv(v+vec2(0.,px.y))-p, d=p-pv(v-vec2(0.,px.y)); vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
      float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832, o=0., W=0.; for(int i=0;i<18;i++){ float k=(float(i)+.5)/18., R=i%2==0?.45:1.7, r=min(R/(z*P.w)*.5,.22)*mix(.15,1.,k), t=g+float(i)*2.39996; vec2 q=v+vec2(cos(t)*px.x/px.y,sin(t))*r; if(q.x<0.||q.y<0.||q.x>1.||q.y>1.) continue;
        vec3 e=pv(q)-p; float l=length(e); o+=max(0.,dot(e,n)-.012*z*.12-.015)/(l+.001)*smoothstep(R*1.5,R*.5,l); W+=1.; }
      gl_FragColor=vec4(clamp(1.-2.*o/max(W,1.),0.,1.)); gl_FragColor=mix(gl_FragColor,vec4(1.),smoothstep(70.,150.,z)); }`, u);
    this.mB = tela(PROF + 'uniform sampler2D tA; void main(){ float z=zv(v),s=0.,w=0.; for(int j=-2;j<2;j++)for(int i=-2;i<2;i++){ vec2 q=v+(vec2(i,j)+.5)*px*2.; float k=1./(1.+abs(zv(q)-z)*30./(1.+z*.1)); s+=texture2D(tA,q).x*k; w+=k; } gl_FragColor=vec4(s/w); }', { ...u, tA: { value: null } });
    // brilho à volta do que é mais claro (candeeiros, janelas acesas, sol)
    this.mC = tela('uniform sampler2D tC; uniform float n; void main(){ vec3 s=vec3(0.); for(int j=0;j<4;j++)for(int i=0;i<4;i++){ vec3 c=texture2D(tC,v+(vec2(i,j)-1.5)/vec2(textureSize(tC,0))*2.).rgb; float l=max(c.r,max(c.g,c.b)); s+=c*smoothstep(mix(.93,.7,n),1.,l); } gl_FragColor=vec4(s/16.,1.); }', { tC: { value: null }, n: U.night });
    this.mG = tela('uniform sampler2D tC; uniform vec2 d; void main(){ vec3 s=vec3(0.); float w=0.; for(int i=-9;i<=9;i++){ float k=exp(-float(i*i)/28.); s+=texture2D(tC,v+d*float(i)).rgb*k; w+=k; } gl_FragColor=vec4(s/w,1.); }', { tC: { value: null }, d: { value: new THREE.Vector2() } });
    this.mF = tela(`uniform sampler2D tC,tA,tB; uniform float n; void main(){ vec3 c=texture2D(tC,v).rgb; float a=texture2D(tA,v).x, l=dot(c,vec3(.3,.6,.1)); a=mix(a,1.,smoothstep(.6,1.,l)*.3); vec3 k=mix(vec3(1.),vec3(.62,.62,.64)*a+vec3(.38,.38,.36)*a*a,step(a,.999)); c*=k; c+=texture2D(tB,v).rgb*mix(.35,.38,n)*(1.-c*.7); gl_FragColor=vec4(c,1.); }`, { tC: { value: null }, tA: { value: null }, tB: { value: null }, n: U.night });
  }
  // oclusão por horizontes (mais alcance e forma certa) e sombras de contacto
  novas() {
    const S = this.uS = { qN: { value: new THREE.Vector2() }, qM: { value: new THREE.Vector2() }, sm: { value: null }, sM: { value: new THREE.Matrix4() }, cW: { value: new THREE.Matrix4() }, Lv: { value: new THREE.Vector3() }, Lw: { value: new THREE.Vector3() }, n: U.night, sOn: { value: 1 } };
    this.mA2 = tela(PROF + `float ac(float x){return acos(clamp(x,-1.,1.));} void main(){ float z=zv(v); if(z>140.){gl_FragColor=vec4(1.);return;} vec3 p=pv(v), a=pv(v+vec2(px.x*2.,0.))-p, b=p-pv(v-vec2(px.x*2.,0.)), c=pv(v+vec2(0.,px.y*2.))-p, d=p-pv(v-vec2(0.,px.y*2.)); vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d)), V=normalize(-p);
      float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))), g2=fract(g*7.13+.37), vis=0., R=2.6, sr=min(R/(z*P.w)*.5,.30); p+=n*.012*(1.+z*.08);
      for(int s=0;s<3;s++){ float t=(float(s)+g)*1.0472; vec2 di=vec2(cos(t),sin(t)); vec3 sd=vec3(di,0.), od=sd-dot(sd,V)*V, ax=normalize(cross(sd,V)), pn=n-ax*dot(n,ax); float ln=length(pn), cn=clamp(dot(pn,V)/max(ln,1e-4),0.,1.), ga=sign(dot(od,pn))*ac(cn); vec2 h=vec2(-1.);
        for(int i=0;i<6;i++){ float r=(float(i)+g2)/6.; r=r*r*sr+px.y*1.5; vec2 o=di*r*vec2(px.x/px.y,1.); for(int k=0;k<2;k++){ vec2 u=v+(k==0?o:-o); if(u.x<0.||u.y<0.||u.x>1.||u.y>1.) continue; vec3 e=pv(u)-p; float l=length(e), f=clamp(1.-l*l/(R*R)*1.0,0.,1.), c2=mix(-1.,dot(e,V)/l,f); if(k==0) h.x=max(h.x,c2); else h.y=max(h.y,c2); } }
        float h1=ga+max(-ac(h.y)-ga,-1.5708), h2=ga+min(ac(h.x)-ga,1.5708), sg=sin(ga); vis+=ln*.25*((-cos(2.*h1-ga)+cn+2.*h1*sg)+(-cos(2.*h2-ga)+cn+2.*h2*sg)); }
      gl_FragColor=vec4(mix(clamp(vis/3.,0.,1.),1.,smoothstep(80.,140.,z))); }`, this.u);
    const SOL = '#include <packing>\nuniform sampler2D sm; uniform mat4 sM,cW; uniform vec3 Lv,Lw; uniform float n,sOn; uniform vec2 qN,qM; ' + QUADRO + 'float aoSol(vec3 p){ vec4 w=cW*vec4(p,1.); w.xyz+=Lw*.12; vec4 c=sM*w; c.xyz/=c.w; if(sOn<.5||c.x<0.||c.y<0.||c.x>1.||c.y>1.) return 1.; return step(c.z,unpackRGBAToDepth(texture2D(sm,quadro(c.xy,qN,qM).xy))); }\n';
    this.mK = tela(PROF + SOL + `void main(){ float z=zv(v); gl_FragColor=vec4(1.,0.,0.,1.);  vec3 p=pv(v), a=pv(v+vec2(px.x,0.))-p, b=p-pv(v-vec2(px.x,0.)), c=pv(v+vec2(0.,px.y))-p, d=p-pv(v-vec2(0.,px.y)); vec3 N=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d)); float nl=dot(N,Lv), s=aoSol(p)*step(.0,nl); gl_FragColor.y=s; if(s<.5||nl<.06) return;
      float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))), Lm=.10+z*.012, o=0.; p+=N*(.006+z*.0009); for(int i=0;i<14;i++){ float t=(float(i)+g+.3)/14.; vec3 q=p+Lv*Lm*t*t; vec2 u=.5+.5*q.xy/(-q.z)/P.zw; if(u.x<0.||u.y<0.||u.x>1.||u.y>1.) break; float e=-q.z-zv(u); if(e>.012+z*.0028&&e<.10+Lm*.35){ o=1.-smoothstep(.55,1.,t); break; } } gl_FragColor.x=1.-o*smoothstep(15.,8.,z)*smoothstep(.06,.2,nl); }`, { ...this.u, ...S });
    this.mF2 = tela(`uniform sampler2D tC,tA,tB,tK; uniform vec2 px; uniform float n,uA,uK; void main(){ vec3 c=texture2D(tC,v).rgb; float a=texture2D(tA,v).x, l=dot(c,vec3(.3,.6,.1)); vec2 k=vec2(1.,.4); if(uK>.5) { k=vec2(0.); for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++) k+=texture2D(tK,v+vec2(i,j)*px).xy; k/=9.; }
      if(uA>.5){ a=pow(a,2.1); a=mix(a,1.,uK>.5?k.y*.45*(1.-n):smoothstep(.55,.95,l)*.45); vec3 al=clamp(c,0.,.9), m=max(vec3(a),((a*(2.0404*al-.3324)-(4.7951*al-.6417))*a+(2.7552*al+.6903))*a); c*=pow(m,vec3(.62)); } else { a=mix(a,1.,smoothstep(.6,1.,l)*.3); c*=mix(vec3(1.),vec3(.62,.62,.64)*a+vec3(.38,.38,.36)*a*a,step(a,.999)); }
      c*=mix(vec3(1.),mix(vec3(.50,.55,.64),vec3(.8),n),1.-k.x); c+=texture2D(tB,v).rgb*mix(.35,.38,n)*(1.-c*.7); gl_FragColor=vec4(c,1.); }`, { tC: { value: null }, tA: { value: null }, tB: { value: null }, tK: { value: null }, px: this.u.px, n: U.night, uA: { value: 0 }, uK: { value: 0 } });
  }
  contacto(G, cam) { const S = this.uS, s = G.sun.shadow, L = S.Lw.value.copy(G.sun.position).sub(G.sun.target.position).normalize(); S.sm.value = s.map?.texture || null; S.sOn.value = s.map && !G.shadowsOff ? 1 : 0; S.sM.value.copy(s.matrix); S.qN.value.copy(s.mapSize); S.qM.value.copy(G.sombras.med); S.cW.value.copy(cam.matrixWorld); S.Lv.value.copy(L).transformDirection(cam.matrixWorldInverse); this.K ||= new THREE.WebGLRenderTarget(this.W, this.H, { depthBuffer: false }); if (this.K.width !== this.W || this.K.height !== this.H) this.K.setSize(this.W, this.H); this.faz(this.mK, this.K); }
  // raios de sol ao fim da tarde: o céu claro à volta do sol, arrastado para fora; as árvores e as casas cortam-no
  raios(cam) { const d = U.sol.value, k = U.night.value > .02 ? 0 : this.ouro || 0; if (k < .05) return; const p = this._p ||= new THREE.Vector3(), f = this._f ||= new THREE.Vector3(); cam.getWorldDirection(f); const fr = f.dot(d); if (fr < .12) return; p.copy(d).multiplyScalar(500).add(cam.position).project(cam);
    this.mR ||= tela(PROF + `uniform sampler2D tC; uniform vec2 s; uniform float a; void main(){ vec2 d=(s-v)*.92/28.; float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); vec2 u=v+d*g; float o=0.,w=1.,W=0.; for(int i=0;i<28;i++){ vec2 q=clamp(u,vec2(.002),vec2(.998)); float z=zv(q); vec2 e=(q-s)*vec2(a,1.); o+=w*smoothstep(150.,300.,z)*exp(-dot(e,e)*5.); W+=w; w*=.955; u+=d; } gl_FragColor=vec4(o/W); }`, { ...this.u, tC: { value: null }, s: { value: new THREE.Vector2() }, a: { value: 1 } });
    this.mR2 ||= (() => { const m = tela(`uniform sampler2D tR; uniform vec2 px; uniform float k; void main(){ float r=0.; for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++) r+=texture2D(tR,v+vec2(i,j)*px*3.).x; r/=9.; r=r*.55+r*r*.6; gl_FragColor=vec4(vec3(1.,.70,.36)*r*k,1.); }`, { tR: { value: null }, px: this.u.px, k: { value: 0 } }); m.blending = THREE.CustomBlending; m.blendEquation = THREE.AddEquation; m.blendSrc = THREE.OneMinusDstColorFactor; m.blendDst = THREE.OneFactor; m.transparent = true; return m; })();
    if (!this.R || this.R.width !== this.W >> 1) { this.R?.dispose(); this.R = new THREE.WebGLRenderTarget(this.W >> 1, this.H >> 1, { depthBuffer: false }); } this.mR.uniforms.s.value.set(p.x * .5 + .5, p.y * .5 + .5); this.mR.uniforms.a.value = this.W / this.H; this.faz(this.mR, this.R); const ac = this.ren.autoClear; this.ren.autoClear = false; this.mR2.uniforms.tR.value = this.R.texture; this.mR2.uniforms.k.value = k * .95 * Math.min(1, (fr - .12) * 2.2); this.faz(this.mR2, null); this.ren.autoClear = ac; }
  larga() { for (const k of ['A', 'M', 'N', 'O', 'Q']) this[k]?.dispose(); this.W = 0; }
  mede() { const s = this.ren.getDrawingBufferSize(new THREE.Vector2()), w = s.x, h = s.y; if (this.W === w && this.H === h) return; this.W = w; this.H = h; this.larga(); this.W = w;
    const t = new THREE.DepthTexture(w, h, THREE.UnsignedIntType), A = this.A = new THREE.WebGLRenderTarget(w, h, { samples: 4, depthTexture: t }); A.isXRRenderTarget = true; A.texture.colorSpace = THREE.SRGBColorSpace; A.texture.internalFormat = 'RGBA8';   // mesmas cores do ecrã, já com o tratamento de cor
    const o = { depthBuffer: false }; this.M = new THREE.WebGLRenderTarget(w >> 1, h >> 1, o); this.N = new THREE.WebGLRenderTarget(w, h, o); this.O = new THREE.WebGLRenderTarget(w >> 2, h >> 2, o); this.Q = new THREE.WebGLRenderTarget(w >> 2, h >> 2, o); }
  faz(m, alvo) { this.q.material = m; this.ren.setRenderTarget(alvo); this.ren.render(this.s, this.cam); }
  pinta(cena, cam, G) {
    const r = this.ren, u = this.u, e = cam.projectionMatrix.elements; this.mede(); r.setRenderTarget(this.A); const t0=G._perfF?performance.now():0;r.render(cena, cam); if(G._perfF)G._perfF.cena=Math.round(performance.now()-t0);const t1=G._perfF?performance.now():0;const sh = r.shadowMap.needsUpdate; r.shadowMap.needsUpdate = false;
    u.tD.value = this.A.depthTexture; u.px.value.set(1 / this.W, 1 / this.H); u.P.value.set(e[14], e[10], 1 / e[0], 1 / e[5]);
    if (PV.ao || PV.contacto) this.uS || this.novas(); this.faz(PV.ao ? this.mA2 : this.mA, this.M); if (PV.contacto) this.contacto(G, cam); this.mB.uniforms.tA.value = this.M.texture; this.faz(this.mB, this.N);
    this.mC.uniforms.tC.value = this.A.texture; this.faz(this.mC, this.O); this.mG.uniforms.tC.value = this.O.texture; this.mG.uniforms.d.value.set(1.6 / this.O.width, 0); this.faz(this.mG, this.Q); this.mG.uniforms.tC.value = this.Q.texture; this.mG.uniforms.d.value.set(0, 1.6 / this.O.height); this.faz(this.mG, this.O);
    const mf = PV.ao || PV.contacto ? this.mF2 : this.mF, F = mf.uniforms; if (mf === this.mF2) { F.uA.value = PV.ao; F.uK.value = PV.contacto; F.tK.value = this.K?.texture || null; } F.tC.value = this.A.texture; F.tA.value = this.N.texture; F.tB.value = this.O.texture; this.faz(mf, null); if (VIS.ouro && LIGA.raios && LIGA.luz) { this.ouro = G._ouro; this.raios(cam); } r.shadowMap.needsUpdate = sh;if(G._perfF)G._perfF.posProcessamento=Math.round(performance.now()-t1);
  }
}

// ---------- relva a sério: tufos só onde o chão é relvado, e só à volta de quem joga
const RA = 3.5, CEL = 16, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), V = new THREE.Vector3(), c = new THREE.Color();
class Relva {
  constructor(w, cena) {
    this.w = w; this.g = new Map(); const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    const corre = f => w.group.traverse(o => { const g = o.geometry, K = g?.attributes.aK; if (!o.isMesh || !K) return; const p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count, C = g.attributes.color; for (let i = 0; i < n; i += 3) { const q = ix ? ix.getX(i) : i, r = ix ? ix.getX(i + 1) : i + 1, s = ix ? ix.getX(i + 2) : i + 2; a.fromBufferAttribute(p, q); b.fromBufferAttribute(p, r); c.fromBufferAttribute(p, s); f(Math.round(K.getX(q)) % 32, C, q); } });
    const pontos = f => { const x0 = Math.floor(Math.min(a.x, b.x, c.x) * RA), x1 = Math.ceil(Math.max(a.x, b.x, c.x) * RA), z0 = Math.floor(Math.min(a.z, b.z, c.z) * RA), z1 = Math.ceil(Math.max(a.z, b.z, c.z) * RA), D = (b.z - c.z) * (a.x - c.x) + (c.x - b.x) * (a.z - c.z); if (Math.abs(D) < 1e-6) return; for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { const x = i / RA, z = j / RA, u = ((b.z - c.z) * (x - c.x) + (c.x - b.x) * (z - c.z)) / D, v = ((c.z - a.z) * (x - c.x) + (a.x - c.x) * (z - c.z)) / D; if (u < -.02 || v < -.02 || u + v > 1.02) continue; f(i, j, a.y * u + b.y * v + c.y * (1 - u - v)); } };
    // são milhões de pontos: guardam-se em folhas de números, uma por quadrado, e não um objeto por ponto. Com objetos, o browser parava cerca de um segundo de vez em quando para os percorrer
    const F = CEL * RA, NADA = -1e9, folhas = new Map(), cor = []; const folha = (i, j, cria) => { const ci = Math.floor(i / F), cj = Math.floor(j / F), k = (ci + 5000) * 10000 + cj + 5000; let o = folhas.get(k); if (!o && cria) folhas.set(k, o = { ci, cj, Y: new Float32Array(F * F).fill(NADA), K: new Uint32Array(F * F) }); return o; };
    corre((k, C, q) => { if (k !== 17) return; const co = cor.length / 3; cor.push(C.getX(q), C.getY(q), C.getZ(q)); pontos((i, j, y) => { const o = folha(i, j, true), n = (i - o.ci * F) * F + j - o.cj * F; if (o.Y[n] < y) { o.Y[n] = y; o.K[n] = co; } }); });
    const perto = new Set(); for (const o of folhas.values()) { let u = -1; for (let n = 0; n < F * F; n++) if (o.Y[n] > NADA) { const k = (Math.floor((o.ci * F + (n / F | 0)) / RA / 8) + 9999) * 20000 + Math.floor((o.cj * F + n % F) / RA / 8) + 9999; if (k !== u) perto.add(u = k); } }   // o resto da vila não interessa
    const toca = () => { for (let i = Math.floor(Math.min(a.x, b.x, c.x) / 8); i <= Math.floor(Math.max(a.x, b.x, c.x) / 8); i++) for (let j = Math.floor(Math.min(a.z, b.z, c.z) / 8); j <= Math.floor(Math.max(a.z, b.z, c.z) / 8); j++) if (perto.has((i + 9999) * 20000 + j + 9999)) return true; return false; };
    corre(k => { if (k === 17 || !toca()) return; pontos((i, j, y) => { const o = folha(i, j); if (!o) return; const n = (i - o.ci * F) * F + j - o.cj * F; if (y > o.Y[n] - .004) o.Y[n] = NADA; }); });
    this.cor = Float32Array.from(cor); const ac = new Float32Array(F * F);
    for (const o of folhas.values()) { const I = []; for (let n = 0; n < F * F; n++) { if (o.Y[n] <= NADA) continue; const x = (o.ci * F + (n / F | 0)) / RA, z = (o.cj * F + n % F) / RA; if (w.push(x, z, .12).n) continue; ac[n] = hash(x, z); I.push(n); } if (!I.length) continue; I.sort((p, q) => ac[p] - ac[q]);   // ao acaso, para ao longe se desenhar só uma parte
      this.g.set(o.ci + ',' + o.cj, { length: I.length, X: o.ci * F, Z: o.cj * F, I: Uint16Array.from(I), Y: Float32Array.from(I, n => o.Y[n]), K: Uint32Array.from(I, n => o.K[n]) }); }
    // um tufo: sete folhas dobradas
    const P = [], N = [], H = []; for (let i = 0; i < 7; i++) { const t = i * 2.4, s = .5 + hash(i, 1) * .5, X = Math.cos(t), Z = Math.sin(t), r = .035 + hash(i, 2) * .09, h = .75 * s + .2, l = .10 + hash(i, 5) * .16, q = .011, B = [X * r, 0, Z * r], M = [X * (r + l * .3), h * .6, Z * (r + l * .3)], E = [X * (r + l), h, Z * (r + l)], v = (p, k) => [p[0] - Z * q * k, p[1], p[2] + X * q * k]; for (const [p, y] of [[v(B, -1), 0], [v(B, 1), 0], [v(M, .8), .6], [v(B, -1), 0], [v(M, .8), .6], [v(M, -.8), .6], [v(M, -.8), .6], [v(M, .8), .6], [E, 1]]) { P.push(...p); N.push(X * .25, 1, Z * .25); H.push(y); } }
    const g = this.geo = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aH', new THREE.Float32BufferAttribute(H, 1));
    const m = this.mat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }); m.onBeforeCompile = s => { s.uniforms.uTime = U.time; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aH; uniform float uTime; varying float vH;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvH=aH; transformed.xz+=aH*aH*.05*vec2(sin(uTime*1.9+instanceMatrix[3].x*.7),cos(uTime*1.5+instanceMatrix[3].z*.6));'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH;').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=mix(.62,1.32,vH);'); };
    this.grupo = new THREE.Group(); cena.add(this.grupo); this.m = new Map();
  }
  passo(x, z) {
    if (!this.falta && Math.hypot(x - this.x, z - this.z) < 1.5) return; this.x = x; this.z = z; const R = 38, i0 = Math.floor((x - R) / CEL), i1 = Math.floor((x + R) / CEL), j0 = Math.floor((z - R) / CEL), j1 = Math.floor((z + R) / CEL), ha = new Set(), P = [];
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = i + ',' + j, L = this.g.get(k); if (!L) continue; const d = Math.hypot(Math.max(0, Math.abs(x - (i + .5) * CEL) - CEL / 2), Math.max(0, Math.abs(z - (j + .5) * CEL) - CEL / 2)); if (d > R) continue; ha.add(k); const m = this.m.get(k); if (m) m.count = Math.ceil(L.length * (d < 10 ? 1 : d < 22 ? .55 : .3)); else P.push([d, k, L]); }
    for (const [k, m] of this.m) if (!ha.has(k)) { this.grupo.remove(m); m.dispose(); this.m.delete(k); }
    P.sort((a, b) => a[0] - b[0]); for (const [, k, L] of P.splice(0, this.m.size ? 1 : 99)) this.planta(k, L); this.falta = P.length > 0 || !this.pronto; this.pronto = !P.length;   // um quadrado por imagem, para não haver soluços
  }
  planta(k, L) {
    const m = new THREE.InstancedMesh(this.geo, this.mat, L.length); const F = CEL * RA, o = { x: 0, y: 0, z: 0, co: [0, 0, 0] }; for (let n = 0; n < L.length; n++) { o.x = (L.X + (L.I[n] / F | 0)) / RA; o.z = (L.Z + L.I[n] % F) / RA; o.y = L.Y[n]; for (let q = 0; q < 3; q++) o.co[q] = this.cor[L.K[n] * 3 + q]; const h = hash(o.x, o.z), t = hash(o.z, o.x), e = .10 + .10 * h * h + .05 * t; M.compose(V.set(o.x + (h - .5) * .24, o.y - .01, o.z + (t - .5) * .24), Q.setFromEuler(E.set(0, h * 40, 0)), S.set(1, e, 1)); m.setMatrixAt(n, M); const s = Math.max(0, hash(Math.floor(o.x / 2.2), Math.floor(o.z / 2.2)) - .55) * .9 + (t > .86 ? .4 : 0); m.setColorAt(n, c.setRGB(o.co[0] * (1 + .5 * s), o.co[1] * (1.06 + .1 * s), o.co[2] * (.86 - .1 * s))); }
    m.receiveShadow = true; m.computeBoundingSphere(); this.grupo.add(m); this.m.set(k, m);
  }
}

// prepara a relva durante o carregamento (cerca de um segundo num computador lento), menos onde não vai aparecer
export const semeia = G => { if (PR.relva) relva(G).grupo.visible = false; };
const relva = G => { if (!G._relva) { G._relva = new Relva(G.w, G.scene); if (G._ric) junta(G._relva.mat); } return G._relva; };
// a luz indireta entra em todos os materiais; os relevos e o brilho precisam dela para se ligarem. Faz-se no fim do arranque, ou a meio do jogo quando se sobe a qualidade
const acesa = G => { if (!G._ric && (LIGA.luz || quer.luz || quer.normais || quer.rug || quer.var)) G._ric = new Ricochete(G, G._relva ? [G._relva.mat] : []); };
export const acende = async G => { await realca(G); acesa(G); };
export function pinta(G,cinema=false) {
  G.nuvens.passo();
  if(!cinema){realca(G); acesa(G); fotos();} U.vNo.value = VIS.noite && LIGA.luz ? 1 : 0; U.vPa.value = VIS.parede && LIGA.relevo ? 1 : 0; U.vCh.value = VIS.chao && U.fA.value && U.fN.value && LIGA.foto ? 1 : 0; const L = LIGA; U.fx.value.set(L.relevo, L.vidros, L.verde, L.gente);
  if (G._ric) { if (L.luz) { G.w.poolMat.color.setScalar(U.night.value * .07); if(!cinema)G._ric.passo(); } else G._ric.apaga(); }
  if (L.relva) { const p = G.cam.position; if(!cinema){relva(G).grupo.visible = true; G._relva.passo(p.x, p.z);} } else if (G._relva) G._relva.grupo.visible = false;
  if (L.cantos) { (G._pas ||= new Passes(G.ren)).pinta(G.scene, G.cam, G); return; } if (G._pas) { G._pas.larga(); G._pas = null; }
  G.ren.render(G.scene, G.cam);
}

// fotografias do chão (Poly Haven e ambientCG, CC0): alcatrão, pedra e terra. Se não chegarem, o chão fica como estava
let pedidas = false; const vazia = () => { const t = new THREE.DataArrayTexture(new Uint8Array(4).fill(128), 1, 1, 1); t.needsUpdate = true; return t; };
const folha = async f => { const im = await createImageBitmap(await (await fetch(new URL('../data/' + f, import.meta.url))).blob()), S = im.width, n = im.height / S, c = document.createElement('canvas'); c.width = S; c.height = S * n; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const t = new THREE.DataArrayTexture(new Uint8Array(x.getImageData(0, 0, S, S * n).data.buffer), S, S, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; };
const fotos = () => { if (!VIS.chao || !LIGA.foto || pedidas) return; pedidas = true; Promise.all([folha('chao-cor.jpg'), folha('chao-rel.jpg')]).then(([a, b]) => { U.fA.value = a; U.fN.value = b; }).catch(() => { }); };

const CLARO = new THREE.Color(0xe9f1f7);
// luz do dia: sol mais quente, sombras puxadas ao azul do céu, céu mais fundo. gold vai de 0 a 1 ao fim da tarde
const T = { sol: 0xffd08c, tarde: 0xff8a3a, ceu: 0xb0ceff, chao: 0xd2c0a2, topo: 0x1f62ae, hor: 0xe6dcc6, hor2: 0xf2a45c, lua: 0x8ea6dc, noite: 0x56689a }; for (const k in T) T[k] = new THREE.Color(T[k]);
const OU = { sol: 0xffa23c, sombra: 0xa8b4cc, chao: 0xe0a868, hor: 0xffc474, topo: 0x3f78b4 }; for (const k in OU) OU[k] = new THREE.Color(OU[k]);
export function afina(G, k, gold) {
  const S = G.skyU, n = 1 - k; G.ren.toneMappingExposure = 1.1 - .26 * k * (1 - gold);   // ao meio-dia fecha-se um pouco, para a calçada clara e o reboco não ficarem brancos
 
  if (n > .5) G.sun.color.copy(T.lua); G.sun.intensity *= 1 + .30 * k; G.sun.color.lerp(gold > .4 ? T.tarde : T.sol, (.55 - .1 * gold) * k); G.hemi.intensity *= 1 - .06 * k; G.hemi.color.lerp(T.ceu, .4 * k * (1 - gold * .5)); G.hemi.groundColor.lerp(T.chao, .6 * k); if (n > .5) G.hemi.color.lerp(T.noite, .3 * n);
  if (PV.luz) { G.sun.intensity *= 1 + .30 * k; G.hemi.intensity *= 1 - .20 * k; S.hor.value.lerp(CLARO, .16 * k * (1 - gold)); }
  if (LIGA.luz) G.hemi.intensity *= 1 - .22 * k * (1 - gold) + .16 * gold;
  S.top.value.lerp(T.topo, .75 * k * (1 - gold)); S.hor.value.lerp(T.hor, .45 * k * (1 - gold)).lerp(T.hor2, .35 * gold);
  G._ouro = 0; if (VIS.ouro) { const o = G._ouro = Math.min(1, gold * 1.15); G.sun.color.lerp(OU.sol, .80 * o); G.sun.intensity *= 1 + .38 * o; G.hemi.color.lerp(OU.sombra, .55 * o); G.hemi.groundColor.lerp(OU.chao, .5 * o); S.hor.value.lerp(OU.hor, .62 * o); S.top.value.lerp(OU.topo, .6 * o); }
  tinge(G, k, gold);
}
