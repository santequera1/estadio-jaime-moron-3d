// Pavimento de la avenida Pedro de Heredia y de las dos calles del estadio: asfalto gastado, losas de concreto del solobús, andenes de concreto gris claro, sardinel y señales pintadas.
// Antes iba pintado en la imagen del suelo (16 cm por punto) y las líneas salían borrosas. Aquí cada franja tiene su textura, que se repite a lo largo.
// Todo va en metros: u a lo largo de la avenida (hacia el oriente) y d a lo ancho (d>0 es la calzada que va al oriente).
import * as THREE from 'three';

const ANDEN=22.9, Y=-.012;               // d del final del andén y altura del pavimento; el sardinel y los carriles están en plano/medidas.json, "avenida"
const LARGO=36;                          // metros de avenida que cubre la textura antes de repetirse

/* El suelo pintado se parte en dos para dejarle el sitio a la avenida: así no se pinta doble ni parpadea de lejos. Devuelve los contornos [x,z] */
export function suelosJuntoAvenida(enAv,a,b,z0,z1){
  const linea=d=>{ const o=[]; let p=null; for(let x=a-30;x<=b+30;x+=5){ const q=enAv(x,d).slice(0,2);
      if(p){ const t=[]; for(const [k,v] of [[0,a],[0,b],[1,z1]]) if((p[k]-v)*(q[k]-v)<0) t.push((v-p[k])/(q[k]-p[k])); t.sort((m,n)=>m-n).forEach(m=>o.push([p[0]+(q[0]-p[0])*m,p[1]+(q[1]-p[1])*m])); }
      o.push(q); p=q; } return o.filter(([x,z])=>x>a-1e-6&&x<b+1e-6&&z<z1+1e-6); };
  const n=linea(-ANDEN+.05), s=linea(ANDEN-.05), fin=s[s.length-1];
  return [[[a,z0],[b,z0],...n.reverse()], [[a,z1],...s,...(fin[1]<z1-.01?[[b,z1]]:[])]];
}

