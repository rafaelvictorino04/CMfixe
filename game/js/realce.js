// Luz e materiais mais ricos, por partes: PV diz o que está ligado e quer o que a qualidade escolhida pede (niveis, em grafico.js).
// ao: oclusão por horizontes · contacto: sombras finas junto ao que toca no chão · luz: ambiente com direção e bruma · som: sombras (0 sem, 1 normais, 2 nítidas)
// normais: relevo de cada pedra e telha · rug: brilho conforme a rugosidade · var: casas, telhados e ruas menos iguais
import { THREE } from './util.js';
import { U } from './mats.js';
export const PV = { ao: 0, contacto: 0, luz: 0, som: 1, normais: 0, rug: 0, var: 0 }, quer = { ...PV };
export const chave = () => 'pv' + PV.luz + PV.normais + PV.rug + PV.var;
export const defs = () => `${PV.luz ? '#define P_LUZ\n' : ''}${PV.normais ? '#define P_NOR\n' : ''}${PV.rug ? '#define P_RUG\n' : ''}${PV.var ? '#define P_VAR\n' : ''}${PV.rug ? '#define P_ESP\n' : ''}`;
export const PU = { uNM: { value: null }, pT: null, pH: null, pS: null, pN: null };

export const REALCE_F = `
#if defined(P_NOR)||defined(P_ESP)
vec2 pvM=vec2(0.),pvU=vec2(0.); float pvR=.9,pvK=1.;
vec3 pvN(vec3 n,vec3 p,vec2 uv,vec2 m){ vec3 q0=dFdx(p),q1=dFdy(p); vec2 s0=dFdx(uv),s1=dFdy(uv); vec3 a=cross(q1,n),b=cross(n,q0),T=a*s0.x+b*s1.x,B=a*s0.y+b*s1.y; float d=max(dot(T,T),dot(B,B)); float k=d==0.?0.:inversesqrt(d); return normalize(T*(m.x*k)+B*(m.y*k)+n); }
#endif
#ifdef P_NOR
uniform highp sampler2DArray uNM;
#endif
#ifdef P_ESP
uniform vec3 pT,pH; uniform float pN;
#endif
`;
export const NORMAL_F = `
#ifdef P_NOR
normal=pvN(normal,-vViewPosition,pvU,pvM);
#endif
`;
// brilho conforme a rugosidade: sol (GGX) e céu refletido, já com a sombra do sol contada
export const ESP_F = `
#ifdef P_ESP
{ vec3 V=normalize(vViewPosition),L=directLight.direction,Hh=normalize(V+L); float ro=clamp(pvR+dot(fwidth(normal),vec3(.35)),.12,1.),a=ro*ro,nh=saturate(dot(normal,Hh)),nl=saturate(dot(normal,L)),nv=clamp(dot(normal,V),.001,1.),vh=saturate(dot(V,Hh)); float q=nh*nh*(a*a-1.)+1.; float D=a*a/(3.1416*q*q),Vi=.25/(mix(nl,1.,a*.5)*mix(nv,1.,a*.5)),F=.04+.96*pow(1.-vh,5.);
  reflectedLight.directDiffuse+=directLight.color*min(D*Vi*F,1.6)*nl*pvK;
  vec3 r=inverseTransformDirection(reflect(-V,normal),viewMatrix); vec3 ceu=mix(pH,pT,pow(saturate(r.y),.5)); ceu=mix(pH*vec3(.42,.38,.33),ceu,smoothstep(.02,.45,r.y)); float E=.04+max(1.-ro-.04,0.)*pow(1.-nv,5.); reflectedLight.indirectDiffuse+=ceu*E*(1.-ro*ro)*.85*pvK*mix(1.,.35,smoothstep(12.,70.,vViewPosition.z)); }
#endif
`;
export const LUZ_F = `
#ifdef P_LUZ
{ vec3 gq=inverseTransformDirection(normal,viewMatrix), sq=normalize(vec3(pS.x,0.,pS.z)+.0001); float fa=dot(gq,sq)*.5+.5, hz=1.-abs(gq.y), di=1.-uNoG; reflectedLight.indirectDiffuse*=mix(vec3(1.),(vec3(1.)+hz*mix(vec3(-.34,-.20,.06),vec3(.52,.30,-.04),fa))*mix(vec3(1.),vec3(.90,1.,1.14),max(gq.y,0.)*.7),di); }
#endif
`;
export const FOG_F = `
#if defined(P_LUZ)&&defined(USE_FOG)
{ vec3 dq=inverseTransformDirection(normalize(-vViewPosition),viewMatrix); float so=pow(max(dot(dq,pS),0.),5.)*(1.-uNoG), br=max(smoothstep(fogNear,fogFar,vFogDepth),(1.-exp(-max(vFogDepth-18.,0.)/420.))*.70); gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(fogColor*vec3(.93,.98,1.05),vec3(1.,.87,.66),so*.65),br*(1.-uNoG*.6)); }
#else
#include <fog_fragment>
#endif
`;
export const PV_PARS = '\n#ifdef P_LUZ\nuniform vec3 pS;\n#endif\n';

