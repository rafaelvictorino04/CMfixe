import { permiteAsa,pintura } from './tuningCatalog.js';
import { THREE } from './util.js';

import { rebaixo } from './wheelFit.js';
export { rebaixo } from './wheelFit.js';
const coresLED=[0,0x297fff,0x26ff79,0xef39ff,0xff293a,0xffb025,0xe5f7ff];

function halo(){
  const n=64, a=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const r=Math.hypot((x+.5-n/2)/(n/2),(y+.5-n/2)/(n/2)),i=(y*n+x)*4;
    a[i]=a[i+1]=a[i+2]=255;a[i+3]=Math.round(Math.exp(-r*r*5.5)*135*Math.max(0,1-r*r)**2);
  }
  const t=new THREE.DataTexture(a,n,n);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t;
}
// Uma única coleção por garagem, reutilizada tanto na vila como na pré-visualização.
export class TuningVisual{
  constructor(scene,mat){
    const pool=(geo,mat,n)=>{const m=new THREE.InstancedMesh(geo,mat,n);m.count=0;m.frustumCulled=false;scene.add(m);return m;};
    const pinturaPool=(geo,n)=>{const count=geo.getAttribute('position').count;geo.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(count*3).fill(1),3));geo.setAttribute('aP',new THREE.Float32BufferAttribute(new Float32Array(count).fill(1),1));for(const [k,d] of [['iDano',4],['iPaint',4],['iAddonScale',3],['iAddonRot',3]])geo.setAttribute(k,new THREE.InstancedBufferAttribute(new Float32Array(n*d),d));const m=pool(geo,mat,n);m.setColorAt(0,new THREE.Color(0xffffff));return m;};
    const aero=(outline,bevel=.035)=>{
      const sh=new THREE.Shape();outline.forEach(([x,z],i)=>i?sh.lineTo(x,z):sh.moveTo(x,z));sh.closePath();
      const ge=new THREE.ExtrudeGeometry(sh,{depth:.8,bevelEnabled:true,bevelThickness:.10,bevelSize:bevel,bevelSegments:2,steps:1,curveSegments:5});
      ge.translate(0,0,-.4);ge.rotateX(-Math.PI/2);ge.computeVertexNormals();return ge;
    };
    const airfoil=()=>{const V=[],idx=[],stations=[[-.5,.76,.10,.055],[-.42,.94,.045,.02],[-.24,1,0,0],[0,1.04,-.015,0],[.24,1,0,0],[.42,.94,.045,.02],[.5,.76,.10,.055]],prof=[[-.5,0],[-.4,.28],[-.22,.49],[.05,.43],[.30,.19],[.5,-.05],[.28,-.29],[0,-.43],[-.23,-.33],[-.43,-.17]];for(const [x,c,s,h] of stations)for(const [z,y] of prof)V.push(x,y+h,z*c+s);const n=prof.length;for(let i=0;i<stations.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n,c=(i+1)*n+j,d=(i+1)*n+(j+1)%n;idx.push(a,b,d,a,d,c);}for(let j=1;j<n-1;j++){idx.push(0,j+1,j);const a=(stations.length-1)*n;idx.push(a,a+j,a+j+1);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setIndex(idx);g.computeVertexNormals();return g;};
    const placa=()=>{const sh=new THREE.Shape();[[ -.48,-.48],[.35,-.48],[.49,-.18],[.43,.30],[.14,.49],[-.40,.41],[-.49,.12]].forEach(([z,y],i)=>i?sh.lineTo(z,y):sh.moveTo(z,y));sh.closePath();const g=new THREE.ExtrudeGeometry(sh,{depth:.8,bevelEnabled:true,bevelThickness:.10,bevelSize:.025,bevelSegments:2});g.translate(0,0,-.4);g.rotateY(Math.PI/2);g.computeVertexNormals();return g;};
    this.parts=pinturaPool(aero([[-.39,-.45],[.36,-.48],[.48,-.32],[.36,.44],[-.36,.44],[-.48,.29]]),1500);
    this.asa=pinturaPool(airfoil(),800);this.placa=pinturaPool(placa(),900);
    this.saia=pinturaPool(aero([[-.25,-.49],[.13,-.49],[.37,-.43],[.48,-.29],[.43,.28],[.29,.43],[.10,.49],[-.32,.49],[-.48,.37],[-.48,-.38]],.017),1200);
    this.lamina=pinturaPool(aero([[-.44,-.28],[-.32,-.48],[.32,-.48],[.44,-.28],[.48,.05],[.36,.36],[.18,.46],[-.18,.46],[-.36,.36],[-.48,.05]],.026),1200);
    this.meshes=[this.parts,this.asa,this.saia,this.lamina,this.placa];for(const q of this.meshes)q.castShadow=q.receiveShadow=true;
    this.luzes=pool(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({toneMapped:false}),500);
    this.glow=pool(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:halo(),transparent:true,opacity:1,toneMapped:false,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}),400);
    this.glow.renderOrder=2;this.ground=new THREE.Matrix4();
    this.mat=new THREE.Matrix4();this.t=new THREE.Matrix4();this.r=new THREE.Matrix4();this.s=new THREE.Matrix4();this.cor=new THREE.Color();
  }
  begin(){for(const q of [...this.meshes,this.luzes,this.glow])q.count=0;}
  add(q,M,x,y,z,w,h,d,cor,ax=0,ay=0,az=0){
    if(q.count>=q.instanceMatrix.count)return;
    const v=this.car;
    if(v?.chapa&&this.meshes.includes(q)){
      const danos=v.chapa,lim=(a)=>Math.max(0,Math.min(1,a)),smooth=a=>{a=lim(a);return a*a*(3-2*a);};
      const frente=(danos[z>=0?0:1]||0)/100,lado=(danos[x>=0?2:3]||0)/100;
      const af=frente*smooth((Math.abs(z)-.8)/1.1)*(1-.55*smooth((y-.85)/.55)),al=lado*smooth((Math.abs(x)-.35)/.48)*(1-smooth((Math.abs(z)-.42)/1.23));
      z-=Math.sign(z)*af*.47;x-=Math.sign(x)*al*.25;y+=af*.095;
      ax+=Math.sign(z)*af*.28;az+=Math.sign(x)*al*.23;ay+=(x>0?1:-1)*af*.12;
      w*=1-.10*al;d*=1-.22*af;h*=1+.30*af;cor=this.cor.set(cor).multiplyScalar(1-.32*Math.max(af,al)).getHex();
    }
    const A=this.mat.copy(M).multiply(this.t.makeTranslation(x,y,z));
    if(ax)A.multiply(this.r.makeRotationX(ax));if(ay)A.multiply(this.r.makeRotationY(ay));if(az)A.multiply(this.r.makeRotationZ(az));
    A.multiply(this.s.makeScale(w,h,d));const i=q.count;q.setMatrixAt(i,A);if(this.meshes.includes(q)){const g=q.geometry;g.getAttribute('iDano').setXYZW(i,x,y,z,0);g.getAttribute('iAddonScale').setXYZ(i,w,h,d);g.getAttribute('iAddonRot').setXYZ(i,ax,ay,az);g.getAttribute('iPaint').setXYZW(i,this.sec.r,this.sec.g,this.sec.b,this.modo);cor=this.cor.set(cor).multiplyScalar(.65+.35*Math.min(1,v.hp/v.t.hp)).getHex();}q.setColorAt(q.count++,this.cor.set(cor).multiplyScalar(q===this.glow?1.15:q===this.luzes?1.5:1));
  }
  draw(v,M){
    this.car=v;if(v.hp<=0)return;
    if(v.led&&coresLED[v.led]){const W=v.t.m?.W||v.t.w,L=v.t.m?.L||v.t.half*2+1;for(const z of [-L*.22,0,L*.22]){const x=v.x+Math.sin(v.h)*z,zz=v.z+Math.cos(v.h)*z,y=v.w.H(x,zz,v.y)+.035;this.ground.makeRotationY(v.h).setPosition(x,y,zz);this.add(this.glow,this.ground,0,0,0,W*2.7,1,L*.91,coresLED[v.led]);}}
    if(!v.t.m)return;
    const W=v.t.m.W,L=v.t.m.L, drop=rebaixo(v), part=(...args)=>this.add(this.parts,M,...args);
    const escolha=v.addon||0, base=escolha===1?(v.cor2||v.col.getHex()):escolha===3?0x202327:v.col.getHex(), carbon=base;
    this.sec=(this.sec||new THREE.Color()).set(v.cor2||0);this.modo=escolha===2?pintura(v)%32:escolha===3?1:escolha===1&&v.acabamento===5?2:v.acabamento||0;
    const m=v.t.m,jdm=['skyline','supra','rx7','z350','evo','impreza','nismo'].includes(v.type),muscle=v.type==='mustang',german=['m4','falcao','m4gts','porsche','lebre','golf7'].includes(v.type);
    // Largura/posição de ancoragem/altura/curvatura e proporções dos kits ajustadas à silhueta.
    const perfis={
      skyline:[.425,.96,1.00,.98,.92,1.1],supra:[.412,.91,.86,1.05,.86,1.06],rx7:[.39,.86,.75,.88,.84,.91],
      evo:[.425,.91,1.16,.83,.88,1.13],impreza:[.418,.89,1.14,.86,.90,1.07],z350:[.39,.92,.82,1.06,.87,1.0],
      mustang:[.438,.98,.82,1.15,.94,1.16],m4:[.427,.94,.85,.85,.92,.91],falcao:[.425,.89,.86,.88,.85,.88],
      f40:[.43,.88,.58,.74,.96,.75],porsche:[.42,.84,.64,.76,.93,.74],gtr:[.425,.96,.90,.96,.93,1.01],
      golf7:[.43,.83,.68,.75,.86,.84],lebre:[.43,.84,.67,.71,.86,.80],focus:[.43,.85,.73,.77,.89,.84],
      m4gts:[.42,.93,.90,.85,.92,.88],nismo:[.39,.91,.85,1.08,.87,1.0]
    },[pos,larg,gt,prof,frontal,sideScale]=perfis[v.type]||[.40,.86,jdm?1:muscle?.93:german?.85:.78,.83,.86,.85];
    if(v.spoiler&&permiteAsa(v)){
      const style=v.spoiler,z=-L*pos,top=v.t.painel?.(z,0),y=Number.isFinite(top)?top:.83;
      const alto=[0,.04,.20,.32][style]*gt,w=W*larg*[0,.85,.97,1][style],depth=[0,.15,.235,.28][style]*prof;
      const wing=(...args)=>this.add(this.asa,M,...args);
      if(style>1)for(const sign of [-1,1]){
        part(sign*w*.29,y+alto*.52-.015,z+.035,.065,alto+.045,.14,carbon,.18,0,-sign*.10);
        this.add(this.placa,M,sign*w*.46,y+alto+.018,z,.023,style===3?.15:.115,depth*1.04,carbon,.08,0,-sign*.075);part(sign*w*.29,y+.025,z+.041,.10,.025,.17,carbon);
      }
      wing(0,y+alto+.015,z,w,style===1?.065:.075,depth,style===1?base:carbon,-.10);
      if(style===3)wing(0,y+alto-.075,z+.04,w*.83,.038,depth*.70,carbon,-.10);
    }
    if(v.skirts){
      const k=v.skirts,ext=[0,.026,.046,.075][k]*sideScale,h=[0,.055,.077,.105][k];
      const front=L/2-m.df,rear=L/2-m.dt,mid=(front+rear)/2,len=Math.max(.65,front-rear-2*m.r-.13);
      const side=W*.5-.045+ext*.55,low=Math.max(.13,drop+.08);
      for(const sign of [-1,1]){
        this.add(this.saia,M,sign*side,low+h*.52,mid,.10+ext,h,len,base,0,0,-sign*.06);
        this.add(this.saia,M,sign*(side+ext*.33),low,mid,.115+ext,.027,len*.99,carbon);
        if(k>=2){this.add(this.saia,M,sign*(side-.01),low+h*.75,mid,.072+ext*.5,.030,len*.83,base,0,0,-sign*.12);for(const q of [-1,1])this.add(this.placa,M,sign*(side+.01),low+h*.54,mid+q*len*.43,.065,h*.9,.16,carbon,.10*q,0,-sign*.16);}
      }
      if(k>=2||['f40','porsche','gtr'].includes(v.type)){
        const f=L*.455,r=-L*.455,fy=Math.max(low,v.t.m.baixo?.[0]?.[1]??.22)-.032;
        this.add(this.lamina,M,0,fy,f,W*frontal,.045,(.23+jdm*.07)*prof,carbon,-.04);
        for(const sign of [-1,1]){this.add(this.lamina,M,sign*W*.34,fy+.045,f-.06,.24,.055,.31*prof,base,-.16,sign*.15,sign*.10);if(k>=2)this.add(this.placa,M,sign*W*.41,fy+.075,f+.035,.035,.115,.25*prof,carbon,-.17,0,-sign*.17);}
        this.add(this.lamina,M,0,low+.025,r,W*.78,.055,.25,carbon,.08);
        if(k===3){
          for(let i=-2;i<=2;i++)this.add(this.placa,M,i*W*.135,low+.077,r-.015,.028,.13,.31,carbon,.15);
          for(const sign of [-1,1]){this.add(this.asa,M,sign*W*.40,fy+.11,f-.035,.15,.035,.20,carbon,-.12,sign*.40,sign*.30);this.add(this.asa,M,sign*W*.40,fy+.17,f-.09,.12,.028,.15,carbon,-.13,sign*.38,sign*.28);}
        }
      }
    }

  }
  end(){for(const q of [...this.meshes,this.luzes,this.glow]){q.visible=q.count>0;if(q.count){q.instanceMatrix.needsUpdate=q.instanceColor.needsUpdate=true;if(this.meshes.includes(q))for(const k of ['iDano','iPaint','iAddonScale','iAddonRot'])q.geometry.getAttribute(k).needsUpdate=true;}}}
}
