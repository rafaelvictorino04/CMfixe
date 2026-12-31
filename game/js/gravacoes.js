// Ficheiros mono locais, recortados de gravações reais. Créditos em AUDIO.md.
const cache=new Map();
export function amostra(c,nome) {
  if(!cache.has(nome)){
    const url=new URL('../audio/'+nome+'.wav',import.meta.url);
    cache.set(nome,fetch(url).then(r=>{
      if(!r.ok) throw Error(r.status);
      return r.arrayBuffer();
    }).then(data=>c.decodeAudioData(data)).catch(()=>{
      setTimeout(()=>cache.delete(nome),30000);
      return null;
    }));
  }
  return cache.get(nome);
}
export function familia(v,m) {
  if(v.t.bike || m.el || v.type==='skyline' || m.boxer) return -1; // evita o loop de seis cilindros que não corresponde ao Skyline
  if(m.d) return 1;
  if(m.c>=12) return 7;
  if(m.c===10) return 6;
  if(m.c===8) return m.r>=7700 && v.type!=='aguia'?5:4;
  if(m.c===6) return m.n.includes('V6')?2:3;
  return 0;
}


// Mede os agudos anormais e prepara apenas ciclos adequados; funde o fim com o início.
const loops=new WeakMap();
export function energiaAguda(d,sr){let l=0,l2=0,e=0,h=0;const k=1-Math.exp(-2*Math.PI*1000/sr);for(const x of d){l+=k*(x-l);const a=x-l;l2+=k*(a-l2);e+=x*x;h+=(a-l2)**2;}return h/(e||1);}
function prepara(c,id){
  let map=loops.get(c);if(!map)loops.set(c,map=new Map());
  if(!map.has(id))map.set(id,amostra(c,'motor'+id).then(b=>{
    if(!b){map.delete(id);return [];}const sr=b.sampleRate,N=Math.floor(sr*.6),fade=Math.floor(sr*.022),d=b.getChannelData(0),out=[];
    for(let i=0;i<3;i++){const seg=d.subarray(i*N,(i+1)*N);if(seg.length!==N||energiaAguda(seg,sr)>.11)continue;
      const buf=c.createBuffer(1,N,sr),a=buf.getChannelData(0);a.set(seg);
      for(let j=0;j<fade;j++){const p=j/(fade-1);a[N-fade+j]=seg[N-fade+j]*(1-p)+seg[j]*p;}out.push({i,buf,ini:fade/sr});
    }return out;
  }));return map.get(id);
}
export function precarregaGravacoes(c){return Promise.all(Array.from({length:8},(_,i)=>prepara(c,i)));}

// Cada faixa contém três ciclos de 600 ms. Só o motor e os dois vizinhos
// mais próximos têm fontes ativas. O filtro reproduz a carga do acelerador.
export class Gravacao {
  constructor(c,out) {
    this.c=c; this.fontes=[];
    this.filtro=c.createBiquadFilter(); this.filtro.type='lowpass';this.filtro.Q.value=.55;this.graves=c.createBiquadFilter();this.graves.type='lowshelf';this.graves.frequency.value=290;this.graves.gain.value=4.5;this.filtro.connect(this.graves);this.graves.connect(out);
  }
  para() {
    if(this.id==null) return;
    this.id=null; this.falhou=false;
    const t=this.c.currentTime;
    for(const {a,g} of this.fontes) {
      g.gain.setTargetAtTime(0,t,.024); a.stop(t+.14);
    }
    this.fontes=[];
    this.geracao=(this.geracao||0)+1;
  }
  toca(v,m,q,vol,dop) {
    const id=familia(v,m), c=this.c,t=c.currentTime;
    if(id!==this.id) {
      this.para();
      if(id<0) return 0;
      this.id=id;
      const geracao=this.geracao;
      prepara(c,id).then(ciclos=>{
        if(this.id!==id || this.geracao!==geracao || this.fontes.length) return;
        if(!ciclos.length){this.falhou=true;return;}
        this.fontes=ciclos.map(({i,buf,ini})=>{
          const a=c.createBufferSource(),g=c.createGain();
          a.buffer=buf; a.loop=true; a.loopStart=ini; a.loopEnd=buf.duration;
          g.gain.value=0; a.connect(g); g.connect(this.filtro); a.start(0,a.loopStart);
          a.onended=()=>{a.disconnect();g.disconnect();};return {a,g,i};
        });
      });
    }
    const x=q.x,L=q.L;
    const tom=(m.c===16?.79:1)*(.94+(m.cv%17)*.006+(m.i-780)/4000);
    const pos=Math.min(2,x<.38?x/.38:1+(x-.38)/.52);
    this.filtro.frequency.setTargetAtTime(560+850*x+540*L,t,.065);
    let cobertura=0;this.fontes.forEach(({a,g,i})=>{
      const taxa=i===0?.86+1.08*x:i===1?.57+.88*x:.43+.55*x;
      a.playbackRate.setTargetAtTime(Math.min(i===2?1.06:1.28,taxa*tom)*dop,t,.04);
      const peso=Math.cos(Math.min(1,Math.abs(i-pos))*Math.PI/2);
      cobertura+=peso;g.gain.setTargetAtTime(.79*vol*peso*(.2+.115*x+.145*L)*(q.ct?.58:1),t,.045);
    });
    return this.falhou?0:Math.min(1,cobertura);
  }
}