// ---------- relevos feitos pela placa gráfica a partir do desenho das pedras: não pesam nada no download
const ALT = `precision highp float; precision highp sampler2DArray; varying vec2 v; uniform sampler2DArray uT; uniform float k;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vp(vec2 p,float n){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(mod(i,n)),h1(mod(i+vec2(1,0),n)),f.x),mix(h1(mod(i+vec2(0,1),n)),h1(mod(i+vec2(1,1),n)),f.x),f.y);}
float l(vec2 u){return dot(textureLod(uT,vec3(u,k),1.).rgb,vec3(.6667));}
void main(){ float h=0.;
 if(k<.5) h=textureLod(uT,vec3(v,0.),0.).a*.016; else if(k<1.5) h=textureLod(uT,vec3(v,1.),0.).a*.010;
 else if(k<6.5){ float lim=k>5.5?1.17:k>3.5?.80:.66, R=k>5.5?.030:k>3.5?.012:.020, m=1.; bool c=k>5.5?l(v)>lim:l(v)<lim; if(c) m=0.; else for(int i=0;i<40;i++){ float t=sqrt((float(i)+.5)/40.), a=float(i)*2.39996; float q=l(v+vec2(cos(a),sin(a))*t*R/4.8); if(k>5.5?q>lim:q<lim) m=min(m,t); } h=sqrt(1.-(1.-m)*(1.-m))*(k>5.5?.022:k>3.5?.004:.011)+(l(v)-1.)*.0012+vp(v*192.,192.)*.0010; }
 else if(k<8.5) h=(l(v)-1.)*.006+vp(v*8.,8.)*.010;
 else if(k<9.5){ vec2 g=v*8.; float t=abs(fract(g.x)-.5)*2., r=fract(g.y); h=.050*sin(t*1.5708)+.026*(1.-r)+.010*h1(floor(vec2(g.x+.5,g.y)))+vp(v*128.,128.)*.0016; }
 else if(k<10.5){ vec2 g=v*8.; g.x+=.5*mod(floor(g.y),2.); vec2 f=abs(fract(g)-.5); h=-.008*max(smoothstep(.43,.485,f.x),smoothstep(.36,.45,f.y))+.0025*h1(mod(floor(g),8.))+.0016*vp(v*96.,96.); }
 else if(k<11.5) h=.0040*vp(v*5.,5.)+.0020*vp(v*17.,17.)+.0012*vp(v*61.,61.)+.0008*vp(v*150.,150.);
 else if(k<12.5) h=.016*smoothstep(.1,.5,abs(fract(v.y*8.)-.5));
 else if(k<13.5){ vec2 g=v*8.; g.x+=.5*mod(floor(g.y),2.); vec2 f=abs(fract(g)-.5); h=-.006*smoothstep(.478,.494,max(f.x,f.y))+.0014*vp(v*40.,40.); }
 else if(k<14.5) h=.030*vp(v*9.,9.)+.018*vp(v*31.,31.)+.008*vp(v*90.,90.);
 else { h=-.010*smoothstep(.465,.492,abs(fract(v.x*8.)-.5))+.0016*vp(vec2(v.x*200.,v.y*8.),200.); }
 gl_FragColor=vec4(h,0.,0.,1.); }`;
// tamanho de cada camada em metros, para a inclinação sair certa
const TAM = [4.8, 4.8, 4.8, 4.8, 4.8, 4.8, 4.8, 4.8, 4.8, [1.82, 2.96], [2, .62], 2.4, [2.4, 2.42], [8.8, 4.96], 1.2, [4.96, 2.4]];
export function relevos(ren, pedra) {
  const S = 1024, n = 16, VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', o = { depthBuffer: false }, H = new THREE.WebGLRenderTarget(S, S, { ...o, type: THREE.HalfFloatType, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const A = new THREE.WebGLArrayRenderTarget(S, S, n, { depthBuffer: false }), t = A.texture; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8;
  const u = { uT: { value: pedra }, k: { value: 0 }, tH: { value: H.texture }, d: { value: new THREE.Vector2() } }, a = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: ALT, depthTest: false, toneMapped: false }), b = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, depthTest: false, toneMapped: false, fragmentShader: `varying vec2 v; uniform sampler2D tH; uniform vec2 d; float h(float x,float y){return texture2D(tH,v+vec2(x,y)/${S}.).x;} void main(){ float c=h(0.,0.); vec2 g=vec2(h(1.,0.)-h(-1.,0.),h(0.,1.)-h(0.,-1.))*d; vec3 n=normalize(vec3(-g,1.)); float m=(h(3.,0.)+h(-3.,0.)+h(0.,3.)+h(0.,-3.))*.25-c; gl_FragColor=vec4(n.xy*.5+.5,clamp(1.-max(m,0.)*90.,.35,1.),1.); }` });
  const s = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), a), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); q.frustumCulled = false; s.add(q); const tm = ren.toneMapping; ren.toneMapping = THREE.NoToneMapping;
  for (let i = 0; i < n; i++) { u.k.value = i; q.material = a; ren.setRenderTarget(H); ren.render(s, cam); const m = [].concat(TAM[i]); u.d.value.set(S / 2 / m[0], S / 2 / (m[1] ?? m[0])); q.material = b; ren.setRenderTarget(A, i); ren.render(s, cam); }
  ren.setRenderTarget(null); ren.toneMapping = tm; H.dispose(); return t;
}
// prepara o que for preciso e liga; só se recompila o que mudou
let ocupado = false; const igual = () => { for (const k in PV) if (PV[k] !== quer[k]) return false; return true; };
export async function realca(G) {
  if (ocupado || igual()) return; ocupado = true;
  try {
    if (quer.normais) PU.uNM.value ||= relevos(G.ren, U.pedra.value);
    const antes = chave(), L0 = PV.som; Object.assign(PV, quer);
    if (L0 !== PV.som) PV.som ? G.sombras.tamanho(PV.som > 1 ? 2048 : 1024) : G.sombras.larga();
    if (antes !== chave()) { const v = new Set(); G.scene.traverse(m => { for (const k of [].concat(m.material || [])) if (k._gi && !v.has(k)) { v.add(k); k.needsUpdate = true; } }); }
  } finally { ocupado = false; }
}
