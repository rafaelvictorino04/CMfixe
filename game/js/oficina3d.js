import { THREE as T } from './util.js';
import { Garage, Vehicle } from './vehicles.js';

import { equipa } from './habitaculo.js';

export class Box {
  constructor(garagem=null) {
    const s=this.scene=new T.Scene();
    this.camera=new T.PerspectiveCamera(36,1,.07,60);
    this.root=new T.Group();this.garage=new Garage(this.root,garagem);s.add(this.root);this.prontos=new Set();
    s.background=new T.Color(0x262b2c);s.fog=new T.Fog(0x262b2c,100,150);
    const luz=(x,y,z,cor,int)=>{
      const l=new T.DirectionalLight(cor,int); l.position.set(x,y,z); s.add(l);
    };
    luz(5,8,2,0xfff2d8,2.4);
    s.add(new T.HemisphereLight(0xf4eee2,0x7f7b74,1.6));
    const mats=new Map(),cube=new T.BoxGeometry(1,1,1);
    const bloco=(x,y,z,w,h,d,color,aceso=false)=>{
      const key=color+':'+aceso;let mat=mats.get(key);if(!mat){mat=aceso?new T.MeshBasicMaterial({color}):new T.MeshPhongMaterial({color,shininess:30});mats.set(key,mat);}
      const obj=new T.Mesh(cube,mat);obj.scale.set(w,h,d);
      obj.position.set(x,y,z); s.add(obj); return obj;
    };
    const metal=0x202830,aco=0x46525c,laranja=0xffac41;
    const piso=bloco(0,-.12,0,24,.24,27,0x74746b);
    const texture=document.createElement('canvas');texture.width=texture.height=512;const tc=texture.getContext('2d');tc.fillStyle='#777972';tc.fillRect(0,0,512,512);let r=331;const rand=()=>((r=(r*1664525+1013904223)>>>0)/4294967296);
    for(let i=0;i<22000;i++){const a=40+Math.floor(rand()*100);tc.fillStyle='rgba('+a+','+a+','+a+',.13)';tc.fillRect(rand()*512,rand()*512,1+rand()*2,1+rand()*2);}
    for(let i=0;i<28;i++){const x=rand()*512,y=rand()*512;const g=tc.createRadialGradient(x,y,0,x,y,15+rand()*45);g.addColorStop(0,'rgba(39,35,27,.27)');g.addColorStop(1,'rgba(39,35,27,0)');tc.fillStyle=g;tc.fillRect(0,0,512,512);}
    piso.material=piso.material.clone();const map=new T.CanvasTexture(texture);map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(3,3);piso.material.map=map;
    bloco(0,6,0,24,.2,27,metal);
    for(let i=-6;i<=6;i++){
      bloco(i*1.7,.002,0,.013,.004,26,metal);
      bloco(0,.002,i*1.7,23,.004,.013,metal);
    }
    for(const l of [-1,1]){
      bloco(10*l,3,0,.3,6,26,0xc7c4b8);
      bloco(9.80*l,.73,0,.12,1.44,26,0x555d5d);
      if(l>0)bloco(0,3,11,20,6,.25,0xc5c3b9);else{for(const p of [-1,1])bloco(p*6.6,3,-11,6.8,6,.25,0xc5c3b9);bloco(0,5.25,-11,6.4,1.5,.25,0xc5c3b9);}
      if(l>0)bloco(0,1.5,10.8,20,.12,.08,0x3c6170);else for(const p of [-1,1])bloco(p*6.6,1.5,-10.8,6.8,.12,.08,0x3c6170);
      bloco(1.7*l,.008,0,.075,.01,7.6,laranja);
      bloco(1.1*l,.008,3.8,1.26,.01,.075,laranja);
      for(let j=-2;j<=2;j++){
        bloco(l*9.7,3,j*4,.42,6,.38,metal);
        bloco(l*9.44,3.8,j*4,.055,.9,.13,0xf5f2d9,true);
        bloco(l*2.7,5.75,j*4,.28,.08,3.2,0xe8f7ff,true);
      }
      for(let j=-1;j<=1;j++){
        bloco(l*8.6,.67,j*2.2,1.2,1.34,2,0x9f3823);
        for(let k=1;k<=5;k++) bloco(l*7.99,k*.22,j*2.2,.04,.04,1.84,metal);
      }
      for(let i=0;i<4;i++){
        const pneu=new T.Mesh(new T.TorusGeometry(.36,.135,12,32),new T.MeshPhongMaterial({color:0x151618}));
        pneu.rotation.x=Math.PI/2; pneu.position.set(l*5,.135+.26*i,-7); s.add(pneu);
      }
      bloco(l*3.2,2,-9,.45,4,.5,aco);
      bloco(l*3.2,2,-8.7,.13,3.7,.1,laranja,true);
    }
    // Equipamento de uma oficina portuguesa: elevadores, bancadas, ferramentas, óleo e peças.
    const cilindro=(x,y,z,ra,rb,h,cor,axis='y')=>{const o=new T.Mesh(new T.CylinderGeometry(ra,rb,h,12),new T.MeshPhongMaterial({color:cor,shininess:30}));o.position.set(x,y,z);if(axis==='x')o.rotation.z=Math.PI/2;if(axis==='z')o.rotation.x=Math.PI/2;s.add(o);return o;};
    const letreiro=(txt,x,y,z,w,h,ang=0,cor='#e8e4d7')=>{
      const c=document.createElement('canvas');c.width=512;c.height=128;const p=c.getContext('2d');p.fillStyle='#333a3b';p.fillRect(0,0,512,128);p.strokeStyle='#9ca7a5';p.strokeRect(4,4,504,120);p.fillStyle=cor;p.font='bold 54px Arial';p.textAlign='center';p.textBaseline='middle';p.fillText(txt,256,64,480);
      const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:new T.CanvasTexture(c)}));o.position.set(x,y,z);o.rotation.y=ang;s.add(o);
    };
    for(const l of [-1,1]){
      const x=l*5.25;
      bloco(x,1.88,1.8,.30,3.76,.46,0x264f68);bloco(x,.10,1.8,.69,.20,.82,0x27323b);
      bloco(x,2.02,1.82,.38,.28,.59,0x45535b);
      bloco(x-l*.75,.105,1.15,1.55,.13,.22,0xbb9138);bloco(x-l*.66,.105,2.48,1.40,.13,.22,0xbb9138);
      bloco(l*8.15,1.05,5.3,1.05,.11,3.5,0x50443a);
      for(const z of [3.8,6.8])bloco(l*8.15,.49,z,.12,.98,.12,0x363a3c);
      bloco(l*8.58,1.85,5.3,.09,1.25,3.4,0x68665d);
      for(let j=0;j<12;j++){const z=3.88+j*.25;bloco(l*8.51,1.67+(j%3)*.17,z,.035,.23,.055,0x25292b);if(j%3===0)bloco(l*8.49,1.84,z,.06,.085,.12,0xb9b9b3);}
      for(let j=0;j<4;j++){const z=4+j*.44;cilindro(l*8.0,1.25,z,.095,.095,.32,[0x957e38,0x9e3432,0x354e6b,0x8c8a83][j]);}
      for(let level=0;level<3;level++){
        bloco(l*8.4,.15+level*.80,-5.7,1.10,.09,2.6,0x485153);
        for(let j=0;j<3;j++){const tire=new T.Mesh(new T.TorusGeometry(.31,.1,10,24),new T.MeshPhongMaterial({color:0x202323}));tire.rotation.y=Math.PI/2;tire.position.set(l*8.4,.53+level*.80,-6.5+j*.78);s.add(tire);}
      }
      for(const z of [-7,-4.4])bloco(l*8.9,1.2,z,.09,2.4,.09,0x3c4b50);
      cilindro(l*7.9,.38,-2.8,.34,.34,1.2,0x9a3e34,'z');cilindro(l*7.9,.86,-2.8,.17,.17,.26,0x3b4143);
      for(const z of [-3.23,-2.37])cilindro(l*7.9,.14,z,.15,.15,.09,0x292a2a,'x');
      bloco(l*9.57,2.75,0,.11,.11,21,0x8d4932);for(let z=-9;z<10;z+=2)bloco(l*9.53,2.75,z,.14,.21,.08,0x363b3d);
      letreiro(l>0?'PNEUS E JANTES':'MECÂNICA GERAL',l*9.60,3.15,-3,3.6,.6,l>0?-Math.PI/2:Math.PI/2);
    }
    bloco(0,.95,9.5,3.0,.13,1.0,0x6a5842);for(const x of [-1.25,1.25])bloco(x,.46,9.5,.12,.92,.72,0x353b3b);
    bloco(.8,1.32,9.5,.48,.5,.18,0x202528);bloco(.8,1.36,9.39,.40,.32,.022,0x607a72,true);
    letreiro('SERVIÇO AUTOMÓVEL',0,3.25,10.72,5.4,.8,Math.PI);
    for(let z=-8;z<=8;z+=4){bloco(0,5.55,z,17,.16,.28,0x4b5255);bloco(0,5.43,z,1.15,.08,.23,0xfff7df,true);}
    for(let i=0;i<12;i++)bloco((i-5.5)*.24,.006,-4.9,.14,.012,.22,0xc8a446,false);
    this.portao=bloco(0,2,-9,6,4,.18,0x737b7d);this.portao.geometry=new T.BoxGeometry(6,4,.18);this.portao.scale.set(1,1,1);
    for(let i=0;i<16;i++) {
      const barra=bloco(0,i*.25-2,.11,6,.03,.03,metal);
      this.portao.add(barra);
    }
    const tela=document.createElement('canvas'); tela.width=tela.height=128;
    const ctx=tela.getContext('2d'),g=ctx.createRadialGradient(64,64,5,64,64,64);
    g.addColorStop(0,'#000e');g.addColorStop(.63,'#000b');g.addColorStop(1,'#0000');
    ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
    this.sombra=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(tela),transparent:true,depthWrite:false}));
    this.sombra.rotation.x=-Math.PI/2; s.add(this.sombra);
    const lotes=new Map();for(const obj of [...s.children])if(obj.isMesh&&obj.geometry===cube&&obj!==piso){obj.updateMatrix();const L=lotes.get(obj.material)||[];L.push(obj);lotes.set(obj.material,L);}for(const [mat,L] of lotes){const inst=new T.InstancedMesh(cube,mat,L.length);L.forEach((obj,i)=>{inst.setMatrixAt(i,obj.matrix);s.remove(obj);});inst.instanceMatrix.needsUpdate=true;s.add(inst);}
  }
  comGaragem(fn){return fn();}
  async prepara(G){
    const r=G.ren,old=r.getRenderTarget(),target=new T.WebGLRenderTarget(160,90),worldTarget=new T.WebGLRenderTarget(160,90,{samples:4});
    worldTarget.isXRRenderTarget=true;worldTarget.texture.colorSpace=T.SRGBColorSpace;worldTarget.texture.internalFormat='RGBA8';
    const solo={H:()=>0,T0:()=>0},car=new Vehicle('skyline',0,0,0,solo,0x9ca8b8),bike=new Vehicle('mt07',3,0,0,solo,0x404040),evo=new Vehicle('evo',-3,0,0,solo,0x8e2222),sub=new Vehicle('impreza',0,3,0,solo,0x244eb3);
    Object.assign(car,{driver:true,jante:8,spoiler:3,skirts:3,led:1,addon:2,livery:1});bike.driver=evo.driver=sub.driver=true;
    const c=this.camera;c.aspect=16/9;c.updateProjectionMatrix();c.position.set(6,3,7);c.lookAt(0,.8,0);
    const world=G.garage,root=G.garageRoot,p=root.parent,olho=world.olho,sh=r.shadowMap,auto=sh.autoUpdate,needs=sh.needsUpdate,enabled=sh.enabled;
    const mundo=new T.Scene();mundo.fog=G.fog.clone();const sol=G.sun.clone(),hemi=G.hemi.clone();sol.position.set(6,9,7);sol.target.position.set(0,0,0);
    sol.shadow.mapSize.set(128,128);Object.assign(sol.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.1,far:30});sol.shadow.camera.updateProjectionMatrix();mundo.add(sol,sol.target,hemi);
    const warm=async(scene,dst)=>{r.setRenderTarget(dst);if(r.compileAsync)await r.compileAsync(scene,c);else r.compile(scene,c);sh.needsUpdate=true;r.clear();r.render(scene,c);};
    try{
      // Oficina com os seus próprios lotes, materiais e buffers de instâncias.
      this.garage.aquece(['skyline','mt07']);this.garage.olho=c.position;sh.autoUpdate=true;
      this.garage.draw([car,bike]);await warm(this.scene,target);await warm(this.scene,null);this.prontos.add('skyline:0');this.prontos.add('mt07:0');
      world.aquece(['skyline','mt07','evo','impreza']);world.olho=c.position;mundo.add(root);car.porta={s:1,a:.6,to:1};evo.porta={s:-1,a:.6,to:1};world.draw([car,evo,sub,bike]);
      sh.enabled=true;sol.castShadow=true;await warm(mundo,worldTarget);await warm(mundo,null);
      sol.castShadow=false;sh.enabled=false;await warm(mundo,worldTarget);await warm(mundo,null);
    }catch(err){console.warn('Pré-compilação de veículos/oficina',err);}
    finally{this.garage.draw([]);world.draw([]);world.olho=olho;sh.autoUpdate=auto;sh.needsUpdate=needs;sh.enabled=enabled;r.setRenderTarget(old);target.dispose();worldTarget.dispose();sol.shadow.map?.dispose();if(p)p.add(root);else root.removeFromParent();}
  }
  agenda(G,v){
    const chave=v.type+':'+(v.t.bike?v.jante||0:0);
    if(this.prontos.has(chave)||this.pendente===chave||!globalThis.requestIdleCallback)return;
    this.pendente=chave;const token=this.token=(this.token||0)+1;
    // Depois da animação da porta: nunca iniciar um carregamento no gesto de entrar.
    setTimeout(()=>{
      const tenta=idle=>{
        if(this.token!==token)return;
        if(G.state!=='play'||G.veh!==v||G.oficinaSessao){this.pendente=null;return;}
        if(idle.timeRemaining()<9){requestIdleCallback(tenta);return;}
        const r=G.ren,old=r.getRenderTarget(),c=this.idleCam||=new T.PerspectiveCamera(36,16/9,.07,60);
        const car=new Vehicle(v.type,0,0,0,{H:()=>0,T0:()=>0},v.col.getHex());Object.assign(car,{driver:true,jante:v.jante||0,spoiler:v.spoiler||0,skirts:v.skirts||0,led:v.led||0});
        c.position.set(5,3,6);c.lookAt(0,.7,0);this.garage.olho=c.position;
        try{this.garage.aquece([v.type]);this.garage.draw([car]);r.setRenderTarget(this.idleTarget||=new T.WebGLRenderTarget(128,72));r.clear();r.render(this.scene,c);this.prontos.add(chave);}
        catch(err){console.warn('Preparação antecipada da oficina',err);}
        finally{r.setRenderTarget(old);this.garage.draw([]);this.pendente=null;}
      };requestIdleCallback(tenta);
    },2200);
  }
  miniatura(G,q,vReal){
    const W=256,H=144,r=G.ren,c=this.miniCam||=new T.PerspectiveCamera(36,W/H,.07,60);
    const v=new Vehicle(q.t,0,0,0,{H:()=>0,T0:()=>0},vReal?vReal.col.getHex():q.c);
    equipa(v,q.kit);if(vReal)for(const k of ['jante','cor2','acabamento','livery','spoiler','skirts','led','rebaixar','offsetRoda','addon'])v[k]=vReal[k];
    v.driver=true;const d=Math.max(3.2,(v.t.m?.L||v.t.half*2+1)*1.25);
    c.position.set(d*.78,d*.38,d*.68);c.lookAt(0,v.t.bike?.65:.65,0);this.garage.olho=c.position;
    this.garage.draw([v]);this.sombra.position.set(0,.025,0);this.sombra.scale.set(v.t.w*1.95,v.t.half*5.2,1);this.portao.position.y=6;
    const target=this.miniTarget||=new T.WebGLRenderTarget(W,H,{depthBuffer:true}), old=r.getRenderTarget(), pixels=new Uint8Array(W*H*4);
    try{this.comGaragem(()=>{r.setRenderTarget(target);r.clear();r.render(this.scene,c);r.readRenderTargetPixels(target,0,0,W,H,pixels);});}
    finally{r.setRenderTarget(old);}
    const cv=document.createElement('canvas');cv.width=W;cv.height=H;const ctx=cv.getContext('2d'),im=ctx.createImageData(W,H);
    for(let y=0;y<H;y++)im.data.set(pixels.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);
    ctx.putImageData(im,0,0);return cv.toDataURL('image/png');
  }
  desenha(G,v,t,angulo,zoom,saida=false) {
    const c=this.camera, u=Math.min(1,t/1.8), e=saida?1-u*u:1-(1-u)**2;
    v.z=-10*(1-e); v.spin=v.z;
    const abre=saida?1:Math.min(1,t*3);this.portao.position.y=2+abre*4;
    this.sombra.scale.set(v.t.w*1.95,v.t.half*5.2,1);
    this.sombra.position.set(0,.025,v.z);
    const w=innerWidth,h=innerHeight,movel=w<=740;
    const lado=saida?0:movel?0:Math.min(455,w*.39), altura=saida?0:movel?h*.45:0;
    const alvo=angulo*e+.18*(1-e), comp=v.t.m?.L||v.t.half*2+1.6;
    const d=Math.max(4.5,comp*1.32,comp*2.12*h/(w-lado))*zoom;
    c.aspect=w/h;
    c.setViewOffset(w,h,-lado/2,-altura/2,w,h);
    c.position.set(Math.sin(alvo)*d,1.15+d*.19,v.z+Math.cos(alvo)*d+6*(1-e));
    c.lookAt(0,v.t.bike?.6:.78,v.z);
    const ini=G._perfF?performance.now():0;this.garage.olho=c.position; this.garage.draw([v]);if(G._perfF)G._perfF.boxModel=Math.round(performance.now()-ini);
    const r0=G._perfF?performance.now():0;this.comGaragem(()=>{G.ren.setRenderTarget(null); G.ren.clear(); G.ren.render(this.scene,c);});if(G._perfF)G._perfF.boxRender=Math.round(performance.now()-r0);
  }
}
