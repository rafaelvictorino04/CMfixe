import { THREE } from './util.js';
import { PR } from './nivel.js';
import { PU, REALCE_F, NORMAL_F, ESP_F } from './realce.js';

export const U = { night: { value: 0 }, time: { value: 0 }, pedra: { value: null }, top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sol: { value: new THREE.Vector3(0, 1, 0) }, fx: { value: new THREE.Vector4() }, vNo: { value: 0 }, vPa: { value: 0 }, vCh: { value: 0 }, fA: { value: null }, fN: { value: null } };   // fx: relevo, vidros, verde, gente (grafico.js)
export const NOISE = `
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
`;
// relevo a partir de uma altura h em metros: a luz passa a apanhar as pedras, as telhas e o reboco
export const RELEVO = `uniform vec4 uFx;
vec3 relevo(vec3 n,vec3 p,float h,float f){ vec3 sx=dFdx(p),sy=dFdy(p),a=cross(sy,n),b=cross(n,sx); float d=dot(sx,a); vec2 g=vec2(dFdx(h),dFdy(h)); vec3 k=sign(d)*(g.x*a+g.y*b)/max(abs(d),1e-9); float l=length(k); k*=min(1.,1.1/max(l,1e-4))*f; return normalize(n-k); }
`;
// o que se vê refletido num vidro ou na pintura: céu com nuvens, casas em frente e rua. r em coordenadas do mundo
export const ESPELHO = `uniform vec3 uCeu2,uHor2,uSol; uniform float uNo2;
float eh(float x){return fract(sin(x*91.7)*4375.5);} float ev(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=fract(sin(dot(i,vec2(12.98,78.23)))*4375.85),b=fract(sin(dot(i+vec2(1,0),vec2(12.98,78.23)))*4375.85),c=fract(sin(dot(i+vec2(0,1),vec2(12.98,78.23)))*4375.85),d=fract(sin(dot(i+vec2(1,1),vec2(12.98,78.23)))*4375.85);return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
vec3 espelho(vec3 r,float casas){ float y=r.y, a=atan(r.x,r.z), dia=1.-uNo2*.93; vec3 c=mix(uHor2,uCeu2,pow(clamp(y,0.,1.),.5)); vec2 q=r.xz/(max(y,0.)+.25)*1.5; float k=smoothstep(.45,.8,ev(q)*.65+ev(q*2.3+4.)*.35)*smoothstep(.0,.25,y); c=mix(c,vec3(1.,.98,.94)*dia,k*.6);
 float s=max(dot(r,uSol),0.); c+=vec3(1.,.86,.62)*(pow(s,700.)*7.+pow(s,30.)*.45)*dia;
 float t=a*5.,ci=floor(t),al=(.10+.13*eh(ci)+.03*step(.5,fract(t*2.)))*casas; vec3 casa=mix(vec3(.80,.77,.70),vec3(.60,.52,.42),step(.72,eh(ci+3.)))*(.55+.45*clamp(dot(normalize(vec3(-r.x,.3,-r.z)),uSol)+.4,0.,1.))*dia; casa=mix(casa,casa*.35,step(.62,fract(t*3.))*step(fract(t*3.),.86)*step(.3,fract(y*11.))*step(fract(y*11.),.75)); casa=mix(casa,vec3(1.,.7,.35)*.6,uNo2*step(.62,fract(t*3.))*step(fract(t*3.),.86)*step(.3,fract(y*11.))*step(fract(y*11.),.75)*step(.6,eh(ci+floor(y*11.)*7.+floor(t*3.))));
 c=mix(casa,c,smoothstep(al-.006,al+.006,y)); return mix(vec3(.17,.16,.145)*dia,c,smoothstep(-.03,.02,y)); }
`;
export const poeEspelho = s => { s.uniforms.uCeu2 = U.top; s.uniforms.uHor2 = U.hor; s.uniforms.uSol = U.sol; s.uniforms.uNo2 = U.night; s.uniforms.uFx = U.fx; };
const swap = (s, a, b) => s.replace(`#include <${a}>`, b);

// Tratamento de cor do jogo, feito no mesmo passo do desenho (não custa nada a mais): tons de verão seco,
// verdes puxados para azeitona, luzes quentes e sombras frias. Para afinar o ambiente do jogo, é aqui.
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `vec3 CustomToneMapping( vec3 color ) {
  float verde=clamp((color.g-max(color.r,color.b))/max(color.g,.001)*2.2,0.,1.); color=mix(color,color*vec3(1.22,.90,.95),verde);
  color=ACESFilmicToneMapping(color); float l=dot(color,vec3(.2126,.7152,.0722)); color=mix(vec3(l),color,.80);
  color*=mix(vec3(.92,.99,1.10),vec3(1.045,1.0,.925),smoothstep(.02,.62,l)); return clamp(color+vec3(.0025,.003,.0045),0.,1.); }`);

