// O céu: nuvens soltas com volume, mais para o horizonte, com o azul aberto por cima. Segue a hora do jogo: usa o mesmo sol e as mesmas cores que ilumina a vila.
import { THREE } from './util.js';
import { U } from './mats.js';
const FS = `varying vec3 d;uniform vec3 top,hor,sun,sc;uniform float n,t,pa;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float v(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float v3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
const mat2 R=mat2(.8,.6,-.6,.8);
float f3(vec2 p){return v(p)*.55+v(R*p*2.1+3.)*.29+v(p*4.3+9.)*.16;}
float ouro(){return clamp((sc.r-sc.b)*1.35-.18,0.,1.)*(1.-n);}      // quanto falta para o sol nascer ou se pôr
vec3 luzN(){return mix(vec3(1.),sc*1.12,.35+.55*ouro())*(1.-n*.955);}            // nuvem ao sol
vec3 sombN(){return mix(hor,top,.42)*mix(vec3(.80,.82,.88),vec3(.42),n);}   // nuvem à sombra
vec3 base(vec3 q){float y=max(q.y,0.),s=max(dot(q,sun),0.);vec3 c=mix(hor,top,pow(1.-exp(-y*4.),.72));
 float la=dot(normalize(q.xz+1e-5),normalize(sun.xz+1e-5))*.5+.5;c*=mix(1.,mix(.86,1.10,la),exp(-y*3.)*(1.-n));
 return c+sc*(pow(s,1600.)*7.+pow(s,90.)*.26+pow(s,7.)*.15+pow(s,2.5)*.20*ouro()*exp(-y*2.));}
// quanta nuvem há num ponto da camada; hf é a altura dentro dela
float den(vec3 p,float hf){vec2 x=p.xz*.75+vec2(t*.010,t*.004);float c=f3(x)+smoothstep(2.4,6.5,length(p.xz))*.17-.185;c+=(v(x*.31+20.)-.5)*.38;float e=(c-.485)*4.6-hf*hf-smoothstep(.10,0.,hf)*.8;if(e<-.6)return 0.;e+=(v3(p*7.+vec3(t*.03,0.,0.))-.5)*.9+(v3(p*17.)-.5)*.42;return clamp(e,0.,1.);}
// anda-se por dentro da camada e vê-se quanta luz do sol lá chega
vec4 nuvens(vec3 q){if(q.y<.025)return vec4(0.);float y=q.y+.055,t0=1./y,dt=.42/y/pa,g=.14+.72*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),T=1.;vec3 C=vec3(0.),L=luzN(),S=sombN(),sd=normalize(vec3(sun.x,max(sun.y,.25),sun.z));
 for(int i=0;i<20;i++){if(float(i)>=pa)break;float hf=(float(i)+g)/pa;vec3 p=q*(t0+dt*(float(i)+g));p.y=1.+.42*hf;float k=den(p,hf);if(k<=0.)continue;float s=den(p+sd*.10,hf+.24*sd.y)+den(p+sd*.26,min(hf+.62*sd.y,1.))*1.3;float lu=exp(-s*1.25);vec3 c=mix(S*mix(.92,1.12,hf),L,lu*(.55+.45*hf)+.12*hf);float a=1.-exp(-k*1.6*14./pa);C+=c*a*T;T*=1.-a;if(T<.02)break;}
 float A=1.-T;return vec4(A>0.?C/A:vec3(0.),A*smoothstep(.025,.17,q.y));}
vec3 estrelas(vec3 q,float k){vec2 g=q.xz/(q.y+.3)*70.,gi=floor(g);float r1=fract(sin(dot(gi,vec2(12.9898,78.233)))*43758.5453),r2=fract(sin(dot(gi,vec2(39.346,11.135)))*24634.6345);return vec3(step(.975,r1)*smoothstep(.16*r2+.05,0.,length(fract(g)-.2-.6*vec2(r2,fract(r1*977.))))*n*(1.-k)*.9*step(.02,q.y));}
// As nuvens andam devagar: desenham-se aos poucos numa folha à parte (Nuvens, em baixo) e aqui só se lê essa folha, já deslocada o que o vento andou entretanto
#ifdef FOLHA
varying vec2 u2;void main(){float a=(u2.x-.5)*6.2831853,y=u2.y*u2.y,c=sqrt(max(0.,1.-y*y));gl_FragColor=nuvens(vec3(cos(a)*c,y,sin(a)*c));}
#else
uniform sampler2D n0,n1;uniform vec3 nm;
vec4 le(sampler2D f,vec3 q,float dt){vec2 P=q.xz/(q.y+.055)+vec2(.010,.004)/.75*dt;float a=dot(P,P)+1.,s=(.055+sqrt(max(0.,.055*.055-a*(.055*.055-1.))))/a,y=max(s-.055,0.);return texture2D(f,vec2(atan(P.y,P.x)/6.2831853+.5,sqrt(y)));}
void main(){vec3 q=normalize(d);vec3 c=base(q);vec4 k=vec4(0.);if(q.y>0.){k=le(n0,q,t-nm.x);if(nm.z>0.)k=mix(k,le(n1,q,t-nm.y),nm.z);}c=mix(c,k.rgb,k.a);c+=estrelas(q,k.a);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}
#endif`;
export const passosCeu = { value: 20 };   // com menos passos as nuvens são mais leves de desenhar e menos definidas (luz simples)
export function fazCeu(G, s) {
  G.skyU = { top: U.top, hor: U.hor, sun: { value: new THREE.Vector3(0, 1, 0) }, sc: { value: new THREE.Color() }, n: U.night, t: U.time, pa: passosCeu };
  const N = G.nuvens = new Nuvens(G); Object.assign(G.skyU, N.u); const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: G.skyU, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);gl_Position.z=gl_Position.w*.999999;}', fragmentShader: FS });
  G.dome = new THREE.Mesh(new THREE.SphereGeometry(10, 24, 16), m); G.dome.frustumCulled = false; G.dome.renderOrder = 9; s.add(G.dome);
}
// Duas folhas com o céu inteiro: uma está à vista e a outra vai sendo feita, uma tira por imagem. Quando fica pronta, passa-se de uma para a outra sem se notar
const TIRAS = 48, FUNDE = 36;
class Nuvens {
  constructor(G) { this.G = G; const g = G.nuvemT || (matchMedia('(pointer:coarse)').matches ? 2048 : 4096); this.W = g; this.H = g / 4; this.f = [0, 1].map(() => { const a = new THREE.WebGLRenderTarget(this.W, this.H, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping }); a.scissorTest = true; return a; }); this.u = { n0: { value: this.f[0].texture }, n1: { value: this.f[1].texture }, nm: { value: new THREE.Vector3() } }; this.tf = { value: 0 }; this.i = 0; this.fu = 0; this.sol = new THREE.Vector3(); }
  tira(k, a, b) { const G = this.G, r = G.ren, f = this.f[k], t = r.getRenderTarget(), sh = r.shadowMap.needsUpdate, tm = r.toneMapping; if (!this.q) { this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ defines: { FOLHA: 1 }, uniforms: { ...G.skyU, t: this.tf }, vertexShader: 'varying vec2 u2;varying vec3 d;void main(){u2=uv;d=vec3(0.);gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: FS, depthTest: false, depthWrite: false, toneMapped: false })); this.q.frustumCulled = false; this.s = new THREE.Scene(); this.s.add(this.q); }
    f.scissor.set(Math.floor(a * this.W), 0, Math.ceil((b - a) * this.W) + 1, this.H); r.shadowMap.needsUpdate = false; const ac = r.autoClear; r.autoClear = false; r.setRenderTarget(f); r.render(this.s, G.cam); r.autoClear = ac; r.setRenderTarget(t); r.shadowMap.needsUpdate = sh; r.toneMapping = tm; }
  passo() {
    const S = this.G.skyU, m = this.u.nm.value, t = S.t.value; if (this.sol.dot(S.sun.value) < .9985 || Math.abs(t - m.x) > 12 || this.n !== undefined && Math.abs(this.n - S.n.value) > .3) { this.tf.value = t; this.tira(0, 0, 1); this.u.n0.value = this.f[0].texture; this.u.n1.value = this.f[1].texture; m.set(t, t, 0); this.v = 0; this.i = this.fu = 0; this.sol.copy(S.sun.value); this.n = S.n.value; return; }   // salto na hora: faz-se tudo de uma vez
    const o = 1 - this.v; if (this.fu) { m.z = this.fu / FUNDE; if (++this.fu > FUNDE) { this.v = o; this.u.n0.value = this.f[o].texture; this.u.n1.value = this.f[1 - o].texture; m.x = m.y; m.z = 0; this.fu = this.i = 0; } return; }
    if (!this.i) { this.tf.value = t; this.sol.copy(S.sun.value); this.n = S.n.value; } this.tira(o, this.i / TIRAS, (this.i + 1) / TIRAS); if (++this.i >= TIRAS) { m.y = this.tf.value; this.fu = 1; }
  }
}
const ZENITE = new THREE.Color(0x1f61b0), HORIZONTE = new THREE.Color(0xdde9ec);
export function tinge(G, dia, ouro) { const k = dia * (1 - ouro * .85) * .5; G.skyU.top.value.lerp(ZENITE, k); G.skyU.hor.value.lerp(HORIZONTE, k); G.sun.intensity *= 1 + .02 * dia; G.fog.color.copy(G.skyU.hor.value); }
