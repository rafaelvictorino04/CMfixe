const wingReplace=new Set(['skyline','supra','rx7','evo','impreza']);
const integrated=new Set(['f40','gtr','nismo','m4gts','mclaren','bugatti','veyron','lambo','huracan','sf90','ferrari','f458','aguia','porsche','g63','wrangler','landcruiser','ceifeira','carrinha','urus','x6','range','cayenne','javali','guarda','taxi','golf7','focus','lebre']);
const specific={
 skyline:{kit:['Nismo Street','R34 Aero','Widebody Drift'],wing:['Lip R34','GT Carbon','Asa dupla Drift'],art:[[1,'Silver / Azure – Midnight'],[2,'Violet Circuit']]},
 supra:{kit:['JDM Street','Aero Supra','Widebody GT'],wing:['Ducktail Supra','GT Carbon','Track'],art:[[1,'Copper Rush'],[2,'White Circuit']]},
 rx7:{kit:['Spirit Street','Rotary Aero','Widebody RX'],wing:['Ducktail','Rotary GT','Circuit'],art:[[1,'Sunset Rotary'],[2,'Black Pulse']]},
 evo:{kit:['Rally Street','Gravel Aero','Time Attack'],wing:['Rally lip','Evo Carbon','Time Attack'],art:[[1,'Crimson Rally'],[2,'Night Attack']]},
 impreza:{kit:['Rally Street','Mudguard Sport','WRC Aero'],wing:['Rally lip','STI Carbon','Time Attack'],art:[[1,'Blue Gold Rally'],[2,'Snow Circuit']]},
 z350:{kit:['Z Street','Z Aero','Widebody Z'],wing:['Ducktail Z','GT Carbon','Drift'],art:[[1,'Neon Z'],[2,'Silver Sprint']]},
 m4:{kit:['M Street','M Carbon','M Track'],wing:['M Lip','Carbon GT','Track'],art:[[1,'M Triad'],[2,'Dark Circuit']]},
 mustang:{kit:['GT Street','Shelby Aero','Drag Wide'],wing:['GT Lip','Drag wing','Track'],art:[[1,'Muscle Twin Stripes'],[2,'Blacktop']]},
 f40:{kit:['GT lip'],art:[[1,'Rosso Circuit'],[2,'Silver Heritage']]},
 gtr:{kit:['GT Aero','Track splitter','Widebody GT-R'],art:[[1,'Gunmetal Red'],[2,'Ice Circuit']]},
 porsche:{kit:['Touring lip','Sport Aero'],art:[[1,'Heritage Stripe'],[2,'Club Sport']]},
 lebre:{kit:['S Line','Club Sport'],art:[[1,'Silver Rally'],[2,'Red Circuit']]},
 falcao:{kit:['M Street','M Aero','Drift E36'],wing:['M Lip','GT Carbon','Drift'],art:[[1,'Bavarian Triad'],[2,'Midnight']]},
 golf7:{kit:['GTI Lip','Clubsport Aero'],art:[[1,'GTI Redline'],[2,'Club Sport']]},
 focus:{kit:['ST Lip','RS Aero'],art:[[1,'Blue Rally'],[2,'Track Orange']]},
};
const list=(a,first='Origem')=>[[0,first],...a.map((n,i)=>[i+1,n])];
export const substituiAsa=v=>wingReplace.has(v.type);
export const permiteAsa=v=>!integrated.has(v.type) && !v.t.van && v.t.mass<1.8;
export function catalogo(v){
 const p=specific[v.type]||{},alto=v.t.mass>=1.8||v.t.van, desportivo=sport.has(v.type)&&!alto;
 return {
 spoiler:permiteAsa(v)?list(p.wing||(desportivo?['Lip Sport','Aero GT']:['Lip discreto']),substituiAsa(v)?'Asa original':'Origem'):[[0,'Origem · integrado']],
 skirts:list(p.kit||(alto?['Proteção lateral']:desportivo?['Sport lip','Aero Track']:['Street lip'])),
 offsetRoda:list(alto?['−3° / ligeiro']:desportivo?['−3° Street','−7° Stance','−12° Show']:['−3° Street','−7° Stance']),
 rebaixar:list(alto?['Street']:desportivo?['Street · até −35 mm','Sport · até −65 mm','Show · até −95 mm']:['Street · até −35 mm','Sport · até −65 mm']),
 livery:[[0,'Sem grafismo'],...(p.art||[[1,v.t.name+' · ' +(alto?'Adventure':desportivo?'Circuit':'Street Stripe')]])]
 };
}
const modo={skyline:[6,7],supra:[8,9],rx7:[10,11],evo:[12,13],impreza:[14,9],z350:[7,9],m4:[15,11],mustang:[16,11],f40:[12,9],gtr:[13,9],porsche:[16,9],lebre:[9,13],falcao:[15,11],golf7:[13,9],focus:[14,8]};
export function pintura(v){const a=v.livery?((modo[v.type]||[17,9])[v.livery-1]||17):(v.acabamento||0);return a+(substituiAsa(v)&&v.spoiler?32:0);}
const sport=new Set(['falcao','lebre','aguia','gtr','urus','mclaren','f40','porsche','ferrari','lambo','bugatti','golf7','focus','octavia','z350','impreza','evo','rx7','mustang','skyline','m4','supra','cayenne','g63','f458','huracan','sf90','veyron','nismo','m4gts']);
export const desportivo=v=>sport.has(v.type);
