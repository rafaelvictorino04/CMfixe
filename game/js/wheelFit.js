// Limites da geometria original de cada carro. O pneu continua a tocar no piso.
// Rebaixamentos extremos usam perfil mais baixo e o curso disponível no guarda-lamas.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function camber(v){return v.t.m?[0,.05236,.12217,.20944][v.offsetRoda||0]||0:0;}
function config(v,i){
 const m=v.t.m,r=m.r,angle=camber(v),la=m.pneu||.105,req=[0,.035,.065,.095][v.rebaixar||0]||0;
 const R=m.R?.[i]??r+(i?.058:.062),maxY=m.arcoMax?.[i]??r+R;
 const radius=r*(1-(req>.05?.07:req>.025?.025:0)-(angle>.1?.023:0));
 const half=la*(angle>.1?.92:1),ext=radius*Math.cos(angle)+half*Math.sin(angle);
 const avail=Math.min(R-Math.max(radius,ext)-(ext-r),maxY-2*ext)-.012;
 return {angle,radius,half,ext,drop:Math.max(0,Math.min(req,avail))};
}
export function rebaixo(v){if(!v.t.m)return 0;return Math.min(config(v,0).drop,config(v,1).drop);}
function planta(m,d){
 const P=m.planta||[[0,.94],[m.L*.1,.965],[m.L*.23,.988],[m.L*.45,1],[m.L*.76,.995],[m.L*.92,.965],[m.L,.94]];
 for(let i=1;i<P.length;i++){if(d<=P[i][0]){const [a,b]=P[i-1],[c,e]=P[i];return b+(e-b)*clamp((d-a)/(c-a||1),0,1);}}
 return P.at(-1)[1];
}
export function encaixe(v,i,steer=0){
 const m=v.t.m,r=m.r,la=m.pneu||.105,f=config(v,i),mod=!!(v.offsetRoda||v.rebaixar);
 if(!mod)return {x:m.W/2-la-(m.recuo??.022),y:r,half:la,radius:r,angle:0};
 const ax=i?m.dt:m.df,borda=m.W*.5*Math.min(planta(m,ax-f.radius*.45),planta(m,ax),planta(m,ax+f.radius*.45))-.018;
 const extX=f.half*Math.cos(f.angle)-f.radius*.35*Math.sin(f.angle),turn=Math.abs(Math.sin(steer))*f.radius*.68;
 // A parte inferior sai ligeiramente do guarda-lamas; o ombro superior continua dentro do arco.
 const stance=f.angle?Math.min(.075,f.radius*Math.sin(f.angle)*.75):0;
 const x=Math.min(m.W/2-la-(m.recuo??.022)+stance,borda-extX-turn);
 return {x:Math.max(m.W*.21,x),y:f.ext+(v.cp?0:rebaixo(v)),half:f.half,radius:f.radius,angle:f.angle};
}