// ---------- paredes, telhados e muros. Tipos (k):
// 0 reboco, 1 reboco gasto, 2 chapa horizontal, 3 chapa vertical, 4 tijolo, 5 telha, 6 pedra do castelo, 7 placas de pedra lisa,
// 8 pedra irregular, 9 sebe, 10 cobertura plana, 11 azulejo, 12 blocos, 13 madeira, 14 liso, 15 reboco a cair
// Faixa (bk): 0 pintada, 1 mármore em placas, 2 granito, 3 pedra irregular
export const wallMaterial = () => {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  m.onBeforeCompile = s => {
    s.uniforms.uT = U.pedra; s.uniforms.uFx = U.fx; Object.assign(s.uniforms,PU,{pT:U.top,pH:U.hor,pN:U.night,uVp:U.vPa,uVc:U.vCh,uFA:U.fA,uFN:U.fN});
    s.vertexShader = swap(swap(s.vertexShader, 'common', `#include <common>
      attribute vec4 aF; attribute vec4 aB; varying vec2 vF; flat varying vec2 vH; flat varying vec4 vB; varying vec3 vW;`), 'begin_vertex', `#include <begin_vertex>
      vF=aF.xy; vH=aF.zw; vB=aB; vW=position;`);
    s.fragmentShader = swap(swap(s.fragmentShader, 'common', `#include <common>
      varying vec2 vF; flat varying vec2 vH; flat varying vec4 vB; varying vec3 vW; uniform float uVp; float cal=0.,calH=0.; ${NOISE} ${RELEVO} ${REALCE_F}
      uniform highp sampler2DArray uT;`), 'color_fragment', `
      float kk=floor(vH.y+.5), bk=floor(kk/32.), k=kk-bk*32., sd=vB.w, H=vH.x; vec2 p=vF; vec3 col=vColor.rgb; vec2 w=max(fwidth(p)*.7,vec2(.003)); float nr=1.-smoothstep(.05,.3,max(w.x,w.y));
      vec2 q6=(dot(p,p)<1e-6?vec2((vW.x+vW.z)*.8,vW.y):p)/4.8, gx=dFdx(q6), gy=dFdy(q6);
      if(k<1.5||k>14.5){
        float n1=vn(p*.55+sd*40.), n2=vn(p*2.7+sd*19.), vz=step(14.5,k), ws=k<.5?.35:.7+.3*vz;
        col*=.93+.07*n1+.05*(n2-.5); col*=1.-(1.-uVp)*ws*.10*smoothstep(.5,.95,vn(vec2(p.x*6.+sd*70.,p.y*.3+sd*9.))*.7+n2*.3);
        if(k>.5){ float m=vn(p*1.5+sd*55.)*.55+vn(p*6.3+sd*5.)*.30+vn(p*17.)*.15+.11*(1.-smoothstep(0.,1.9,p.y))-.10*step(sd,.62); col=mix(col,mix(vec3(.74,.69,.61),vec3(.60,.54,.45),vz)*(.82+.36*n2),smoothstep(.77-.07*vz,.81-.075*vz,m)*(.55+.25*vz)); }
        if(H>.01){ vec3 B=vB.rgb; float b=1.-smoothstep(H-w.y,H+w.y,p.y);
          if(bk<.5)B*=.92+.12*n2;
          else if(bk<1.5){ float x=p.x/1.12+sd*7., id=h21(vec2(floor(x),sd*90.)), v=vn(vec2(p.x*1.3+id*31.,p.y*3.4+p.x*1.6)); B*=.84+.2*id+.16*smoothstep(.45,.62,v)-.1*smoothstep(.7,.8,v); B*=1.-.45*nr*smoothstep(.488,.496,abs(fract(x)-.5)); }
          else if(bk<2.5)B*=mix(1.,.8+.4*h21(floor(p*48.)),nr)*(.94+.1*n2);
          else B*=textureGrad(uT,vec3(q6+sd*7.,2.),gx,gy).rgb*2.;
          col=mix(col,B,b); col*=1.-.3*(1.-smoothstep(0.,.02+w.y,abs(p.y-H)))*nr; }
        col*=mix(.80-.14*ws,1.,smoothstep(-.1,.9+n1*.7,p.y));
      } else if(k<2.5){ col*=mix(1.,.86+.2*smoothstep(.1,.5,abs(fract(p.y*3.3)-.5)),nr)*(.96+.06*vn(p*.4+sd*30.));
      } else if(k<3.5){ col*=mix(1.,.86+.2*smoothstep(.1,.5,abs(fract(p.x*4.)-.5)),nr)*(.95+.07*vn(vec2(p.x*.7,p.y*.2)+sd*30.));
      } else if(k<4.5){ vec2 g=vec2(p.x*4.,p.y*13.); g.x+=.5*mod(floor(g.y),2.); vec2 f=abs(fract(g)-.5); float j=max(smoothstep(.44,.49,f.x),smoothstep(.34,.46,f.y)); col*=mix(1.,.78+.4*h21(floor(g)),nr); col=mix(col,vec3(.62,.57,.50),j*nr*.7); col*=.92+.12*vn(p*.5+sd*9.);
      } else if(k<5.5){ float t=abs(fract(p.x*4.4)-.5)*2., r=fract(p.y*2.7); col*=.76+.34*vn(p*vec2(.55,.45)+sd*30.)+.16*(vn(p*vec2(4.4,2.7))-.5); col*=mix(1.,.55+.58*smoothstep(0.,.9,t),nr); col*=mix(1.,.72+.28*smoothstep(0.,.22,r),nr); col=mix(col,col*vec3(.78,.82,.70),.5*smoothstep(.62,.85,vn(p*.33+sd*17.)));
      } else if(k<6.5){ col*=textureGrad(uT,vec3(q6,6.),gx,gy).rgb*2.; float g=vn(vW.xz*.21+vW.y*.33+9.); col*=(.80+.36*vn(vW.xz*.35+vW.y*.5)); col=mix(col,vec3(.40,.35,.27)*(.8+.4*g),.40*smoothstep(.60,.85,g)); col*=.80+.20*smoothstep(-.2,1.4,p.y);
      } else if(k<7.5){ vec2 g=vec2(p.x/1.1,p.y/.62); g.x+=.5*mod(floor(g.y),2.); vec2 f=abs(fract(g)-.5); col*=.90+.14*h21(floor(g)+sd*50.)+.06*vn(p*3.); col*=1.-.35*nr*smoothstep(.478,.492,max(f.x,f.y*1.01));
      } else if(k<8.5){ col*=textureGrad(uT,vec3(q6+sd*7.,2.),gx,gy).rgb*2.*(.9+.15*vn(p*.4));
      } else if(k<9.5){ col*=.55+.55*vn(p*7.+sd*9.)*nr+.45*(1.-nr)*.5+.2*vn(p*1.7); col*=.9+.3*h21(floor(p*22.))*nr;
      } else if(k<10.5){ col*=.86+.2*vn(p*.45+sd*10.)+.06*vn(p*3.); vec2 f=abs(fract(p*.5)-.5); col*=1.-.12*nr*smoothstep(.47,.49,max(f.x,f.y));
      } else if(k<11.5){ vec2 g=p*6.6, f=fract(g)-.5; float q=abs(length(f)-.34), o=smoothstep(.07,.02,q)+smoothstep(.10,.05,length(abs(f)-.5)); col=mix(col,vB.rgb,o*nr*.8+.28*(1.-nr)); col*=1.-.2*nr*smoothstep(.47,.49,max(abs(f.x),abs(f.y)));
      } else if(k<12.5){ vec2 g=vec2(p.x*2.5,p.y*5.); g.x+=.5*mod(floor(g.y),2.); vec2 f=abs(fract(g)-.5); col*=mix(1.,.84+.3*h21(floor(g)+sd*40.),nr)*(.9+.2*vn(p*9.)*nr); col*=1.-.4*nr*max(smoothstep(.46,.49,f.x),smoothstep(.42,.48,f.y));
      } else if(k<13.5){ float x=p.x/.62, id=h21(vec2(floor(x),floor(p.y/2.4)+sd*9.)); col*=.84+.26*id+.14*(vn(vec2(p.x*22.,p.y*.9+id*30.))-.5)*nr; col*=1.-.5*nr*smoothstep(.485,.495,abs(fract(x)-.5)); }
      float alt=0., fr=nr;
#ifndef P_NOR
 if(uFx.x>0.){ vec2 pp=dot(p,p)<1e-6?vec2((vW.x+vW.z)*.8,vW.y):p; float lum=dot(textureGrad(uT,vec3(q6+(k<6.5&&k>5.5?0.:sd*7.),k>5.5&&k<6.5?6.:2.),gx*2.+vec2(.004,0.),gy*2.+vec2(0.,.004)).rgb,vec3(.333));
        if(k<1.5||k>14.5){ alt=.011*vn(pp*1.1+sd*20.)+.0014*vn(pp*7.+sd*7.)+.0005*vn(pp*37.)+.0003*vn(pp*83.); if(H>.01) alt+=.010*(1.-smoothstep(H-w.y,H+w.y,p.y)); if(H>.01&&p.y<H&&bk>2.5) alt+=.05*lum; }
        else if(k<2.5) alt=.016*smoothstep(.1,.5,abs(fract(p.y*3.3)-.5)); else if(k<3.5) alt=.016*smoothstep(.1,.5,abs(fract(p.x*4.)-.5));
        else if(k<4.5){ vec2 g=vec2(p.x*4.,p.y*13.); g.x+=.5*mod(floor(g.y),2.); vec2 f=abs(fract(g)-.5); alt=-.007*max(smoothstep(.42,.49,f.x),smoothstep(.32,.46,f.y))+.003*h21(floor(g))+.002*vn(p*40.); }
        else if(k<5.5){ float t=abs(fract(p.x*4.4)-.5)*2., r=fract(p.y*2.7); vec2 id=vec2(floor(p.x*4.4+.5),floor(p.y*2.7)); alt=.055*sin(t*1.5708)+.022*(1.-r)+.012*h21(id); col*=.90+.20*h21(id+3.); fr=1.-smoothstep(.06,.3,max(w.x,w.y)); }
        else if(k<6.5) alt=.10*lum+.03*vn(vW.xz*.9+vW.y); else if(k<7.5){ vec2 g=vec2(p.x/1.1,p.y/.62); g.x+=.5*mod(floor(g.y),2.); vec2 f=abs(fract(g)-.5); alt=-.008*smoothstep(.47,.492,max(f.x,f.y*1.01))+.0012*vn(p*30.); }
        else if(k<8.5) alt=.055*lum; else if(k<9.5) alt=.09*vn(p*7.+sd*9.)+.05*vn(p*17.); else if(k<10.5) alt=.004*vn(p*9.); else if(k<11.5){ vec2 f=abs(fract(p*6.6)-.5); alt=-.0022*smoothstep(.45,.49,max(f.x,f.y)); }
        else if(k<12.5){ vec2 g=vec2(p.x*2.5,p.y*5.); g.x+=.5*mod(floor(g.y),2.); vec2 f=abs(fract(g)-.5); alt=-.008*max(smoothstep(.45,.49,f.x),smoothstep(.41,.48,f.y))+.003*vn(p*30.); }
        else if(k<13.5) alt=-.012*smoothstep(.47,.495,abs(fract(p.x/.62)-.5))+.003*vn(vec2(p.x*22.,p.y*.9)); }
#endif
      #ifdef P_VAR
      { vec2 pp=dot(p,p)<1e-6?vec2((vW.x+vW.z)*.8,vW.y):p; float big=vn(pp*.16+sd*61.), med=vn(pp*.62+sd*31.), hc=h21(vec2(sd*977.,3.));
        if(k<1.5||k>14.5){ col*=mix(vec3(1.045,1.,.93),vec3(.93,.975,1.02),hc)*(.95+.09*big); float st=vn(vec2(pp.x*3.1+sd*50.,pp.y*.20))*.7+vn(vec2(pp.x*9.+sd*20.,pp.y*.5))*.3; col=mix(col,col*vec3(.72,.70,.64),smoothstep(.56,.80,st)*smoothstep(.8,3.2,pp.y)*.22*(1.-uVp));
          col=mix(col,col*vec3(.82,.80,.73),.40*smoothstep(.7+.5*med,.0,p.y)*step(1e-6,dot(p,p))); col=mix(col,col*1.10+.015,(1.-uVp)*.8*smoothstep(.70,.72,vn(pp*.8+sd*83.))*smoothstep(.4,.6,hc)); }
        else if(k>4.5&&k<5.5){ vec2 id=vec2(floor(p.x*4.4+.5),floor(p.y*2.7)); float t=vn(p*.21+sd*9.); col*=mix(vec3(1.13,.97,.84),vec3(.80,.83,.82),smoothstep(.25,.75,t))*(.86+.30*h21(id+sd*31.)); col=mix(col,vec3(.36,.30,.20),.42*smoothstep(.45,.85,vn(p*1.3+sd*4.)*.45+med*.25+vn(p*5.1)*.30)); col*=1.+.45*step(.965,h21(id*1.7+sd*5.)); }
        else col*=mix(vec3(1.05,1.,.93),vec3(.93,.98,1.02),hc)*(.86+.26*big)*(.94+.12*med); }
      #endif
      #ifdef P_RUG
      { pvR=k<1.5||k>14.5?.90:k<3.5?.38:k<4.5?.85:k<5.5?.62:k<6.5?.86:k<7.5?.24:k<8.5?.82:k<9.5?.75:k<10.5?.8:k<11.5?.13:k<12.5?.85:k<13.5?.5:.7; if((k<1.5||k>14.5)&&H>.01&&p.y<H) pvR=bk<.5?.55:bk<1.5?.20:bk<2.5?.38:.8; pvR+=.16*(vn(p*3.+sd*9.)-.5); }
      #endif
      #ifdef P_NOR
      { vec2 pp=dot(p,p)<1e-6?vec2((vW.x+vW.z)*.8,vW.y):p; float nl=11.,nf=1.; pvU=pp/2.4+sd*3.;
        if((k<1.5||k>14.5)){ if(H>.01&&p.y<H&&bk>2.5){ nl=2.; pvU=q6+sd*7.; } else nf=k<.5?1.:1.5; } else if(k<2.5){ nl=12.; pvU=vec2(p.x/2.42,p.y*3.3/8.); } else if(k<3.5){ nl=12.; pvU=vec2(p.y/2.42,p.x*.5); } else if(k<4.5){ nl=10.; pvU=vec2(p.x*4.,p.y*13.)/8.; } else if(k<5.5){ nl=9.; pvU=p*vec2(4.4,2.7)/8.; vec2 id=vec2(floor(p.x*4.4+.5),floor(p.y*2.7)); col*=.90+.20*h21(id+3.); } else if(k<6.5){ nl=6.; pvU=q6; nf=1.3; } else if(k<7.5){ nl=13.; pvU=vec2(p.x/1.1,p.y/.62)/8.; } else if(k<8.5){ nl=2.; pvU=q6+sd*7.; } else if(k<9.5){ nl=14.; pvU=pp/1.2; nf=1.4; } else if(k<11.5) nf=.6; else if(k<12.5){ nl=10.; pvU=vec2(p.x*2.5,p.y*5.)/8.; } else if(k<13.5){ nl=15.; pvU=vec2(p.x/4.96,p.y/2.4); } else nf=.3;
        vec4 nt=texture(uNM,vec3(pvU,nl)); pvM=(nt.xy*2.-1.)*nf; col*=mix(1.,nt.z,.45*min(nf,1.)); }
      #endif
      // cal: grão fino e pinceladas muito leves, sem manchas; só nas paredes rebocadas e só ao perto
      if(uVp>0.&&(k<1.5||k>14.5)&&!(H>.01&&p.y<H)){ vec2 pp=dot(p,p)<1e-6?vec2((vW.x+vW.z)*.8,vW.y):p; float px=length(fwidth(pp)), g1=1.-smoothstep(.006,.022,px), g2=1.-smoothstep(.02,.09,px), g3=1.-smoothstep(.08,.4,px);
        float a=vn(pp*95.+sd*7.)-.5, b=vn(pp*34.+sd*3.)-.5, q=vn(vec2(pp.x*2.1+pp.y*.6,pp.y*13.+sd*31.))-.5, o=vn(pp*vec2(1.1,1.6)+sd*11.)-.5;
        col*=1.+uVp*(a*.09*g1+b*.055*g2+q*.05*g3+o*.03); calH=uVp*(.0012*a*g1+.0020*b*g2+.0022*q*g3+.006*o); cal=uVp*smoothstep(.42,.78,dot(col,vec3(.3,.59,.11))); }
      diffuseColor.rgb*=col;`);
    s.fragmentShader = swap(s.fragmentShader, 'normal_fragment_maps', '#include <normal_fragment_maps>\n#ifndef P_NOR\nif(uFx.x>0.) normal=relevo(normal,-vViewPosition,alt,fr*uFx.x);\n#endif\n'+NORMAL_F+'\nif(uVp>0.) normal=relevo(normal,-vViewPosition,calH,1.);'); s.fragmentShader = swap(s.fragmentShader, 'lights_fragment_end', '#include <lights_fragment_end>\nreflectedLight.directDiffuse*=1.-.34*cal; reflectedLight.indirectDiffuse*=1.-.08*cal;\n'+ESP_F);
  };
  return m;
};
export const FX = { aF: 4, aB: 'b4' };
export const E = (k = 14, seed = .5, u = 0, v = 0) => ({ aF: [u, v, 0, k], aB: [0, 0, 0, seed] });

