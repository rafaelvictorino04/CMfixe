// Convenção do jogo: +z local é a frente, +x é o lado do condutor.
const limite = (x, a, b) => Math.min(b, Math.max(a, x));
const drift = new Set(['z350','nismo','rx7','supra','m4','mustang','falcao','skyline']);
const pista = new Set(['gtr','impreza','evo','porsche','m4gts']);
const velozes=new Set(['aguia','urus','mclaren','f40','ferrari','lambo','bugatti','f458','huracan','sf90','veyron']);
export function perfil(v) {
  if (v.t.bike) return 'Duas rodas';
  if (drift.has(v.type)) return 'Drift';
  if (pista.has(v.type)) return 'Aderência';
  if (velozes.has(v.type)) return 'Velocidade';
  return v.t.mass >= 1.8 ? 'Pesado' : 'Estrada';
}
export function dinamica(v) {
  const tipo = perfil(v), dano = limite((.85 - v.hp / v.t.hp) / .85, 0, 1);
  const solta = tipo === 'Drift', firme = tipo === 'Aderência', rapido = tipo === 'Velocidade';
  const fuga = solta && v.thr > .45 && v.speed > 6 ? Math.abs(v.st) : 0;
  return {
    motor: (1 + (v.tune || 0) * .12) * (1 - .55 * dano),
    ponta: (1 + (v.tune || 0) * .055) * (1 - .38 * dano),
    direcao: (solta ? 1.22 : rapido ? 1.07 : firme ? 1.19 : 1.08) * (1 - .23 * dano),
    grip: (firme ? 1.60 : rapido ? 1.22 : solta ? .98 - .25 * fuga : 1.09) * (1 - .37 * dano),
    tipo, travagem: (firme ? 1.09 : 1) * (1 - .28 * dano)
  };
}
export function acelerador(v, y, travar) {
  if (travar || y < 0 || v.crash > 2 || v.hp <= 0 || v.cp || v.fu || v.v < 1) v.cruise = 0;
  if (!v.cruise || y > 0) return y;
  const d = dinamica(v), alvo = v.cruise;
  const reserva = v.t.acc * d.motor * Math.max(.05, 1 - alvo / (v.t.max * d.ponta));
  return limite(.12 * alvo / reserva + (alvo - v.v) * .45, 0, 1);
}
export function amolga(v, x, z, imp) {
  if (v.ensaio || imp < 2.5 || v.t.bike) return;
  v.cruise = 0;
  const s = Math.sin(v.h), c = Math.cos(v.h), lat = x*c-z*s, lon = x*s+z*c;
  // Quatro zonas independentes. Os choques de raspão afetam o flanco.
  const i = Math.abs(lon) > Math.abs(lat) ? (lon > 0 ? 0 : 1) : (lat > 0 ? 2 : 3);
  const p = v.chapa ||= [0,0,0,0];
  p[i] = Math.min(100, p[i] + Math.round((imp - 1.8) * 4.6));
}
export const comprimento = t => t.m ? t.m.L / 2 : t.half * .8 + t.r;
// A deformação da malha atinge até ~0,52 m no comprimento e 0,28 m na largura.
export function caixaCarro(v) {
  const t=v.t,L=comprimento(t),W=t.m?t.m.W/2:t.r, h=t.m?.H|| (t.bike?1.15:t.trator?2.45:1.55);
  const c=v.chapa||[],d=i=>Math.max(0,Math.min(1,(c[i]||0)/100));
  const frente=L-(t.m?Math.min(L*.31,.50*d(0)):0),tras=L-(t.m?Math.min(L*.31,.50*d(1)):0);
  const dir=W-(t.m?Math.min(W*.35,.27*d(2)):0),esq=W-(t.m?Math.min(W*.35,.27*d(3)):0);
  return {frente,tras,dir,esq,L:(frente+tras)/2,W:(dir+esq)/2,cx:(dir-esq)/2,cz:(frente-tras)/2,H:h};
}
export function localCarro(v,x,z){
  const s=Math.sin(v.h),c=Math.cos(v.h),dx=x-v.x,dz=z-v.z;
  return {x:dx*c-dz*s,z:dx*s+dz*c};
}
export function arrastoLateral(v,s,dt,d){
  if(!d)return 7.5;
  const drift=d.tipo==='Drift',firme=d.tipo==='Aderência';
  const k=limite((Math.abs(s)-5)/14,0,1), velo=k*k*(3-2*k);
  const pede=drift&&velo>.05&&(v.hand||Math.abs(v.st)>.30&&v.thr>.52);
  const alvo=pede?velo*(v.hand?1:.64):0;
  v.deriva=(v.deriva||0)+(alvo-(v.deriva||0))*(1-Math.exp(-dt*(pede?4:2.5+5*(1-velo))));
  if(drift)return (9.5*(1-velo)+(v.hand?2.1:5.0-2.6*v.deriva)*velo)*(v.rough?.76:1)*Math.max(.7,d.grip/.98);
  return (v.hand?(firme?4.7:2.4):v.rough?4:7.5)*d.grip;
}
// SAT nos quatro eixos locais. Resolvemos só o eixo de menor penetração.
export function contacto(a, b) {
  const A=caixaCarro(a),B=caixaCarro(b);
  const dx0=b.x-a.x,dz0=b.z-a.z;
  if (Math.abs(dx0)>6 || Math.abs(dz0)>6 || a.y>=b.y+B.H || b.y>=a.y+A.H) return null;
  const sa=Math.sin(a.h), ca=Math.cos(a.h), sb=Math.sin(b.h), cb=Math.cos(b.h);
  const dx=dx0+B.cx*cb+B.cz*sb-A.cx*ca-A.cz*sa,dz=dz0-B.cx*sb+B.cz*cb+A.cx*sa-A.cz*ca;
  const la=A.L,lb=B.L,wa=A.W,wb=B.W;
  const cos=Math.abs(sa*sb+ca*cb), sin=Math.abs(sa*cb-ca*sb);
  let o=Infinity, nx, nz;
  function eixo(x,z,r) {
    const d=dx*x+dz*z, gap=r-Math.abs(d);
    if (gap<=0) return false;
    if (gap<o) { o=gap; nx=d<0?-x:x; nz=d<0?-z:z; }
    return true;
  }
  if (!eixo(sa,ca,la+lb*cos+wb*sin) || !eixo(ca,-sa,wa+wb*cos+lb*sin) ||
      !eixo(sb,cb,lb+la*cos+wa*sin) || !eixo(cb,-sb,wb+wa*cos+la*sin)) return null;
  return {nx,nz,o,i:limite((dx*sa+dz*ca)/la,-1,1),j:limite(-(dx*sb+dz*cb)/lb,-1,1)};
}

