export { oficina } from './oficina.js';
import { velocidadeSaida } from './conducao.js';
import { mudaVolume } from './habitaculo.js';
import { lugares } from './vehicles.js';
import { dist } from './util.js';

const comandos = [
  ['W / S','Acelerar · travar','M6 9l6-6 6 6M12 3v18m-6-6 6 6 6-6'],
  ['A / D','Virar','M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M3 10h18M12 11v11'],
  ['Espaço','Travão de mão','M5 5Q0 12 5 19M19 5q5 7 0 14M9 17V7h4a3 3 0 0 1 0 6H9'],
  ['3','Cruise control','M2 18a10 10 0 1 1 20 0M12 15l5-7M5 14h2m10 0h2'],
  ['F','Sair / saltar','M11 3H4v18h7M9 12h13m-5-5 5 5-5 5'],
  ['G','Mudar de lugar','M4 3l2 14h13M6 21h13M12 8h9m-4-4 4 4-4 4'],
  ['L','Trancar / abrir','M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3'],
  ['H','Buzina','M3 10h5l7-5v14l-7-5H3zM18 8q5 4 0 8'],
  ['R','Segurar · estação','M3 8h18v13H3zM3 8l15-6M6 12h11M7 16h3m5 0h2'],
  ['+ / −','Volume da rádio','M3 10h4l5-5v14l-5-5H3zM16 9q3 3 0 6M19 5q6 7 0 14'],
  ['M','Destino partilhado','M12 22S4 13 4 9a8 8 0 1 1 16 0q0 4-8 13M9 9a3 3 0 1 0 6 0 3 3 0 1 0-6 0'],
  ['E','Oficina · parado','M4 20l9-10q-2-7 6-7l-4 4 3 3 4-4q0 7-7 7l-8 9z']
];
function painel(G) {
  const box=document.createElement('aside');
  box.id='autoHUD';
  box.innerHTML='<button type="button" aria-expanded="false">K　·　Comandos</button><span></span><section hidden><strong>AO VOLANTE</strong><div></div><small>Travão ou espaço cancela o cruise control. Saltar em andamento pode causar danos.</small></section>';
  const lista=box.querySelector('div');
  for (const [k,n,p] of comandos) lista.insertAdjacentHTML('beforeend',
    '<div><svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+p+'"/></svg><span>'+n+'</span><kbd>'+k+'</kbd></div>');
  const bancos=document.createElement('div');
  bancos.id='lugaresAuto'; bancos.setAttribute('role','img');
  document.body.append(box,bancos);
  const botao=box.querySelector('button'), guia=box.querySelector('section');
  botao.onclick=()=>{ guia.hidden=!guia.hidden; botao.setAttribute('aria-expanded',String(!guia.hidden)); botao.blur(); };
  return {box,botao,guia,bancos,estado:box.querySelector('span')};
}
export function painelAuto(G) {
  const v=G.dentro;
  if (G.oficina && (!v || v.hp<=0 || v.speed>3 || G.morto || G.state!=='play')) G.oficina.close();
  if (!v && !G.painelAuto) return;
  const ui=G.painelAuto ||= painel(G);
  ui.box.hidden=!v || G.state!=='play' || G.morto || !!G.oficina || !!G.tel?.aberto || !!G.roda?.aberta;
  ui.bancos.hidden=ui.box.hidden || !!G.prova;
  if(!ui.bancos.hidden) mostraLugares(G,v,ui);
  if (!v) { if (!ui.guia.hidden) ui.botao.click(); return; }
  if (ui.box.hidden) return;
  const mota=v.t.bike && !v.t.pe;
  if (ui.mota!==!!mota || ui.bike!==!!v.t.bike) {
    ui.mota=!!mota; ui.bike=!!v.t.bike;
    const linhas=ui.guia.querySelector('div').children;
    linhas[3].hidden=!!v.t.bike;
    linhas[4].querySelector('span').textContent=mota?'Saltar · manter F':'Sair / saltar';
    linhas[2].querySelector('span').textContent=mota?'Travão traseiro':'Travão de mão';
    ui.guia.querySelector('strong').textContent=mota?'AO GUIADOR':'AO VOLANTE';
  }
  const linhas=[G.prova?'FANTASMA  ·  '+Math.ceil(G.prova.tempo)+' s  ·  F para sair':'',v.fechado?'Trancado':'', v.cruise?'CC '+Math.round(v.cruise*3.6)+' km/h':'',
    v.hp<v.t.hp*.8?'Chapa '+Math.max(0,Math.round(v.hp/v.t.hp*100))+'%':''];
  const s=linhas.filter(Boolean).join('   /   ');
  if (s!==ui.estado.textContent) ui.estado.textContent=s;
}
export function teclaAuto(G,k) {
  const v=G.veh, d=G.dentro;
  if (G.busy || G.tel?.aberto) return false;
  if (k==='KeyK' && d) { painelAuto(G); G.painelAuto.botao.click(); return true; }
  if (k==='KeyL') {
    const a=v || (!d && G.cars.filter(c=>c.meu && dist(c,G.P)<9).sort((a,b)=>dist(a,G.P)-dist(b,G.P))[0]);
    if (!a?.meu) G.hud.toast('A chave só funciona nos teus carros.');
    else { a.fechado=!a.fechado; G.snd.sfx('door'); G.hud.toast(a.fechado?'Carro trancado':'Carro destrancado'); G.save(); }
    return true;
  }
  if (v && (k==='Digit3'||k==='Numpad3')) {
    if (!v.cruise && (v.v<15/3.6 || v.hp<=0 || v.cp || v.fu || v.t.bike)) G.hud.toast('Cruise indisponível · carro em bom estado a partir de 15 km/h');
    else { v.cruise=v.cruise?0:v.v; G.hud.toast(v.cruise?'Cruise · '+Math.round(v.v*3.6)+' km/h':'Cruise desligado'); }
    return true;
  }
  if (d && ['Equal','Plus','BracketRight','NumpadAdd','Minus','Slash','NumpadSubtract'].includes(k)) {
    mudaVolume(G,d,['Minus','Slash','NumpadSubtract'].includes(k)?-.1:.1); return true;
  }
  if (v && k==='KeyH') { for (const p of G.peds) if (dist(p,v)<11 && p.st==='walk') G.scare(p,v,1.6); return true; }
  return false;
}
export function saltaFora(G,v) {
  const p=G.P, lado=[1,3].includes(G.lugar?.n)?-1:1, c=Math.cos(v.h),s=Math.sin(v.h);
  for (const l of [lado,-lado,0]) {
    const off=l*(v.t.r+.72), tras=l?0:v.t.half+v.t.r+.65;
    const x=v.x+c*off-s*tras,z=v.z-s*off-c*tras,y=G.w.H(x,z,v.y);
    if (G.w.push(x,z,.32,y+.3).n || G.w.ray(v.x,v.z,x,z,v.y+1)<1 ||
      [...G.cars,...G.online.cars].some(q=>q!==v && Math.hypot(q.x-x,q.z-z)<5 && G.carPush(q,{x,y,z},.3))) continue;
    if (G.veh) { v.driver=null; v.thr=v.steer=v.hand=v.cruise=0; v.left=G.time; G.veh=null; }
    G.lugar=G.troca=null;
    const sp=v.speed, queda=sp>=velocidadeSaida(v);
    Object.assign(p,{x,y,z,h:v.h,vx:queda?v.vx*.22:0,vz:queda?v.vz*.22:0}); p.setPose(null);
    if(!queda){p.cai=p.caiT=p.rola=p.vy=p.air=0;p.ap=null;p.poseT=0;}
    if(!v.t.bike) G.snd.sfx('door');
    if(queda) {
      const mota=!!v.t.bike, impulso=mota?.81:.70;
      p.ap=null; p.kT=G.time; p.rola=0;
      p.setPose('down'); p.poseT=p.ergue=p.sobe=0; p.cai=.001;
      p.vx=v.vx*impulso+l*c*1.35; p.vz=v.vz*impulso-l*s*1.35;
      p.h=Math.atan2(p.vx,p.vz);
      p.y=Math.max(y,v.y)+(mota?.40:.12);
      p.vy=Math.min(mota?2.8:1.75,(mota?.65:.12)+Math.max(0,sp-velocidadeSaida(v))*.057);
      p.caiT=(p.vy+Math.sqrt(p.vy*p.vy+19.6*(p.y-y)))/9.8;
      if(sp>10) G.hurt(Math.min(42,Math.round((sp-10)*1.3)),v);
      if(p.hp<=0) G.morreT=p.caiT+.8;
    }
    return;
  }
  G.hud.toast('Saída bloqueada dos dois lados.');
}

export function estadoLugares(G,v) {
  const livres=G.livres(v), eu=G.lugar?.n??0;
  return Array.from({length:lugares(v.t)},(_,i)=>i===eu?'eu':livres.includes(i)?'livre':'ocupado');
}
function mostraLugares(G,v,ui) {
  const lista=estadoLugares(G,v), chave=lista.join()+!!v.t.bike;
  if(ui.ultima===chave) return;
  ui.ultima=chave;
  const e=ui.bancos,total=lista.length,n=lista.filter(s=>s!=='livre').length;
  e.classList.toggle('mota',!!v.t.bike);
  e.setAttribute('aria-label',lista.map((s,i)=>(i?'Lugar '+(i+1):'Condutor')+' '+s).join(', '));
  e.innerHTML='<div>'+lista.map(s=>'<svg class="'+s+'" viewBox="0 0 16 18"><rect x="4" y="1" width="8" height="4" rx="1.5"/><rect x="2" y="6" width="12" height="11" rx="3"/></svg>').join('')+'</div><b>'+n+' / '+total+'</b>';
}