// ---------- chão. A folha de pedras (pisos.js) dá o desenho; aqui juntam-se o desgaste, o musgo, as gretas e as marcas.
// Tipos: 0 asfalto liso, 1 cubos de granito, 2 terra, 3 calçada miúda, 4 tinta, 5 asfalto velho, 6 lajes, 7 pedra com faixa de lajes, 8 relvado de jogo, 9 sintético, 10 estacionamento,
// 12 lancil, 13 calçada da Praça, 14 piso duro, 15 lajes grandes, 16 e 24 pedra solta, 17 relva, 18 e 25 pedra irregular com argamassa, 19 tijolo de pavimento, 20 lajes de betão,
// 21 cubos com musgo, 22 lajeta bege, 23 cubos no passeio, 26 pavê, 27 tinta sobre cubos
export const roadMaterial = off => {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: !!off, polygonOffsetFactor: off, polygonOffsetUnits: off * 2 });
  m.onBeforeCompile = s => {
    s.uniforms.uT = U.pedra; s.uniforms.uFx = U.fx; Object.assign(s.uniforms,PU,{pT:U.top,pH:U.hor,pN:U.night,uVp:U.vPa,uVc:U.vCh,uFA:U.fA,uFN:U.fN});
    s.vertexShader = swap(swap(s.vertexShader, 'common', `#include <common>
      attribute vec4 aA; attribute float aK; varying vec4 vA; flat varying float vK; varying vec2 vP;`), 'begin_vertex', `#include <begin_vertex>
      vA=aA; vK=aK; vP=position.xz;`);
    s.fragmentShader = swap(swap(s.fragmentShader, 'common', `#include <common>
      varying vec4 vA; flat varying float vK; varying vec2 vP; uniform highp sampler2DArray uT,uFA,uFN; uniform float uVc; vec2 fM=vec2(0.),fU=vec2(0.); ${NOISE} ${RELEVO} ${REALCE_F}
      vec3 fotoN(vec3 n,vec3 p,vec2 uv,vec2 m){ vec3 q0=dFdx(p),q1=dFdy(p); vec2 s0=dFdx(uv),s1=dFdy(uv); vec3 a=cross(q1,n),b=cross(n,q0),T=a*s0.x+b*s1.x,B=a*s0.y+b*s1.y; float d=max(dot(T,T),dot(B,B)); float k=d==0.?0.:inversesqrt(d); return normalize(T*(m.x*k)+B*(m.y*k)+n); }
      float ln(float d,float t,float w){return 1.-smoothstep(t,t+w,abs(d));}
      float rct(vec2 p,vec2 h,float t,float w){vec2 q=abs(p)-h;return ln(max(q.x,q.y),t,w);}`), 'color_fragment', COVA + `
      vec3 c=vColor.rgb; float w=max(length(fwidth(vP)),.001), kk=floor(vK+.5), sp=floor(kk/32.), k=kk-sp*32.; float fd=1.-smoothstep(.03,.14,w), fm=1.-smoothstep(.1,.5,w);
      float ax=abs(vA.x), e=vA.z-ax, L=8.; vec2 uv=mat2(.92,.39,-.39,.92)*vP;
      if(k==1.||k==21.||k==23.||k==27.) L=0.; else if(k==3.||k==13.) L=1.; else if(k==18.||k==25.) L=2.; else if(k==7.||k==16.||k==24.) L=3.; else if(k==22.){ L=4.; uv=vA.xy; } else if(k==19.||k==26.){ L=5.; uv=vA.xy; }
      if(k==25.&&vA.w>1.5) uv*=vA.w;   // pedra mais miúda
      bool fiada=k==1.&&e>0.&&e<.1143; vec2 ux=dFdx(uv)/4.8, uy=dFdy(uv)/4.8; if(fiada) uv=vec2(vA.y,e); vec3 tx=textureGrad(uT,vec3(uv/4.8,L),ux,uy).rgb*2., mk=texture(uT,vec3(mat2(.6,.8,-.8,.6)*vP/17.,7.)).rgb; float ma=.86+.28*mk.g, rod=smoothstep(.55,0.,abs(ax-vA.z*.5)-.2);
      if(k==0.||k==5.){ c*=tx*ma; c*=1.-.09*rod; c*=1.-.16*smoothstep(.5,0.,e);
        if(k>4.){ c*=1.-.55*fm*(1.-mk.r); c*=mix(vec3(1.),vec3(.80,.80,.81),step(.5,mk.b)*step(.3,e)*.7); c*=.95+.1*mix(mk.g,vn(vP*.05),.6); }
        else { float line=ln(vA.x,.06,w)*step(fract(vA.y/7.),.5), ed=ln(e-.32,.06,w); c=mix(c,vec3(.80),max(line,ed)*vA.w*.9*(1.-smoothstep(.15,.6,w))); }
      } else if(L==0.){ c*=tx*mix(ma,1.,.35)*vec3(.88,.94,1.); if(k==1.||k==21.){ c*=1.-.07*rod; c*=1.-.12*smoothstep(.35,0.,e); }
        float mu=(k==21.?.95:k==27.?0.:.62)*smoothstep(.40,.66,mk.g+.22*smoothstep(1.1,0.,e)); c=mix(c,vec3(.105,.125,.055),mu*(1.-smoothstep(.50,.86,tx.g))*.9); if(k==21.) c=mix(c,c*vec3(.86,.92,.72),mu*.6);
      } else if(k==2.){ c*=.82+.3*vn(vP*1.3)+.12*vn(vP*7.)*fm; c=mix(c,vec3(.33,.36,.17),(1.-smoothstep(.15,.5,ax))*.55*mk.g); c*=1.-.15*rod;
      } else if(k==3.){ c*=tx*(.90+.18*mk.g); c=mix(c,c*vec3(.74,.68,.58),.5*smoothstep(.52,.80,mk.g));
      } else if(k==4.||k==6.){ vec2 g=vP*2.5, f=abs(fract(g)-.5); c*=(.90+.12*h21(floor(g))*fm)*ma; c*=1.-.3*fd*smoothstep(.465,.49,max(f.x,f.y));
      } else if(L==3.){ if(ax<.62&&k==7.){ vec2 q=vec2(vA.x/1.24+.5,vA.y/.9), f=abs(fract(q)-.5); c=vec3(.25,.265,.285)*(.85+.3*h21(floor(q)))*(1.-.35*fd*smoothstep(.465,.49,max(f.x,f.y)))*ma; } else { c*=tx*ma; c=mix(c,vec3(.12,.135,.06),.55*smoothstep(.50,.72,mk.g)*(1.-smoothstep(.55,.95,tx.g))); }
      } else if(k==8.||k==9.||k==14.){ vec2 q=vA.xy-vA.zw*.5; vec2 hs=vA.zw*.5-vec2(1.2); float l=0., lw=.055;
        if(k<8.5){ c*=.84+.18*step(.5,fract(vA.x/11.))+.16*(vn(vP*.35)-.5)+.12*(vn(vP*6.)-.5)*fm; lw=.07; } else if(k<9.5){ c*=.94+.08*step(.5,fract(vA.x/9.))+.08*(vn(vP*9.)-.5)*fm; } else c*=.92+.12*mk.g;
        if(sp<.5){ float s=clamp(vA.w/66.,.42,1.); l=max(rct(q,hs,lw,w),ln(q.x,lw,w)*step(abs(q.y),hs.y)); float r=length(q); l=max(l,ln(r-9.15*s,lw,w)); l=max(l,1.-smoothstep(.12,.12+w,r)); vec2 e=vec2(hs.x-abs(q.x),abs(q.y)); if(e.x>0.){ l=max(l,max(ln(e.x-16.5*s,lw,w)*step(e.y,20.15*s),ln(e.y-20.15*s,lw,w)*step(e.x,16.5*s))); l=max(l,max(ln(e.x-5.5*s,lw,w)*step(e.y,9.16*s),ln(e.y-9.16*s,lw,w)*step(e.x,5.5*s))); l=max(l,ln(length(e-vec2(11.*s,0.))-9.15*s,lw,w)*step(16.5*s,e.x)); } }
        else if(sp<1.5){ l=max(rct(q,vec2(11.885,5.485),.04,w),max(ln(abs(q.y)-4.115,.04,w)*step(abs(q.x),11.885),max(ln(abs(q.x)-6.4,.04,w)*step(abs(q.y),4.115),ln(q.y,.04,w)*step(abs(q.x),6.4)))); c=mix(c*vec3(.55,.75,.62),c,step(abs(q.x),11.9)*step(abs(q.y),5.5)); }
        else if(sp<2.5){ l=max(ln(abs(q.x)-6.95,.035,w),ln(q.y,.035,w)*step(abs(q.x),6.95)); } else { l=max(rct(q,hs,lw,w),ln(q.x,lw,w)*step(abs(q.y),hs.y)); l=max(l,ln(length(q)-1.8,lw,w)); vec2 e=vec2(hs.x-abs(q.x),q.y); l=max(l,ln(length(e)-6.25,lw,w)*step(0.,e.x)); l=max(l,ln(abs(e.y)-2.45,lw,w)*step(0.,e.x)*step(e.x,5.8)+ln(e.x-5.8,lw,w)*step(abs(e.y),2.45)); }
        c=mix(c,vec3(.88),clamp(l,0.,1.)*.92*(1.-smoothstep(.3,1.2,w)));
      } else if(k==10.){ c*=tx*ma; float y=mod(vA.y,16.4), bay=step(y,5.)+step(11.4,y); float l=ln((fract(vA.x/2.5)-.5)*2.5,.05,w)*bay; c=mix(c,vec3(.80),l*.85*(1.-smoothstep(.15,.6,w)));
      } else if(k==12.){ c*=mix(1.,.80+.36*h21(floor(vP*42.)),fd); c*=.92+.14*h21(vec2(floor(vA.y),3.)); c*=1.-.5*fd*ln(fract(vA.y)-.5,.012,w);
      } else if(k==13.){ vec2 q=(fract(vA.xy/3.6)-.5)*3.6, a=abs(q); float r=max(a.x,a.y), st=atan(q.y,q.x)/6.2832; float d=smoothstep(.5-w*2.,.5+w*2.,abs(fract((r+st*.42)/.42*.5)-.5)*2.); d*=step(.16,r)*step(r,1.58); d=max(d,1.-smoothstep(.07,.07+w,1.8-r)); c=mix(c,vec3(.135,.14,.15),d*.92)*tx*ma;
      } else if(k==15.){ vec2 g=vP*1.6, f=abs(fract(g)-.5); c*=(.92+.10*h21(floor(g))*fm)*ma; c*=1.-.3*fd*smoothstep(.475,.49,max(f.x,f.y)); vec2 s=abs(fract(vA.xy/7.2)-.5); c=mix(c,c*.62,smoothstep(.455,.46,max(s.x,s.y)));
      } else if(k==17.){ c*=.66+.36*vn(vP*1.4)+.34*vn(vP*7.)*fm+.2*(1.-fm)*.5; c*=1.+fd*(.55*vn(vP*vec2(38.,11.))+.55*vn(vP*vec2(13.,41.))-.55)*.8; c=mix(c,vec3(.36,.33,.15),.35*smoothstep(.55,.8,vn(vP*.22+3.)));
      } else if(k==20.){ vec2 g=vA.xy*2.5, f=abs(fract(g)-.5); c*=mix(1.,.86+.24*h21(floor(g)),fm)*ma; c*=1.-.34*fd*smoothstep(.45,.49,max(f.x,f.y));
      } else { c*=tx*ma; if(k==22.) c=mix(c,vec3(.17,.17,.10),.34*smoothstep(.52,.78,mk.g)*(1.-smoothstep(.55,.9,tx.g))); if(k==25.) c*=1.-.10*smoothstep(.55,.8,mk.g); }
      float alt=0., fr=1.-smoothstep(.02,.09,w);
#ifndef P_NOR
 if(uFx.x>0.){ float lum=dot(tx,vec3(.333)); alt=L==0.||L==1.||L==2.||L==3.?.020*lum:L==4.||L==5.?.010*lum:k==0.||k==5.||k==10.?.006*lum+.008*vn(vP*1.1)-(k==5.?.006*(1.-mk.r):0.):k==2.?.03*vn(vP*3.)+.012*vn(vP*13.):k==12.?.004*h21(floor(vP*42.)):k==17.?.0:.003*vn(vP*21.); if(k==17.) alt=.05*vn(vP*3.)+.02*vn(vP*19.); }
#endif
      #ifdef P_VAR
      { float big=vn(vP*.071+2.), med=vn(vP*.33+7.); c*=mix(vec3(1.07,1.01,.92),vec3(.92,.96,1.02),big)*(.86+.26*med);
        if(L<4.||L==8.){ vec2 q=mat2(.94,.34,-.34,.94)*vP/vec2(2.7,1.9); q+=.25*(vec2(vn(vP*1.3),vn(vP*1.3+9.))-.5); float id=h21(floor(q)+4.); vec2 f=abs(fract(q)-.5); float dn=(1.-smoothstep(.40,.46,max(f.x,f.y))); c*=1.+dn*(step(.93,id)*.20-step(id,.07)*.20); }
        if(k==0.||k==5.||k==1.||k==10.) c*=1.-.42*smoothstep(.74,.86,vn(vP*.85+3.))*(.35+.65*rod); c=mix(c,vec3(.40,.345,.255),.42*smoothstep(1.1,0.,e)*smoothstep(.30,.75,med)*step(k,3.5)); }
      #endif
      #ifdef P_RUG
      { float lu=dot(tx,vec3(.333)); pvR=k==0.||k==5.||k==10.?.74:k==1.||k==27.||k==23.?mix(.60,.36,rod):k==3.||k==13.?.40:k==2.?.95:k==17.||k==8.?.88:k==12.?.55:k==15.||k==20.||k==6.?.52:k==4.?.45:k==19.||k==26.?.7:.72; pvR+=.30*(1.-smoothstep(.45,.8,lu))+.22*(mk.g-.5); pvK=mix(.35,1.,smoothstep(.45,.8,lu)); }
      #endif
      #ifdef P_NOR
      { float nl=11.,nf=.6,gN=0.; pvU=vP/2.4; if(L<7.){ nl=L; pvU=uv/4.8; nf=1.; gN=1.; } else if(k==0.||k==5.||k==10.){ nl=8.; pvU=uv/4.8; nf=1.; } else if(k==17.||k==2.){ nl=14.; pvU=vP/1.3; nf=k==2.?.6:1.; }
        vec4 nt=gN>0.?textureGrad(uNM,vec3(pvU,nl),ux,uy):texture(uNM,vec3(pvU,nl)); pvM=(nt.xy*2.-1.)*nf*(1.+.45*gN); c*=mix(1.,nt.z,(.35+.4*gN)*min(nf,1.)); }
      #endif
      // fotografias (CC0): só alcatrão, pedra dos passeios e das ruas, e terra. A cor média é neutra: dão grão e desgaste, não mudam a cor
      if(uVc>.5&&(k==0.||k==5.||k==10.||k==2.||L==2.||L==3.||k==12.)){ float fl=1.,fs=.7; if(k==0.||k==5.||k==10.){ fl=0.; fU=vP/2.6; fs=1.; } else if(k==2.){ fl=2.; fU=vP/2.1; fs=.9; } else if(k==12.) { fU=vP/1.3; fs=.5; } else fU=uv/1.15;
        vec3 A=texture(uFA,vec3(fU,fl)).rgb*2., B=texture(uFA,vec3(mat2(.8,.6,-.6,.8)*fU*.31+.4,fl)).rgb*2.; A=vec3(dot(mix(A,A*B,.45),vec3(.333))); if(fl<.5) A=max(mix(vec3(1.),A,.75),vec3(.80)); c*=mix(vec3(1.),A,fs)*(fl<.5?1.:1.05); vec3 Nr=texture(uFN,vec3(fU,fl)).rgb; fM=vec2(Nr.x*2.-1.,1.-Nr.y*2.)*fs*(fl<.5?.7:1.5);
      #ifdef P_RUG
        pvR=clamp(pvR*mix(1.,Nr.z*1.3,.6),.1,1.);
      #endif
      }
      diffuseColor.rgb*=c;`);
    s.fragmentShader = swap(s.fragmentShader, 'normal_fragment_maps', '#include <normal_fragment_maps>\n#ifndef P_NOR\nif(uFx.x>0.) normal=relevo(normal,-vViewPosition,alt,fr*uFx.x);\n#endif\n'+NORMAL_F+'\nif(uVc>.5) normal=fotoN(normal,-vViewPosition,fU,fM);'); s.fragmentShader = swap(s.fragmentShader, 'lights_fragment_end', '#include <lights_fragment_end>\n'+ESP_F);
  };
  return m;
};