export function crearCalles({world,MED,enAv,std,lienzo,tex,ensuciar,semilla,basico=false,liviano=false}){
  const {borde:BORDE,carriles:CARRILES,bahia:BAHIA}=MED.avenida, RAYA=(CARRILES[0]+CARRILES[1])/2;
  const g=new THREE.Group(); g.name='calles'; world.add(g); const N=basico?512:liviano?1024:2048, bajo=basico||liviano;

  /* ---- ayudas para pintar en metros ---- */
  const papel=(w,h,ancho,alto,semi)=>{ const [c,q]=lienzo(w,h); q.setTransform(w/ancho,0,0,-h/alto,0,h/2); return [c,q,semilla(semi)]; };
  const raya=(q,u,d,l,a,col)=>{ q.fillStyle=col; q.fillRect(u,d-a/2,l,a); };
  // lo que se sale por un extremo entra por el otro, para que no se note dónde se repite
  const vuelta=(q,L,f)=>{ for(const k of [-L,0,L]){ q.save(); q.translate(k,0); f(); q.restore(); } };
  const grieta=(q,r,u,d,largo,a,col,dir=0)=>{ q.strokeStyle=col; q.lineWidth=a; q.lineJoin='round'; q.beginPath(); q.moveTo(u,d); for(let l=0;l<largo;l+=.35){ dir+=(r()-.5)*.9; dir*=.86; u+=Math.cos(dir)*.35; d+=Math.sin(dir)*.35+(r()-.5)*.12; q.lineTo(u,d); } q.stroke(); };
  const huella=(q,d,a,col,L)=>{ const t=q.createLinearGradient(0,d-a,0,d+a); t.addColorStop(0,'rgba(0,0,0,0)'); t.addColorStop(.5,col); t.addColorStop(1,'rgba(0,0,0,0)'); q.fillStyle=t; q.fillRect(0,d-a,L,a*2); };
  const mancha=(q,r,u,d,R,col)=>{ const t=q.createRadialGradient(u,d,0,u,d,R); t.addColorStop(0,col); t.addColorStop(1,'rgba(0,0,0,0)'); q.fillStyle=t; q.fillRect(u-R,d-R,2*R,2*R); };
  const parche=(q,r,u,d,l,a,col)=>{ q.fillStyle=col; q.fillRect(u,d-a/2,l,a); q.strokeStyle='rgba(32,31,31,.75)'; q.lineWidth=.07; q.strokeRect(u,d-a/2,l,a); };

  /* ---- la avenida completa, de sardinel a sardinel ---- */
  const tAv=(()=>{ const W=BORDE*2, L=LARGO, [c,q,r]=papel(N,N,L,W,71), az=(a,b)=>a+r()*(b-a);
    q.fillStyle='#86847e'; q.fillRect(0,-BORDE,L,W);
    for(const s of [1,-1]){
      for(let i=0;i<26;i++){ const u=az(0,L), d=s*az(6.5,16), R=az(1,4), k=r()<.5?'rgba(40,40,42,.08)':'rgba(180,176,166,.10)'; vuelta(q,L,()=>mancha(q,r,u,d,R,k)); }
      for(const d of CARRILES){ for(const e of [-.82,.82]) huella(q,s*(d+e),.42,'rgba(38,38,40,.15)',L); huella(q,s*d,.4,'rgba(24,23,23,.14)',L); }   // por donde pisan las llantas y donde gotea el aceite
      huella(q,s*RAYA,.5,'rgba(196,192,182,.14)',L);
      // esta vía es casi nueva: un reparcheo y dos grietas finas por calzada
      for(const [u,d,l,a,k] of s>0?[[24,CARRILES[1],4.2,2,'#6f6d69']]:[[9,CARRILES[0],3.6,1.8,'#73716c']]) vuelta(q,L,()=>parche(q,r,u,s*d,l,a,k));
      for(let i=0;i<9;i++){ const u=az(0,L), d=s*az(7.2,13.2), l=az(2,7), dir=(r(),r()<.3?1.4:0), sem=(r()*1e6)|0; if(i<2) vuelta(q,L,()=>grieta(q,semilla(sem),u,d,Math.min(l,3.5),.03,'rgba(40,39,38,.55)',dir)); }
      for(const [u,d] of [[12.5,CARRILES[1]],[31,CARRILES[0]]]){ q.fillStyle='#3a3938'; q.beginPath(); q.ellipse(u,s*d,.42,.42,0,0,7); q.fill(); q.strokeStyle='#85817a'; q.lineWidth=.07; q.stroke(); q.lineWidth=.03; for(let k=-2;k<3;k++){ q.beginPath(); q.moveTo(u-.28,s*d+k*.12); q.lineTo(u+.28,s*d+k*.12); q.stroke(); } }
      // cuneta de concreto con la arena que se junta contra el sardinel
      raya(q,0,s*(BORDE-.23),L,.46,'#98948a'); for(let u=0;u<L;u+=3){ raya(q,u,s*(BORDE-.23),.05,.46,'rgba(40,38,34,.5)'); } huella(q,s*(BORDE-.55),.55,'rgba(150,132,98,.45)',L);
      for(let i=0;i<14;i++){ const u=az(0,L); vuelta(q,L,()=>mancha(q,r,u,s*(BORDE-az(.1,.9)),az(.3,1.1),'rgba(140,118,82,.4)')); }
    }
    // solobús: losas de concreto, cada una de un tono
    raya(q,0,0,L,12.4,'#a39f95'); for(let u=0;u<L;u+=4.5) for(let k=0;k<4;k++){ const v=r(), d=-6.2+k*3.1; q.fillStyle=v<.5?`rgba(70,66,58,${v*.26})`:`rgba(226,220,206,${(v-.5)*.3})`; q.fillRect(u,d,4.5,3.1); }
    for(let i=0;i<22;i++){ const u=az(0,L), d=az(-5.6,5.6); vuelta(q,L,()=>mancha(q,r,u,d,az(.5,2.2),'rgba(72,66,56,.16)')); }
    for(const s of [1,-1]){ for(const e of [-.95,.95]) huella(q,s*(2.95+e),.5,'rgba(52,49,46,.25)',L); huella(q,s*2.95,.45,'rgba(38,36,34,.18)',L); }
    for(let u=0;u<L;u+=4.5) raya(q,u-.02,0,.05,12.4,'rgba(44,41,37,.85)'); for(const d of [-3.1,3.1]) raya(q,0,d,L,.04,'rgba(44,41,37,.6)');
    for(let i=0;i<7;i++){ const u=((r()*8)|0)*4.5+az(.3,3), d=az(-5.4,3), sem=(r()*1e6)|0; vuelta(q,L,()=>grieta(q,semilla(sem),u,d,az(1.2,3),.03,'rgba(52,48,43,.75)',1.2)); }
    // pintura
    const am='#d6a51f', bl='#e6e4dc';
    for(const s of [1,-1]){ raya(q,0,s*6.05,L,.2,am); raya(q,0,s*.17,L,.13,am); raya(q,0,s*(BORDE-.78),L,.16,bl); for(let u=0;u<L;u+=9) raya(q,u+1,s*RAYA,3,.15,bl); }
    // lo que se le ha caído a la pintura
    for(const [d,k] of [[6.05,'#8b887f'],[.17,'#a39f95'],[BORDE-.78,'#86847e'],[RAYA,'#86847e']]) for(const s of [1,-1]) for(let i=0;i<(basico?60:210);i++){ q.globalAlpha=az(.25,.85); raya(q,az(0,L),s*d+az(-.1,.1),az(.04,.3),az(.02,.08),k); } q.globalAlpha=1;
    q.setTransform(1,0,0,1,0,0); ensuciar(q,N,N,.13,6,77,bajo?14:26); return tex(c,true,16); })();

  /* ---- andén de losas de concreto gris claro con su sardinel: v 0 al borde de la calzada ---- */
  const tAn=(()=>{ const n=basico?256:512, W=ANDEN-BORDE, L=8.4, [c,q]=lienzo(n), r=semilla(33), s=n/L, e=Math.max(1,.03*s); q.fillStyle='#86827a'; q.fillRect(0,0,n,n);
    for(let j=0;j<(W-.4)/1.4;j++) for(let i=0;i<L/1.4;i++){ const y=n-(.4+(j+1)*1.4)*s; q.fillStyle=`hsl(${36+r()*12},${4+r()*4}%,${65+r()*8}%)`; q.fillRect(i*1.4*s+e/2,y+e/2,1.4*s-e,1.4*s-e); }
    q.fillStyle='#b4afa3'; q.fillRect(0,n-.4*s,n,.4*s); q.fillStyle='rgba(50,46,40,.6)'; for(let u=0;u<L;u+=.8) q.fillRect(u*s,n-.4*s,1.5,.4*s); q.fillRect(0,n-.4*s,n,1.5);
    ensuciar(q,n,n,.22,4,35,16); return tex(c,true,8); })();

  /* ---- calle de un carril por sentido ---- */
  const tCa=(()=>{ const L=24, W=8.7, w=basico?512:1024, h=basico?256:512, [c,q,r]=papel(w,h,L,W,91), az=(a,b)=>a+r()*(b-a); q.fillStyle='#706f6b'; q.fillRect(0,-W/2,L,W);
    for(let i=0;i<20;i++){ const u=az(0,L), d=az(-4,4), k=r()<.5?'rgba(36,36,38,.16)':'rgba(168,162,150,.14)', R=az(.8,2.6); vuelta(q,L,()=>mancha(q,r,u,d,R,k)); }
    for(const s of [1,-1]){ for(const e of [-.8,.8]) huella(q,s*(2.1+e),.4,'rgba(34,34,36,.3)',L); huella(q,s*4.2,.5,'rgba(150,130,96,.6)',L); }
    vuelta(q,L,()=>parche(q,r,5,2,3.5,1.8,'#51504f')); vuelta(q,L,()=>parche(q,r,17,-2.3,4.4,1.6,'#74736f')); for(let i=0;i<8;i++){ const u=az(0,L), d=az(-3.6,3.6), l=az(1.5,5), sem=(r()*1e6)|0; vuelta(q,L,()=>grieta(q,semilla(sem),u,d,l,.05,'rgba(26,25,26,.75)')); }
    for(let u=0;u<L;u+=8) raya(q,u+2,0,3,.15,'#cfa127'); for(let i=0;i<120;i++){ q.globalAlpha=az(.3,.8); raya(q,az(0,L),az(-.1,.1),az(.05,.3),az(.02,.06),'#706f6b'); } q.globalAlpha=1;
    q.setTransform(1,0,0,1,0,0); ensuciar(q,w,h,.16,4,93,bajo?14:24); return tex(c,true,16); })();

  /* ---- mallas ---- */
  const malla=(m,p,uv,I,col)=>{ const b=new THREE.BufferGeometry(); b.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); b.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); if(col) b.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); b.setIndex(I); b.computeVertexNormals(); const o=new THREE.Mesh(b,m); o.receiveShadow=true; g.add(o); return o; };
  const cebras=[MED.semaforo?.cebra??[62,66.5],[212,216.5]], sinSardinel=[...cebras.map(([a,b])=>[a-.6,b+.6,0]),[131,138,-1],[298,305,-1],[-151,-132,-1]];   // pasos de cebra, portones y la bocacalle: [de, a, lado; 0 los dos]
  const honda=x=>BAHIA?BAHIA.fondo*Math.max(0,Math.min(1,(x-BAHIA.de)/3.5,(BAHIA.a-x)/3.5)):0;   // cuánto entra la bahía del bus en el andén del lado del estadio
  const cortes=[...new Set([...(BAHIA?[BAHIA.de,BAHIA.de+3.5,BAHIA.a-3.5,BAHIA.a]:[]),...Array.from({length:65},(_,i)=>-230+i*10),...sinSardinel.flatMap(([a,b])=>[a,b])])].sort((a,b)=>a-b);
  const pasos=[-880,-780,-680,-580,-480,-400,-340,-290,-260,...cortes,440,480,560,660,760,860,960,1090], lejos=new Map(); { let l=0, p=null; for(const x of pasos){ const q=enAv(x,0); if(p) l+=Math.hypot(q[0]-p[0],q[1]-p[1]); lejos.set(x,l); p=q; } }
  // el tono cambia despacio a lo largo: rompe la repetición de la textura
  const tono=(x,k=0)=>.97+.06*Math.sin(x*.021+k)+.045*Math.sin(x*.057+1.7*k+2);
  { const p=[], uv=[], col=[], I=[]; pasos.forEach((x,i)=>{ [-BORDE,-6.2,6.2,BORDE].forEach((d,k)=>{ const [X,Z]=enAv(x,d), t=tono(x,k<2?k*.4:3-k*.4); p.push(X,Y,Z); uv.push(lejos.get(x)/LARGO,(d+BORDE)/BORDE/2); col.push(t,t,t*.995); }); if(i) for(let k=0;k<3;k++){ const a=(i-1)*4+k, b=a+4; I.push(a,a+1,b,a+1,b+1,b); } });
    // la bahía, con las mismas losas de concreto del solobús
    for(let i=1;i<cortes.length;i++){ const a=cortes[i-1], b=cortes[i]; if(!honda((a+b)/2)) continue; const n=p.length/3; for(const x of [a,b]) for(const e of [honda(x),0]){ const [X,Z]=enAv(x,-BORDE-e), t=tono(x); p.push(X,Y,Z); uv.push(lejos.get(x)/LARGO,(BORDE-3.3-e)/BORDE/2); col.push(t,t,t); } I.push(n,n+1,n+2,n+1,n+3,n+2); }
    malla(std({map:tAv,vertexColors:true,roughness:.95}),p,uv,I,col); }
  { const p=[], uv=[], I=[], alto=.14; for(const s of [1,-1]) for(let i=1;i<cortes.length;i++){ const a=cortes[i-1], b=cortes[i], m=(a+b)/2, plano=sinSardinel.some(([x0,x1,l])=>m>x0&&m<x1&&(!l||l===s)), P=[[BORDE,Y],...(plano?[]:[[BORDE,alto],[BORDE+.22,alto]]),[plano?BORDE+.22:BORDE+.24,Y],[ANDEN,Y]];
      for(let k=1;k<P.length;k++){ const n=p.length/3; for(const [x,[d0,y]] of [[a,P[k-1]],[a,P[k]],[b,P[k-1]],[b,P[k]]]){ const d=d0<ANDEN&&s<0?d0+honda(x):d0, [X,Z]=enAv(x,s*d); p.push(X,y,Z); uv.push(lejos.get(x)/8.4,k===P.length-1?(d-BORDE)/8.4:Math.min((d0-BORDE)/8.4+.004+(y>0?.015:0),.042)); } s>0?I.push(n,n+1,n+2,n+1,n+3,n+2):I.push(n,n+2,n+1,n+1,n+2,n+3); } }
    malla(std({map:tAn,roughness:.95}),p,uv,I); }
  { const p=[], uv=[], I=[], calle=(x0,z0,x1,z1,W=4.35)=>{ const l=Math.hypot(x1-x0,z1-z0), nx=-(z1-z0)/l*W, nz=(x1-x0)/l*W, n=p.length/3; p.push(x0-nx,Y,z0-nz, x0+nx,Y,z0+nz, x1-nx,Y,z1-nz, x1+nx,Y,z1+nz); uv.push(0,0,0,1,l/24,0,l/24,1); I.push(n,n+1,n+2,n+1,n+3,n+2); };
    const fin=(()=>{ let x=-142, z=0; for(let i=0;i<4;i++) z=enAv(x,-BORDE)[1]+(-142-enAv(x,-BORDE)[0])*Math.tan(enAv(x,0)[2]); return z; })(); calle(-880,-133,1090,-133); calle(-142,-300,-142,fin+2.2);
    malla(std({map:tCa,roughness:.95,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),p,uv,I); }

  /* ---- señales pintadas: cebras, líneas de pare y SOLO BUS, en una sola lámina ---- */
  const telas=[];
  { const n=basico?256:512, [c,q]=lienzo(n*2,n), r=semilla(17), u=n/512; q.fillStyle='#ecebe4'; q.scale(u,u);
    // de izquierda a derecha: letrero (0-256) y barra (640-1024). Arriba es hacia adelante
    q.font='900 150px Archivo, Arial, sans-serif'; q.textAlign='center'; q.textBaseline='middle'; for(const [t,y] of [['BUS',128],['SOLO',384]]){ q.save(); q.translate(128,y); q.scale(232/q.measureText(t).width,1.5); q.fillText(t,0,8); q.restore(); }
    q.fillRect(648,0,376,512);
    q.globalCompositeOperation='destination-out'; for(let i=0;i<1500;i++){ q.globalAlpha=.25+r()*.7; q.fillRect(r()*1024,r()*512,2+r()*9,2+r()*16); } q.globalAlpha=1;
    const t=tex(c,false,16), p=[], uv=[], I=[], CEL={bus:[0,.25],barra:[.66,.97]};
    // señal de largo l y ancho a con el centro en (x,d); sentido 1 o -1: hacia dónde va quien la lee
    const pon=(cel,x,d,l,a,s=1,v0=0,v1=1)=>{ const [u0,u1]=CEL[cel], k=p.length/3; for(const [e,f] of [[-1,-1],[-1,1],[1,-1],[1,1]]){ const [X,Z]=enAv(x+s*e*l/2,d+s*f*a/2); p.push(X,Y+.012,Z); uv.push(f<0?u0:u1,e<0?v0:v1); } I.push(k,k+1,k+2,k+1,k+3,k+2); };
    // barras gruesas: cinco por calzada de carros y cuatro por sentido en el solobús
    const barras=[0,1,2,3].map(i=>.8+i*1.5).concat([0,1,2,3,4].map(i=>7.25+i*(BORDE-8.35)/4));
    for(const [a,b] of cebras) for(const s of [1,-1]) barras.forEach((d,i)=>pon('barra',(a+b)/2,s*d,(b-a)-.5,.8,1,(i%5)*.12,(i%5)*.12+.5));
    const [ca,cb]=cebras[0], S=[1,-1];
    for(const s of S){ const x0=s>0?ca:cb; pon('barra',x0-s*1.3,s*(BORDE+5.8)/2,.42,BORDE-7.4,s,.1,.2); pon('barra',x0-s*1.3,s*3.05,.42,5.5,s,.4,.5); }
    for(const s of S) for(const x of [-170,-60,25,...(s>0?[46]:[]),240,330]) pon('bus',x,s*2.95,5.4,2.3,s);
    const m=std({map:t,transparent:true,depthWrite:false,roughness:.8,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}), o=malla(m,p,uv,I); o.renderOrder=-1; telas.push(o); }
  return { grupo:g, telas };
}