// A curvatura é limitada pela aderência lateral. O ângulo das rodas
// deriva desse mesmo raio, com Ackermann nas duas rodas da frente.
export function direcaoCarro(v,speed,dt,d) {
  const s=Math.abs(speed), eixo=2*v.t.half;
  const comando=v.st*(.86+.14*Math.abs(v.st));
  const tipo=perfil(v), drift=tipo==='Drift', rapidez=tipo==='Velocidade'?.027:drift?.012:tipo==='Aderência'?.014:.017;
  const ang=comando*.59*d.direcao/(1+rapidez*s);
  const aderencia=(tipo==='Aderência'?34:tipo==='Velocidade'?28:drift?27:tipo==='Pesado'?21:26)
    *(v.rough?.65:1)*(1-.22*Math.max(0,1-v.hp/v.t.hp));
  const pedido=speed/eixo*Math.tan(ang), lim=aderencia/Math.max(3,s*.85);
  const normal=lim*Math.tanh(pedido/lim);
  const k=limite((s-5)/14,0,1), velo=k*k*(3-2*k), solta=v.hand&&s>5;
  const deslize=solta?(drift?1+.60*velo:tipo==='Aderência'?1.05:1.28):drift?(1+.20*velo*(v.deriva||0)+.08*velo*Math.max(0,v.thr)):1;
  const contra=drift&&s>5&&v.deriva>.12?limite((v.lat||0)/Math.max(5,s),-.7,.7)*.16*velo:0;
  const alvo=normal*deslize+contra;
  const yaw=(v.yaw||0)+(alvo-(v.yaw||0))*(1-Math.exp(-(solta?12:23)*dt));
  v.angulo=s<1?ang:limite(Math.atan(eixo*yaw/speed),-.64,.64);
  return yaw;
}
export function rodaDianteira(v,lado) {
  const a=v.angulo??(v.st*.55/(1+.05*v.speed));
  const tan=Math.tan(a);
  return -Math.atan(tan/(1+lado*v.t.w*tan/(4*v.t.half)));
}
export function curvaMota(v,speed,dt) {
  const s=Math.abs(speed), leve=v.t.mass<.56, pista=v.type==='r1'||v.type==='panigale';
  const peso=v.type==='gs1250', comando=v.st*(.9+.1*Math.abs(v.st));
  const ang=comando*(leve?.6:peso?.48:.54)/(1+.018*s);
  const maxLat=(pista?34:peso?27:leve?30:32)*(v.rough?.69:1);
  const lim=Math.min(2.35,maxLat/Math.max(2,s));
  const levantar=v.cavalinho&&speed>3&&v.thr>.15&&!v.hand&&!v.air&&v.hp>0;
  v.wheelie=(v.wheelie||0)+((levantar?1:0)-(v.wheelie||0))*(1-Math.exp(-dt*(levantar?3.5:5)));
  const alvo=lim*Math.tanh(speed*Math.tan(ang)/(2*v.t.half*lim))*(v.hand?1.13:1)*(1-.80*v.wheelie);
  const yaw=(v.yaw||0)+(alvo-(v.yaw||0))*(1-Math.exp(-(peso?5:leve?7:6)*dt));
  // A inclinação segue a aceleração lateral, mesmo ao travar ou inverter a curva.
  v.inclinacao=(v.inclinacao||0)+(limite(Math.atan(yaw*speed/21),-.70,.70)*(1-.7*v.wheelie)-(v.inclinacao||0))*(1-Math.exp(-4.2*dt));
  return yaw;
}
// m/s; uma saída a passo ou a trote não se deve transformar numa queda.
export const velocidadeSaida = v => v.t.bike ? 4.5 : 6.5;
export const limiarQueda = v => v.t.pe ? 6.5 : v.fu ? 8 : 9.5;
export function pedeSaida(G) {
  const v=G.dentro;
  if (!v?.t.bike || v.t.pe || v.speed<5 || v.hp<=0 || v.burn || G.prova) return false;
  G.saidaMota={v,t:0};
  G.hud.toast('Mantém F premido para saltar da mota.');
  return true;
}
export function verificaSaida(G,dt) {
  const q=G.saidaMota;
  if (!q) return;
  if (G.dentro!==q.v || G.busy || !G.keys.has('KeyF')) { G.saidaMota=null; return; }
  q.t+=dt;
  if (q.t>=.42 || q.v.hp<=0) { G.saidaMota=null; G.leave(); }
}