// buraco no relevo por baixo da casa do quartel (quartel_casa.js), onde o chão de dentro fica mais fundo do que o terreno: origem e direção da frente do edifício 225, e o retângulo ao longo dela e para dentro
const COVA = 'vec2 cv=vP-vec2(-229.3,259.6); float cu=dot(cv,vec2(.86083,.50890)), cd=dot(cv,vec2(-.50890,.86083)); if(cu>15.5&&cu<19.06&&cd>-4.6&&cd<.0) discard;\n';
export const groundMaterial = tex => {
  const m = new THREE.MeshLambertMaterial({ map: tex });
  m.onBeforeCompile = s => { s.uniforms.uFA = U.fA; s.uniforms.uVc = U.vCh;
    s.vertexShader = swap(swap(s.vertexShader, 'common', '#include <common>\nvarying vec2 vP;'), 'begin_vertex', '#include <begin_vertex>\nvP=position.xz;');
    s.fragmentShader = swap(swap(s.fragmentShader, 'common', '#include <common>\nvarying vec2 vP; uniform highp sampler2DArray uFA; uniform float uVc;' + NOISE), 'map_fragment', COVA + `#include <map_fragment>
      if(uVc>.5){ float A=dot(texture(uFA,vec3(vP/2.4,2.)).rgb,vec3(.6667)); diffuseColor.rgb*=mix(1.,A,.85); }
      float gw=length(fwidth(vP)), fd=1.-smoothstep(.1,.6,gw), f2=1.-smoothstep(.02,.12,gw); diffuseColor.rgb*=mix(1.,.74+.30*vn(vP*1.1)+.22*vn(vP*5.),fd); diffuseColor.rgb*=1.+f2*(.5*vn(vP*vec2(34.,9.))+.5*vn(vP*vec2(11.,37.))-.5)*.5; diffuseColor.rgb*=.9+.2*vn(vP*.06);
      #ifdef P_VAR
      diffuseColor.rgb*=mix(vec3(1.10,1.0,.84),vec3(.86,.97,.92),vn(vP*.045+5.))*(.86+.28*vn(vP*.35+1.)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.29,.19)*1.05,.45*smoothstep(.62,.80,vn(vP*.16+31.)));
      #endif
`);
  };
  return m;
};

