import { THREE as T } from './util.js';
// A abertura é partilhada pelo corte real da parede e pela porta animada.
export function vaoOficina(f,id){
 const L=f.L;
 let u=id===2387?L*.745:id===2171?L*.615:id===2121?5.3:7.8;
 const width=id===2387?L*.41:id===2171?L*.31:Math.min(3.65,L-.65);
 u=Math.max(width/2+.18,Math.min(L-width/2-.18,u));
 const a=u-width/2,b=u+width/2,y=Math.max(f.gy(a),f.gy(b)),h=id===2171?3.95:id===2387?3.10:id===2121?2.45:3.0;
 return {a,b,u,y,h,y0:y-.40,y1:y+h};
}
export function oficinaFuros(f,i,id){
 if(id===2171){if(f.nx*.6889+f.nz*.7249<=.9)return [];}
 else if(i!== (id===2121?0:1))return [];
 return [vaoOficina(f,id)];
}
// Uma oficina em verdadeira profundidade atrás do vão da fachada. A colisão da parede
// permanece ativa para os jogadores que não estão na sequência controlada de entrada.
export function montaPorta(w,q,cor=0x9ca3a4){
 const {f,u,a,b,y,h}=q,wide=b-a,depth=7.6,root=new T.Group();
 root.position.set(f.x(u,.035),y,f.z(u,.035));root.rotation.y=Math.atan2(f.nx,f.nz);w.group.add(root);
 const mat=(color,emissive=false,interior=false)=>emissive?new T.MeshBasicMaterial({color,toneMapped:false}):new T.MeshLambertMaterial({color,emissive:interior?new T.Color(color).multiply(new T.Color(0xffe6c6)):0x000000,emissiveIntensity:interior?.32:0});
 const box=(parent,x,yy,z,W,H,D,color,em=false)=>{const o=new T.Mesh(new T.BoxGeometry(W,H,D),mat(color,em,parent===room));o.position.set(x,yy,z);parent.add(o);return o;};
 const room=new T.Group();root.add(room);
 box(room,0,-.045,-depth/2,wide,.12,depth,0x55595b);
 box(room,0,h+.04,-depth/2,wide,.16,depth,0x333b40);
 box(room,0,h/2,-depth,wide,h,.16,0x8c8a83);
 for(const sign of [-1,1]){
   box(room,sign*(wide/2+.07),h/2,-depth/2,.16,h,depth,0xa9a8a0);
   box(room,sign*(wide/2-.03),.4,-depth/2,.08,.28,depth,0x53626b);
   box(root,sign*(wide/2+.035),h/2,.015,.11,h+.09,.15,0x555e61);
   box(room,sign*(wide/2-.32),.58,-depth+1,.52,1.15,.88,0x9d302b);
   for(let j=0;j<4;j++)box(room,sign*(wide/2-.32),.18+j*.22,-depth+.545,.42,.025,.025,0x25282b);
   for(let j=0;j<3;j++){const tire=new T.Mesh(new T.TorusGeometry(.23,.095,9,20),mat(0x191b1d));tire.rotation.x=Math.PI/2;tire.position.set(sign*(wide/2-.33),.13+j*.18,-depth+2.35);room.add(tire);}
   box(room,sign*(wide/2-.33),h-.15,-depth*.52,.14,.08,depth*.7,0xf0f2df,true);
 }
 box(room,0,1.5,-depth+.15,wide*.62,.065,.22,0xc0ad74);
 box(room,0,h-.065,-depth*.35,wide*.65,.05,.22,0xffefd2,true);
 // Luz interior local nos materiais: nunca alterar a contagem de luzes do mundo.
 // Alternar PointLight.visible obrigava o WebGL a recompilar os shaders de toda a vila.
 const door=new T.Group();root.add(door);box(door,0,0,.08,wide-.05,h,.095,cor);
 for(let i=0;i<Math.floor(h/.16);i++)box(door,0,-h/2+.12+i*.16,.135,wide-.06,.032,.035,0x666d70);
 box(door,0,-h*.35,.16,.28,.045,.04,0x333839);
 box(root,0,h+.10,.075,wide+.21,.23,.27,0x6c7477);
 const setOpen=value=>{const t=Math.max(0,Math.min(1,value));door.position.y=h*(1+t)/2;door.scale.y=Math.max(.001,1-t);door.visible=t<.997;};
 setOpen(0);return {setOpen,depth,root,y};
}
