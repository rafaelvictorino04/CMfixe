import { EMISSORAS } from './emissoras.js';
import { clamp, dist } from './util.js';

const inteiro = (n, max) => Number.isInteger(n) && n >= 0 && n <= max ? n : 0;
const estacao = n => inteiro(n, EMISSORAS.length);
const volume = n => Number.isFinite(n) ? clamp(n,0,1.4) : .8;
export function equipamento(v) {
  return v.tune || v.jante || v.buzina || v.chapa || v.fechado || v.ensaio || v.acabamento || v.cor2 || v.spoiler || v.skirts || v.led || v.rebaixar || v.offsetRoda || v.livery || v.addon ?
    [v.tune||0,v.jante||0,v.buzina||0,v.chapa||0,+!!v.fechado,+!!v.ensaio,v.acabamento||0,v.cor2??0,v.spoiler||0,v.skirts||0,v.led||0,v.rebaixar||0,v.offsetRoda||0,v.livery||0,v.addon||0] : 0;
}
export function equipa(v, data) {
  const [m,j,b,p,f,t,ac,cor2,sp,sk,led,re,off,liv,addon] = Array.isArray(data) ? data : [];
  v.tune = inteiro(m,3); v.jante = inteiro(j,15); v.buzina = inteiro(b,BUZINAS.length-1);
  v.chapa = Array.isArray(p) && p.length === 4 ? p.map(x=>inteiro(x,100)) : null;
  v.acabamento=inteiro(ac,5); v.cor2=inteiro(cor2,0xffffff); v.spoiler=v.t.m?inteiro(sp,3):0;v.skirts=v.t.m?inteiro(sk,3):0;v.led=v.t.m||v.t.bike&&!v.t.pe?inteiro(led,6):0;v.rebaixar=v.t.m?inteiro(re,3):0;v.offsetRoda=v.t.m?inteiro(off,3):0;v.livery=v.t.m?inteiro(liv,2):0; v.addon=v.t.m?inteiro(addon,3):0; v.fechado = f === 1; v.ensaio = t === 1;
}
// Buzinas eletromecânicas e efeitos originais de borracha/trompete, sem ficheiros de outros jogos.
export const BUZINAS=['De origem','Dupla grave','Desportiva','Clássica','Compacta','Camioneta','Dupla aguda','Vintage','Mota','Palhaço','Melodia urbana','Melodia festiva'];
const tons=[[410,510],[330,400],[440,550],[375,495],[490],[225,290],[480,600],[285,365],[610],[320,520],[440,550],[370,620]];
const cacheBuzinas=new WeakMap();
function buzinaMusical(c,n){
  let map=cacheBuzinas.get(c);if(!map)cacheBuzinas.set(c,map=new Map());if(map.has(n))return map.get(n);
  // Notas e ritmos próprios. Cada compressão da pera tem ataque, deslize de tom e silêncio.
  const notas=n===9?[[305,.19,.04],[530,.23,.09],[330,.22,.07],[0,.14,0]]:
    n===10?[[392,.19,.035],[523.25,.12,.028],[659.25,.19,.045],[440,.15,.035],[587.33,.25,.14]]:
    [[349.23,.16,.03],[466.16,.16,.03],[523.25,.28,.05],[415.30,.12,.025],[392,.24,.15]];
  const dur=notas.reduce((s,[f,d,g])=>s+d+g,0),N=Math.ceil(c.sampleRate*dur),b=c.createBuffer(1,N,c.sampleRate),a=b.getChannelData(0);let at=0,seed=1541;
  for(const [hz,d,gap] of notas){
    let phase=0,M=Math.floor(d*c.sampleRate);
    for(let i=0;i<M&&at+i<N&&hz;i++){
      const t=i/c.sampleRate,u=t/d,atk=Math.min(1,t/(n===9?.018:.025)),rel=Math.min(1,(d-t)/.045),amp=atk*rel*(n===9?.75+.25*Math.sin(u*Math.PI):.88+.12*Math.sin(u*Math.PI));
      const bend=n===9?(.84+.19*Math.sin(u*Math.PI)):(.965+.035*Math.min(1,t/.045)+.004*Math.sin(t*35));
      phase+=hz*bend*2*Math.PI/c.sampleRate;
      let s=0;for(let h=1;h<=8;h++){const w=n===9?(h===2?.95:h===3?.28:h===4?.38:1/h**1.3):(h===2?.65:h===3?.42:h===4?.3:1/h**1.4);s+=Math.sin(phase*h+.15*h*h)*w;}
      seed=(seed*1664525+1013904223)>>>0;const noise=(seed/4294967296-.5)*.045;
      a[at+i]=Math.tanh((s*.48+noise)*1.3)*amp*.8;
    }
    at+=Math.floor((d+gap)*c.sampleRate);
  }
  map.set(n,b);return b;
}
function vozEspecial(s,n,gain){
  const c=s.c,a=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();a.buffer=buzinaMusical(c,n);a.loop=true;
  f.type='lowpass';f.frequency.value=n===9?2400:2900;f.Q.value=.5;a.connect(f);f.connect(g);g.connect(s.out);g.gain.value=0;a.start();
  const volume=x=>g.gain.setTargetAtTime(.32*clamp(x,0,1),c.currentTime,.018);volume(gain);
  return {volume,stop(){const t=c.currentTime;g.gain.setTargetAtTime(0,t,.016);a.stop(t+.075);a.onended=()=>{a.disconnect();f.disconnect();g.disconnect();};}};
}
function vozBuzina(s,n,gain=1) {
  if(!s.c) return null;
  if(n>=9&&n<=11)return vozEspecial(s,n,gain);
  const c=s.c,t=c.currentTime, g=c.createGain(),f=c.createBiquadFilter();
  g.gain.value=0;f.type='lowpass';f.frequency.value=2100;f.Q.value=.55;
  f.connect(g);g.connect(s.out);
  const L=tons[inteiro(n,tons.length-1)], osc=L.map(hz=>{
    const o=c.createOscillator(),a=c.createGain();
    o.type='sawtooth';o.frequency.value=hz;a.gain.value=1/L.length;
    o.connect(a);a.connect(f);o.start(t);return o;
  });
  const volume=x=>g.gain.setTargetAtTime(.14*clamp(x,0,1),c.currentTime,.025);
  volume(gain);
  return {volume,stop(){const t=c.currentTime;g.gain.setTargetAtTime(0,t,.025);for(const o of osc)o.stop(t+.14);osc[0].onended=()=>{f.disconnect();g.disconnect();};}};
}
export function buzina(s,n,gain=1) { const voz=vozBuzina(s,n,gain); if(voz)setTimeout(()=>voz.stop(),n>=9?1250:440); }
export function buzinasAtivas(G) {
  const local=G.prova?.v||G.veh, ativo=!!local&&local.hp>0&&G.state==='play'&&!G.busy&&!G.tel?.aberto&&!G.roda?.aberta&&G.keys.has('KeyH');
  if(G.buzinaLocal&&G.buzinaLocal!==local)G.buzinaLocal.hornHeld=false;
  G.buzinaLocal=local;
  if(local){if(ativo&&!local.hornHeld)local.toque=((local.toque||0)+1)&65535;local.hornHeld=ativo;}
  const fontes=G.buzinasSom||=new Map(), quer=new Map();
  if(ativo)quer.set(local,1);
  if(G.state==='play')for(const v of G.online.cars){
    if(!v.driver||!v.hornHeld||performance.now()-(v.hornPacket||0)>900)continue;
    const d=dist(G.focus(),v);if(d<55)quer.set(v,(1-d/55)**2);
  }
  for(const [v,z] of fontes)if(!quer.has(v)){z.stop();fontes.delete(v);}
  for(const [v,g] of quer){let z=fontes.get(v);if(!z){z=vozBuzina(G.snd,v.buzina|| (v.t.bike?8:0),g);if(z)fontes.set(v,z);}else z.volume(g);}
}
const ponto = p => p && Number.isFinite(p.x) && Number.isFinite(p.z) && Math.abs(p.x)<10000 && Math.abs(p.z)<10000 ? {x:p.x,z:p.z} : null;
export function cabine(G) {
  const v=G.veh;
  return v ? [estacao(G.snd.st), volume(v.volume), ponto(G.way), v.toque||0,inteiro(G.stars,5),v.t.bike?Math.round(v.roll*100):0,Math.round((v.angulo||0)*1000),+!!v.hornHeld,Math.round((v.wheelie||0)*100)] : null;
}
export function ouveCabine(G,v,data) {
  if (!Array.isArray(data)) return;
  const [s,g,p,h,estrelas,roll,ang,held,wheelie]=data;v.wheelie=Number.isFinite(wheelie)?clamp(wheelie/100,0,1):0; v.hornHeld=held===1;v.hornPacket=performance.now(); v.angulo=Number.isFinite(ang)?clamp(ang/1000,-.64,.64):0; v.curva=Number.isFinite(roll)?clamp(roll/100,-.9,.9):0; v.procurado=inteiro(estrelas,5);
  v.estacao=estacao(s); v.volume=volume(g); v.rota=ponto(p);
  if (held===undefined && v.toque!==undefined && v.toque!==h && Number.isInteger(h)) {
    const d=dist(G.focus(),v);
    if (d<55) buzina(G.snd,v.buzina||(v.t.bike?8:0),1-d/55);
  }
  v.toque=inteiro(h,65535);
}
// Só o ocupante de um lugar confirmado pode mudar os comandos do condutor.
export function pedido(G,o,id,k,x) {
  const v=G.veh;
  if (!v || v.nid!==id || o.banco?.v!==v) return;
  if (k==='gps') { G.way=ponto(x); G.reroute(); }
  if (k==='fm') G.snd.st=estacao(x);
  if (k==='vol') v.volume=volume(x);
}
function envia(G,v,k,x) {
  if (v.rem && v.driver) G.online.manda(v.rem.o.idR,'cab',v.rem.vn,k,x);
}
export function mudaVolume(G,v,delta) {
  v.volume=clamp(Math.round((volume(v.volume)+delta)*10)/10,0,1.4);
  envia(G,v,'vol',v.volume);
  G.hud.toast('Rádio · '+Math.round(v.volume*100)+'%');
}
export function partilha(G) {
  const v=G.lugar?.v, prev=G.cabAnterior;
  if (prev && prev.v!==v) {
    G.way=prev.way; G.snd.st=prev.st; G.cabAnterior=null; G.reroute();
  }
  if (!v?.rem || v.estacao===undefined) return;
  // Uma única vez ao entrar ou quando muda o condutor. Não reiniciar a fuga em cada pacote.
  if (G.lugar.condutor!==v.rem.o.idR && v.driver) {
    G.lugar.condutor=v.rem.o.idR;
    if (v.procurado>G.stars) G.setStars(v.procurado);
  }
  const q=G.cabAnterior ||= {v,way:G.way,st:G.snd.st,ultimo:G.way,fm:G.snd.st};
  if (G.way!==q.ultimo) envia(G,v,'gps',ponto(G.way));
  if (G.snd.st!==q.fm) envia(G,v,'fm',estacao(G.snd.st));
  if ((v.rota?.x!==G.way?.x)||(v.rota?.z!==G.way?.z)) { G.way=v.rota; G.reroute(); }
  q.ultimo=G.way; q.fm=G.snd.st=v.estacao;
}
export function radio(G) {
  const s=G.snd, v=G.dentro;
  if (G.tel?.emChamadaAtiva()) return s.radio(false);
  if (v) return s.radio(v.hp>0,undefined,volume(v.volume));
  if (G.tel?.radioPe) return s.radio(true);
  let perto, ganho=0;
  for (const c of G.online.cars) {
    if (!c.driver || !EMISSORAS[c.estacao] || c.hp<=0) continue;
    const d=dist(c,G.P), g=.38*volume(c.volume)*Math.max(0,1-d/24)**2;
    if (g>ganho) { ganho=g; perto=c; }
  }
  s.radio(ganho>.008,undefined,ganho,perto?.estacao);
}