// ---------- recortes da folha de texturas: o alfa 0,8 é vidro; o alfa da cor diz quanto acende à noite
// casca: sulcos ao alto nas árvores de tronco escuro, placas lisas nos plátanos (tronco claro). Devolve a cor e, no alfa, o relevo em metros
const CASCA = `
float vp(vec2 p,float n){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=mod(i.x,n),b=mod(i.x+1.,n);return mix(mix(h21(vec2(a,i.y)),h21(vec2(b,i.y)),f.x),mix(h21(vec2(a,i.y+1.)),h21(vec2(b,i.y+1.)),f.x),f.y);}
// q.x dá a volta ao tronco (q.z quadrados), q.y segue ao longo dele em metros
vec4 casca(vec3 q,vec3 c){ q.z=floor(q.z+.5); float px=length(fwidth(q.xy*vec2(.066,1.))), f=1.-smoothstep(.02,.12,px), f2=1.-smoothstep(.006,.03,px), cl=smoothstep(.36,.46,dot(c,vec3(.333))), n3=max(2.,floor(q.z/3.));
 float s1=vp(vec2(q.x,q.y*2.4),q.z), s2=vp(vec2(q.x*3.,q.y*11.),q.z*3.), m=vp(vec2(q.x*n3/q.z,q.y*3.),n3)*.5+s1*.32+s2*.18, g=vn(vec2(q.y*1.7,q.z));
 float su=smoothstep(.30,.95,1.-abs(s1*2.-1.)); vec3 e=c*1.12*mix(1.10,.62,su*f)*(1.+.34*(s2-.5)*f2)*(.90+.20*g); e=mix(e,c*vec3(1.05,1.12,.96),.25*smoothstep(.62,.8,m)); float h1=-.014*su+.004*s2;
 float pl=smoothstep(.52,.56,m)+.6*smoothstep(.60,.63,m); vec3 t=c*mix(vec3(1.04,1.03,1.),vec3(.76,.75,.66),clamp(pl,0.,1.))*(.94+.12*s2*f2)*(.93+.14*g); float h2=-.003*pl;
 return vec4(mix(e,t,cl),mix(h1*f,h2*f,cl)); }
vec3 cascaN(vec3 n,vec3 p,float h){ vec3 sx=dFdx(p),sy=dFdy(p),a=cross(sy,n),b=cross(n,sx); float d=dot(sx,a); vec3 k=sign(d)*(dFdx(h)*a+dFdy(h)*b)/max(abs(d),1e-9); k*=min(1.,1.2/max(length(k),1e-4)); return normalize(n-k); }
`;
export const cutMaterial = (tex, o = {}) => {
  const m = new THREE.MeshLambertMaterial({ map: tex, vertexColors: true, alphaTest: o.at ?? .42, alphaToCoverage: true, side: o.side ?? THREE.DoubleSide, polygonOffset: !!o.off, polygonOffsetFactor: o.off || 0, polygonOffsetUnits: o.off || 0 });
  m.onBeforeCompile = s => {
    s.uniforms.uNight = U.night; s.uniforms.uVj = U.vNo; s.uniforms.uTime = U.time; poeEspelho(s);
    if (o.wind) s.vertexShader = swap(swap(s.vertexShader, 'common', '#include <common>\nattribute vec3 aC; uniform float uTime; varying vec3 vMu,vNu;'), 'begin_vertex', `#include <begin_vertex>
      vMu=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz; vNu=aC;
      float sw=color.a<.95?1.:0.; transformed.xz+=sw*.05*vec2(sin(uTime*1.7+position.y*2.+instanceMatrix[3].x),cos(uTime*1.3+position.x*2.+instanceMatrix[3].z));`);
    if (o.wind) s.fragmentShader = swap(s.fragmentShader, 'normal_fragment_begin', '#include <normal_fragment_begin>\nif(vColor.a<.95) normal=normalize(vNormal); else if(cascF>0.) normal=cascaN(normal,-vViewPosition,cascH);');   // as folhas apanham a luz da copa, vistas de um lado ou do outro
    else s.fragmentShader = swap(s.fragmentShader, 'normal_fragment_begin', '#include <normal_fragment_begin>\nif(dot(normalize(vNormal),viewMatrix[1].xyz)>.97) normal=normalize(vNormal);');   // a erva apanha sempre a luz de cima
    s.fragmentShader = swap(swap(swap(s.fragmentShader, 'common', '#include <common>\nuniform float uNight,uVj; uniform vec4 uFx; float gl=0.,dentro=0.,vid=0.;' + (o.wind ? 'uniform vec3 uSol; varying vec3 vMu,vNu; float cascH=0.,cascF=0.;' + NOISE + CASCA : ESPELHO)), 'color_fragment', o.wind ? `diffuseColor.rgb*=vColor.rgb; if(vColor.a>.955&&vColor.a<.985){ vec4 t=casca(vNu,diffuseColor.rgb); diffuseColor.rgb=t.rgb; cascH=t.a; cascF=1.; } if(vColor.a<.95){ vec3 fn=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))); diffuseColor.a*=smoothstep(.06,.38,abs(dot(fn,normalize(vViewPosition)))); }
      if(uFx.z>0.&&vColor.a<.95){ vec3 mp=vMu; float t=vn(mp.xz*1.3+mp.y*.9), u=vn(mp.xy*3.1+mp.z*2.3); diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.80,.90,.70),vec3(1.24,1.12,.86),t)*(.86+.28*u),uFx.z); }` : `
      gl=(1.-vColor.a); gl=gl<.12?gl*uVj*9.:gl; gl*=(1.-smoothstep(.84,.94,diffuseColor.a)); dentro=1.-smoothstep(.72,.77,diffuseColor.a); vid=smoothstep(.76,.785,diffuseColor.a)*(1.-smoothstep(.82,.86,diffuseColor.a))*(1.-smoothstep(.03,.12,fwidth(diffuseColor.a))); diffuseColor.rgb*=vColor.rgb;`), 'emissivemap_fragment', o.wind ? `if(vColor.a<.95) totalEmissiveRadiance+=diffuseColor.rgb*vec3(.2,.21,.13)*(1.-uNight);
      if(uFx.z>0.&&vColor.a<.95){ vec3 sv=normalize(mat3(viewMatrix)*uSol), vv=normalize(vViewPosition); float tr=pow(clamp(dot(-vv,sv)*.5+.5,0.,1.),3.), bo=clamp(-dot(normalize(vNormal),sv)*.7+.45,0.,1.); totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.35,1.45,.42)*tr*bo*(1.-uNight)*1.1*uFx.z; totalEmissiveRadiance-=diffuseColor.rgb*vec3(.13,.12,.07)*(1.-uNight)*(1.-clamp(dot(normalize(vNormal),viewMatrix[1].xyz)*1.2,0.,1.))*uFx.z; }` : o.glow ? 'totalEmissiveRadiance+=diffuseColor.rgb*uNight*1.1*(1.-vColor.a);' : 'totalEmissiveRadiance+=mix(mix(vec3(1.,.64,.27),mix(vec3(1.,.60,.24),vec3(1.,.80,.52),fract(gl*23.)),uVj)*(1.+.55*uVj)*(.55+.6*diffuseColor.g)*uNight,diffuseColor.rgb*vec3(1.2,1.,.74)*(.14+.8*uNight),dentro)*gl;');
    if (!o.wind && !o.glow) s.fragmentShader = swap(s.fragmentShader, 'opaque_fragment', `if(uFx.y>0.&&vid>0.){ vec3 V=normalize(vViewPosition); float fr=pow(1.-clamp(abs(dot(V,normal)),0.,1.),3.); vec3 r=inverseTransformDirection(reflect(-V,normal),viewMatrix); outgoingLight=mix(outgoingLight,espelho(r,1.),vid*uFx.y*(.24+.62*fr)*(1.-gl*uNight*.8)); }
      #include <opaque_fragment>`);
  };
  if (o.fundo && PR.fachadas) { const ant = m.onBeforeCompile; m.onBeforeCompile = s => { ant(s);
    s.vertexShader = swap(swap(s.vertexShader, 'common', '#include <common>\nattribute vec4 aRe; attribute vec3 aMe,aTa; varying vec4 vRe; varying vec3 vMe,vTa,vPw,vNw;'), 'begin_vertex', '#include <begin_vertex>\nvRe=aRe; vMe=aMe; vTa=aTa; vPw=position; vNw=normal;');
    s.fragmentShader = swap(swap(swap(s.fragmentShader, 'common', '#include <common>\nvarying vec4 vRe; varying vec3 vMe,vTa,vPw,vNw; float sombraF=1.,fundoL=1.; bool ombreira=false;'), 'map_fragment', `vec2 uvF=vMapUv; vec4 sampledDiffuseColor=texture2D(map,uvF);
      if(vMe.z>0.&&sampledDiffuseColor.a>.42){ vec3 T=normalize(vTa),Nn=normalize(vNw),V=normalize(cameraPosition-vPw); vec3 vt=vec3(dot(V,T),V.y,dot(V,Nn)), st=vec3(dot(uSol,T),uSol.y,dot(uSol,Nn)); if(vt.z>.03){ vec2 p=(vMapUv-vRe.xy)/(vRe.zw-vRe.xy)*vMe.xy, pd=-vt.xy/vt.z; vec2 gx=dFdx(vMapUv),gy=dFdy(vMapUv);
        float ax=pd.x>0.?(vMe.x-p.x)/pd.x:p.x/max(-pd.x,1e-4), ay=pd.y>0.?(vMe.y-p.y)/pd.y:p.y/max(-pd.y,1e-4), D=min(vMe.z,min(ax,ay)); vec2 h=p+pd*D;
        if(D<vMe.z-1e-4){ ombreira=true; sampledDiffuseColor=vec4(1.); float lado=ax<ay?sign(pd.x):0., so=ax<ay?max(-lado*st.x,0.):pd.y<0.?max(st.y,0.):0.; vec2 q=h+st.xy/max(st.z,.02)*D; float sl=st.z>0.&&q.x>-.01&&q.x<vMe.x+.01&&q.y>-.01&&q.y<vMe.y+.01?1.:0.; fundoL=(ax<ay?.80:pd.y<0.?.98:.52)*(1.-.45*D/vMe.z); sombraF=so*sl/max(max(dot(uSol,Nn),0.),.06); sombraF=min(sombraF,2.5); }
        else { uvF=vRe.xy+h/vMe.xy*(vRe.zw-vRe.xy); sampledDiffuseColor=textureGrad(map,uvF,gx,gy); vec2 q=h+st.xy/max(st.z,.02)*D; vec2 b=min(q,vMe.xy-q); sombraF=st.z>0.?smoothstep(-.012,.012,min(b.x,b.y)):0.; vec2 e=min(h,vMe.xy-h); fundoL=mix(.55,1.,smoothstep(0.,vMe.z*1.5,e.x)*smoothstep(0.,vMe.z*1.5,e.y))*mix(.62,1.,smoothstep(0.,vMe.z*2.6,vMe.y-h.y)); } } }
      diffuseColor*=sampledDiffuseColor;`), 'lights_fragment_end', '#include <lights_fragment_end>\nreflectedLight.directDiffuse*=sombraF; reflectedLight.indirectDiffuse*=fundoL;');
    s.fragmentShader = s.fragmentShader.replace('diffuseColor.rgb*=vColor.rgb;', 'diffuseColor.rgb*=ombreira?vec3(.80,.775,.73):vColor.rgb; if(ombreira){gl=0.;vid=0.;}'); }; }
  m.customProgramCacheKey = () => 'recorte' + (o.fundo ? 'f' : '') + (o.wind ? 'v' : '') + (o.glow ? 'l' : '');   // sem isto o three.js usa o mesmo programa para todos e os letreiros não acendem
  return m;
};
